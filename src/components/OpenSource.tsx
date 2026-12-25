"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { contributions, statusText } from "@/data/opensource";
import { pullDemos } from "@/data/pull-demos";
import type { PileCall, PileEvent, PileOptions, Spot } from "@/lib/pile-engine";
import type { PileIn, PileOut } from "@/lib/pile.worker";
import { PullPanel, type PanelPull } from "./PullPanel";

const pulls: (PanelPull & { color: string })[] = contributions
  .flatMap((c) => c.pulls.map((p) => ({ ...p, project: c.name, color: c.color })))
  .map((p, index) => ({ ...p, index }));

function isLight() {
  const t = document.documentElement.dataset.theme;
  if (t === "light") return true;
  if (t === "dark") return false;
  return window.matchMedia("(prefers-color-scheme: light)").matches;
}

type Driver = { send(m: PileCall): void; dispose(): void };

/**
 * My pull requests to other people's projects, as a pile of 3D names to throw about.
 * Picking one clears the stage and plays its bug and its fix there. The list under
 * the stage does the same for the keyboard, and holds the full text for readers
 * without scripts. The 3D runs in a Web Worker where it can, and loads when the
 * section comes near the screen. `children` is the section's heading, which the names
 * fall past.
 */
export function OpenSource({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const driver = useRef<Driver | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const stepped = useRef<1 | -1>(1);
  const openRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [fixed, setFixed] = useState(false);
  const [tip, setTip] = useState<{ index: number; x: number; y: number } | null>(null);

  const pick = useCallback((index: number, from: HTMLElement | null) => {
    opener.current = from;
    setTip(null);
    setFixed(false);
    setOpen(index);
  }, []);

  /** Where the opened project's heading is, which is where its 3D name goes. */
  const spot = useCallback((): Spot | null => {
    const el = stage.current?.querySelector(".pull-name span");
    if (!el || !stage.current) return null;
    const [r, s] = [el.getBoundingClientRect(), stage.current.getBoundingClientRect()];
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, width: r.width };
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let started = false;
    let inView = false;
    let drop = false;
    const canvas = document.createElement("canvas");
    el.appendChild(canvas);
    const send = (m: PileCall) => driver.current?.send(m);
    const at = { x: 0, y: 0 };

    const onEvent = (e: PileEvent) => {
      if (e.type === "pick") {
        pick(e.index, null);
        return;
      }
      el.dataset.over = e.index === null ? "" : "word";
      setTip(e.index === null ? null : { index: e.index, ...at });
    };

    const start = async () => {
      if (started || disposed) return;
      started = true;
      const opts: PileOptions = {
        words: pulls.map((p) => ({ name: p.project, color: p.color, solid: !!p.merged })),
        width: el.clientWidth,
        height: el.clientHeight,
        head: stage.current?.querySelector<HTMLElement>(".section-head")?.offsetHeight ?? 0,
        dpr: window.devicePixelRatio || 1,
        still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        light: isLight(),
      };
      if ("transferControlToOffscreen" in canvas && typeof Worker === "function") {
        const offscreen = canvas.transferControlToOffscreen();
        const worker = new Worker(new URL("../lib/pile.worker.ts", import.meta.url), { type: "module" });
        worker.onmessage = (e: MessageEvent<PileOut>) => {
          if (e.data.type === "ready") setReady(true);
          else if (e.data.type === "failed") setFailed(true);
          else onEvent(e.data);
        };
        worker.onerror = () => setFailed(true);
        const init: PileIn = { call: "init", canvas: offscreen, ...opts };
        worker.postMessage(init, [offscreen]);
        driver.current = { send: (m) => worker.postMessage(m), dispose: () => worker.terminate() };
      } else {
        try {
          const { callPile, createPile } = await import("@/lib/pile-engine");
          if (disposed) return;
          const pile = createPile(canvas, opts, onEvent);
          driver.current = { send: (m) => callPile(pile, m), dispose: () => pile.dispose() };
          setReady(true);
        } catch {
          setFailed(true);
          return;
        }
      }
      // What happened while it was loading.
      send({ call: "visible", args: [inView] });
      if (drop) send({ call: "drop", args: [] });
      const where = spot();
      if (openRef.current !== null && where) send({ call: "open", args: [openRef.current, where] });
    };

    // Load when the section is close; let the names fall once it's properly in view.
    const near = new IntersectionObserver(([e]) => e.isIntersecting && void start(), { rootMargin: "500px 0px" });
    near.observe(el);
    const seen = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        inView = e.isIntersecting;
        send({ call: "visible", args: [inView] });
        if (!drop && e.intersectionRatio > 0.3) {
          drop = true;
          send({ call: "drop", args: [] });
        }
      },
      { threshold: [0, 0.3] },
    );
    seen.observe(el);

    const ro = new ResizeObserver(() => {
      send({ call: "resize", args: [el.clientWidth, el.clientHeight, window.devicePixelRatio || 1] });
      const where = spot();
      if (openRef.current !== null && where) send({ call: "open", args: [openRef.current, where] });
    });
    ro.observe(el);

    let lastY = window.scrollY;
    let lastShake = 0;
    const onScroll = () => {
      const [dy, now] = [window.scrollY - lastY, performance.now()];
      lastY = window.scrollY;
      if (!inView || Math.abs(dy) < 24 || now - lastShake < 160) return;
      lastShake = now;
      send({ call: "shake", args: [dy * 0.05] });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const where = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      at.x = e.clientX - r.left;
      at.y = e.clientY - r.top;
      return [at.x, at.y] as const;
    };
    const root = stage.current!;
    let down: { x: number; y: number; id: number; moved: boolean } | null = null;
    const onMove = (e: PointerEvent) => {
      if (down && down.id !== e.pointerId) return;
      const [x, y] = where(e);
      if (down && Math.hypot(x - down.x, y - down.y) > 7) down.moved = true;
      send({ call: "move", args: [x, y] });
      setTip((t) => (t ? (down?.moved ? null : { ...t, x, y }) : t));
    };
    const onDown = (e: PointerEvent) => {
      if (openRef.current !== null || e.button !== 0) return;
      const [x, y] = where(e);
      down = { x, y, id: e.pointerId, moved: false };
      el.setPointerCapture(e.pointerId);
      el.dataset.held = "";
      send({ call: "down", args: [x, y] });
    };
    const onUp = (e: PointerEvent) => {
      if (!down || down.id !== e.pointerId) return;
      const tapped = e.type === "pointerup" && !down.moved;
      down = null;
      delete el.dataset.held;
      send({ call: "up", args: [tapped] });
      if (e.pointerType !== "mouse") send({ call: "move", args: [null] });
    };
    const onLeave = () => {
      if (!down) send({ call: "move", args: [null] });
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    // The whole stage, so the opened name leans towards the pointer too.
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);

    const onTheme = () => send({ call: "theme", args: [isLight()] });
    const scheme = window.matchMedia("(prefers-color-scheme: light)");
    window.addEventListener("portfolio:theme", onTheme);
    scheme.addEventListener("change", onTheme);

    return () => {
      disposed = true;
      near.disconnect();
      seen.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("portfolio:theme", onTheme);
      scheme.removeEventListener("change", onTheme);
      driver.current?.dispose();
      driver.current = null;
      canvas.remove();
    };
  }, [pick, spot]);

  // Clear the stage for the opened pull request, or let the pile fall again.
  useLayoutEffect(() => {
    const before = openRef.current;
    openRef.current = open;
    if (open === null) {
      if (before === null) return;
      driver.current?.send({ call: "close", args: [] });
      opener.current?.focus({ preventScroll: true });
      return;
    }
    const where = spot();
    if (where) driver.current?.send({ call: "open", args: [open, where] });
    const el = stage.current!;
    if (before !== null) {
      // The panel is a new one, so give the arrow that was pressed its focus back.
      el.querySelectorAll<HTMLElement>(".pull-steps button")[stepped.current === 1 ? 1 : 0]?.focus({ preventScroll: true });
      return;
    }
    el.querySelector<HTMLElement>(".pull-name")?.focus({ preventScroll: true });
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.35) el.scrollIntoView({ block: "start" });
  }, [open, spot]);

  const close = useCallback(() => {
    setFixed(false);
    setOpen(null);
  }, []);

  const step = (by: 1 | -1) => {
    stepped.current = by;
    setFixed(false);
    setOpen((i) => ((i ?? 0) + by + pulls.length) % pulls.length);
  };

  const onFixed = useCallback((on: boolean, from: HTMLElement | null) => {
    if (from && flood.current && stage.current) {
      const [r, s] = [from.getBoundingClientRect(), stage.current.getBoundingClientRect()];
      flood.current.style.setProperty("--x", `${r.left - s.left + r.width / 2}px`);
      flood.current.style.setProperty("--y", `${r.top - s.top + r.height / 2}px`);
    }
    setFixed(on);
    driver.current?.send({ call: "fix", args: [on] });
  }, []);

  const pull = open === null ? null : pulls[open];
  const hinted = tip ? pulls[tip.index] : null;

  return (
    <>
      <div
        className="pile"
        ref={stage}
        data-ready={ready || undefined}
        data-failed={failed || undefined}
        data-open={pull ? true : undefined}
        style={{ "--c": pull?.color } as CSSProperties}
        onKeyDown={(e) => {
          if (e.key === "Escape" && pull) close();
        }}
      >
        {children}
        <div className="pile-flood" ref={flood} data-on={(pull && fixed) || undefined} />
        <div className="pile-canvas" ref={host} aria-hidden="true" />
        {failed && !pull && (
          <div className="pile-flat" aria-hidden="true">
            {pulls.map((p) => (
              <span key={p.number} data-merged={p.merged || undefined} style={{ "--c": p.color } as CSSProperties}>
                {p.project}
              </span>
            ))}
          </div>
        )}
        {hinted && tip && !pull && (
          <p className="pile-tip" aria-hidden="true" style={{ left: tip.x, top: tip.y }}>
            <b>{pullDemos[hinted.number].title}</b> {hinted.merged ? "merged" : "in review"}
          </p>
        )}
        <p className="sr-only" aria-live="polite">
          {pull ? `${pull.project}, ${pull.index + 1} of ${pulls.length}` : ""}
        </p>
        {pull && (
          <PullPanel key={pull.number} pull={pull} total={pulls.length} onFixed={onFixed} onStep={step} onClose={close} />
        )}
      </div>
      <div className="wrap oss">
        {contributions.map((c) => {
          const mine = pulls.filter((p) => p.project === c.name).map((p) => p.index);
          return (
            <article className="oss-item" key={c.slug} aria-labelledby={`o-${c.slug}`}>
              <h3 className="oss-name" id={`o-${c.slug}`}>
                <button
                  type="button"
                  style={{ "--c": c.color } as CSSProperties}
                  aria-current={pull?.project === c.name || undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") driver.current?.send({ call: "jump", args: [mine] });
                  }}
                  onClick={(e) => pick(mine[0], e.currentTarget)}
                >
                  {c.name}
                </button>
              </h3>
              <p className="oss-meta">{statusText(c)}</p>
              <div className="oss-body" hidden>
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
            </article>
          );
        })}
      </div>
    </>
  );
}
