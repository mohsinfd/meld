export function buildTicketsPrompt(params: {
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

  return `You are a senior tech lead breaking down work into implementation tickets.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Break this into well-scoped, implementable tickets. Each ticket should be independently shippable or clearly dependent. Include acceptance criteria that an engineer can verify. Prioritize pragmatically.

Respond with a JSON object matching this exact schema:
{
  "epic_summary": "string — what this body of work accomplishes",
  "tickets": [
    {
      "title": "string — clear ticket title",
      "description": "string — what needs to be done and why",
      "acceptance_criteria": ["string — verifiable criteria"],
      "dependencies": ["string — other tickets this depends on"],
      "priority": "high|medium|low",
      "open_questions": ["string — unresolved questions for this ticket"]
    }
  ],
  "suggested_order": ["string — ticket titles in recommended implementation order"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string"]
}

Keep tickets focused. Avoid mega-tickets. Flag where you had to guess at scope.`;
}
