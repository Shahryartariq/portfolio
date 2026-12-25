"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { contributions, statusText } from "@/data/opensource";
import { PullStage } from "./PullStage";

/**
 * My pull requests to other people's projects. One project is open at a time: what
 * I changed on the left, and a demo of the bug and the fix on the right (below it
 * on phones). Every project's text and links are in the page even when closed.
 */
export function OpenSource() {
  const [open, setOpen] = useState(contributions[0].slug);
  const pressed = useRef<{ el: HTMLElement; top: number } | null>(null);

  // On phones the project that closes sits above the one that opens. Keep the name
  // that was tapped where it was, instead of letting it slide off the screen.
  useLayoutEffect(() => {
    if (!pressed.current) return;
    const { el, top } = pressed.current;
    pressed.current = null;
    window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
  }, [open]);

  return (
    <div className="oss" style={{ "--rows": contributions.length } as CSSProperties}>
      {contributions.map((c) => {
        const active = c.slug === open;
        return (
          <article className="oss-item" key={c.slug} aria-labelledby={`o-${c.slug}`} data-open={active || undefined}>
            <div className="oss-text">
              <h3 className="oss-name" id={`o-${c.slug}`}>
                <button
                  type="button"
                  aria-expanded={active}
                  aria-controls={`o-${c.slug}-body`}
                  aria-disabled={active || undefined}
                  onClick={(e) => {
                    if (active) return;
                    pressed.current = { el: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top };
                    setOpen(c.slug);
                  }}
                >
                  {c.name}
                </button>
              </h3>
              <p className="oss-meta">
                <span className="oss-marks" aria-hidden="true">
                  {c.pulls.map((p) => (
                    <span className="mark-pull" key={p.number} data-merged={p.merged || undefined} />
                  ))}
                </span>
                {c.org}, {statusText(c)}
              </p>
              <div className="oss-body" id={`o-${c.slug}-body`} hidden={!active}>
                <p>{c.text}</p>
                <p className="links">
                  {c.pulls.map((pr) => (
                    <a key={pr.number} href={pr.href} target="_blank" rel="noopener">
                      Pull request #{pr.number}
                      {!pr.merged && c.pulls.some((p) => p.merged) ? ", in review" : ""}
                      <span className="sr-only"> to {c.name} (opens in a new tab)</span>
                    </a>
                  ))}
                </p>
              </div>
            </div>
            {active && <PullStage pulls={c.pulls} project={c.name} />}
          </article>
        );
      })}
    </div>
  );
}
