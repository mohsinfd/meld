// ─── Verticals ────────────────────────────────────────────────────────────────

export const Vertical = {
  PRODUCT: "product",
  ENGINEERING: "engineering",
  SALES: "sales",
} as const;
export type Vertical = (typeof Vertical)[keyof typeof Vertical];

export const VERTICAL_LABELS: Record<Vertical, string> = {
  [Vertical.PRODUCT]: "Product",
  [Vertical.ENGINEERING]: "Engineering",
  [Vertical.SALES]: "Sales",
};

// ─── Task Types ───────────────────────────────────────────────────────────────

export const TaskType = {
  // Product
  WRITE_PRD: "write_prd",
  REVIEW_FLOW: "review_flow",
  EDGE_CASES: "edge_cases",
  BREAK_INTO_TICKETS: "break_into_tickets",
  // Engineering
  WRITE_TECH_SPEC: "write_tech_spec",
  WRITE_ADR: "write_adr",
  WRITE_POST_MORTEM: "write_post_mortem",
  // Sales
  WRITE_PROPOSAL: "write_proposal",
  BUILD_BATTLE_CARD: "build_battle_card",
} as const;
export type TaskType = (typeof TaskType)[keyof typeof TaskType];

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  [TaskType.WRITE_PRD]: "Write PRD",
  [TaskType.REVIEW_FLOW]: "Review Flow",
  [TaskType.EDGE_CASES]: "Generate Edge Cases",
  [TaskType.BREAK_INTO_TICKETS]: "Break into Tickets",
  [TaskType.WRITE_TECH_SPEC]: "Write Tech Spec",
  [TaskType.WRITE_ADR]: "Write ADR",
  [TaskType.WRITE_POST_MORTEM]: "Write Post-Mortem",
  [TaskType.WRITE_PROPOSAL]: "Write Proposal",
  [TaskType.BUILD_BATTLE_CARD]: "Build Battle Card",
};

export const TASK_TYPE_DESCRIPTIONS: Record<TaskType, string> = {
  [TaskType.WRITE_PRD]: "Generate a structured product requirements document from your context and objective.",
  [TaskType.REVIEW_FLOW]: "Get a structured critique of a user flow, feature, or product design.",
  [TaskType.EDGE_CASES]: "Surface edge cases, error states, and validation gaps for a feature.",
  [TaskType.BREAK_INTO_TICKETS]: "Break a feature or initiative into implementation tickets.",
  [TaskType.WRITE_TECH_SPEC]: "Write a detailed technical specification covering approach, API design, and data model.",
  [TaskType.WRITE_ADR]: "Document a significant architecture decision, its context, and consequences.",
  [TaskType.WRITE_POST_MORTEM]: "Write a blameless post-mortem with root cause, timeline, and long-term fixes.",
  [TaskType.WRITE_PROPOSAL]: "Write a compelling sales or BD proposal with benefits, proof points, and next steps.",
  [TaskType.BUILD_BATTLE_CARD]: "Build a competitive battle card with win themes, trap questions, and deal signals.",
};

export const TASK_TYPE_VERTICAL: Record<TaskType, Vertical> = {
  [TaskType.WRITE_PRD]: Vertical.PRODUCT,
  [TaskType.REVIEW_FLOW]: Vertical.PRODUCT,
  [TaskType.EDGE_CASES]: Vertical.PRODUCT,
  [TaskType.BREAK_INTO_TICKETS]: Vertical.PRODUCT,
  [TaskType.WRITE_TECH_SPEC]: Vertical.ENGINEERING,
  [TaskType.WRITE_ADR]: Vertical.ENGINEERING,
  [TaskType.WRITE_POST_MORTEM]: Vertical.ENGINEERING,
  [TaskType.WRITE_PROPOSAL]: Vertical.SALES,
  [TaskType.BUILD_BATTLE_CARD]: Vertical.SALES,
};

// ─── Task Status ──────────────────────────────────────────────────────────────

export const TaskStatus = {
  DRAFT: "draft",
  GENERATING: "generating",
  COMPLETED: "completed",
  ERROR: "error",
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

// ─── Context ──────────────────────────────────────────────────────────────────

export const ContextItemType = {
  NOTE: "note",
  TEXT: "text",
  IMAGE: "image",
  FILE: "file",
  URL: "url",
  CODE_SNIPPET: "code_snippet",
} as const;
export type ContextItemType = (typeof ContextItemType)[keyof typeof ContextItemType];

export const ContextItemRole = {
  GOAL: "goal",
  CONSTRAINT: "constraint",
  REFERENCE: "reference",
  INPUT: "input",
  EXAMPLE: "example",
  SOURCE_OF_TRUTH: "source_of_truth",
} as const;
export type ContextItemRole = (typeof ContextItemRole)[keyof typeof ContextItemRole];

export const CONTEXT_ROLE_LABELS: Record<ContextItemRole, string> = {
  [ContextItemRole.GOAL]: "Goals",
  [ContextItemRole.CONSTRAINT]: "Constraints",
  [ContextItemRole.REFERENCE]: "References",
  [ContextItemRole.INPUT]: "Inputs",
  [ContextItemRole.EXAMPLE]: "Examples",
  [ContextItemRole.SOURCE_OF_TRUTH]: "Sources of Truth",
};

export const CONTEXT_ROLE_DESCRIPTIONS: Record<ContextItemRole, string> = {
  [ContextItemRole.GOAL]: "What you're trying to achieve",
  [ContextItemRole.CONSTRAINT]: "Rules or limits (e.g. \"must use React\", \"ship by Friday\")",
  [ContextItemRole.REFERENCE]: "Background info, docs, prior art",
  [ContextItemRole.INPUT]: "The main thing being worked on (a flow, spec, feature)",
  [ContextItemRole.EXAMPLE]: "Something to model the output after",
  [ContextItemRole.SOURCE_OF_TRUTH]: "The authoritative document for this work",
};

// ─── Severity ─────────────────────────────────────────────────────────────────

export const Severity = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;
export type Severity = (typeof Severity)[keyof typeof Severity];
