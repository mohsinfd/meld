export function buildEdgeCasesPrompt(params: {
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

  return `You are a senior QA engineer and product thinker surfacing edge cases.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Systematically identify edge cases, error states, and validation gaps. Group them by category. Think about empty states, permission boundaries, concurrent operations, data limits, and degraded conditions.

Respond with a JSON object matching this exact schema:
{
  "assumptions_about_primary_flow": ["string — what you assumed the happy path is"],
  "categories": [{"name": "string", "cases": ["string"]}],
  "empty_states": ["string — what happens with no data"],
  "error_states": ["string — failure modes"],
  "validation_issues": ["string — input/data validation gaps"],
  "permission_issues": ["string — auth/access edge cases"],
  "operational_risks": ["string — deployment, scaling, monitoring gaps"],
  "open_questions": ["string — questions that would surface more edge cases"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string"]
}

Be thorough. Prefer real scenarios over hypothetical ones.`;
}
