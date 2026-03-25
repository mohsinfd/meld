"use client";

import { useMemo } from "react";
import type { Task } from "@/lib/types/domain";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { ArtifactEditor } from "@/components/editor/artifact-editor";
import { SectionSkeleton } from "@/components/editor/section-skeleton";
import { TASK_TYPE_LABELS } from "@/lib/types/enums";
import { SECTION_CONFIGS } from "@/components/editor/section-config";

interface CenterPaneProps {
  task: Task;
  activeBranchId: string | null;
  isGenerating: boolean;
}

export function CenterPane({ task, activeBranchId, isGenerating }: CenterPaneProps) {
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

  if (isGenerating) {
    const sections = SECTION_CONFIGS[task.task_type] || [];
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-4">
          <p className="text-xs text-muted-foreground">
            Generating {TASK_TYPE_LABELS[task.task_type]}...
          </p>
          {sections.map((section) => (
            <SectionSkeleton key={section.key} label={section.label} />
          ))}
        </div>
      </div>
    );
  }

  if (!currentVersion) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            No artifact yet.
          </p>
          <p className="text-xs text-muted-foreground">
            Click <span className="font-medium text-foreground">Generate</span> in
            the right panel to create your{" "}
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
