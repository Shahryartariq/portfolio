/** Where a card stands in the row of projects: in front of the open one, open, behind it, or taken out. */
export type Place = "before" | "open" | "after" | "out";

/** The place of project `i`, and how many shown cards stand before it. */
export function placeIn(shown: number[], at: number, i: number): { k: number; place: Place } {
  const k = shown.indexOf(i);
  if (k < 0) return { k: 0, place: "out" };
  return { k, place: k < at ? "before" : k > at ? "after" : "open" };
}

/**
 * Which card the pointer opens. The pointer and the cards move along the same line: `x` is
 * how far along the row the pointer is, from 0 to 1. So the card under it is always the open
 * one, and the row never jumps about under a still pointer.
 */
export function cardAt(x: number, count: number) {
  return Math.min(count - 1, Math.max(0, Math.round(x * (count - 1))));
}
