import { Loader2, Recycle } from "lucide-react";

export default function Loading() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background p-6"
      role="status"
      aria-live="polite"
    >
      <span className="relative flex size-20 items-center justify-center">
        <Loader2 className="absolute size-20 animate-spin text-primary/30" strokeWidth={1.25} />
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
          <Recycle className="size-6" />
        </span>
      </span>

      <div className="space-y-1 text-center">
        <p className="text-lg font-semibold">Smart Waste</p>
        <p className="text-sm text-muted-foreground">Loading, please wait...</p>
      </div>
    </main>
  );
}