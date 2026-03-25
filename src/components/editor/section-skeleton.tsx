import { Skeleton } from "@/components/ui/skeleton";

export function SectionSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
        {label}
      </h3>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}
