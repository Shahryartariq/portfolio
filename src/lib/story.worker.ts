/// <reference lib="webworker" />
import { createStory, type StoryEngine, type StoryMessage, type StoryOptions } from "./story-engine";

export type StoryIn = ({ type: "init"; canvas: OffscreenCanvas } & StoryOptions) | StoryMessage;

let engine: StoryEngine | null = null;

self.onmessage = (e: MessageEvent<StoryIn>) => {
  const m = e.data;
  if (m.type !== "init") return engine?.on(m);
  try {
    engine = createStory(m.canvas, m);
    self.postMessage("ready");
  } catch {
    self.postMessage("failed");
  }
};
