import type { ShapeId } from "./shapes";

/** Dark theme colours (additive glow) and light theme colours (solid) of the points. */
export const AREA_COLORS: Record<ShapeId, { dark: string; light: string }> = {
  core: { dark: "#a9b6ff", light: "#2f43c7" },
  fullstack: { dark: "#7fb0ff", light: "#1650b8" },
  ai: { dark: "#c9a2ff", light: "#6630b8" },
  blockchain: { dark: "#f6c065", light: "#a86a00" },
  security: { dark: "#55e0c6", light: "#08806f" },
};

export function hexToRgb(hex: string): [number, number, number] {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}
