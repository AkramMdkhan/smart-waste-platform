import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { statusLabel, statusStyles } from "@/lib/request-utils";

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge
      variant="secondary"
      className={cn(statusStyles[status] ?? "bg-gray-200 text-gray-700", className)}
    >
      {statusLabel(status)}
    </Badge>
  );
}