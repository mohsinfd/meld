"use client";

import { use, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/lib/store/task-store";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { SECTION_CONFIGS } from "@/components/editor/section-config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function ComparePage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const { taskId } = use(params);
  const router = useRouter();
  const task = useTaskStore((s) => s.getTask(taskId));
  const branches = useArtifactStore((s) => s.getBranchesByTask(taskId));
  const versions = useArtifactStore((s) => s.versions);
  const getVersion = useArtifactStore((s) => s.getVersion);
  const artifact = useArtifactStore((s) => s.getArtifactByTask(taskId));
  const createVersion = useArtifactStore((s) => s.createVersion);

  const [leftVersionId, setLeftVersionId] = useState<string>("");
  const [rightVersionId, setRightVersionId] = useState<string>("");

  const allVersions = useMemo(
    () => versions.filter((v) => branches.some((b) => b.id === v.branch_id)),
    [versions, branches]
  );

  const leftVersion = leftVersionId ? getVersion(leftVersionId) : undefined;
  const rightVersion = rightVersionId ? getVersion(rightVersionId) : undefined;

  if (!task) return null;

  const sections = SECTION_CONFIGS[task.task_type] || [];

  const leftPayload = (leftVersion?.structured_payload || {}) as Record<string, unknown>;
  const rightPayload = (rightVersion?.structured_payload || {}) as Record<string, unknown>;

  const handleAdopt = (sectionKey: string, fromSide: "left" | "right") => {
    if (!artifact || !rightVersion || !leftVersion) return;

    const sourcePayload = fromSide === "left" ? leftPayload : rightPayload;
    const targetVersion = fromSide === "left" ? rightVersion : leftVersion;
    const targetPayload =
      fromSide === "left" ? rightPayload : leftPayload;

    const updatedPayload = {
      ...targetPayload,
      [sectionKey]: sourcePayload[sectionKey],
    };

    createVersion({
      artifact_id: artifact.id,
      branch_id: targetVersion.branch_id,
      parent_version_id: targetVersion.id,
      title: `Adopted: ${sectionKey}`,
      task_type: task.task_type,
      structured_payload: updatedPayload,
      content_json: updatedPayload,
      content_markdown: "",
      created_by: "user",
    });
  };

  const getVersionLabel = (v: (typeof allVersions)[0]) => {
    const branch = branches.find((b) => b.id === v.branch_id);
    return `${branch?.name || "?"} — ${v.title || "Untitled"}`;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-border p-4 flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          Back
        </Button>
        <h2 className="text-sm font-semibold">Compare Versions</h2>
      </div>

      {/* Version Selectors */}
      <div className="border-b border-border p-4 flex gap-4">
        <div className="flex-1">
          <Select value={leftVersionId} onValueChange={(v) => v && setLeftVersionId(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select left version" />
            </SelectTrigger>
            <SelectContent>
              {allVersions.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {getVersionLabel(v)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <Select value={rightVersionId} onValueChange={(v) => v && setRightVersionId(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select right version" />
            </SelectTrigger>
            <SelectContent>
              {allVersions.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {getVersionLabel(v)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Side-by-side comparison */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {leftVersion && rightVersion ? (
            <div className="space-y-6">
              {sections.map((section) => {
                const leftVal = JSON.stringify(leftPayload[section.key]);
                const rightVal = JSON.stringify(rightPayload[section.key]);
                const isDifferent = leftVal !== rightVal;

                return (
                  <div key={section.key} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                        {section.label}
                      </h3>
                      {isDifferent && (
                        <Badge variant="outline" className="text-[10px] text-yellow-400 border-yellow-400/30">
                          Changed
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div
                        className={`p-3 rounded-md border text-sm ${
                          isDifferent ? "border-yellow-400/20 bg-yellow-400/5" : "bg-card"
                        }`}
                      >
                        <CompareSection value={leftPayload[section.key]} type={section.type} />
                        {isDifferent && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 text-xs"
                            onClick={() => handleAdopt(section.key, "left")}
                          >
                            Adopt to right →
                          </Button>
                        )}
                      </div>
                      <div
                        className={`p-3 rounded-md border text-sm ${
                          isDifferent ? "border-yellow-400/20 bg-yellow-400/5" : "bg-card"
                        }`}
                      >
                        <CompareSection value={rightPayload[section.key]} type={section.type} />
                        {isDifferent && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 text-xs"
                            onClick={() => handleAdopt(section.key, "right")}
                          >
                            ← Adopt to left
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center py-24">
              <p className="text-sm text-muted-foreground">
                Select two versions to compare.
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function CompareSection({ value, type }: { value: unknown; type: string }) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return <span className="text-muted-foreground italic">Empty</span>;
  }

  if (type === "text") {
    return <p className="whitespace-pre-wrap">{String(value)}</p>;
  }

  if (type === "list") {
    const items = Array.isArray(value) ? value : [];
    return (
      <ul className="space-y-0.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-1.5">
            <span className="text-muted-foreground">•</span>
            <span>{String(item)}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (type === "nested_list") {
    const categories = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-2">
        {categories.map((cat, i) => {
          const c = cat as { name: string; cases: string[] };
          return (
            <div key={i}>
              <p className="text-xs font-medium mb-0.5">{c.name}</p>
              <ul className="space-y-0.5 pl-2">
                {(c.cases || []).map((item, j) => (
                  <li key={j} className="flex gap-1.5 text-xs">
                    <span className="text-muted-foreground">•</span>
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
          const ticket = t as {
            title: string;
            description: string;
            priority: string;
            acceptance_criteria: string[];
          };
          return (
            <div key={i} className="border rounded p-2 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">{ticket.title}</span>
                {ticket.priority && (
                  <span className="text-[10px] text-muted-foreground">{ticket.priority}</span>
                )}
              </div>
              {ticket.description && (
                <p className="text-xs text-muted-foreground">{ticket.description}</p>
              )}
              {ticket.acceptance_criteria?.length > 0 && (
                <ul className="space-y-0.5">
                  {ticket.acceptance_criteria.map((ac, j) => (
                    <li key={j} className="text-xs flex gap-1.5">
                      <span className="text-muted-foreground">☐</span>
                      <span>{ac}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(value, null, 2)}</pre>;
}
