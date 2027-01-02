"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { cardAt, placeIn } from "@/lib/row";
import { NewTab } from "./NewTab";
import { Arrow } from "./ProjectDeck";

type Card = { slug: string; name: string; result: string; href: string; url: string; glow: string; screen: ReactNode };
type Filter = { label: string; cards: number[] };

/** How long a project stays open before the next one opens. */
const STAY_MS = 2800;
/** On a phone the row is a pile, one card above the other (the same width is in globals.css). */
const isPile = () => window.matchMedia("(max-width: 700px)").matches;

/**
 * Every project's screen in one 3D row. The one under the pointer turns to the reader and
 * the rest make room. It goes through them by itself until someone takes over with the
 * pointer, a tap, the arrows or the keyboard. The places come from the styles, so the row
 * is there before any script runs.
 */
export function ProjectRow({ cards, filters }: { cards: Card[]; filters: Filter[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState(0);
  const [at, setAt] = useState(0);
  const [taken, setTaken] = useState(false);
  const shown = filters[filter].cards;
  const count = shown.length;

  useEffect(() => {
    const box = stage.current;
    if (taken || !box) return;
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.3 });
    io.observe(box);
    const timer = setInterval(() => {
      if (seen && !less.matches && !document.hidden) setAt((n) => (n + 1) % count);
    }, STAY_MS);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [taken, count]);

  const open = (k: number) => {
    setTaken(true);
    setAt((k + count) % count);
  };

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || isPile()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const span = Math.min(1180, box.width - 40); // as wide as the text of the page
    open(cardAt((e.clientX - box.left - (box.width - span) / 2) / span, count));
  };

  // A click goes to the open project. A tap on another card opens that card first.
  const click = (e: MouseEvent<HTMLDivElement>) => {
    const { pointerType } = e.nativeEvent as globalThis.PointerEvent;
    if (!e.isTrusted || !e.detail || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const li = (e.target as Element).closest("li");
    const k = li ? shown.indexOf([...list.current!.children].indexOf(li)) : -1;
    if (k === at) return;
    if (pointerType === "mouse" && !isPile()) {
      // The open card is the one meant, even while the cards are still moving.
      e.preventDefault();
      list.current!.children[shown[at]].querySelector("a")!.click();
    } else if (k >= 0) {
      e.preventDefault();
      open(k);
    }
  };

  const card = cards[shown[at]];
  return (
    <section className="row" aria-label={`All ${cards.length} projects`} style={{ "--glow": card.glow } as CSSProperties}>
      <div className="row-areas wrap js-only" role="group" aria-label="Show projects by area">
        {filters.map((f, i) => (
          <button
            type="button"
            key={f.label}
            aria-pressed={i === filter}
            onClick={() => {
              setTaken(true);
              setFilter(i);
              setAt(0);
            }}
          >
            {f.label} <span>{f.cards.length}</span>
          </button>
        ))}
      </div>

      <div className="row-stage" ref={stage} onPointerMove={follow} onClickCapture={click}>
        <ul ref={list} style={{ "--gaps": Math.max(1, count - 1) } as CSSProperties}>
          {cards.map((c, i) => {
            const { k, place } = placeIn(shown, at, i);
            return (
              <li key={c.slug} data-place={place} style={{ "--k": k, "--i": i } as CSSProperties}>
                <Link
                  href={c.href}
                  draggable={false}
                  aria-label={`${c.name}: ${c.result}`}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && open(k)}
                >
                  {c.screen}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="row-foot wrap">
        {/* Read aloud only once the visitor moves it, not while it goes on by itself. */}
        <div className="row-say" key={card.slug}>
          <div aria-live={taken ? "polite" : "off"}>
            <p className="row-name">{card.name}</p>
            <p>{card.result}</p>
          </div>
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
        <div className="row-arrows js-only">
          <button type="button" aria-label="Previous project" onClick={() => open(at - 1)}>
            <Arrow back />
          </button>
          <button type="button" aria-label="Next project" onClick={() => open(at + 1)}>
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
