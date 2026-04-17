"use client";

import { useState, useMemo } from "react";
import type { Task } from "@/lib/types/domain";
import { useContextStore } from "@/lib/store/context-store";
import { useArtifactStore } from "@/lib/store/artifact-store";
import {
  TASK_TYPE_LABELS,
  CONTEXT_ROLE_LABELS,
  CONTEXT_ROLE_DESCRIPTIONS,
  ContextItemRole,
  ContextItemType,
} from "@/lib/types/enums";
import type { ContextItemRole as ContextItemRoleType } from "@/lib/types/enums";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { formatDistanceToNow } from "date-fns";

const ROLE_COLORS: Record<ContextItemRoleType, string> = {
  [ContextItemRole.GOAL]: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  [ContextItemRole.CONSTRAINT]: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  [ContextItemRole.REFERENCE]: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  [ContextItemRole.INPUT]: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  [ContextItemRole.EXAMPLE]: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  [ContextItemRole.SOURCE_OF_TRUTH]: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
};

const ROLE_ICONS: Record<ContextItemRoleType, string> = {
  [ContextItemRole.GOAL]: "G",
  [ContextItemRole.CONSTRAINT]: "C",
  [ContextItemRole.REFERENCE]: "R",
  [ContextItemRole.INPUT]: "I",
  [ContextItemRole.EXAMPLE]: "E",
  [ContextItemRole.SOURCE_OF_TRUTH]: "S",
};

interface LeftRailProps {
  task: Task;
  activeBranchId: string | null;
  onBranchChange: (branchId: string) => void;
}

export function LeftRail({ task, activeBranchId, onBranchChange }: LeftRailProps) {
  const allContextItems = useContextStore((s) => s.items);
  const toggleActive = useContextStore((s) => s.toggleActive);
  const removeItem = useContextStore((s) => s.removeItem);
  const addItem = useContextStore((s) => s.addItem);
  const allBranches = useArtifactStore((s) => s.branches);
  const allVersions = useArtifactStore((s) => s.versions);
  const allArtifacts = useArtifactStore((s) => s.artifacts);
  const setCurrentVersion = useArtifactStore((s) => s.setCurrentVersion);

  const [addContextOpen, setAddContextOpen] = useState(false);
  const [draftRole, setDraftRole] = useState<ContextItemRoleType | null>(null);
  const [draftLabel, setDraftLabel] = useState("");
  const [draftContent, setDraftContent] = useState("");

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

  const handleAddContext = () => {
    if (!draftRole || !draftLabel.trim() || !draftContent.trim()) return;
    addItem({
      task_id: task.id,
      type: ContextItemType.TEXT,
      role: draftRole,
      label: draftLabel.trim(),
      content: draftContent.trim(),
    });
    closeAddContext();
  };

  const closeAddContext = () => {
    setAddContextOpen(false);
    setDraftRole(null);
    setDraftLabel("");
    setDraftContent("");
  };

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
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                Context
              </span>
              <button
                onClick={() => setAddContextOpen(true)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                + Add
              </button>
            </div>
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
                      className="flex items-center gap-2 p-2 rounded-md bg-card border text-xs group"
                    >
                      <Switch
                        checked={item.is_active}
                        onCheckedChange={() => toggleActive(item.id)}
                        className="scale-75 shrink-0"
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
                      <button
                        onClick={() => removeItem(item.id)}
                        className="shrink-0 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove"
                      >
                        ×
                      </button>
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

      {/* Add Context Dialog */}
      <Dialog open={addContextOpen} onOpenChange={(open) => { if (!open) closeAddContext(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Context</DialogTitle>
          </DialogHeader>

          {!draftRole ? (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                What kind of context is this?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(ContextItemRole).map((role) => (
                  <button
                    key={role}
                    onClick={() => setDraftRole(role)}
                    className={`flex flex-col items-start gap-1 p-3 rounded-md border text-left transition-all hover:ring-1 hover:ring-primary/30 ${ROLE_COLORS[role]}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">{ROLE_ICONS[role]}</span>
                      <span className="text-xs font-medium capitalize">
                        {role.replace(/_/g, " ")}
                      </span>
                    </div>
                    <span className="text-[10px] opacity-70 leading-tight">
                      {CONTEXT_ROLE_DESCRIPTIONS[role]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold border ${ROLE_COLORS[draftRole]}`}
                  >
                    {ROLE_ICONS[draftRole]}
                  </div>
                  <span className="text-xs font-medium capitalize">
                    {draftRole.replace(/_/g, " ")}
                  </span>
                </div>
                <button
                  onClick={() => setDraftRole(null)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Change
                </button>
              </div>
              <Input
                placeholder='Short name — e.g. "Analytics setup", "Tech constraint"'
                value={draftLabel}
                onChange={(e) => setDraftLabel(e.target.value)}
                autoFocus
              />
              <Textarea
                placeholder="Paste or type the content..."
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                className="min-h-[100px]"
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleAddContext();
                }}
              />
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeAddContext}>
              Cancel
            </Button>
            {draftRole && (
              <Button
                onClick={handleAddContext}
                disabled={!draftLabel.trim() || !draftContent.trim()}
              >
                Add
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
