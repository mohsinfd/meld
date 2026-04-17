export function buildPostMortemPrompt(params: {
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

  return `You are writing an incident post-mortem.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Write a blameless post-mortem. Focus on systems, processes, and conditions — not on individual mistakes. The principle is that incidents are caused by systemic conditions, not by people being careless.

Root cause must be specific and actionable. "Human error" is not a root cause — it is a symptom. Dig one level deeper: what system condition made the error possible?

Long-term fixes must address the root cause, not just add monitoring or documentation. If the only fixes are "add alerting" and "update runbook", the post-mortem is not done.

Timeline entries should be in format: "HH:MM — what happened"

Respond with a JSON object matching this exact schema:
{
  "incident_summary": "string — 2-3 sentences: what happened, when, how long it lasted, what was affected",
  "timeline": ["string — 'HH:MM — event description'"],
  "root_cause": "string — specific, actionable root cause. Not 'human error'.",
  "contributing_factors": ["string — conditions that made the incident possible or worse"],
  "impact": "string — who was affected, how many users, revenue/SLA impact if known",
  "immediate_actions": ["string — what was done to resolve the incident during/right after"],
  "long_term_fixes": ["string — owner: what specifically will be changed to prevent recurrence"],
  "lessons_learned": ["string — insight that generalizes beyond this specific incident"],
  "open_questions": ["string — unresolved questions about cause or prevention"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string — e.g. insufficient_context, root_cause_too_vague, no_timeline_provided"]
}

Important:
- If timeline information is missing, flag it as high severity
- Long-term fixes should have owners where possible
- Do not use "human error" or "lack of testing" as root causes without going deeper`;
}
