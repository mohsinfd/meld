"use client";

import { useMemo } from "react";
import type { Task } from "@/lib/types/domain";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { ArtifactEditor } from "@/components/editor/artifact-editor";
import { SectionSkeleton } from "@/components/editor/section-skeleton";
import { TASK_TYPE_LABELS } from "@/lib/types/enums";
import { SECTION_CONFIGS } from "@/components/editor/section-config";
import type { SectionConfig } from "@/components/editor/section-config";

interface CenterPaneProps {
  task: Task;
  activeBranchId: string | null;
  isGenerating: boolean;
  partialPayload: Record<string, unknown> | null;
}

export function CenterPane({
  task,
  activeBranchId,
  isGenerating,
  partialPayload,
}: CenterPaneProps) {
  const allArtifacts = useArtifactStore((s) => s.artifacts);
  const allVersions = useArtifactStore((s) => s.versions);

  const artifact = useMemo(
    () => allArtifacts.find((a) => a.task_id === task.id),
    [allArtifacts, task.id]
  );

  const currentVersion = useMemo(
    () =>
      artifact?.current_version_id
        ? allVersions.find((v) => v.id === artifact.current_version_id)
        : undefined,
    [allVersions, artifact?.current_version_id]
  );

  const sections = SECTION_CONFIGS[task.task_type] || [];

  // Generating: show progressive sections — filled slots + skeletons for the rest
  if (isGenerating) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <p className="text-xs text-muted-foreground">
            Generating {TASK_TYPE_LABELS[task.task_type]}...
          </p>
          {sections.map((section) => {
            const arrived = partialPayload?.[section.key];
            if (arrived !== undefined) {
              return (
                <ArrivedSection key={section.key} section={section} value={arrived} />
              );
            }
            return <SectionSkeleton key={section.key} label={section.label} />;
          })}
        </div>
      </div>
    );
  }

  if (!currentVersion) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground">No artifact yet.</p>
          <p className="text-xs text-muted-foreground">
            Click{" "}
            <span className="font-medium text-foreground">Generate</span> in the
            right panel to create your{" "}
            {TASK_TYPE_LABELS[task.task_type].toLowerCase()}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <ArtifactEditor
        task={task}
        version={currentVersion}
        activeBranchId={activeBranchId}
      />
    </div>
  );
}

// Read-only section render for in-progress generation.
// Shows content as soon as a section arrives — before the full document is committed.
function ArrivedSection({
  section,
  value,
}: {
  section: SectionConfig;
  value: unknown;
}) {
  return (
    <div className="space-y-2 animate-in fade-in duration-300">
      <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
        {section.label}
      </h3>
      <div className="text-sm">{renderValue(section.type, value)}</div>
    </div>
  );
}

function renderValue(type: SectionConfig["type"], value: unknown) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return <span className="text-muted-foreground italic text-xs">—</span>;
  }

  if (type === "text") {
    return <p className="whitespace-pre-wrap text-sm">{String(value)}</p>;
  }

  if (type === "list") {
    const items = Array.isArray(value) ? value : [];
    return (
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm">
            <span className="text-muted-foreground shrink-0">•</span>
            <span>{String(item)}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (type === "nested_list") {
    const cats = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-2">
        {cats.map((cat, i) => {
          const c = cat as { name: string; cases: string[] };
          return (
            <div key={i}>
              <p className="text-xs font-medium mb-0.5">{c.name}</p>
              <ul className="space-y-0.5 pl-3">
                {(c.cases || []).map((item, j) => (
                  <li key={j} className="flex gap-2 text-sm">
                    <span className="text-muted-foreground shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "ticket_list") {
    const tickets = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-3">
        {tickets.map((t, i) => {
          const ticket = t as { title: string; description: string; priority: string };
          return (
            <div key={i} className="border rounded-md p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{ticket.title}</span>
                {ticket.priority && (
                  <span className="text-[10px] text-muted-foreground">{ticket.priority}</span>
                )}
              </div>
              {ticket.description && (
                <p className="text-xs text-muted-foreground mt-1">{ticket.description}</p>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return <p className="text-sm text-muted-foreground">{JSON.stringify(value)}</p>;
}
