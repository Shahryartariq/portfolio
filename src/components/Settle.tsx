"use client";

import { useEffect, useRef } from "react";

const HEX = "0123456789abcdef";

/**
 * Text that re-rolls through hex digits and settles, left to right, whenever it
 * changes. Screen readers only ever get the finished text.
 */
export function Settle({ text }: { text: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(text);

  useEffect(() => {
    const node = el.current;
    const from = shown.current;
    shown.current = text;
    if (!node || from === text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Leave the part that didn't change alone, so the eye goes to what did.
    let same = 0;
    while (same < text.length && text[same] === from[same]) same++;
    const t0 = performance.now();
    let frame = 0;
    const tick = () => {
      const done = same + Math.floor((performance.now() - t0) / 26);
      if (done >= text.length) {
        node.textContent = text;
        return;
      }
      let out = text.slice(0, done);
      for (let i = done; i < text.length; i++) out += text[i] === " " ? " " : HEX[(Math.random() * 16) | 0];
      node.textContent = out;
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = text;
    };
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={el} aria-hidden="true">
        {text}
      </span>
    </>
  );
}
