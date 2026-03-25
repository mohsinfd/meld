"use client";

import { useMemo } from "react";
import type { Task } from "@/lib/types/domain";
import { useContextStore } from "@/lib/store/context-store";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { TASK_TYPE_LABELS, CONTEXT_ROLE_LABELS, ContextItemRole, ContextItemType } from "@/lib/types/enums";
import type { ContextItemRole as ContextItemRoleType } from "@/lib/types/enums";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { formatDistanceToNow } from "date-fns";

interface LeftRailProps {
  task: Task;
  activeBranchId: string | null;
  onBranchChange: (branchId: string) => void;
}

export function LeftRail({ task, activeBranchId, onBranchChange }: LeftRailProps) {
  // Select raw arrays from store — stable references
  const allContextItems = useContextStore((s) => s.items);
  const toggleActive = useContextStore((s) => s.toggleActive);
  const allBranches = useArtifactStore((s) => s.branches);
  const allVersions = useArtifactStore((s) => s.versions);
  const allArtifacts = useArtifactStore((s) => s.artifacts);
  const setCurrentVersion = useArtifactStore((s) => s.setCurrentVersion);

  // Derive filtered data in useMemo
  const contextItems = useMemo(
    () => allContextItems.filter((i) => i.task_id === task.id),
    [allContextItems, task.id]
  );

  const branches = useMemo(
    () => allBranches.filter((b) => b.task_id === task.id),
    [allBranches, task.id]
  );

  const versions = useMemo(
    () =>
      activeBranchId
        ? allVersions
            .filter((v) => v.branch_id === activeBranchId)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        : [],
    [allVersions, activeBranchId]
  );

  const artifact = useMemo(
    () => allArtifacts.find((a) => a.task_id === task.id),
    [allArtifacts, task.id]
  );

  // Group context items by role
  const grouped = useMemo(() => {
    return Object.values(ContextItemRole).reduce(
      (acc, role) => {
        const items = contextItems.filter((i) => i.role === role);
        if (items.length > 0) acc[role] = items;
        return acc;
      },
      {} as Record<ContextItemRoleType, typeof contextItems>
    );
  }, [contextItems]);

  return (
    <div className="w-[260px] border-r border-border flex flex-col shrink-0">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-5">
          {/* Task Metadata */}
          <div className="space-y-2">
            <Badge variant="secondary" className="text-xs">
              {TASK_TYPE_LABELS[task.task_type]}
            </Badge>
            <h2 className="text-sm font-semibold">{task.title}</h2>
            <p className="text-xs text-muted-foreground line-clamp-3">
              {task.objective}
            </p>
            {task.constraints.length > 0 && (
              <div className="space-y-1 mt-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Constraints
                </span>
                {task.constraints.map((c, i) => (
                  <p key={i} className="text-xs text-muted-foreground pl-2 border-l border-border">
                    {c}
                  </p>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Context Stack */}
          <div className="space-y-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Context
            </span>
            {Object.keys(grouped).length === 0 ? (
              <p className="text-xs text-muted-foreground">No context items.</p>
            ) : (
              Object.entries(grouped).map(([role, items]) => (
                <div key={role} className="space-y-1.5">
                  <span className="text-xs text-muted-foreground font-medium">
                    {CONTEXT_ROLE_LABELS[role as ContextItemRoleType]}
                  </span>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 p-2 rounded-md bg-card border text-xs"
                    >
                      <Switch
                        checked={item.is_active}
                        onCheckedChange={() => toggleActive(item.id)}
                        className="scale-75"
                      />
                      {(item.type === ContextItemType.FILE || item.type === ContextItemType.IMAGE) && (
                        <span className="text-[10px] shrink-0">
                          {item.type === ContextItemType.IMAGE ? "🖼" : "📄"}
                        </span>
                      )}
                      <span
                        className={`flex-1 truncate ${
                          !item.is_active ? "text-muted-foreground line-through" : ""
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>

          <Separator />

          {/* Branches */}
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Branches
            </span>
            {branches.length === 0 ? (
              <p className="text-xs text-muted-foreground">No branches.</p>
            ) : (
              branches.map((branch) => (
                <button
                  key={branch.id}
                  onClick={() => onBranchChange(branch.id)}
                  className={`w-full text-left text-xs p-2 rounded-md transition-colors ${
                    activeBranchId === branch.id
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent/50"
                  }`}
                >
                  {branch.name}
                  {branch.is_primary && (
                    <Badge variant="outline" className="ml-2 text-[10px] py-0">
                      primary
                    </Badge>
                  )}
                </button>
              ))
            )}
          </div>

          <Separator />

          {/* Versions */}
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Versions
            </span>
            {versions.length === 0 ? (
              <p className="text-xs text-muted-foreground">No versions yet.</p>
            ) : (
              versions.map((v) => (
                <button
                  key={v.id}
                  onClick={() => {
                    if (artifact) setCurrentVersion(artifact.id, v.id);
                  }}
                  className={`w-full text-left text-xs p-2 rounded-md transition-colors ${
                    artifact?.current_version_id === v.id
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent/50"
                  }`}
                >
                  <span className="font-medium">{v.title || "Untitled"}</span>
                  <span className="block text-[10px] text-muted-foreground">
                    {v.created_by === "ai" ? "Generated" : "Edited"} •{" "}
                    {formatDistanceToNow(new Date(v.created_at), { addSuffix: true })}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
