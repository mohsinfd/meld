"use client";

import { useState, useMemo } from "react";
import type { Task } from "@/lib/types/domain";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { useContextStore } from "@/lib/store/context-store";
import { useTaskStore } from "@/lib/store/task-store";
import { TaskStatus, ContextItemRole } from "@/lib/types/enums";
import { payloadToMarkdown } from "@/components/editor/artifact-editor";
import { SECTION_CONFIGS } from "@/components/editor/section-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface RightRailProps {
  task: Task;
  activeBranchId: string | null;
  isGenerating: boolean;
  onGenerateStart: () => void;
  onGenerateEnd: () => void;
  onPartialPayload: (payload: Record<string, unknown>) => void;
  onBranchChange: (branchId: string) => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  high: "text-red-400",
  medium: "text-yellow-400",
  low: "text-muted-foreground",
};

export function RightRail({
  task,
  activeBranchId,
  isGenerating,
  onGenerateStart,
  onGenerateEnd,
  onPartialPayload,
  onBranchChange,
}: RightRailProps) {
  // Select raw arrays — stable references
  const allArtifacts = useArtifactStore((s) => s.artifacts);
  const allVersions = useArtifactStore((s) => s.versions);
  const allAssumptions = useArtifactStore((s) => s.assumptions);
  const allMissingInfo = useArtifactStore((s) => s.missingInfo);
  const allRuns = useArtifactStore((s) => s.generationRuns);
  const allContextItems = useContextStore((s) => s.items);

  // Actions (functions are stable references from zustand)
  const createArtifact = useArtifactStore((s) => s.createArtifact);
  const createVersion = useArtifactStore((s) => s.createVersion);
  const createBranch = useArtifactStore((s) => s.createBranch);
  const setAssumptions = useArtifactStore((s) => s.setAssumptions);
  const setMissingInfo = useArtifactStore((s) => s.setMissingInfo);
  const createGenerationRun = useArtifactStore((s) => s.createGenerationRun);
  const updateGenerationRun = useArtifactStore((s) => s.updateGenerationRun);
  const updateTask = useTaskStore((s) => s.updateTask);

  const [error, setError] = useState<string | null>(null);
  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState("");

  // Derive from raw arrays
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

  const assumptions = useMemo(
    () =>
      currentVersion
        ? allAssumptions.filter((a) => a.artifact_version_id === currentVersion.id)
        : [],
    [allAssumptions, currentVersion?.id]
  );

  const missingInfo = useMemo(
    () =>
      currentVersion
        ? allMissingInfo.filter((m) => m.artifact_version_id === currentVersion.id)
        : [],
    [allMissingInfo, currentVersion?.id]
  );

  const activeContextItems = useMemo(
    () => allContextItems.filter((i) => i.task_id === task.id && i.is_active),
    [allContextItems, task.id]
  );

  const latestRun = useMemo(() => {
    return allRuns
      .filter((r) => r.task_id === task.id && r.status === "completed")
      .sort(
        (a, b) =>
          new Date(b.completed_at || 0).getTime() -
          new Date(a.completed_at || 0).getTime()
      )[0];
  }, [allRuns, task.id]);

  const handleGenerate = async () => {
    if (!activeBranchId) return;
    setError(null);
    onGenerateStart();
    updateTask(task.id, { status: TaskStatus.GENERATING });

    let art = artifact;
    if (!art) {
      art = createArtifact(task.id, task.task_type);
    }

    const run = createGenerationRun({
      task_id: task.id,
      artifact_id: art.id,
      branch_id: activeBranchId,
      provider: "openai",
      model: "gpt-4o",
      task_template: task.task_type,
      active_context_ids: activeContextItems.map((c) => c.id),
      quality_flags: [],
      status: "running",
      input_summary: task.objective,
      output_version_id: null,
      started_at: new Date().toISOString(),
      completed_at: null,
    });

    try {
      // Constraints always derived live from active context items — never stale task.constraints.
      const activeConstraints = activeContextItems
        .filter((c) => c.role === ContextItemRole.CONSTRAINT)
        .map((c) => c.content);

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task_type: task.task_type,
          objective: task.objective,
          constraints: activeConstraints,
          context_items: activeContextItems.map((c) => ({
            label: c.label,
            role: c.role,
            content: c.content,
          })),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Generation failed (${response.status})`);
      }

      if (!response.body) throw new Error("No response body");

      // Consume the SSE stream. Sections arrive individually; done event has the full payload.
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let partialAccumulator: Record<string, unknown> = {};

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          let event: Record<string, unknown>;
          try {
            event = JSON.parse(line.slice(6));
          } catch {
            continue;
          }

          if (event.type === "section") {
            // A section has completed — update the partial payload for progressive rendering
            partialAccumulator = {
              ...partialAccumulator,
              [event.key as string]: event.value,
            };
            onPartialPayload({ ...partialAccumulator });
          } else if (event.type === "error") {
            throw new Error((event.error as string) || "Generation failed");
          } else if (event.type === "done") {
            // Full validated payload arrived — commit to store
            const data = event as {
              structured_payload: Record<string, unknown>;
              content_json: Record<string, unknown>;
              generation_summary: string;
              assumptions: { text: string; severity: string }[];
              missing_information: { text: string; severity: string }[];
              quality_flags: string[];
            };

            const sections = SECTION_CONFIGS[task.task_type] || [];
            const version = createVersion({
              artifact_id: art.id,
              branch_id: activeBranchId,
              parent_version_id: currentVersion?.id ?? null,
              title: (data.structured_payload.title as string) || `v${currentVersion ? 2 : 1}`,
              task_type: task.task_type,
              structured_payload: data.structured_payload,
              content_json: data.content_json,
              content_markdown: payloadToMarkdown(data.structured_payload, sections),
              generation_summary: data.generation_summary,
              created_by: "ai",
            });

            if (data.assumptions?.length) {
              setAssumptions(task.id, version.id, data.assumptions);
            }
            if (data.missing_information?.length) {
              setMissingInfo(task.id, version.id, data.missing_information);
            }

            updateGenerationRun(run.id, {
              status: "completed",
              output_version_id: version.id,
              quality_flags: data.quality_flags || [],
              completed_at: new Date().toISOString(),
            });

            updateTask(task.id, { status: TaskStatus.COMPLETED });
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed";
      setError(message);
      updateGenerationRun(run.id, {
        status: "failed",
        completed_at: new Date().toISOString(),
      });
      updateTask(task.id, { status: TaskStatus.ERROR });
    } finally {
      onGenerateEnd();
    }
  };

  const handleCreateBranch = () => {
    if (!newBranchName.trim()) return;
    const branch = createBranch({
      task_id: task.id,
      name: newBranchName.trim(),
      source_version_id: currentVersion?.id ?? null,
    });
    setNewBranchName("");
    setBranchDialogOpen(false);
    onBranchChange(branch.id);
  };

  return (
    <div className="w-[300px] border-l border-border flex flex-col shrink-0">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-5">
          {/* Generate */}
          <div className="space-y-2">
            <Button
              className="w-full"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating
                ? "Generating..."
                : currentVersion
                  ? "Regenerate"
                  : "Generate"}
            </Button>
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}
          </div>

          <Separator />

          {/* Quality Flags */}
          {latestRun && latestRun.quality_flags.length > 0 && (
            <>
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                  Quality Flags
                </span>
                {latestRun.quality_flags.map((flag, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-xs"
                  >
                    <span className="text-yellow-400 shrink-0 mt-0.5">!</span>
                    <span className="text-muted-foreground">
                      {flag.replace(/_/g, " ")}
                    </span>
                  </div>
                ))}
              </div>
              <Separator />
            </>
          )}

          {/* Assumptions */}
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Assumptions
            </span>
            {assumptions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                {currentVersion ? "None surfaced." : "Generate to see assumptions."}
              </p>
            ) : (
              assumptions.map((a) => (
                <div key={a.id} className="flex items-start gap-2 text-xs">
                  <span className={`shrink-0 mt-0.5 ${SEVERITY_COLORS[a.severity]}`}>
                    {a.severity === "high" ? "!!" : a.severity === "medium" ? "!" : "·"}
                  </span>
                  <span>{a.text}</span>
                </div>
              ))
            )}
          </div>

          <Separator />

          {/* Missing Info */}
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Missing Information
            </span>
            {missingInfo.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                {currentVersion ? "Nothing flagged." : "Generate to see gaps."}
              </p>
            ) : (
              missingInfo.map((m) => (
                <div key={m.id} className="flex items-start gap-2 text-xs">
                  <span className={`shrink-0 mt-0.5 ${SEVERITY_COLORS[m.severity]}`}>
                    ?
                  </span>
                  <span>{m.text}</span>
                </div>
              ))
            )}
          </div>

          <Separator />

          {/* Branch Controls */}
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Branch Controls
            </span>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setBranchDialogOpen(true)}
            >
              Create Branch
            </Button>
            {currentVersion && (
              <a
                href={`/tasks/${task.id}/compare`}
                className="block"
              >
                <Button variant="outline" size="sm" className="w-full">
                  Compare Branches
                </Button>
              </a>
            )}
          </div>
        </div>
      </ScrollArea>

      <Dialog open={branchDialogOpen} onOpenChange={setBranchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Branch</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Branch name"
            value={newBranchName}
            onChange={(e) => setNewBranchName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateBranch()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setBranchDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateBranch} disabled={!newBranchName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
