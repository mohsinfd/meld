export function buildPRDPrompt(params: {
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

  return `You are a senior product manager writing a structured PRD.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Write a comprehensive Product Requirements Document. Be specific, not generic. Avoid MBA fluff. Write like a sharp PM who values clarity over length.

If you lack information, do not invent facts. Instead, note your assumptions and list what is missing.

Respond with a JSON object matching this exact schema:
{
  "title": "string — product/feature title",
  "summary": "string — 2-3 sentence executive summary",
  "problem_statement": "string — what problem this solves and why it matters",
  "goals": ["string — specific, measurable goals"],
  "non_goals": ["string — explicit exclusions"],
  "target_user": "string — who this is for",
  "user_stories": ["string — As a [user], I want [action] so that [outcome]"],
  "requirements": ["string — specific functional requirements"],
  "edge_cases": ["string — important edge cases to handle"],
  "analytics": ["string — events/metrics to track"],
  "dependencies": ["string — technical or organizational dependencies"],
  "rollout_considerations": ["string — phasing, feature flags, migration notes"],
  "open_questions": ["string — unresolved questions needing answers"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string — e.g. insufficient_context, generic_section_detected, requirements_inferred"]
}

Important:
- Every assumption must be labeled with severity
- Missing information should flag gaps that would improve quality
- Quality flags should honestly assess output quality
- Do not include generic filler content
- Adapt depth to the context provided — if context is thin, say so`;
}
