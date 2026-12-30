import { describe, expect, it } from "vitest";
import { away, pose } from "@/lib/deck";

describe("away", () => {
  it("goes the short way round", () => {
    expect(away(0, 0, 11)).toBe(0);
    expect(away(1, 0, 11)).toBe(1);
    expect(away(10, 0, 11)).toBe(-1);
    expect(away(5, 0, 11)).toBe(5);
    expect(away(6, 0, 11)).toBe(-5);
  });

  it("keeps counting past the last card and before the first", () => {
    expect(away(0, 11, 11)).toBe(0);
    expect(away(1, 23, 11)).toBe(0);
    expect(away(10, -1, 11)).toBe(0);
    expect(away(0, 10.5, 11)).toBeCloseTo(0.5);
  });
});

describe("pose", () => {
  it("shows the middle card flat, clear and on top", () => {
    const p = pose(0);
    expect([p.x, p.z, p.turn, p.shade].map(Math.abs)).toEqual([0, 0, 0, 0]);
    expect(p.show).toBe(1);
    expect(p.order).toBeGreaterThan(pose(1).order);
  });

  it("mirrors the two sides and turns them towards the middle", () => {
    const [l, r] = [pose(-1), pose(1)];
    expect(l.x).toBe(-r.x);
    expect(l.turn).toBeGreaterThan(0);
    expect(r.turn).toBeLessThan(0);
    expect(l.z).toBe(r.z);
  });

  it("hides a card before it jumps to the other side", () => {
    expect(pose(5.5).show).toBe(0);
    expect(pose(-5.5).show).toBe(0);
  });
});
