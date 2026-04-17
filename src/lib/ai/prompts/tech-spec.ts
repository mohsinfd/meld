export function buildTechSpecPrompt(params: {
  objective: string;
  constraints: string[];
  contextItems: { label: string; role: string; content: string }[];
}): string {
  const contextBlock =
    params.contextItems.length > 0
      ? params.contextItems
          .map((c) => `[${c.role.toUpperCase()}: ${c.label}]\n${c.content}`)
          .join("\n\n")
      : "No additional context provided.";

  const constraintsBlock =
    params.constraints.length > 0
      ? params.constraints.map((c) => `- ${c}`).join("\n")
      : "No explicit constraints.";

  return `You are a senior engineer writing a technical specification.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Write a detailed, concrete technical specification. Be specific about implementation choices — not abstract or hand-wavy. Name actual technologies, endpoints, fields, and data structures where you can infer them. If the tech stack is unknown, flag it as an assumption but still make reasonable choices.

Do not pad sections. If a section genuinely has nothing specific to say given the context, write one honest sentence explaining why rather than filling it with generic content.

For API design: describe each endpoint with method, path, request/response shape. For data model: describe entities and their key fields.

Respond with a JSON object matching this exact schema:
{
  "title": "string — short, specific feature/system name",
  "overview": "string — 2-3 sentences: what this is, why it's being built, scope",
  "problem": "string — what technical problem this solves",
  "proposed_solution": "string — high-level description of the approach",
  "technical_approach": "string — detailed explanation of how this works: key design decisions, patterns, flow",
  "api_design": ["string — one endpoint per item: e.g. POST /api/notifications {body} → {response}"],
  "data_model": ["string — one entity/table per item with key fields"],
  "dependencies": ["string — external services, libraries, or team dependencies"],
  "risks": ["string — technical risk and its mitigation"],
  "open_questions": ["string — unresolved technical decisions that need answering"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string — e.g. insufficient_context, no_technical_stack_specified, requirements_inferred"]
}

Important:
- High-severity assumptions are ones where you guessed something fundamental (e.g. the database, the language)
- Missing information should flag what would unlock more specific output
- Do not write generic tech spec boilerplate — be specific to what was described`;
}
