import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { OUTPUT_SCHEMAS } from "@/lib/types/schemas";
import { TaskType } from "@/lib/types/enums";
import { buildPRDPrompt } from "@/lib/ai/prompts/prd";
import { buildReviewFlowPrompt } from "@/lib/ai/prompts/review-flow";
import { buildEdgeCasesPrompt } from "@/lib/ai/prompts/edge-cases";
import { buildTicketsPrompt } from "@/lib/ai/prompts/tickets";

const PROMPT_BUILDERS: Record<
  string,
  (params: {
    objective: string;
    constraints: string[];
    contextItems: { label: string; role: string; content: string }[];
  }) => string
> = {
  [TaskType.WRITE_PRD]: buildPRDPrompt,
  [TaskType.REVIEW_FLOW]: buildReviewFlowPrompt,
  [TaskType.EDGE_CASES]: buildEdgeCasesPrompt,
  [TaskType.BREAK_INTO_TICKETS]: buildTicketsPrompt,
};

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
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        { error: "Empty response from model" },
        { status: 502 }
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      return NextResponse.json(
        { error: "Model returned invalid JSON" },
        { status: 502 }
      );
    }

    // Validate with Zod; use safeParse to be graceful.
    const result = schema.safeParse(parsed);
    let structuredPayload: Record<string, unknown>;
    let qualityFlags: string[] = [];

    if (result.success) {
      structuredPayload = result.data as Record<string, unknown>;
      qualityFlags = (structuredPayload.quality_flags as string[]) || [];
    } else {
      // Fallback: use raw parsed even if validation partially fails
      structuredPayload = parsed;
      qualityFlags = ["schema_validation_partial_failure"];
    }

    // Extract trust layer
    const assumptions = Array.isArray(structuredPayload.assumptions)
      ? structuredPayload.assumptions
      : [];
    const missingInfo = Array.isArray(structuredPayload.missing_information)
      ? structuredPayload.missing_information
      : [];

    return NextResponse.json({
      structured_payload: structuredPayload,
      content_json: structuredPayload,
      content_markdown: "", // derived client-side
      generation_summary: `Generated ${task_type} using gpt-4o`,
      assumptions,
      missing_information: missingInfo,
      quality_flags: qualityFlags,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Generation error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
