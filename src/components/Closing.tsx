"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { isLight } from "@/lib/theme";
import { createWordPoints } from "@/lib/word-points";

/**
 * The end of the home page. The points of the first screen come back, drift across the whole
 * width, and gather into the words as the reader arrives. The pointer pushes them aside, and
 * a click scatters them.
 *
 * The real heading stays on the page for screen readers. It is also what everyone sees when
 * they prefer less motion, or when the points can't be drawn.
 */
export function Closing({ words, id, children }: { words: string; id: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = root.current;
    const text = heading.current;
    if (!box || !text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true };
    let clean = () => {};

    const start = () => {
      const cv = document.createElement("canvas");
      cv.setAttribute("aria-hidden", "true");
      const points = createWordPoints(cv, isLight());
      if (!points) return;
      box.prepend(cv);
      const pointer = { x: -999, y: -999, on: 0, over: false };
      let gather = 0;
      let burst = 0;
      let frame = 0;
      let last = 0;

      const size = () => {
        const b = box.getBoundingClientRect();
        const r = text.getBoundingClientRect();
        const css = getComputedStyle(text);
        points.place(b.width, b.height, Math.min(2, window.devicePixelRatio || 1), {
          parts: [...text.children].map((word) => {
            const w = word.getBoundingClientRect();
            return { text: word.textContent ?? "", x: w.left - r.left, y: w.top - r.top + w.height / 2, w: w.width };
          }),
          x: r.left - b.left + r.width / 2,
          y: r.top - b.top + r.height / 2,
          w: r.width,
          h: r.height,
          size: parseFloat(css.fontSize),
          spacing: css.letterSpacing,
          family: css.fontFamily,
        });
      };

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const r = text.getBoundingClientRect();
        const h = window.innerHeight;
        // They start to gather when the words come into the window, and are done well before the page ends.
        const end = window.scrollY + h >= document.documentElement.scrollHeight - 8;
        const want = end ? 1 : Math.min(1, Math.max(0, (h * 0.98 - (r.top + r.height / 2)) / (h * 0.36)));
        gather += (want - gather) * (1 - Math.exp(-dt * 2.6));
        burst *= Math.exp(-dt * 2.4);
        pointer.on += ((pointer.over ? 1 : 0) - pointer.on) * 0.12;
        points.draw(now / 1000, gather, pointer, burst);
      };

      const io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(frame);
        if (!e.isIntersecting) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
      });
      const ro = new ResizeObserver(size);
      ro.observe(box);
      ro.observe(text);
      io.observe(box);
      box.dataset.points = "";

      const point = (e: PointerEvent) => {
        const b = box.getBoundingClientRect();
        pointer.x = e.clientX - b.left;
        pointer.y = e.clientY - b.top;
      };
      box.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse") return;
          point(e);
          pointer.over = true;
        },
        on,
      );
      box.addEventListener("pointerleave", () => (pointer.over = false), on);
      box.addEventListener(
        "click",
        (e) => {
          if ((e.target as Element).closest("a, button")) return;
          point(e);
          burst = 1;
        },
        on,
      );
      const theme = () => points.theme(isLight());
      window.addEventListener("portfolio:theme", theme, on);
      window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", theme, on);
      cv.addEventListener("webglcontextlost", () => delete box.dataset.points, on);

      clean = () => {
        cancelAnimationFrame(frame);
        io.disconnect();
        ro.disconnect();
        points.dispose();
        cv.remove();
        delete box.dataset.points;
      };
    };

    // The letters are measured in the site's own font, so wait for it.
    void document.fonts.ready.then(() => {
      if (!stop.signal.aborted) start();
    });
    return () => {
      stop.abort();
      clean();
    };
  }, [words]);

  return (
    <div className="closing" ref={root}>
      <h2 id={id}>
        <span className="sr-only">{words}</span>
        <span className="closing-words" aria-hidden="true" ref={heading}>
          {words.split(" ").map((word) => (
            <span key={word}>{word}</span>
          ))}
        </span>
      </h2>
      {children}
    </div>
  );
}
