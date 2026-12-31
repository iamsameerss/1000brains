/**
 * Grid classes that centre an incomplete last row, so a list whose count does
 * not divide evenly never leaves a hole on the right. Each card spans two
 * tracks, which lets the last row start on a half step.
 */

/** Two cards a row from md up. */
export const PAIR_GRID = "grid md:grid-cols-4";
export function pairCell(index: number, total: number) {
  return index === total - 1 && total % 2 === 1 ? "md:col-span-2 md:col-start-2" : "md:col-span-2";
}

/** Two cards a row from md up, three from lg up. */
export const TRIO_GRID = "grid md:grid-cols-4 lg:grid-cols-6";
export function trioCell(index: number, total: number) {
  const last = index === total - 1;
  const left = total % 3;
  return [
    "md:col-span-2",
    last && total % 2 === 1 && "md:max-lg:col-start-2",
    left === 1 && last && "lg:col-start-3",
    left === 2 && index === total - 2 && "lg:col-start-2",
  ]
    .filter(Boolean)
    .join(" ");
}
