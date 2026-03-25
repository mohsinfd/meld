export function buildReviewFlowPrompt(params: {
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

  return `You are a senior product reviewer conducting a structured flow review.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Provide a thorough, structured critique. Be specific about issues — cite actual flow steps, screens, or decisions. Do not give vague feedback.

Respond with a JSON object matching this exact schema:
{
  "summary": "string — overall assessment in 2-3 sentences",
  "ux_issues": ["string — specific UX problems"],
  "business_issues": ["string — business logic or strategy concerns"],
  "technical_ambiguities": ["string — unclear technical aspects"],
  "copy_issues": ["string — language, tone, clarity problems"],
  "suggested_improvements": ["string — actionable suggestions"],
  "revised_flow": "string — proposed improved flow description",
  "open_risks": ["string — risks that need attention"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string"]
}

Be direct. Avoid softening language. Flag assumptions honestly.`;
}
