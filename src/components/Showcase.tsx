"use client";

import {
  Fragment,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

/**
 * The look the projects and open source sections share: a large headline, then panels
 * that each arrive once, the first time they come on screen. Mark a part with `data-watch`
 * to follow it, and with `data-reveal` to have it rise into place.
 */
export function Showcase({ className = "", children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.motion = "";
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          seen.unobserve(e.target);
          (e.target as HTMLElement).dataset.in = "";
        }
      },
      { threshold: 0.18 },
    );
    el.querySelectorAll("[data-watch]").forEach((part) => seen.observe(part));
    return () => seen.disconnect();
  }, []);

  return (
    <div className={`wrap show ${className}`} ref={root}>
      {children}
    </div>
  );
}

/** Words of a headline that rise into place one by one. `from` is how many words came before. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="show-word" style={{ "--n": from + i } as CSSProperties}>
        <span>{w}</span>
      </span>
    </Fragment>
  ));
}

type TitleProps = { text: string; id?: string; as?: "h1" | "h2" };

/** The headline of a page or of a part of one. */
export function ShowTitle({ text, id, as: Tag = "h2" }: TitleProps) {
  return (
    <Tag className={Tag === "h1" ? "show-title" : "show-title show-title-part"} id={id} data-watch>
      <Words text={text} />
    </Tag>
  );
}

type PanelProps = ComponentPropsWithoutRef<"article"> & { glow: string; index?: number };

/** A large panel with a soft light, in the project's own colour, that follows the pointer. */
export function ShowPanel({ glow, index = 0, className = "", children, ...rest }: PanelProps) {
  const follow = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const [x, y] = [e.clientX - r.left, e.clientY - r.top];
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--px", `${x / r.width - 0.5}`);
    el.style.setProperty("--py", `${y / r.height - 0.5}`);
  };
  return (
    <article
      className={`show-panel ${className}`}
      data-watch
      data-reveal
      style={{ "--glow": glow, "--n": index } as CSSProperties}
      onPointerMove={follow}
      {...rest}
    >
      {children}
    </article>
  );
}
