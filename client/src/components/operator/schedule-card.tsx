"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { dhakaDatePlus, TIME_SLOTS, todayInDhaka } from "@/lib/request-utils";

const MAX_DAYS_AHEAD = 60;

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type Props = {
  requestId: string;
  status: string;
  preferredDate: string;
  preferredSlot: string;
  scheduledDate?: string;
  scheduledSlot?: string;
  onChanged: () => void;
};

// start from the confirmed date, then the customer's preferred date, if it is still ahead
function initialDate(scheduled?: string, preferred?: string) {
  const value = (scheduled ?? preferred ?? "").slice(0, 10);
  return value >= todayInDhaka() ? value : "";
}

export function ScheduleCard({
  requestId,
  status,
  preferredDate,
  preferredSlot,
  scheduledDate,
  scheduledSlot,
  onChanged,
}: Props) {
  const [date, setDate] = useState(initialDate(scheduledDate, preferredDate));
  const [slot, setSlot] = useState(scheduledSlot ?? preferredSlot ?? "");
  const [errors, setErrors] = useState<{ date?: string; slot?: string }>({});
  const [saving, setSaving] = useState(false);

  // the schedule can only be set before the waste is collected
  if (status !== "APPROVED" && status !== "SCHEDULED") return null;

  const scheduled = status === "SCHEDULED";

  async function save() {
    const found: { date?: string; slot?: string } = {};

    if (!date) found.date = "Choose the pickup date";
    else if (date < todayInDhaka()) found.date = "The pickup date cannot be in the past";
    else if (date > dhakaDatePlus(MAX_DAYS_AHEAD)) {
      found.date = `Choose a date within the next ${MAX_DAYS_AHEAD} days`;
    }

    if (!(TIME_SLOTS as readonly string[]).includes(slot)) found.slot = "Choose a time slot";

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await api(`/operator/requests/${requestId}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({ scheduledDate: date, scheduledSlot: slot }),
      });
      toast.success("Pickup schedule confirmed");
      onChanged();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the schedule");
      onChanged();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {scheduled ? "Pickup schedule" : "Confirm pickup schedule"}
        </CardTitle>
        <CardDescription>
          {scheduled
            ? "The schedule is confirmed. You can still change it before you collect the waste."
            : "Choose the date and time slot you will collect the waste. The customer is told this schedule."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="scheduledDate">Pickup date</Label>
            <Input
              id="scheduledDate"
              type="date"
              min={todayInDhaka()}
              max={dhakaDatePlus(MAX_DAYS_AHEAD)}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            {errors.date && <p className="text-sm text-red-600">{errors.date}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduledSlot">Time slot</Label>
            <select
              id="scheduledSlot"
              className={selectClass}
              value={slot}
              onChange={(event) => setSlot(event.target.value)}
            >
              <option value="">Select a time slot</option>
              {TIME_SLOTS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            {errors.slot && <p className="text-sm text-red-600">{errors.slot}</p>}
          </div>
        </div>

        <Button onClick={save} disabled={saving}>
          {saving && <Loader2 className="size-4 animate-spin" />}
          {saving ? "Saving..." : scheduled ? "Update schedule" : "Confirm schedule"}
        </Button>
      </CardContent>
    </Card>
  );
}