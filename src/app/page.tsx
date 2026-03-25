"use client";

import Link from "next/link";
import { useTaskStore } from "@/lib/store/task-store";
import { TASK_TYPE_LABELS } from "@/lib/types/enums";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { OnboardingDialog } from "@/components/onboarding-dialog";

export default function Dashboard() {
  const tasks = useTaskStore((s) => s.tasks);
  const hydrated = useTaskStore((s) => s.hydrated);

  if (!hydrated) return null;

  const sorted = [...tasks].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );

  return (
    <div className="flex-1 flex flex-col items-center p-8">
      <OnboardingDialog />
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-semibold">Tasks</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Your artifact workspace
            </p>
          </div>
          <Link href="/tasks/new">
            <Button>New Task</Button>
          </Link>
        </div>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-muted-foreground text-sm mb-4">
              No tasks yet. Create one to get started.
            </p>
            <Link href="/tasks/new">
              <Button variant="outline">Create your first task</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sorted.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                  <CardHeader className="p-4">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {TASK_TYPE_LABELS[task.task_type]}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-sm font-medium truncate">
                          {task.title}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5 truncate">
                          {task.objective}
                        </CardDescription>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatDistanceToNow(new Date(task.updated_at), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
