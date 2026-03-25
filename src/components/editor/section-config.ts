import { TaskType } from "@/lib/types/enums";

export interface SectionConfig {
  key: string;
  label: string;
  type: "text" | "list" | "nested_list" | "ticket_list";
}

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

export const SECTION_CONFIGS: Record<string, SectionConfig[]> = {
  [TaskType.WRITE_PRD]: PRD_SECTIONS,
  [TaskType.REVIEW_FLOW]: REVIEW_FLOW_SECTIONS,
  [TaskType.EDGE_CASES]: EDGE_CASES_SECTIONS,
  [TaskType.BREAK_INTO_TICKETS]: TICKETS_SECTIONS,
};
