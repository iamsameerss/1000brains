import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom type scale in globals.css, so `text-display`
// is read as a font size and not dropped next to a colour like `text-white`.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["hero", "display", "stat", "headline", "lead"] }] } },
});

/**
 * Merge Tailwind classes with clsx — avoids conflicts like
 * `cn("px-4", "px-6")` → `"px-6"` instead of `"px-4 px-6"`
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a date to a human-readable string
 */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Truncate text to a specified length with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

/**
 * Format large numbers with commas (Indian style)
 */
export function formatNumber(num: number): string {
  return num.toLocaleString("en-IN");
}

/**
 * Slugify a string for URL paths
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
