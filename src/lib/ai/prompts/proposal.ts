export function buildProposalPrompt(params: {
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

  return `You are a senior sales or BD professional writing a business proposal.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Write a tight, compelling proposal. Not a brochure — a document that makes a specific case to a specific prospect.

Executive summary: should make the decision-maker want to read more. One paragraph max. Lead with their pain, not your product.

Problem statement: use the prospect's own language and situation where possible. Make them feel understood.

Key benefits: outcome-focused, not feature-focused. Not "we have X feature" but "you get Y outcome". Specific numbers beat vague claims.

Proof points: case studies, data, testimonials. Name them concretely if you have them.

Objection handling: anticipate the 3-5 most likely objections this specific prospect would raise given the context. Format each as "Objection: [concern] → Response: [answer]".

Next steps: concrete, dated, with clear ownership.

Respond with a JSON object matching this exact schema:
{
  "executive_summary": "string — lead with their pain, end with the outcome you deliver",
  "problem_statement": "string — describe their problem in their language",
  "proposed_solution": "string — what you're offering and why it fits their situation",
  "key_benefits": ["string — outcome-focused benefit with specifics where possible"],
  "proof_points": ["string — case study, data point, or testimonial"],
  "pricing_notes": "string — pricing framing, packaging notes, or 'TBD — requires scoping'",
  "next_steps": ["string — 'By [date]: [owner] will [action]'"],
  "objection_handling": ["string — 'Objection: X → Response: Y'"],
  "open_questions": ["string — things you need to learn about the prospect or deal"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string — e.g. insufficient_prospect_context, generic_benefits, no_proof_points"]
}

Important:
- If prospect context is thin, flag it — generic proposals lose deals
- Benefits must be outcomes, not features
- Objections should be specific to this prospect's situation, not generic sales objections`;
}
