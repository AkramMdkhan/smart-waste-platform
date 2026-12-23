"use client";

import { Info, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

const messages: Record<string, string> = {
  expired: "Your session has expired. Please log in again.",
  deactivated: "Your account has been deactivated. Please contact the administrator.",
};

// explains why the person was sent to the login page
export function SessionNotice() {
  const reason = useSearchParams().get("reason") ?? "";
  const [dismissed, setDismissed] = useState(false);

  const message = messages[reason];
  if (!message || dismissed) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lg dark:border-amber-500/30 dark:bg-amber-950 dark:text-amber-100"
    >
      <Info className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="shrink-0 rounded p-0.5 hover:bg-amber-200/60 dark:hover:bg-amber-500/20"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}