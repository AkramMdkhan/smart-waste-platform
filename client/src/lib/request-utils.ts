export const TIME_SLOTS = [
  "Morning (8 AM - 12 PM)",
  "Afternoon (12 PM - 4 PM)",
  "Evening (4 PM - 8 PM)",
] as const;

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export type RequestItem = {
  categoryId: string;
  categoryName: string;
  pricePerKg: number; // paisa
  estimatedKg: number;
  actualKg?: number;
  description?: string;
  imageUrl?: string;
  recycling?: {
    status: "PENDING" | "PROCESSED";
    recyclableKg?: number;
    nonRecyclableKg?: number;
    centerId?: string;
    notes?: string;
  };
};

export type HistoryEntry = { status: string; at: string; note?: string };

export type CollectionRequest = {
  _id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  areaName: string;
  address: string;
  instructions?: string;
  preferredDate: string;
  preferredSlot: string;
  scheduledDate?: string;
  scheduledSlot?: string;
  items: RequestItem[];
  estimatedFee: number;
  finalFee?: number;
  rejectionReason?: string;
  collectionNotes?: string;
  proofImageUrl?: string;
  collectedAt?: string;
  completedAt?: string;
  history: HistoryEntry[];
  operator?: { name: string; phone?: string } | null;
  createdAt: string;
};

export type PageResult<T> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
};

// money is stored in paisa
export const formatMoney = (paisa: number) => `৳${(paisa / 100).toFixed(2)}`;

export function formatDate(value?: string | Date) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // pickup dates are saved as plain dates
  });
}

export const statusLabel = (status: string) =>
  status
    .toLowerCase()
    .replace("_", " ")
    .replace(/^\w/, (letter) => letter.toUpperCase());

export const statusStyles: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-800",
  APPROVED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  SCHEDULED: "bg-indigo-100 text-indigo-800",
  COLLECTED: "bg-cyan-100 text-cyan-800",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-800",
  PAID: "bg-emerald-100 text-emerald-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-200 text-gray-700",
  UNPAID: "bg-gray-200 text-gray-700",
  PENDING: "bg-amber-100 text-amber-800",
  FAILED: "bg-red-100 text-red-800",
};

// today in Dhaka as YYYY-MM-DD, used as the earliest pickup date
export function todayInDhaka() {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// a date some days from today in Dhaka, as YYYY-MM-DD
export function dhakaDatePlus(days: number) {
  const date = new Date(`${todayInDhaka()}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}