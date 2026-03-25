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

// Write PRD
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

// Review Flow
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

// Edge Cases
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

// Break into Tickets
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

// Map task types to schemas
export const OUTPUT_SCHEMAS = {
  write_prd: PRDSchema,
  review_flow: ReviewFlowSchema,
  edge_cases: EdgeCasesSchema,
  break_into_tickets: TicketsSchema,
} as const;
