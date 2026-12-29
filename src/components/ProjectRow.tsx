"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Item = { name: string; href: string; screen: StaticImageData };

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={back ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
  </svg>
);

/**
 * A row of project pictures that moves sideways, by its two arrows, by swiping or with the
 * keyboard. Each picture opens its project's page. `children` is the text beside the row.
 */
export function ProjectRow({ items, children }: { items: Item[]; children: ReactNode }) {
  const strip = useRef<HTMLUListElement>(null);
  /** Where the row is sliding to, so quick presses add up instead of getting lost. */
  const goal = useRef<number | null>(null);
  const [at, setAt] = useState({ start: true, end: false });

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const look = () => {
      // Snapping can stop it a little to the side of where it was sent.
      if (goal.current !== null && Math.abs(el.scrollLeft - goal.current) < 30) goal.current = null;
      const start = el.scrollLeft < 4;
      const end = el.scrollLeft > el.scrollWidth - el.clientWidth - 4;
      setAt((was) => (was.start === start && was.end === end ? was : { start, end }));
    };
    const byHand = () => {
      goal.current = null;
    };
    look();
    el.addEventListener("pointerdown", byHand, { passive: true });
    el.addEventListener("wheel", byHand, { passive: true });
    el.addEventListener("scroll", look, { passive: true });
    const size = new ResizeObserver(look);
    size.observe(el);
    return () => {
      el.removeEventListener("pointerdown", byHand);
      el.removeEventListener("wheel", byHand);
      el.removeEventListener("scroll", look);
      size.disconnect();
    };
  }, []);

  const move = (way: 1 | -1) => {
    const el = strip.current;
    const [first, second] = el?.children ?? [];
    if (!el || !first || !second) return;
    // As many pictures as fit whole, so none is skipped.
    const one = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const less = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const to = (goal.current ?? el.scrollLeft) + way * Math.max(1, Math.floor(el.clientWidth / one)) * one;
    goal.current = Math.min(el.scrollWidth - el.clientWidth, Math.max(0, to));
    el.scrollTo({ left: goal.current, behavior: less ? "instant" : "smooth" });
  };

  return (
    <div className="home-all home-row" data-watch data-reveal>
      <div className="home-row-say">
        {children}
        {/* They stay focusable at either end, so the keyboard doesn't lose its place. */}
        <div className="home-row-arrows js-only">
          <button type="button" aria-label="Previous projects" aria-disabled={at.start} onClick={() => !at.start && move(-1)}>
            <Arrow back />
          </button>
          <button type="button" aria-label="More projects" aria-disabled={at.end} onClick={() => !at.end && move(1)}>
            <Arrow />
          </button>
        </div>
      </div>
      <ul className="home-row-strip" ref={strip} data-start={at.start || undefined} data-end={at.end || undefined}>
        {items.map((p) => (
          <li key={p.href}>
            <Link href={p.href} draggable={false}>
              <Image src={p.screen} alt="" sizes="200px" draggable={false} />
              <span>{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
