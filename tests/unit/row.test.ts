import { describe, expect, it } from "vitest";
import { cardAt, placeIn } from "@/lib/row";

describe("placeIn", () => {
  it("puts cards before and after the open one, and takes out the ones not shown", () => {
    const shown = [1, 2, 9];
    expect(placeIn(shown, 1, 1)).toEqual({ k: 0, place: "before" });
    expect(placeIn(shown, 1, 2)).toEqual({ k: 1, place: "open" });
    expect(placeIn(shown, 1, 9)).toEqual({ k: 2, place: "after" });
    expect(placeIn(shown, 1, 0).place).toBe("out");
  });
});

describe("cardAt", () => {
  it("goes from the first card to the last, and stays there past the ends", () => {
    expect(cardAt(-0.2, 14)).toBe(0);
    expect(cardAt(0, 14)).toBe(0);
    expect(cardAt(0.5, 3)).toBe(1);
    expect(cardAt(1, 14)).toBe(13);
    expect(cardAt(1.4, 14)).toBe(13);
    expect(cardAt(0.7, 1)).toBe(0);
  });

  it("always opens a card that is under the pointer", () => {
    const [span, w] = [1180, 656];
    for (const count of [2, 3, 14]) {
      const step = Math.min(w + 28, (span - w) / (count - 1));
      for (let x = 0; x <= span; x += 10) {
        const left = cardAt(x / span, count) * step;
        // Half a step of room on each side, because the pointer opens the nearest card.
        expect(x).toBeGreaterThanOrEqual(left - step / 2 - 1);
        expect(x).toBeLessThanOrEqual(left + w + step / 2 + 1);
      }
    }
  });
});
