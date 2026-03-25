"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/lib/store/task-store";
import { useArtifactStore } from "@/lib/store/artifact-store";
import { WorkspaceLayout } from "@/components/workspace/workspace-layout";

export default function WorkspacePage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const { taskId } = use(params);
  const router = useRouter();
  const hydrated = useTaskStore((s) => s.hydrated);
  const getTask = useTaskStore((s) => s.getTask);
  const getBranchesByTask = useArtifactStore((s) => s.getBranchesByTask);

  const [activeBranchId, setActiveBranchId] = useState<string | null>(null);

  const task = hydrated ? getTask(taskId) : undefined;
  const branches = hydrated ? getBranchesByTask(taskId) : [];

  useEffect(() => {
    if (hydrated && !task) {
      router.push("/");
    }
  }, [hydrated, task, router]);

  useEffect(() => {
    if (branches.length > 0 && !activeBranchId) {
      const primary = branches.find((b) => b.is_primary);
      setActiveBranchId(primary?.id ?? branches[0].id);
    }
  }, [branches, activeBranchId]);

  if (!hydrated || !task) return null;

  return (
    <WorkspaceLayout
      task={task}
      activeBranchId={activeBranchId}
      onBranchChange={setActiveBranchId}
    />
  );
}
