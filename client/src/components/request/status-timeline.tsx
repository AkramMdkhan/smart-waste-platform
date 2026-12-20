import { Check, Circle, X } from "lucide-react";
import { statusLabel, type HistoryEntry } from "@/lib/request-utils";
import { cn } from "@/lib/utils";

const flow = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

const meaning: Record<string, string> = {
  REQUESTED: "Request submitted",
  APPROVED: "Approved and operator assigned",
  SCHEDULED: "Pickup schedule confirmed",
  COLLECTED: "Waste collected and weighed",
  AWAITING_PAYMENT: "Final fee is ready",
  PAID: "Payment received",
  COMPLETED: "Sorting and recycling finished",
  REJECTED: "Request rejected",
  CANCELLED: "Request cancelled",
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });

type Props = {
  status: string;
  history: HistoryEntry[];
  rejectionReason?: string;
};

export function StatusTimeline({ status, history, rejectionReason }: Props) {
  const reached = new Map(history.map((entry) => [entry.status, entry]));
  const ended = status === "REJECTED" || status === "CANCELLED";

  // a rejected or cancelled request shows only the steps it reached
  const steps = ended ? flow.filter((step) => reached.has(step)) : flow;

  return (
    <ol>
      {steps.map((step, index) => {
        const entry = reached.get(step);
        const done = !!entry;
        const current = step === status;
        const isLast = index === steps.length - 1 && !ended;

        return (
          <li key={step} className="relative flex gap-3 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5",
                  done && !current ? "bg-primary" : "bg-border",
                )}
              />
            )}

            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                done
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground",
                current && "ring-4 ring-primary/20",
              )}
            >
              {done ? <Check className="size-4" /> : <Circle className="size-2.5" />}
            </span>

            <div className="min-w-0 pt-0.5">
              <p className={cn("text-sm font-medium", !done && "text-muted-foreground")}>
                {statusLabel(step)}
              </p>
              <p className="text-xs text-muted-foreground">
                {entry ? formatDateTime(entry.at) : meaning[step]}
              </p>
            </div>
          </li>
        );
      })}

      {ended && (
        <li className="relative flex gap-3">
          <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-red-600 bg-red-600 text-white ring-4 ring-red-600/20">
            <X className="size-4" />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="text-sm font-medium text-red-700">{statusLabel(status)}</p>
            <p className="text-xs text-muted-foreground">
              {reached.get(status)
                ? formatDateTime(reached.get(status)!.at)
                : meaning[status]}
            </p>
            {status === "REJECTED" && rejectionReason && (
              <p className="mt-1 text-sm">Reason: {rejectionReason}</p>
            )}
          </div>
        </li>
      )}
    </ol>
  );
}