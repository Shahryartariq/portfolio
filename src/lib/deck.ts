/** Where a card of the turning row stands. `x` and `z` are in card widths, `turn` in degrees. */
export type Pose = { x: number; z: number; turn: number; shade: number; show: number; order: number };

/** How many cards away from the middle card `i` is, going the short way round. */
export function away(i: number, at: number, count: number) {
  const d = (((i - at) % count) + count) % count;
  return d > count / 2 ? d - count : d;
}

/**
 * The card in the middle faces the reader. Its neighbours stand behind it, turned towards
 * it, and the rest follow closer together. `spread` is 0 while they are still one pile.
 */
export function pose(d: number, spread = 1): Pose {
  const a = Math.abs(d);
  const near = Math.min(a, 1);
  const rest = Math.max(0, a - 1);
  const side = Math.sign(d);
  return {
    x: side * (near * 0.74 + rest * 0.4) * spread,
    z: -(near * 0.34 + rest * 0.12) * (0.35 + 0.65 * spread),
    turn: -side * near * 44 * spread,
    shade: Math.min(0.72, near * 0.3 + rest * 0.16),
    show: Math.min(1, Math.max(0, 4.6 - a)),
    order: 100 - Math.round(a * 10),
  };
}
