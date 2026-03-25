"use client";

import { useEffect } from "react";
import { useTaskStore } from "@/lib/store/task-store";
import { useContextStore } from "@/lib/store/context-store";
import { useArtifactStore } from "@/lib/store/artifact-store";

export function StoreHydration({ children }: { children: React.ReactNode }) {
  const hydrateTask = useTaskStore((s) => s.hydrate);
  const hydrateContext = useContextStore((s) => s.hydrate);
  const hydrateArtifact = useArtifactStore((s) => s.hydrate);

  useEffect(() => {
    hydrateTask();
    hydrateContext();
    hydrateArtifact();
  }, [hydrateTask, hydrateContext, hydrateArtifact]);

  return <>{children}</>;
}
