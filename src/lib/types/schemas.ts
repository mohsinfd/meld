import { z } from "zod";

// Shared fields present in every generation output
const trustFields = {
  assumptions: z.array(
    z.object({
      text: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    })
  ),
  missing_information: z.array(
    z.object({
      text: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    })
  ),
  quality_flags: z.array(z.string()).optional().default([]),
};

// ─── Product ──────────────────────────────────────────────────────────────────

export const PRDSchema = z.object({
  title: z.string(),
  summary: z.string(),
  problem_statement: z.string(),
  goals: z.array(z.string()),
  non_goals: z.array(z.string()),
  target_user: z.string(),
  user_stories: z.array(z.string()),
  requirements: z.array(z.string()),
  edge_cases: z.array(z.string()),
  analytics: z.array(z.string()),
  dependencies: z.array(z.string()),
  rollout_considerations: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type PRDOutput = z.infer<typeof PRDSchema>;

export const ReviewFlowSchema = z.object({
  summary: z.string(),
  ux_issues: z.array(z.string()),
  business_issues: z.array(z.string()),
  technical_ambiguities: z.array(z.string()),
  copy_issues: z.array(z.string()),
  suggested_improvements: z.array(z.string()),
  revised_flow: z.string(),
  open_risks: z.array(z.string()),
  ...trustFields,
});
export type ReviewFlowOutput = z.infer<typeof ReviewFlowSchema>;

export const EdgeCasesSchema = z.object({
  assumptions_about_primary_flow: z.array(z.string()),
  categories: z.array(
    z.object({
      name: z.string(),
      cases: z.array(z.string()),
    })
  ),
  empty_states: z.array(z.string()),
  error_states: z.array(z.string()),
  validation_issues: z.array(z.string()),
  permission_issues: z.array(z.string()),
  operational_risks: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type EdgeCasesOutput = z.infer<typeof EdgeCasesSchema>;

export const TicketSchema = z.object({
  title: z.string(),
  description: z.string(),
  acceptance_criteria: z.array(z.string()),
  dependencies: z.array(z.string()),
  priority: z.enum(["high", "medium", "low"]),
  open_questions: z.array(z.string()),
});
export type TicketOutput = z.infer<typeof TicketSchema>;

export const TicketsSchema = z.object({
  epic_summary: z.string(),
  tickets: z.array(TicketSchema),
  suggested_order: z.array(z.string()),
  ...trustFields,
});
export type TicketsOutput = z.infer<typeof TicketsSchema>;

// ─── Engineering ──────────────────────────────────────────────────────────────

export const TechSpecSchema = z.object({
  title: z.string(),
  overview: z.string(),
  problem: z.string(),
  proposed_solution: z.string(),
  technical_approach: z.string(),
  api_design: z.array(z.string()),
  data_model: z.array(z.string()),
  dependencies: z.array(z.string()),
  risks: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type TechSpecOutput = z.infer<typeof TechSpecSchema>;

export const ADRSchema = z.object({
  title: z.string(),
  status: z.string(),
  context: z.string(),
  decision: z.string(),
  consequences: z.string(),
  alternatives_considered: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type ADROutput = z.infer<typeof ADRSchema>;

export const PostMortemSchema = z.object({
  incident_summary: z.string(),
  timeline: z.array(z.string()),
  root_cause: z.string(),
  contributing_factors: z.array(z.string()),
  impact: z.string(),
  immediate_actions: z.array(z.string()),
  long_term_fixes: z.array(z.string()),
  lessons_learned: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type PostMortemOutput = z.infer<typeof PostMortemSchema>;

// ─── Sales ────────────────────────────────────────────────────────────────────

export const ProposalSchema = z.object({
  executive_summary: z.string(),
  problem_statement: z.string(),
  proposed_solution: z.string(),
  key_benefits: z.array(z.string()),
  proof_points: z.array(z.string()),
  pricing_notes: z.string(),
  next_steps: z.array(z.string()),
  objection_handling: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type ProposalOutput = z.infer<typeof ProposalSchema>;

export const BattleCardSchema = z.object({
  competitor_summary: z.string(),
  our_strengths: z.array(z.string()),
  their_strengths: z.array(z.string()),
  their_weaknesses: z.array(z.string()),
  win_themes: z.array(z.string()),
  trap_questions: z.array(z.string()),
  deal_signals: z.array(z.string()),
  open_questions: z.array(z.string()),
  ...trustFields,
});
export type BattleCardOutput = z.infer<typeof BattleCardSchema>;

// ─── Schema registry ──────────────────────────────────────────────────────────

export const OUTPUT_SCHEMAS = {
  write_prd: PRDSchema,
  review_flow: ReviewFlowSchema,
  edge_cases: EdgeCasesSchema,
  break_into_tickets: TicketsSchema,
  write_tech_spec: TechSpecSchema,
  write_adr: ADRSchema,
  write_post_mortem: PostMortemSchema,
  write_proposal: ProposalSchema,
  build_battle_card: BattleCardSchema,
} as const;
