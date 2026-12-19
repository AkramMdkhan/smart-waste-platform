import { randomInt } from "node:crypto";

// kilograms are kept to 2 decimals
export function roundKg(kg: number) {
  return Math.round(kg * 100) / 100;
}

// fee for one category in paisa: weight multiplied by the saved price per kg
export function itemFee(kg: number, pricePerKgPaisa: number) {
  const hundredthsOfKg = Math.round(kg * 100);
  return Math.round((hundredthsOfKg * pricePerKgPaisa) / 100);
}

// Final Fee = sum of (weight x saved price per kg), rounded once per category
export function calculateFee(items: { kg: number; pricePerKg: number }[]) {
  return items.reduce((total, item) => total + itemFee(item.kg, item.pricePerKg), 0);
}

// example: WC-20261219-48213
export function generateRequestNumber(date = new Date()) {
  const day = date.toISOString().slice(0, 10).replaceAll("-", "");
  const random = String(randomInt(0, 100000)).padStart(5, "0");

  return `WC-${day}-${random}`;
}