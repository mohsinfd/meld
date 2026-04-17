import { TaskType } from "@/lib/types/enums";

export interface SectionConfig {
  key: string;
  label: string;
  type: "text" | "list" | "nested_list" | "ticket_list";
}

// ─── Product ──────────────────────────────────────────────────────────────────

const PRD_SECTIONS: SectionConfig[] = [
  { key: "title", label: "Title", type: "text" },
  { key: "summary", label: "Summary", type: "text" },
  { key: "problem_statement", label: "Problem Statement", type: "text" },
  { key: "goals", label: "Goals", type: "list" },
  { key: "non_goals", label: "Non-Goals", type: "list" },
  { key: "target_user", label: "Target User", type: "text" },
  { key: "user_stories", label: "User Stories", type: "list" },
  { key: "requirements", label: "Requirements", type: "list" },
  { key: "edge_cases", label: "Edge Cases", type: "list" },
  { key: "analytics", label: "Analytics & Instrumentation", type: "list" },
  { key: "dependencies", label: "Dependencies", type: "list" },
  { key: "rollout_considerations", label: "Rollout Considerations", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

const REVIEW_FLOW_SECTIONS: SectionConfig[] = [
  { key: "summary", label: "Summary", type: "text" },
  { key: "ux_issues", label: "UX Issues", type: "list" },
  { key: "business_issues", label: "Business Issues", type: "list" },
  { key: "technical_ambiguities", label: "Technical Ambiguities", type: "list" },
  { key: "copy_issues", label: "Copy Issues", type: "list" },
  { key: "suggested_improvements", label: "Suggested Improvements", type: "list" },
  { key: "revised_flow", label: "Revised Flow", type: "text" },
  { key: "open_risks", label: "Open Risks", type: "list" },
];

const EDGE_CASES_SECTIONS: SectionConfig[] = [
  { key: "assumptions_about_primary_flow", label: "Primary Flow Assumptions", type: "list" },
  { key: "categories", label: "Edge Case Categories", type: "nested_list" },
  { key: "empty_states", label: "Empty States", type: "list" },
  { key: "error_states", label: "Error States", type: "list" },
  { key: "validation_issues", label: "Validation Issues", type: "list" },
  { key: "permission_issues", label: "Permission Issues", type: "list" },
  { key: "operational_risks", label: "Operational Risks", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

const TICKETS_SECTIONS: SectionConfig[] = [
  { key: "epic_summary", label: "Epic Summary", type: "text" },
  { key: "tickets", label: "Tickets", type: "ticket_list" },
  { key: "suggested_order", label: "Suggested Implementation Order", type: "list" },
];

// ─── Engineering ──────────────────────────────────────────────────────────────

const TECH_SPEC_SECTIONS: SectionConfig[] = [
  { key: "title", label: "Title", type: "text" },
  { key: "overview", label: "Overview", type: "text" },
  { key: "problem", label: "Problem", type: "text" },
  { key: "proposed_solution", label: "Proposed Solution", type: "text" },
  { key: "technical_approach", label: "Technical Approach", type: "text" },
  { key: "api_design", label: "API Design", type: "list" },
  { key: "data_model", label: "Data Model", type: "list" },
  { key: "dependencies", label: "Dependencies", type: "list" },
  { key: "risks", label: "Risks", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

const ADR_SECTIONS: SectionConfig[] = [
  { key: "title", label: "Decision", type: "text" },
  { key: "status", label: "Status", type: "text" },
  { key: "context", label: "Context", type: "text" },
  { key: "decision", label: "Decision", type: "text" },
  { key: "consequences", label: "Consequences", type: "text" },
  { key: "alternatives_considered", label: "Alternatives Considered", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

const POST_MORTEM_SECTIONS: SectionConfig[] = [
  { key: "incident_summary", label: "Incident Summary", type: "text" },
  { key: "timeline", label: "Timeline", type: "list" },
  { key: "root_cause", label: "Root Cause", type: "text" },
  { key: "contributing_factors", label: "Contributing Factors", type: "list" },
  { key: "impact", label: "Impact", type: "text" },
  { key: "immediate_actions", label: "Immediate Actions Taken", type: "list" },
  { key: "long_term_fixes", label: "Long-Term Fixes", type: "list" },
  { key: "lessons_learned", label: "Lessons Learned", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

// ─── Sales ────────────────────────────────────────────────────────────────────

const PROPOSAL_SECTIONS: SectionConfig[] = [
  { key: "executive_summary", label: "Executive Summary", type: "text" },
  { key: "problem_statement", label: "Problem Statement", type: "text" },
  { key: "proposed_solution", label: "Proposed Solution", type: "text" },
  { key: "key_benefits", label: "Key Benefits", type: "list" },
  { key: "proof_points", label: "Proof Points", type: "list" },
  { key: "pricing_notes", label: "Pricing Notes", type: "text" },
  { key: "next_steps", label: "Next Steps", type: "list" },
  { key: "objection_handling", label: "Objection Handling", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

const BATTLE_CARD_SECTIONS: SectionConfig[] = [
  { key: "competitor_summary", label: "Competitor Overview", type: "text" },
  { key: "our_strengths", label: "Our Strengths vs. Them", type: "list" },
  { key: "their_strengths", label: "Their Strengths (be honest)", type: "list" },
  { key: "their_weaknesses", label: "Their Weaknesses", type: "list" },
  { key: "win_themes", label: "Win Themes", type: "list" },
  { key: "trap_questions", label: "Trap Questions", type: "list" },
  { key: "deal_signals", label: "Deal Signals", type: "list" },
  { key: "open_questions", label: "Open Questions", type: "list" },
];

// ─── Registry ─────────────────────────────────────────────────────────────────

export const SECTION_CONFIGS: Record<string, SectionConfig[]> = {
  [TaskType.WRITE_PRD]: PRD_SECTIONS,
  [TaskType.REVIEW_FLOW]: REVIEW_FLOW_SECTIONS,
  [TaskType.EDGE_CASES]: EDGE_CASES_SECTIONS,
  [TaskType.BREAK_INTO_TICKETS]: TICKETS_SECTIONS,
  [TaskType.WRITE_TECH_SPEC]: TECH_SPEC_SECTIONS,
  [TaskType.WRITE_ADR]: ADR_SECTIONS,
  [TaskType.WRITE_POST_MORTEM]: POST_MORTEM_SECTIONS,
  [TaskType.WRITE_PROPOSAL]: PROPOSAL_SECTIONS,
  [TaskType.BUILD_BATTLE_CARD]: BATTLE_CARD_SECTIONS,
};
