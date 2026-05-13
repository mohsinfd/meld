"use client";

import { use, useEffect, useMemo, useState } from "react";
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
  const branches = useMemo(
    () => (hydrated ? getBranchesByTask(taskId) : []),
    [hydrated, getBranchesByTask, taskId]
  );
  const effectiveActiveBranchId = useMemo(() => {
    if (activeBranchId) return activeBranchId;
    if (branches.length === 0) return null;
    const primary = branches.find((b) => b.is_primary);
    return primary?.id ?? branches[0].id;
  }, [activeBranchId, branches]);

  useEffect(() => {
    if (hydrated && !task) {
      router.push("/");
    }
  }, [hydrated, task, router]);

  if (!hydrated || !task) return null;

  return (
    <WorkspaceLayout
      task={task}
      activeBranchId={effectiveActiveBranchId}
      onBranchChange={setActiveBranchId}
    />
  );
}
