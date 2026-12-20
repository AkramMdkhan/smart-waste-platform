import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  loading?: boolean;
  className?: string;
};

export function StatCard({ title, value, icon: Icon, hint, loading, className }: Props) {
  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="flex items-start justify-between gap-3 pt-6">
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>

          {loading ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <p className="truncate text-2xl font-bold">{value}</p>
          )}

          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>

        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}