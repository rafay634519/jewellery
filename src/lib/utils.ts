import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format an integer amount in Pakistani Rupees (PKR).
 */
export function formatPKR(amount: number | null | undefined): string {
  const safe = Number.isFinite(amount) ? Number(amount) : 0;
  return `PKR ${Math.round(safe).toLocaleString("en-PK")}`;
}

/**
 * Generate a clean URL slug from arbitrary text.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Standard Pakistani Tola conversion (1 Tola = 11.6638 grams).
 */
export const GRAMS_PER_TOLA = 11.6638;

export function gramsToTola(grams: number): number {
  return Number((grams / GRAMS_PER_TOLA).toFixed(3));
}

export function tolaToGrams(tola: number): number {
  return Number((tola * GRAMS_PER_TOLA).toFixed(2));
}

/**
 * Parse comma/space/newline-separated ring size tokens into unique sorted clean values.
 */
export function parseSizeTokens(input: string): string[] {
  const tokens = input
    .split(/[,\s;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return Array.from(new Set(tokens));
}

export const PAKISTAN_PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Islamabad Capital Territory",
  "Balochistan",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
] as const;

export function getEffectivePrice(price: number, salePrice?: number | null): number {
  if (salePrice !== null && salePrice !== undefined && salePrice > 0 && salePrice < price) {
    return salePrice;
  }
  return price;
}

export function calculateDiscountPercent(price: number, salePrice?: number | null): number {
  if (!salePrice || salePrice >= price || price <= 0) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}
