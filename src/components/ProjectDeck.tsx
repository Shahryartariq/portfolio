"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { away, pose, type Pose } from "@/lib/deck";

type Card = { name: string; line: string; href: string; glow: string; screen: StaticImageData };

/** How long a project stays in the middle before the next one takes its place. */
const STAY_MS = 3800;

const look = (p: Pose): CSSProperties => ({
  transform: `translate3d(calc(var(--w) * ${p.x.toFixed(4)}), 0, calc(var(--w) * ${p.z.toFixed(4)})) rotateY(${p.turn.toFixed(2)}deg)`,
  opacity: Number(p.show.toFixed(3)),
  zIndex: p.order,
});

export const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={back ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
  </svg>
);

/**
 * Large project screens standing in a half circle. They fan out of one pile as the reader
 * scrolls to them, then turn by themselves until someone takes over with the arrows, a
 * drag or swipe, or the keyboard. Each screen opens its project's page.
 *
 * With less motion preferred nothing moves by itself and the arrows change it at once.
 * Without scripts it is a plain grid (the styles for that are in layout.tsx).
 */
export function ProjectDeck({ cards }: { cards: Card[] }) {
  const count = cards.length;
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  /** `at` is the place now and `to` the place it is going to. Both keep counting past the last card. */
  const move = useRef({ at: 0, to: 0, held: false, taken: false });
  const [active, setActive] = useState(0);
  const [taken, setTaken] = useState(false);

  const name = useCallback((at: number) => setActive(((Math.round(at) % count) + count) % count), [count]);
  const go = useCallback(
    (to: number) => {
      move.current.to = to;
      name(to);
    },
    [name],
  );
  const take = () => {
    move.current.taken = true;
    setTaken(true);
  };
  const step = (way: 1 | -1) => {
    take();
    go(Math.round(move.current.to) + way);
  };

  useEffect(() => {
    const box = stage.current;
    const ul = list.current;
    if (!box || !ul) return;
    const m = move.current;
    const items = [...ul.children] as HTMLElement[];
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true };
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let spread = less.matches ? 1 : 0;
    let frame = 0;
    let last = 0;
    let since = 0;
    let drawn = "";

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const calm = less.matches;
      const r = box.getBoundingClientRect();
      // The pile opens while the row comes up from the bottom of the window.
      const seen = (window.innerHeight - r.top) / (r.height * 0.55 + window.innerHeight * 0.3);
      const open = calm ? 1 : Math.min(1, Math.max(0, seen - 0.25) / 0.75);
      spread += (open - spread) * (calm ? 1 : 1 - Math.exp(-dt * 7));

      since += dt * 1000;
      const wait = m.held || m.taken || calm || document.hidden || spread < 0.96 || box.matches(":hover, :focus-within");
      if (wait) since = 0;
      else if (since > STAY_MS) {
        since = 0;
        go(Math.round(m.to) + 1);
      }

      if (!m.held) m.at += (m.to - m.at) * (calm ? 1 : 1 - Math.exp(-dt * 5.5));
      if (Math.abs(m.to - m.at) < 0.0005) m.at = m.to;
      tilt.x += (tilt.tx - tilt.x) * 0.07;
      tilt.y += (tilt.ty - tilt.y) * 0.07;

      const state = [m.at, spread, tilt.x, tilt.y].map((x) => x.toFixed(4)).join();
      if (state === drawn) return;
      drawn = state;
      const s = spread * spread * (3 - 2 * spread);
      ul.style.transform = `translateY(${((1 - s) * 5).toFixed(2)}rem) rotateX(${((1 - s) * 16 - tilt.y * 5).toFixed(2)}deg) rotateY(${(tilt.x * 7).toFixed(2)}deg)`;
      items.forEach((el, i) => {
        const p = pose(away(i, m.at, count), s);
        Object.assign(el.style, look(p), { zIndex: String(p.order), opacity: String(p.show.toFixed(3)) });
        el.style.setProperty("--shade", p.shade.toFixed(3));
      });
    };

    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(frame);
        if (!e.isIntersecting) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(box);

    /* Drag with the mouse, swipe with a finger. A drag never opens a project. */
    let down: { x: number; from: number; id: number; moved: boolean; v: number; t: number } | null = null;
    let block = false;
    box.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0) return;
        block = false;
        down = { x: e.clientX, from: m.at, id: e.pointerId, moved: false, v: 0, t: e.timeStamp };
      },
      on,
    );
    box.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "mouse" && !less.matches) {
          const r = box.getBoundingClientRect();
          tilt.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
          tilt.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
        }
        if (down?.id !== e.pointerId) return;
        const dx = e.clientX - down.x;
        if (!down.moved) {
          if (Math.abs(dx) < 8) return;
          down.moved = m.held = true;
          box.dataset.dragging = "";
          box.setPointerCapture(e.pointerId);
          take();
        }
        const to = down.from - dx / (items[0].offsetWidth * 0.62);
        down.v = (to - m.at) / Math.max(1, e.timeStamp - down.t);
        down.t = e.timeStamp;
        m.at = to;
        name(to); // the caption keeps up with the hand
      },
      on,
    );
    const up = (e: PointerEvent) => {
      if (down?.id !== e.pointerId) return;
      if (down.moved) {
        block = true;
        m.held = false;
        delete box.dataset.dragging;
        // A quick flick carries on to the next card, or a few.
        const flick = e.timeStamp - down.t < 80 ? Math.max(-2, Math.min(2, down.v * 160)) : 0;
        go(Math.round(m.at + flick));
      }
      down = null;
    };
    box.addEventListener("pointerup", up, on);
    box.addEventListener("pointercancel", up, on);
    box.addEventListener("pointerleave", () => (tilt.tx = tilt.ty = 0), on);
    box.addEventListener(
      "click",
      (e) => {
        if (!block) return;
        block = false;
        e.preventDefault();
        e.stopPropagation();
      },
      { signal: stop.signal, capture: true },
    );
    // Tabbing through the links brings each project to the middle.
    items.forEach((el, i) =>
      el.addEventListener(
        "focusin",
        (e) => {
          if (!(e.target as HTMLElement).matches(":focus-visible")) return;
          take();
          go(Math.round(m.to) + Math.round(away(i, m.to, count)));
        },
        on,
      ),
    );

    return () => {
      stop.abort();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [count, go, name]);

  const card = cards[active];
  return (
    <div className="deck" style={{ "--glow": card.glow } as CSSProperties}>
      <div className="deck-stage" ref={stage}>
        <ul ref={list}>
          {cards.map((c, i) => {
            const p = pose(away(i, 0, count));
            return (
              <li key={c.href} style={{ ...look(p), "--shade": p.shade } as CSSProperties}>
                <Link href={c.href} draggable={false}>
                  <Image src={c.screen} alt="" sizes="(max-width: 700px) 78vw, 736px" draggable={false} />
                  <span className="deck-name">{c.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="deck-foot js-only">
        <button type="button" aria-label="Previous project" onClick={() => step(-1)}>
          <Arrow back />
        </button>
        {/* Read aloud only once the visitor moves it, not while it turns by itself. */}
        <div className="deck-say" aria-live={taken ? "polite" : "off"}>
          <p key={active}>
            <b>{card.name}</b>
            <span>{card.line}</span>
          </p>
        </div>
        <button type="button" aria-label="Next project" onClick={() => step(1)}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}
