export function buildADRPrompt(params: {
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

  return `You are a senior engineer writing an Architecture Decision Record (ADR).

An ADR documents a significant technical decision: what was decided, the context that drove it, what was rejected, and what the consequences are — good and bad.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Write a clear, honest ADR. The decision section should state exactly what was decided in one or two sentences — no hedging. The consequences section must include both positive and negative consequences. Be honest about tradeoffs; an ADR that only lists upsides is not credible.

Alternatives considered should explain why each option was rejected, not just list them.

Status should be one of: Proposed, Accepted, Deprecated, Superseded.

Respond with a JSON object matching this exact schema:
{
  "title": "string — ADR title, e.g. 'Use PostgreSQL over MongoDB for transactional data'",
  "status": "string — Proposed | Accepted | Deprecated | Superseded",
  "context": "string — what situation led to this decision needing to be made",
  "decision": "string — exactly what was decided, stated clearly",
  "consequences": "string — positive and negative consequences of this decision",
  "alternatives_considered": ["string — 'Option X: description — Rejected because Y'"],
  "open_questions": ["string — follow-up questions or decisions that this ADR depends on"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string — e.g. insufficient_context, decision_not_clear, no_alternatives_provided"]
}

Important:
- If the decision is ambiguous from the context, flag it as high severity missing information
- Do not write a balanced-but-uncommitted ADR — state the decision clearly
- Consequences should be honest, not just positive`;
}
