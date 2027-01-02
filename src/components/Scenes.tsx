"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Moves the pictures inside it. A part marked `data-scene` has its pictures stand up while
 * they scroll into view: `--t` goes from 1 to 0, and the styles say what that does. One
 * marked `data-tilt` also leans with the pointer. Without scripts, or with less motion
 * preferred, `--t` stays 0 and everything is simply in place.
 */
export function Scenes({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    const parts = [...root.current!.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => ({
      el,
      set: el.querySelector(".set")!,
      t: 0,
    }));
    let frame = 0;
    const draw = () => {
      frame = 0;
      const tall = window.innerHeight;
      // Measure them all first, so that no change makes the browser lay out the page again.
      const next = parts.map(({ set }) => {
        if (less.matches) return 0;
        const r = set.getBoundingClientRect();
        const left = 1 - Math.min(1, Math.max(0, (tall - r.top) / (Math.min(r.height, tall) * 0.75 + tall * 0.12)));
        return left * left * (3 - 2 * left);
      });
      parts.forEach((p, i) => {
        if (p.t !== next[i]) p.el.style.setProperty("--t", (p.t = next[i]).toFixed(4));
      });
    };
    const ask = () => (frame ||= requestAnimationFrame(draw));
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    less.addEventListener("change", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      less.removeEventListener("change", ask);
    };
  }, []);

  const lean = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = (e.target as Element).closest<HTMLElement>("[data-tilt]");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const rest = (e: PointerEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-tilt]");
    if (!el || el.contains(e.relatedTarget as Node | null)) return;
    el.style.removeProperty("--mx");
    el.style.removeProperty("--my");
  };

  return (
    <div ref={root} onPointerMove={lean} onPointerOut={rest}>
      {children}
    </div>
  );
}
