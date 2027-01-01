"use client";

import { useEffect, useRef, useState } from "react";
import { AREA_LABEL, disciplines } from "@/data/disciplines";
import { useStory } from "./Story";

/** How long each shape stays, with the change into it. */
const STAY_MS = 6000;

/**
 * The place of the 3D object beside the introduction, with a button for each area of work.
 * It goes round the four areas by itself, slowly. It waits while someone holds or points
 * at the object, and stops for good as soon as they pick an area.
 */
export function AreaStage() {
  const send = useStory();
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const area = disciplines[active];

  useEffect(() => send({ type: "shape", id: area.shape }), [send, area]);

  useEffect(() => {
    const el = box.current;
    if (!auto || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = true;
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting));
    io.observe(el);
    const timer = window.setInterval(() => {
      if (document.hidden || !inView || el.matches(":hover, [data-dragging]")) return;
      setActive((i) => (i + 1) % disciplines.length);
    }, STAY_MS);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, [auto]);

  return (
    <div className="home-stage" data-shape={area.shape}>
      <div className="home-cloud" data-cloud ref={box} />
      <div className="home-areas js-only" role="group" aria-label="My areas of work">
        {disciplines.map((d, i) => (
          <button
            key={d.id}
            type="button"
            data-area={d.id}
            aria-pressed={i === active}
            onClick={() => {
              setAuto(false);
              setActive(i);
            }}
          >
            {AREA_LABEL[d.id]}
          </button>
        ))}
      </div>
      {/* Read aloud only once the visitor chooses, not while it plays by itself. */}
      <p className="home-say js-only" aria-live={auto ? "off" : "polite"}>
        {area.line}
      </p>
    </div>
  );
}
