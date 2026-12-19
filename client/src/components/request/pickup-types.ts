import { dhakaDatePlus, TIME_SLOTS, todayInDhaka } from "@/lib/request-utils";

export type PickupCategory = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  examples: string[];
  pricePerKg: number; // paisa
};

export type PickupArea = {
  _id: string;
  name: string;
  district: string;
};

export type DraftItem = {
  categoryId: string;
  estimatedKg: string;
  description: string;
  imageUrl: string;
};

export type PickupDraft = {
  items: DraftItem[];
  areaId: string;
  address: string;
  preferredDate: string;
  preferredSlot: string;
  instructions: string;
};

export type Errors = Record<string, string>;

export const emptyDraft: PickupDraft = {
  items: [],
  areaId: "",
  address: "",
  preferredDate: "",
  preferredSlot: "",
  instructions: "",
};

export const MAX_DAYS_AHEAD = 60;

// fee in paisa for one category; whole hundredths of a kg avoid decimal errors
export function itemFee(kg: number, pricePerKgPaisa: number) {
  return Math.round((Math.round(kg * 100) * pricePerKgPaisa) / 100);
}

export function estimateFee(draft: PickupDraft, categories: PickupCategory[]) {
  return draft.items.reduce((total, item) => {
    const category = categories.find((entry) => entry._id === item.categoryId);
    const kg = Number(item.estimatedKg);

    if (!category || !Number.isFinite(kg)) return total;
    return total + itemFee(kg, category.pricePerKg);
  }, 0);
}

export function validateCategories(draft: PickupDraft): Errors {
  return draft.items.length === 0
    ? { categories: "Select at least one waste category" }
    : {};
}

export function validateQuantities(draft: PickupDraft): Errors {
  const errors: Errors = {};

  draft.items.forEach((item, index) => {
    const kg = Number(item.estimatedKg);

    if (!item.estimatedKg.trim() || !Number.isFinite(kg)) {
      errors[`kg-${index}`] = "Enter the estimated weight";
    } else if (kg < 0.1) {
      errors[`kg-${index}`] = "Weight must be at least 0.1 kg";
    } else if (kg > 1000) {
      errors[`kg-${index}`] = "Weight must be 1000 kg or less";
    }

    if (item.description.length > 300) {
      errors[`description-${index}`] = "Description must be 300 characters or less";
    }
  });

  return errors;
}

export function validatePickup(draft: PickupDraft): Errors {
  const errors: Errors = {};

  if (!draft.areaId) errors.areaId = "Choose your service area";

  if (draft.address.trim().length < 5) {
    errors.address = "Enter your full pickup address";
  } else if (draft.address.trim().length > 250) {
    errors.address = "Address must be 250 characters or less";
  }

  if (!draft.preferredDate) {
    errors.preferredDate = "Choose a pickup date";
  } else if (draft.preferredDate < todayInDhaka()) {
    errors.preferredDate = "Pickup date cannot be in the past";
  } else if (draft.preferredDate > dhakaDatePlus(MAX_DAYS_AHEAD)) {
    errors.preferredDate = `Choose a date within the next ${MAX_DAYS_AHEAD} days`;
  }

  if (!(TIME_SLOTS as readonly string[]).includes(draft.preferredSlot)) {
    errors.preferredSlot = "Choose a time slot";
  }

  if (draft.instructions.length > 500) {
    errors.instructions = "Instructions must be 500 characters or less";
  }

  return errors;
}