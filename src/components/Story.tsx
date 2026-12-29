"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import type { ShapeId } from "@/lib/shapes";
import type { Place, StoryEngine, StoryMessage, StoryOptions } from "@/lib/story-engine";
import type { StoryIn } from "@/lib/story.worker";

type Send = (m: StoryMessage) => void;
/** Either a worker that renders on an OffscreenCanvas, or the engine on the main thread. */
type Driver = { send: Send; dispose(): void };

const StoryContext = createContext<Send>(() => {});
/** Tells the 3D object something, such as which shape to take. */
export const useStory = () => useContext(StoryContext);

const isLight = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The logo for the lid. It is drawn here because a worker doesn't have the site's font. */
function drawMark(): Promise<ImageBitmap | null> {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  if (!x) return Promise.resolve(null);
  x.strokeStyle = x.fillStyle = "#fff";
  x.lineWidth = 9;
  x.strokeRect(38, 38, 180, 180);
  x.font = `800 66px ${getComputedStyle(document.body).fontFamily}`;
  if ("fontStretch" in x) x.fontStretch = "expanded";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText("MST", 128, 132, 150);
  return createImageBitmap(c, { imageOrientation: "flipY" }).catch(() => null);
}

/**
 * The home page's 3D story. One canvas stays behind the introduction and the products.
 * Beside the introduction it draws a cloud of points in the place marked `data-cloud`. As
 * the products come in, the points gather into a laptop in the place marked `data-laptop`,
 * and each `data-panel` is shown in turn.
 *
 * Without WebGL, without scripts, and for visitors who prefer less motion, nothing is
 * pinned: the products are a plain list with a picture each.
 */
export function Story({ products, children }: { products: StoryOptions["products"]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const driver = useRef<Driver | null>(null);
  const shape = useRef<ShapeId>("fullstack");

  const send = useCallback<Send>((m) => {
    if (m.type === "shape") shape.current = m.id;
    driver.current?.send(m);
  }, []);

  useEffect(() => {
    const story = root.current;
    const stage = pin.current;
    const cloud = story?.querySelector<HTMLElement>("[data-cloud]");
    const tour = story?.querySelector<HTMLElement>("[data-tour]");
    const laptop = story?.querySelector<HTMLElement>("[data-laptop]");
    if (!story || !stage || !cloud || !tour || !laptop) return;
    const panels = [...tour.querySelectorAll<HTMLElement>("[data-panel]")];
    const count = panels.length;
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    const roomy = window.matchMedia("(min-height: 480px)");
    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true };
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    stage.appendChild(canvas);

    let failed = false;
    const pinned = () => !failed && !less.matches && roomy.matches;

    /** 0 beside the introduction, 1 when the first product fills the window, then 2, 3. */
    const progress = () => {
      const r = tour.getBoundingClientRect();
      const h = stage.clientHeight;
      if (r.top > 0) return clamp(1 - r.top / h);
      return 1 + clamp(-r.top / Math.max(1, r.height - h)) * (count - 1);
    };

    const place = (r: DOMRect, by: DOMRect): Place => ({
      x: r.left - by.left + r.width / 2,
      y: r.top - by.top + r.height / 2,
      w: r.width,
      h: r.height,
    });

    let queued = 0;
    const follow = () => {
      queued = 0;
      const p = pinned() ? progress() : 0;
      send({ type: "scroll", p, cloud: place(cloud.getBoundingClientRect(), stage.getBoundingClientRect()) });
      story.style.setProperty("--leaving", smooth(0.14, 0.3, p).toFixed(3));
      if (!pinned()) return;
      // One product at a time: each leaves before the next one comes.
      panels.forEach((el, i) => {
        const d = p - (i + 1);
        const shown = d > 0 ? 1 - smooth(0.16, 0.36, d) : 1 - smooth(0.14, 0.34, -d);
        el.style.opacity = String(shown);
        el.style.transform = `translateY(${(-d * 5).toFixed(2)}rem)`;
        el.toggleAttribute("data-on", shown > 0.5);
      });
    };
    const queue = () => {
      if (!queued) queued = requestAnimationFrame(follow);
    };

    const size = () => {
      if (pinned()) story.dataset.pinned = "";
      else {
        delete story.dataset.pinned;
        for (const el of panels) el.removeAttribute("style");
      }
      send({
        type: "size",
        width: stage.clientWidth,
        height: stage.clientHeight,
        dpr: window.devicePixelRatio || 1,
        laptop: place(laptop.getBoundingClientRect(), (laptop.offsetParent ?? tour).getBoundingClientRect()),
      });
      follow();
    };

    const fail = () => {
      if (stop.signal.aborted) return;
      failed = true;
      story.dataset.failed = "";
      driver.current?.dispose();
      driver.current = null;
      size();
    };

    const start = async () => {
      const mark = await drawMark();
      if (stop.signal.aborted) return;
      const options: StoryOptions = {
        width: stage.clientWidth,
        height: stage.clientHeight,
        dpr: window.devicePixelRatio || 1,
        small: window.innerWidth < 700,
        still: less.matches,
        light: isLight(),
        shape: shape.current,
        // Full addresses, because a worker has its own idea of where it is.
        products: products.map((p) => ({
          ...p,
          src: new URL(p.src, location.href).href,
          light: p.light && new URL(p.light, location.href).href,
        })),
        mark,
      };
      const ready = () => {
        story.dataset.ready = "";
        size();
      };
      if ("transferControlToOffscreen" in canvas && typeof Worker === "function") {
        const offscreen = canvas.transferControlToOffscreen();
        const worker = new Worker(new URL("../lib/story.worker.ts", import.meta.url), { type: "module" });
        worker.onmessage = (e: MessageEvent<string>) => (e.data === "ready" ? ready() : fail());
        worker.onerror = fail;
        const init: StoryIn = { type: "init", canvas: offscreen, ...options };
        worker.postMessage(init, mark ? [offscreen, mark] : [offscreen]);
        driver.current = { send: (m) => worker.postMessage(m), dispose: () => worker.terminate() };
        return;
      }
      const { createStory } = await import("@/lib/story-engine");
      if (stop.signal.aborted) return;
      const engine: StoryEngine = createStory(canvas, options);
      engine.on({ type: "shape", id: shape.current });
      driver.current = { send: (m) => engine.on(m), dispose: () => engine.dispose() };
      ready();
    };

    size();
    // Start when the browser is idle, so the page can be used first.
    const useIdle = "requestIdleCallback" in window;
    const idle = useIdle
      ? window.requestIdleCallback(() => void start().catch(fail), { timeout: 2000 })
      : window.setTimeout(() => void start().catch(fail), 900);

    const ro = new ResizeObserver(size);
    ro.observe(stage);
    ro.observe(story);
    window.addEventListener("scroll", queue, on);
    less.addEventListener("change", size, on);
    roomy.addEventListener("change", size, on);

    let inView = true;
    const showing = () => send({ type: "visible", visible: inView && !document.hidden });
    const io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      showing();
    });
    io.observe(story);
    document.addEventListener("visibilitychange", showing, on);
    const theme = () => send({ type: "theme", light: isLight() });
    window.addEventListener("portfolio:theme", theme, on);
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", theme, on);

    // The object leans towards the mouse. On it, a drag turns it, and a click scatters the points.
    const handles: EventTarget[] = [cloud, laptop];
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const r = stage.getBoundingClientRect();
        send({
          type: "pointer",
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: 1 - ((e.clientY - r.top) / r.height) * 2,
          over: e.target === cloud,
        });
      },
      on,
    );
    let down: { x: number; id: number; moved: number } | null = null;
    for (const el of [cloud, laptop]) {
      el.addEventListener(
        "pointerdown",
        (e) => {
          down = { x: e.clientX, id: e.pointerId, moved: 0 };
          el.setPointerCapture(e.pointerId);
          el.dataset.dragging = "";
        },
        on,
      );
      el.addEventListener(
        "pointermove",
        (e) => {
          if (down?.id !== e.pointerId) return;
          const dx = e.clientX - down.x;
          down.x = e.clientX;
          down.moved += Math.abs(dx);
          send({ type: "drag", dx: (dx / el.clientWidth) * Math.PI });
        },
        on,
      );
      const up = (e: PointerEvent) => {
        if (down?.id !== e.pointerId) return;
        send({ type: "release" });
        if (e.type === "pointerup" && down.moved < 6 && el === handles[0]) send({ type: "burst" });
        down = null;
        delete el.dataset.dragging;
      };
      el.addEventListener("pointerup", up, on);
      el.addEventListener("pointercancel", up, on);
    }

    // Tabbing to a link in a product that isn't showing brings that product up.
    panels.forEach((el, i) =>
      el.addEventListener(
        "focusin",
        () => {
          if (!pinned() || el.hasAttribute("data-on")) return;
          const top = tour.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top + (i / (count - 1)) * (tour.offsetHeight - stage.clientHeight), behavior: "instant" });
        },
        on,
      ),
    );

    return () => {
      stop.abort();
      if (useIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      cancelAnimationFrame(queued);
      ro.disconnect();
      io.disconnect();
      driver.current?.dispose();
      driver.current = null;
      canvas.remove();
    };
  }, [products, send]);

  return (
    <StoryContext.Provider value={send}>
      <div className="story" ref={root}>
        <div className="story-back" aria-hidden="true">
          <div className="story-pin" ref={pin} />
        </div>
        {children}
      </div>
    </StoryContext.Provider>
  );
}
