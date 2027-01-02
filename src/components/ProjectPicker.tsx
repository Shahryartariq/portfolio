"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { NewTab } from "./NewTab";

type Card = { slug: string; name: string; areas: string; result: string; href: string; url: string; glow: string; screen: ReactNode };
type Filter = { label: string; cards: number[] };

/** A pointer that only passes over a name on its way elsewhere doesn't change the screen. */
const REST_MS = 90;

/**
 * The names of every project beside one large screen that never moves. Pointing at a name,
 * or reaching it with the keyboard, fades its screen in. A click opens its page. A finger
 * can't point, so there the first tap shows the screen and the second opens the page.
 * Nothing changes by itself.
 */
export function ProjectPicker({ cards, filters }: { cards: Card[]; filters: Filter[] }) {
  const [filter, setFilter] = useState(0);
  const [at, setAt] = useState(0);
  /** Only a tap is read aloud: with the keyboard the link itself already is. */
  const [tapped, setTapped] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);

  const point = (e: PointerEvent, i: number) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(wait.current);
    wait.current = setTimeout(() => setAt(i), REST_MS);
  };
  const tap = (e: MouseEvent, i: number) => {
    const { pointerType } = e.nativeEvent as globalThis.PointerEvent;
    if (i === at || (pointerType !== "touch" && pointerType !== "pen")) return;
    e.preventDefault();
    setTapped(true);
    setAt(i);
  };

  const card = cards[at];
  return (
    <section className="pick wrap" aria-label={`All ${cards.length} projects`} style={{ "--glow": card.glow } as CSSProperties}>
      <div className="pick-areas js-only" role="group" aria-label="Show projects by area">
        {filters.map((f, i) => (
          <button
            type="button"
            key={f.label}
            aria-pressed={i === filter}
            onClick={() => {
              setFilter(i);
              setAt(f.cards[0]);
            }}
          >
            {f.label} <span>{f.cards.length}</span>
          </button>
        ))}
      </div>

      {/* A short list has room to say what each project does. */}
      <ul className="pick-names" data-few={filter > 0 || undefined} onPointerLeave={() => clearTimeout(wait.current)}>
        {filters[filter].cards.map((i) => {
          const c = cards[i];
          return (
            <li key={c.slug}>
              <Link
                href={c.href}
                data-open={i === at || undefined}
                onPointerEnter={(e) => point(e, i)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAt(i)}
                onClick={(e) => tap(e, i)}
              >
                <b>{c.name}</b> <span>{filter > 0 ? c.result : c.areas}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="pick-show">
        {/* The same link as the name, so only the pointer needs it. */}
        <Link className="pick-screen" href={card.href} tabIndex={-1} aria-hidden="true">
          {cards.map((c, i) => (
            <span key={c.slug} data-open={i === at || undefined}>
              {c.screen}
            </span>
          ))}
        </Link>
        <div className="pick-say">
          <p aria-live={tapped ? "polite" : "off"}>
            <b>{card.name}</b> <span>{card.result}</span>
          </p>
          <p className="work-links">
            <Link className="show-go" href={card.href}>
              See how I built it<span className="sr-only">: {card.name}</span>
            </Link>
            <a className="show-go" href={card.url} target="_blank" rel="noopener">
              Open it<span className="sr-only">: {card.name}</span>
              <NewTab />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
