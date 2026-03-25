export const TaskType = {
  WRITE_PRD: "write_prd",
  REVIEW_FLOW: "review_flow",
  EDGE_CASES: "edge_cases",
  BREAK_INTO_TICKETS: "break_into_tickets",
} as const;
export type TaskType = (typeof TaskType)[keyof typeof TaskType];

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  [TaskType.WRITE_PRD]: "Write PRD",
  [TaskType.REVIEW_FLOW]: "Review Flow",
  [TaskType.EDGE_CASES]: "Generate Edge Cases",
  [TaskType.BREAK_INTO_TICKETS]: "Break into Tickets",
};

export const TASK_TYPE_DESCRIPTIONS: Record<TaskType, string> = {
  [TaskType.WRITE_PRD]: "Generate a structured product requirements document from your context and objective.",
  [TaskType.REVIEW_FLOW]: "Get a structured critique of a user flow, feature, or product design.",
  [TaskType.EDGE_CASES]: "Surface edge cases, error states, and validation gaps for a feature.",
  [TaskType.BREAK_INTO_TICKETS]: "Break a feature or initiative into implementation tickets.",
};

export const TaskStatus = {
  DRAFT: "draft",
  GENERATING: "generating",
  COMPLETED: "completed",
  ERROR: "error",
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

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

export const Severity = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;
export type Severity = (typeof Severity)[keyof typeof Severity];
