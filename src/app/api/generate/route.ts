import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { OUTPUT_SCHEMAS } from "@/lib/types/schemas";
import { TaskType } from "@/lib/types/enums";
import { buildPRDPrompt } from "@/lib/ai/prompts/prd";
import { buildReviewFlowPrompt } from "@/lib/ai/prompts/review-flow";
import { buildEdgeCasesPrompt } from "@/lib/ai/prompts/edge-cases";
import { buildTicketsPrompt } from "@/lib/ai/prompts/tickets";
import { buildTechSpecPrompt } from "@/lib/ai/prompts/tech-spec";
import { buildADRPrompt } from "@/lib/ai/prompts/adr";
import { buildPostMortemPrompt } from "@/lib/ai/prompts/post-mortem";
import { buildProposalPrompt } from "@/lib/ai/prompts/proposal";
import { buildBattleCardPrompt } from "@/lib/ai/prompts/battle-card";

type PromptParams = {
  objective: string;
  constraints: string[];
  contextItems: { label: string; role: string; content: string }[];
};

const PROMPT_BUILDERS: Record<string, (params: PromptParams) => string> = {
  [TaskType.WRITE_PRD]: buildPRDPrompt,
  [TaskType.REVIEW_FLOW]: buildReviewFlowPrompt,
  [TaskType.EDGE_CASES]: buildEdgeCasesPrompt,
  [TaskType.BREAK_INTO_TICKETS]: buildTicketsPrompt,
  [TaskType.WRITE_TECH_SPEC]: buildTechSpecPrompt,
  [TaskType.WRITE_ADR]: buildADRPrompt,
  [TaskType.WRITE_POST_MORTEM]: buildPostMortemPrompt,
  [TaskType.WRITE_PROPOSAL]: buildProposalPrompt,
  [TaskType.BUILD_BATTLE_CARD]: buildBattleCardPrompt,
};

// Trust layer fields — don't emit these as section events; send them only at the end.
const TRUST_FIELDS = new Set(["assumptions", "missing_information", "quality_flags"]);

/**
 * Try to parse whatever partial JSON we have accumulated so far.
 * Works by truncating at the last complete key-value pair and closing the object.
 */
function tryParsePartial(text: string): Record<string, unknown> | null {
  const trimmed = text.trimEnd();
  if (!trimmed.startsWith("{")) return null;

  const attempts: string[] = [];

  // Try closing directly
  attempts.push(trimmed.replace(/,\s*$/, "") + "}");

  // Try cutting at last comma (removes incomplete field) then closing
  const lastComma = trimmed.lastIndexOf(",");
  if (lastComma > 0) {
    attempts.push(trimmed.slice(0, lastComma) + "}");
  }

  for (const attempt of attempts) {
    try {
      const parsed = JSON.parse(attempt);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // keep trying
    }
  }
  return null;
}

function sseEvent(data: unknown): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`);
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env.local" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { task_type, objective, constraints, context_items } = body;

    if (!task_type || !objective) {
      return NextResponse.json(
        { error: "Missing required fields: task_type, objective" },
        { status: 400 }
      );
    }

    const promptBuilder = PROMPT_BUILDERS[task_type];
    if (!promptBuilder) {
      return NextResponse.json(
        { error: `Unsupported task type: ${task_type}` },
        { status: 400 }
      );
    }

    const schema = OUTPUT_SCHEMAS[task_type as keyof typeof OUTPUT_SCHEMAS];
    if (!schema) {
      return NextResponse.json(
        { error: `No schema for task type: ${task_type}` },
        { status: 400 }
      );
    }

    const prompt = promptBuilder({
      objective,
      constraints: constraints || [],
      contextItems: context_items || [],
    });

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "You are a structured output generator. Always respond with valid JSON matching the requested schema. No markdown, no code fences, just raw JSON.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 4096,
      stream: true,
    });

    const stream = new ReadableStream({
      async start(controller) {
        let accumulated = "";
        const emittedKeys = new Set<string>();

        try {
          for await (const chunk of completion) {
            const delta = chunk.choices[0]?.delta?.content ?? "";
            accumulated += delta;

            // Try to extract newly completed sections and emit them
            const partial = tryParsePartial(accumulated);
            if (partial) {
              for (const [key, value] of Object.entries(partial)) {
                if (!emittedKeys.has(key) && !TRUST_FIELDS.has(key)) {
                  emittedKeys.add(key);
                  controller.enqueue(sseEvent({ type: "section", key, value }));
                }
              }
            }
          }

          // Parse and validate the full payload
          let structuredPayload: Record<string, unknown>;
          try {
            const parsed = JSON.parse(accumulated);
            const result = schema.safeParse(parsed);
            structuredPayload = result.success
              ? (result.data as Record<string, unknown>)
              : parsed;
          } catch {
            controller.enqueue(
              sseEvent({ type: "error", error: "Model returned invalid JSON" })
            );
            controller.close();
            return;
          }

          const assumptions = Array.isArray(structuredPayload.assumptions)
            ? structuredPayload.assumptions
            : [];
          const missingInfo = Array.isArray(structuredPayload.missing_information)
            ? structuredPayload.missing_information
            : [];
          const qualityFlags = Array.isArray(structuredPayload.quality_flags)
            ? (structuredPayload.quality_flags as string[])
            : [];

          controller.enqueue(
            sseEvent({
              type: "done",
              structured_payload: structuredPayload,
              content_json: structuredPayload,
              generation_summary: `Generated ${task_type} using gpt-4o`,
              assumptions,
              missing_information: missingInfo,
              quality_flags: qualityFlags,
            })
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : "Stream error";
          controller.enqueue(sseEvent({ type: "error", error: message }));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Generation error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
