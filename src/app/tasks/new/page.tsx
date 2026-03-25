"use client";

import { useState, useRef, useCallback, DragEvent } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/lib/store/task-store";
import { useContextStore } from "@/lib/store/context-store";
import { useArtifactStore } from "@/lib/store/artifact-store";
import {
  TaskType,
  TASK_TYPE_LABELS,
  TASK_TYPE_DESCRIPTIONS,
  ContextItemType,
  ContextItemRole,
  CONTEXT_ROLE_DESCRIPTIONS,
} from "@/lib/types/enums";
import { processFile, formatFileSize } from "@/lib/files";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const TASK_TYPES = Object.values(TaskType);

const ROLE_ICONS: Record<ContextItemRole, string> = {
  [ContextItemRole.GOAL]: "G",
  [ContextItemRole.CONSTRAINT]: "C",
  [ContextItemRole.REFERENCE]: "R",
  [ContextItemRole.INPUT]: "I",
  [ContextItemRole.EXAMPLE]: "E",
  [ContextItemRole.SOURCE_OF_TRUTH]: "S",
};

const ROLE_COLORS: Record<ContextItemRole, string> = {
  [ContextItemRole.GOAL]: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  [ContextItemRole.CONSTRAINT]: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  [ContextItemRole.REFERENCE]: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  [ContextItemRole.INPUT]: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  [ContextItemRole.EXAMPLE]: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  [ContextItemRole.SOURCE_OF_TRUTH]: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
};

interface DraftContextItem {
  label: string;
  role: ContextItemRole;
  content: string;
  type: ContextItemType;
  file_url?: string;
  fileName?: string;
  fileSize?: number;
}

export default function NewTaskPage() {
  const router = useRouter();
  const createTask = useTaskStore((s) => s.createTask);
  const addContextItem = useContextStore((s) => s.addItem);
  const createBranch = useArtifactStore((s) => s.createBranch);

  const [selectedType, setSelectedType] = useState<TaskType | null>(null);
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [contextItems, setContextItems] = useState<DraftContextItem[]>([]);
  const [quickDump, setQuickDump] = useState("");

  // Context item draft state
  const [draftRole, setDraftRole] = useState<ContextItemRole | null>(null);
  const [draftLabel, setDraftLabel] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [draftFile, setDraftFile] = useState<{
    name: string;
    size: number;
    url: string;
    content: string;
    type: ContextItemType;
  } | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const labelInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const selectRole = (role: ContextItemRole) => {
    setDraftRole(role);
    setTimeout(() => labelInputRef.current?.focus(), 50);
  };

  const handleFileSelect = useCallback(
    async (file: File) => {
      setIsProcessingFile(true);
      try {
        const result = await processFile(file);
        setDraftFile({
          name: file.name,
          size: file.size,
          url: result.fileUrl,
          content: result.content,
          type: result.type,
        });
        if (!draftLabel.trim()) {
          setDraftLabel(result.label);
        }
      } catch {
        // silently fail
      } finally {
        setIsProcessingFile(false);
      }
    },
    [draftLabel]
  );

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const addDraftItem = () => {
    const content = draftFile ? draftFile.content : draftContent.trim();
    if (!draftLabel.trim() || (!content && !draftFile) || !draftRole) return;
    setContextItems([
      ...contextItems,
      {
        label: draftLabel.trim(),
        role: draftRole,
        content,
        type: draftFile?.type || ContextItemType.TEXT,
        file_url: draftFile?.url,
        fileName: draftFile?.name,
        fileSize: draftFile?.size,
      },
    ]);
    setDraftLabel("");
    setDraftContent("");
    setDraftFile(null);
    setDraftRole(null);
  };

  const removeDraftItem = (idx: number) => {
    setContextItems(contextItems.filter((_, i) => i !== idx));
  };

  const resetDraft = () => {
    setDraftRole(null);
    setDraftLabel("");
    setDraftContent("");
    setDraftFile(null);
  };

  const handleCreate = () => {
    if (!selectedType || !objective.trim()) return;

    // Extract constraints from context items with role=constraint
    const constraintStrings = contextItems
      .filter((i) => i.role === ContextItemRole.CONSTRAINT)
      .map((i) => i.content);

    const task = createTask({
      title:
        title.trim() ||
        `${TASK_TYPE_LABELS[selectedType]} — ${new Date().toLocaleDateString()}`,
      task_type: selectedType,
      objective: objective.trim(),
      constraints: constraintStrings,
    });

    createBranch({
      task_id: task.id,
      name: "main",
      source_version_id: null,
      is_primary: true,
    });

    for (const item of contextItems) {
      addContextItem({
        task_id: task.id,
        type: item.type,
        role: item.role,
        label: item.label,
        content: item.content,
        file_url: item.file_url,
      });
    }

    if (quickDump.trim()) {
      addContextItem({
        task_id: task.id,
        type: ContextItemType.NOTE,
        role: ContextItemRole.INPUT,
        label: "Quick Dump",
        content: quickDump.trim(),
      });
    }

    router.push(`/tasks/${task.id}`);
  };

  return (
    <div className="flex-1 flex flex-col items-center p-8 overflow-y-auto">
      <div className="w-full max-w-2xl space-y-8">
        <div>
          <h1 className="text-xl font-semibold">New Task</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pick what kind of document you need, describe what you want, and add
            any relevant context.
          </p>
        </div>

        {/* Task Type Selector */}
        <div className="space-y-3">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            What do you need?
          </Label>
          <div className="grid grid-cols-2 gap-3">
            {TASK_TYPES.map((type) => (
              <Card
                key={type}
                className={`cursor-pointer transition-all ${
                  selectedType === type
                    ? "border-primary bg-accent/50 ring-1 ring-primary/30"
                    : "hover:bg-accent/30"
                }`}
                onClick={() => setSelectedType(type)}
              >
                <CardHeader className="p-4">
                  <CardTitle className="text-sm font-medium">
                    {TASK_TYPE_LABELS[type]}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {TASK_TYPE_DESCRIPTIONS[type]}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {selectedType && (
          <>
            {/* Title */}
            <div className="space-y-2">
              <Label
                htmlFor="title"
                className="text-xs uppercase tracking-wider text-muted-foreground"
              >
                Title{" "}
                <span className="normal-case text-muted-foreground/60">
                  (optional)
                </span>
              </Label>
              <Input
                id="title"
                placeholder="Give this task a name..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Objective */}
            <div className="space-y-2">
              <Label
                htmlFor="objective"
                className="text-xs uppercase tracking-wider text-muted-foreground"
              >
                Objective
              </Label>
              <p className="text-xs text-muted-foreground">
                Describe what you want in plain language. The more specific, the
                better the output.
              </p>
              <Textarea
                id="objective"
                placeholder="e.g. Write a PRD for a referral program in our React Native app that gives 10% cashback to both referrer and referee. Should integrate with our existing Stripe billing."
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="min-h-[80px]"
              />
            </div>

            <Separator />

            {/* Context — two tabs: Structured + Quick Dump */}
            <div className="space-y-3">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Context
              </Label>
              <p className="text-xs text-muted-foreground">
                Add the information Meld needs — goals, constraints, references,
                files, or paste everything in Quick Dump.
              </p>

              <Tabs defaultValue="structured" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger value="structured" className="flex-1">
                    Structured
                  </TabsTrigger>
                  <TabsTrigger value="quickdump" className="flex-1">
                    Quick Dump
                  </TabsTrigger>
                </TabsList>

                {/* Structured Context Items */}
                <TabsContent value="structured" className="space-y-4 mt-4">
                  {/* Existing items */}
                  {contextItems.length > 0 && (
                    <div className="space-y-2">
                      {contextItems.map((item, idx) => (
                        <ContextItemCard
                          key={idx}
                          item={item}
                          onRemove={() => removeDraftItem(idx)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Add new — Step 1: Pick role */}
                  {!draftRole && (
                    <div className="border rounded-md p-4 bg-card space-y-3">
                      <span className="text-xs text-muted-foreground font-medium">
                        What kind of context is this?
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {Object.values(ContextItemRole).map((role) => (
                          <button
                            key={role}
                            onClick={() => selectRole(role)}
                            className={`flex flex-col items-start gap-1.5 p-3 rounded-md border text-left transition-all hover:ring-1 hover:ring-primary/30 ${ROLE_COLORS[role]}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold">
                                {ROLE_ICONS[role]}
                              </span>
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
                  )}

                  {/* Add new — Step 2: Label + Content or File */}
                  {draftRole && (
                    <div className="border rounded-md p-4 bg-card space-y-3">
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
                          onClick={resetDraft}
                          className="text-xs text-muted-foreground hover:text-foreground"
                        >
                          Change type
                        </button>
                      </div>

                      <Input
                        ref={labelInputRef}
                        placeholder='Give it a short name — e.g. "Product brief", "No new services"'
                        value={draftLabel}
                        onChange={(e) => setDraftLabel(e.target.value)}
                      />

                      {draftFile ? (
                        <div className="border rounded-md p-3 bg-muted/30 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xs">
                                {draftFile.type === ContextItemType.IMAGE
                                  ? "🖼"
                                  : "📄"}
                              </span>
                              <span className="text-sm font-medium truncate">
                                {draftFile.name}
                              </span>
                              <span className="text-xs text-muted-foreground shrink-0">
                                {formatFileSize(draftFile.size)}
                              </span>
                            </div>
                            <button
                              onClick={() => setDraftFile(null)}
                              className="text-xs text-muted-foreground hover:text-foreground"
                            >
                              Remove
                            </button>
                          </div>
                          {draftFile.type !== ContextItemType.IMAGE && (
                            <p className="text-xs text-muted-foreground line-clamp-3">
                              {draftFile.content}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Textarea
                            placeholder={
                              draftRole === ContextItemRole.CONSTRAINT
                                ? 'e.g. "Must use React Native, no web" or "Ship within 2-week sprint"'
                                : "Paste or type the content..."
                            }
                            value={draftContent}
                            onChange={(e) => setDraftContent(e.target.value)}
                            className="min-h-[80px]"
                          />
                          <div
                            className={`border-2 border-dashed rounded-md p-3 text-center transition-colors cursor-pointer ${
                              isDragging
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-muted-foreground/40"
                            }`}
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                          >
                            <input
                              ref={fileInputRef}
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileSelect(file);
                                e.target.value = "";
                              }}
                            />
                            <p className="text-xs text-muted-foreground">
                              {isProcessingFile
                                ? "Processing..."
                                : "Or drop a file here, or click to browse"}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={addDraftItem}
                          disabled={
                            !draftLabel.trim() &&
                            !draftContent.trim() &&
                            !draftFile
                          }
                        >
                          Add
                        </Button>
                        <Button variant="ghost" size="sm" onClick={resetDraft}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Quick Dump */}
                <TabsContent value="quickdump" className="mt-4">
                  <Textarea
                    placeholder="Paste anything — messy notes, email threads, Slack messages, bullet points, requirements, specs. All of it. Meld saves it as one context item."
                    value={quickDump}
                    onChange={(e) => setQuickDump(e.target.value)}
                    className="min-h-[160px]"
                  />
                </TabsContent>
              </Tabs>
            </div>

            {/* Create */}
            <div className="flex justify-end pt-4 pb-8">
              <Button
                size="lg"
                onClick={handleCreate}
                disabled={!objective.trim()}
              >
                Create Task
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ContextItemCard({
  item,
  onRemove,
}: {
  item: DraftContextItem;
  onRemove: () => void;
}) {
  const isFile = !!item.file_url;
  const isImage = item.type === ContextItemType.IMAGE;

  return (
    <div className="flex items-start gap-3 p-3 border rounded-md bg-card">
      <div
        className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold shrink-0 border ${ROLE_COLORS[item.role]}`}
      >
        {ROLE_ICONS[item.role]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{item.label}</span>
          <span className="text-xs text-muted-foreground capitalize">
            {item.role.replace(/_/g, " ")}
          </span>
          {isFile && (
            <Badge variant="outline" className="text-[10px] py-0">
              {isImage ? "image" : "file"}
            </Badge>
          )}
        </div>
        {item.fileName && (
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {item.fileName}
            {item.fileSize ? ` · ${formatFileSize(item.fileSize)}` : ""}
          </p>
        )}
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
          {isImage ? `[Image attached]` : item.content}
        </p>
      </div>
      <button
        onClick={onRemove}
        className="text-muted-foreground hover:text-foreground text-xs shrink-0"
      >
        ×
      </button>
    </div>
  );
}
