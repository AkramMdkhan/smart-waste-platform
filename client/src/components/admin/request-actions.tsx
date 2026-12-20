"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Operator } from "@/components/admin/operator-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { PageResult } from "@/lib/request-utils";

const BEFORE_COLLECTION = ["REQUESTED", "APPROVED", "SCHEDULED"];

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type Props = {
  requestId: string;
  requestNumber: string;
  status: string;
  currentOperatorId?: string;
  onChanged: () => void;
};

export function RequestActions({
  requestId,
  requestNumber,
  status,
  currentOperatorId,
  onChanged,
}: Props) {
  const [operators, setOperators] = useState<Operator[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const [operatorId, setOperatorId] = useState("");
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [busy, setBusy] = useState(false);

  // load the active operators the first time the assign pop-up opens
  useEffect(() => {
    if (!assignOpen || operators !== null) return;

    let cancelled = false;

    api<PageResult<Operator>>("/admin/operators?status=active&limit=50&sort=name")
      .then((list) => {
        if (!cancelled) setOperators(list.items);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadFailed(true);
        toast.error(error instanceof Error ? error.message : "Could not load operators");
      });

    return () => {
      cancelled = true;
    };
  }, [assignOpen, operators]);

  if (!BEFORE_COLLECTION.includes(status)) return null;

  const isNew = status === "REQUESTED";

  async function run(action: string, body: object | undefined, success: string) {
    setBusy(true);
    try {
      await api(`/admin/requests/${requestId}/${action}`, {
        method: "PATCH",
        body: body ? JSON.stringify(body) : undefined,
      });
      toast.success(success);
      setAssignOpen(false);
      setRejectOpen(false);
      setCancelOpen(false);
      onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
      // the status may have changed meanwhile, so show the real one
      onChanged();
    } finally {
      setBusy(false);
    }
  }

  function openAssign() {
    setOperatorId(currentOperatorId ?? "");
    setAssignOpen(true);
  }

  function openReject() {
    setReason("");
    setReasonError("");
    setRejectOpen(true);
  }

  function submitReject() {
    if (reason.trim().length < 5) {
      setReasonError("Enter a reason (at least 5 characters)");
      return;
    }
    run("reject", { reason: reason.trim() }, "Request rejected");
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button onClick={openAssign}>{isNew ? "Approve and assign" : "Reassign operator"}</Button>
        <Button variant="outline" onClick={openReject}>
          Reject
        </Button>
        <Button variant="outline" onClick={() => setCancelOpen(true)}>
          Cancel request
        </Button>
      </div>

      <Dialog open={assignOpen} onOpenChange={(open) => !busy && setAssignOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isNew ? "Approve and assign" : "Reassign operator"}</DialogTitle>
            <DialogDescription>
              {isNew
                ? `Choose the operator who will collect request ${requestNumber}.`
                : "The new operator will need to confirm the pickup schedule again."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="operatorId">Operator</Label>

            {operators === null && !loadFailed && (
              <p className="text-sm text-muted-foreground">Loading operators...</p>
            )}
            {loadFailed && (
              <p className="text-sm text-red-600">Operators could not be loaded.</p>
            )}

            {operators !== null && operators.length === 0 && (
              <p className="text-sm text-muted-foreground">
                There are no active operators. Create one in the Operators page first.
              </p>
            )}

            {operators !== null && operators.length > 0 && (
              <select
                id="operatorId"
                className={selectClass}
                value={operatorId}
                onChange={(event) => setOperatorId(event.target.value)}
              >
                <option value="">Select an operator</option>
                {operators.map((operator) => (
                  <option key={operator._id} value={operator._id}>
                    {operator.name} ({operator.email})
                  </option>
                ))}
              </select>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setAssignOpen(false)}>
              Close
            </Button>
            <Button
              disabled={busy || !operatorId}
              onClick={() =>
                run("approve", { operatorId }, isNew ? "Request approved" : "Operator reassigned")
              }
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              {isNew ? "Approve" : "Reassign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={(open) => !busy && setRejectOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject request</DialogTitle>
            <DialogDescription>
              The customer will see this reason. A rejected request cannot be restored.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              rows={3}
              placeholder="For example, this waste type is not accepted"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonError("");
              }}
            />
            {reasonError && <p className="text-sm text-red-600">{reasonError}</p>}
          </div>

          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setRejectOpen(false)}>
              Close
            </Button>
            <Button variant="destructive" disabled={busy} onClick={submitReject}>
              {busy && <Loader2 className="size-4 animate-spin" />}
              Reject request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={cancelOpen} onOpenChange={(open) => !busy && setCancelOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this request?</AlertDialogTitle>
            <AlertDialogDescription>
              Request {requestNumber} will be cancelled and cannot be restored.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep request</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                run("cancel", undefined, "Request cancelled");
              }}
            >
              {busy && <Loader2 className="size-4 animate-spin" />}
              Yes, cancel it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}