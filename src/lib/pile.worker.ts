/// <reference lib="webworker" />
import { callPile, createPile, type Pile, type PileCall, type PileEvent, type PileOptions } from "./pile-engine";

export type PileIn = ({ call: "init"; canvas: OffscreenCanvas } & PileOptions) | PileCall;
export type PileOut = { type: "ready" } | { type: "failed" } | PileEvent;

let pile: Pile | null = null;
const post = (m: PileOut) => self.postMessage(m);

self.onmessage = (e: MessageEvent<PileIn>) => {
  const m = e.data;
  if (m.call !== "init") {
    if (pile) callPile(pile, m);
    return;
  }
  try {
    pile = createPile(m.canvas, m, post);
    post({ type: "ready" });
  } catch {
    post({ type: "failed" });
  }
};
