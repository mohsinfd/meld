import type {
  TaskType,
  TaskStatus,
  ContextItemType,
  ContextItemRole,
  Severity,
} from "./enums";

export interface Task {
  id: string;
  title: string;
  task_type: TaskType;
  objective: string;
  constraints: string[];
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface ContextItem {
  id: string;
  task_id: string;
  type: ContextItemType;
  role: ContextItemRole;
  label: string;
  content: string;
  file_url?: string;
  is_active: boolean;
  priority?: number;
  created_at: string;
}

export interface Artifact {
  id: string;
  task_id: string;
  artifact_type: TaskType;
  current_version_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArtifactVersion {
  id: string;
  artifact_id: string;
  branch_id: string;
  parent_version_id: string | null;
  title: string;
  task_type: TaskType;
  structured_payload: Record<string, unknown>;
  content_json: unknown;
  content_markdown: string;
  generation_summary?: string;
  created_by: "ai" | "user";
  created_at: string;
}

export interface Branch {
  id: string;
  task_id: string;
  name: string;
  source_version_id: string | null;
  is_primary: boolean;
  created_at: string;
}

export interface Assumption {
  id: string;
  task_id: string;
  artifact_version_id: string;
  text: string;
  severity: Severity;
  type: string;
  created_at: string;
}

export interface MissingInfo {
  id: string;
  task_id: string;
  artifact_version_id: string;
  text: string;
  severity: Severity;
  created_at: string;
}

export interface GenerationRun {
  id: string;
  task_id: string;
  artifact_id: string;
  branch_id: string;
  provider: string;
  model: string;
  task_template: string;
  active_context_ids: string[];
  active_constraint_ids?: string[];
  used_context_summary?: string;
  quality_flags: string[];
  status: "pending" | "running" | "completed" | "failed";
  input_summary: string;
  output_version_id: string | null;
  started_at: string;
  completed_at: string | null;
}
