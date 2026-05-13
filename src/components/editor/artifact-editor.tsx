"use client";

import { useCallback, useMemo } from "react";
import type { Task, ArtifactVersion } from "@/lib/types/domain";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { SECTION_CONFIGS } from "./section-config";
import { SectionEditor } from "./section-editor";

interface ArtifactEditorProps {
  task: Task;
  version: ArtifactVersion;
  activeBranchId: string | null;
}

export function ArtifactEditor({ task, version, activeBranchId }: ArtifactEditorProps) {
  const createVersion = useArtifactStore((s) => s.createVersion);
  const allArtifacts = useArtifactStore((s) => s.artifacts);
  const artifact = useMemo(
    () => allArtifacts.find((a) => a.task_id === task.id),
    [allArtifacts, task.id]
  );
  const sections = useMemo(
    () => SECTION_CONFIGS[task.task_type] || [],
    [task.task_type]
  );

  const payload = version.structured_payload as Record<string, unknown>;

  const handleSave = useCallback(
    (updatedPayload: Record<string, unknown>) => {
      if (!artifact || !activeBranchId) return;

      // Convert to markdown
      const markdown = payloadToMarkdown(updatedPayload, sections);

      createVersion({
        artifact_id: artifact.id,
        branch_id: activeBranchId,
        parent_version_id: version.id,
        title: `Edit - ${new Date().toLocaleTimeString()}`,
        task_type: task.task_type,
        structured_payload: updatedPayload,
        content_json: updatedPayload,
        content_markdown: markdown,
        created_by: "user",
      });
    },
    [artifact, activeBranchId, version.id, task.task_type, createVersion, sections]
  );

  return (
    <div className="p-6">
      <div className="max-w-3xl mx-auto">
        <SectionEditor
          sections={sections}
          payload={payload}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}

function payloadToMarkdown(
  payload: Record<string, unknown>,
  sections: { key: string; label: string; type: string }[]
): string {
  const lines: string[] = [];
  for (const section of sections) {
    const value = payload[section.key];
    lines.push(`## ${section.label}\n`);
    if (section.type === "text") {
      lines.push(String(value || ""));
    } else if (section.type === "list") {
      const items = Array.isArray(value) ? value : [];
      for (const item of items) {
        lines.push(`- ${item}`);
      }
    } else if (section.type === "nested_list") {
      const categories = Array.isArray(value) ? value : [];
      for (const cat of categories) {
        const c = cat as { name: string; cases: string[] };
        lines.push(`### ${c.name}`);
        for (const item of c.cases || []) {
          lines.push(`- ${item}`);
        }
      }
    } else if (section.type === "ticket_list") {
      const tickets = Array.isArray(value) ? value : [];
      for (const t of tickets) {
        const ticket = t as {
          title: string;
          description: string;
          acceptance_criteria: string[];
          dependencies: string[];
          priority: string;
        };
        lines.push(`### ${ticket.title}`);
        lines.push(ticket.description);
        lines.push(`\n**Priority:** ${ticket.priority}`);
        if (ticket.acceptance_criteria?.length) {
          lines.push(`\n**Acceptance Criteria:**`);
          for (const ac of ticket.acceptance_criteria) {
            lines.push(`- ${ac}`);
          }
        }
        if (ticket.dependencies?.length) {
          lines.push(`\n**Dependencies:** ${ticket.dependencies.join(", ")}`);
        }
      }
    }
    lines.push("");
  }
  return lines.join("\n");
}
