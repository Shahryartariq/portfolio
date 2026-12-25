"use client";

import { useEffect, useState } from "react";
import { AREA_LABEL, disciplines } from "@/data/disciplines";
import { Stage3D } from "./Stage3D";

/**
 * The 3D object on the home page, with a button for each area of work. It shows the four
 * shapes once by itself, and stops for good as soon as someone picks one.
 */
export function AreaStage() {
  const [active, setActive] = useState(-1);
  const [auto, setAuto] = useState(true);
  const area = disciplines[active];

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let next = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActive(next < disciplines.length ? next : -1);
      if (next++ === disciplines.length) window.clearInterval(timer);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [auto]);

  return (
    <div className="home-stage">
      <Stage3D shape={area?.shape ?? "core"} />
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
        {area?.line ?? "Pick an area to see its shape. Drag the points to spin them."}
      </p>
    </div>
  );
}
