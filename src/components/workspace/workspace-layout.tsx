"use client";

import { useState } from "react";
import type { Task } from "@/lib/types/domain";
import { LeftRail } from "./left-rail";
import { CenterPane } from "./center-pane";
import { RightRail } from "./right-rail";

interface WorkspaceLayoutProps {
  task: Task;
  activeBranchId: string | null;
  onBranchChange: (branchId: string) => void;
}

export function WorkspaceLayout({
  task,
  activeBranchId,
  onBranchChange,
}: WorkspaceLayoutProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [partialPayload, setPartialPayload] = useState<Record<string, unknown> | null>(null);

  const handleGenerateStart = () => {
    setIsGenerating(true);
    setPartialPayload(null);
  };

  const handleGenerateEnd = () => {
    setIsGenerating(false);
    setPartialPayload(null);
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      <LeftRail
        task={task}
        activeBranchId={activeBranchId}
        onBranchChange={onBranchChange}
      />
      <CenterPane
        task={task}
        activeBranchId={activeBranchId}
        isGenerating={isGenerating}
        partialPayload={partialPayload}
      />
      <RightRail
        task={task}
        activeBranchId={activeBranchId}
        isGenerating={isGenerating}
        onGenerateStart={handleGenerateStart}
        onGenerateEnd={handleGenerateEnd}
        onPartialPayload={setPartialPayload}
        onBranchChange={onBranchChange}
      />
    </div>
  );
}
