"use client";

import { useEffect, useRef } from "react";

const HEX = "0123456789abcdef";
const CELL_W = 15;
const CELL_H = 19;
const WAVE_MS = 900;

/**
 * The backdrop of a demo: a field of hex digits, like the ones in my name at the
 * top of the page. They keep re-rolling while the bug is there. When the fix goes
 * on, a wave crosses the field and leaves zeros behind.
 */
export function HexField({ calm }: { calm: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ calm, since: -WAVE_MS });
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    state.current = { calm, since: performance.now() };
    redraw.current();
  }, [calm]);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0;
    let rows = 0;
    let digits: string[] = [];
    let colors = { bad: "", good: "" };
    let timer = 0;
    let visible = false;

    const draw = () => {
      const { calm: settled, since } = state.current;
      const wave = still.matches ? 1.5 : ((performance.now() - since) / WAVE_MS) * 1.5;
      ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          // The wave runs along a slant, so it reads as a sweep and not a wipe.
          const passed = wave > c / cols + (r / rows) * 0.25;
          const zero = passed ? settled : !settled;
          if (!zero && !still.matches && Math.random() < 0.16) digits[i] = HEX[(Math.random() * 16) | 0];
          ctx.fillStyle = zero ? colors.good : colors.bad;
          ctx.fillText(zero ? "0" : digits[i], c * CELL_W + CELL_W / 2, r * CELL_H + CELL_H / 2);
        }
      }
      return wave < 1.5;
    };

    // About 14 frames a second is enough for re-rolling digits; the wave gets full speed.
    const loop = () => {
      const moving = draw();
      if (!visible || still.matches || (state.current.calm && !moving)) {
        timer = 0;
        return;
      }
      timer = window.setTimeout(() => requestAnimationFrame(loop), moving ? 0 : 70);
    };
    const wake = () => {
      if (!timer) loop();
    };
    redraw.current = wake;

    const theme = () => {
      const css = getComputedStyle(cv);
      colors = { bad: css.getPropertyValue("--down").trim(), good: css.getPropertyValue("--live").trim() };
      wake();
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `500 12px ${getComputedStyle(cv).fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      cols = Math.ceil(cv.clientWidth / CELL_W);
      rows = Math.ceil(cv.clientHeight / CELL_H);
      digits = Array.from({ length: cols * rows }, () => HEX[(Math.random() * 16) | 0]);
      theme();
    };

    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) wake();
    });
    io.observe(cv);
    const scheme = window.matchMedia("(prefers-color-scheme: light)");
    window.addEventListener("portfolio:theme", theme);
    scheme.addEventListener("change", theme);
    return () => {
      visible = false;
      window.clearTimeout(timer);
      redraw.current = () => {};
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("portfolio:theme", theme);
      scheme.removeEventListener("change", theme);
    };
  }, []);

  return <canvas ref={ref} className="hex-field mono" aria-hidden="true" />;
}
