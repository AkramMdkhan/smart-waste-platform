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
    <Card
      className={cn(
        "h-full gap-0 border-border/70 py-0 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
        className,
      )}
    >
      <CardContent className="flex items-center gap-4 p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-700 text-white shadow-sm">
          <Icon className="size-6" />
        </span>

        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-sm text-muted-foreground">{title}</p>

          {loading ? (
            <Skeleton className="mt-1 h-7 w-20" />
          ) : (
            <p className="truncate text-2xl font-bold tracking-tight">{value}</p>
          )}

          {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}