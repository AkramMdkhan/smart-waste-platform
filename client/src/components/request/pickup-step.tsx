"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dhakaDatePlus, TIME_SLOTS, todayInDhaka } from "@/lib/request-utils";
import {
  MAX_DAYS_AHEAD,
  type Errors,
  type PickupArea,
  type PickupDraft,
} from "./pickup-types";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type Props = {
  areas: PickupArea[];
  draft: PickupDraft;
  errors: Errors;
  onChange: (draft: PickupDraft) => void;
};

export function PickupStep({ areas, draft, errors, onChange }: Props) {
  const change = (changes: Partial<PickupDraft>) => onChange({ ...draft, ...changes });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Pickup information</h2>
        <p className="text-sm text-muted-foreground">
          Tell us where and when we should collect your waste.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="areaId">City or area</Label>
        <select
          id="areaId"
          className={selectClass}
          value={draft.areaId}
          onChange={(event) => change({ areaId: event.target.value })}
        >
          <option value="">Select your area</option>
          {areas.map((area) => (
            <option key={area._id} value={area._id}>
              {area.name}, {area.district}
            </option>
          ))}
        </select>
        {areas.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No service areas are available right now.
          </p>
        )}
        {errors.areaId && <p className="text-sm text-red-600">{errors.areaId}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Pickup address</Label>
        <Textarea
          id="address"
          rows={2}
          placeholder="House, road, landmark"
          value={draft.address}
          onChange={(event) => change({ address: event.target.value })}
        />
        {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="preferredDate">Preferred pickup date</Label>
          <Input
            id="preferredDate"
            type="date"
            min={todayInDhaka()}
            max={dhakaDatePlus(MAX_DAYS_AHEAD)}
            value={draft.preferredDate}
            onChange={(event) => change({ preferredDate: event.target.value })}
          />
          {errors.preferredDate && (
            <p className="text-sm text-red-600">{errors.preferredDate}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="preferredSlot">Preferred time slot</Label>
          <select
            id="preferredSlot"
            className={selectClass}
            value={draft.preferredSlot}
            onChange={(event) => change({ preferredSlot: event.target.value })}
          >
            <option value="">Select a time slot</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {errors.preferredSlot && (
            <p className="text-sm text-red-600">{errors.preferredSlot}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="instructions">Additional instructions (optional)</Label>
        <Textarea
          id="instructions"
          rows={2}
          placeholder="For example, call before arriving, or leave at the gate"
          value={draft.instructions}
          onChange={(event) => change({ instructions: event.target.value })}
        />
        {errors.instructions && (
          <p className="text-sm text-red-600">{errors.instructions}</p>
        )}
      </div>
    </div>
  );
}