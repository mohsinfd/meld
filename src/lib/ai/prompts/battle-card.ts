export function buildBattleCardPrompt(params: {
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

  return `You are a senior sales strategist building a competitive battle card.

## Objective
${params.objective}

## Constraints
${constraintsBlock}

## Context
${contextBlock}

## Instructions
Build an honest, actionable battle card. Sales reps will use this live in deals. Generic content is useless and erodes credibility.

Be honest about competitor strengths — a battle card that pretends the competitor has no strengths will get reps killed in the field when prospects push back.

Trap questions are your most valuable output: these are questions that, when asked, make the prospect realize the competitor has a problem they hadn't considered. They should be specific enough to create a moment of doubt, not generic ("what's your uptime?").

Win themes are specific positioning statements, not platitudes. Not "we're more reliable" but "our 99.99% SLA with automatic failover means you don't lose transactions when their servers go down — which happens 3-4x a year based on their status page."

Deal signals should tell reps when this deal is winnable vs. when to walk away.

Respond with a JSON object matching this exact schema:
{
  "competitor_summary": "string — who they are, their market position, target customer, pricing model",
  "our_strengths": ["string — specific competitive advantage vs. this competitor"],
  "their_strengths": ["string — be honest: what do they do better than us?"],
  "their_weaknesses": ["string — specific exploitable weakness with evidence"],
  "win_themes": ["string — specific positioning statement with supporting evidence"],
  "trap_questions": ["string — question that exposes a competitor weakness when asked in a demo/call"],
  "deal_signals": ["string — 'Good signal: X' or 'Bad signal: Y — consider walking away'"],
  "open_questions": ["string — things you need to know to make this more specific"],
  "assumptions": [{"text": "string", "severity": "low|medium|high"}],
  "missing_information": [{"text": "string", "severity": "low|medium|high"}],
  "quality_flags": ["string — e.g. insufficient_competitor_context, generic_win_themes, no_differentiators"]
}

Important:
- Trap questions must be specific enough to create a real moment of doubt
- Win themes need evidence, not just claims
- If competitor context is thin, flag it — a battle card without competitor intel is guesswork`;
}
