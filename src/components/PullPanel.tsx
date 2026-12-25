"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Pull } from "@/data/opensource";
import {
  alphaOf,
  autoRuns,
  dateRuns,
  filterRuns,
  pullDemos,
  tourRows,
  treeRows,
  twMergeOf,
  urlRuns,
  type DocRow,
  type Recorded,
  type Rgb,
  type Suggested,
} from "@/data/pull-demos";
import { Settle } from "./Settle";

type SceneProps = { fixed: boolean };

/** How long the bug is on show before the fix goes on by itself, once. */
const SHOW_BUG_MS = 1900;

/* ───────── Controls the scenes share ───────── */

function Slider({
  label,
  shown,
  ...input
}: {
  label: string;
  shown: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onValue: (v: number) => void;
}) {
  const { onValue, ...rest } = input;
  return (
    <label className="demo-slider">
      <span className="sr-only">{label}</span>
      <input
        type="range"
        {...rest}
        aria-valuetext={shown}
        style={{ "--at": `${((rest.value - rest.min) / (rest.max - rest.min)) * 100}%` } as CSSProperties}
        onChange={(e) => onValue(Number(e.target.value))}
      />
    </label>
  );
}

/** A row of choices, such as what to type or which colour to use. */
function Picks<T extends string>({
  label,
  options,
  value,
  onPick,
  swatch,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
  swatch?: (v: T) => string;
}) {
  return (
    <div className="demo-picks" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          className={swatch ? "demo-swatch" : "demo-pick mono"}
          style={swatch ? ({ "--swatch": swatch(o) } as CSSProperties) : undefined}
          onClick={() => onPick(o)}
        >
          {swatch ? <span className="sr-only">{o}</span> : o}
        </button>
      ))}
    </div>
  );
}

/** What went into twMerge, with the classes it dropped struck out. */
function Classes({ all, kept }: { all: string[]; kept: string[] }) {
  return (
    <ul className="demo-classes mono" aria-label="Classes after twMerge">
      {all.map((c, i) => (
        <li key={i} data-dropped={!kept.includes(c) || undefined}>
          {c}
          {!kept.includes(c) && <span className="sr-only"> (dropped)</span>}
        </li>
      ))}
    </ul>
  );
}

/* ───────── The scenes. Styles on the boxes are the CSS those classes produce. ───────── */

function TranslateScene({ fixed }: SceneProps) {
  const [x, setX] = useState(32);
  return (
    <>
      <Classes {...twMergeOf(777, x, fixed)} />
      <div className="demo-track" aria-hidden="true">
        <span className="demo-ghost" style={{ translate: `${x * 0.25}rem` }} />
        <span className="demo-box" style={{ translate: fixed ? `${x * 0.25}rem` : "none" }} />
      </div>
      <Slider label="translate-x" shown={`translate-x-${x}`} min={0} max={44} step={1} value={x} onValue={setX} />
    </>
  );
}

function ScaleScene({ fixed }: SceneProps) {
  const [x, setX] = useState(200);
  return (
    <>
      <Classes {...twMergeOf(783, x, fixed)} />
      <div className="demo-track demo-track-mid" aria-hidden="true">
        <span className="demo-ghost" style={{ scale: `${x / 100} 1` }} />
        <span className="demo-box" style={{ scale: fixed ? `${x / 100} 1` : "none" }} />
      </div>
      <Slider label="scale-x" shown={`scale-x-${x}`} min={25} max={275} step={5} value={x} onValue={setX} />
    </>
  );
}

function ClampScene({ fixed }: SceneProps) {
  const box = useRef<HTMLDivElement>(null);
  // Nudge the text, so it's plain that the box can scroll when it shouldn't.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (fixed) {
      el.scrollTop = 0;
      return;
    }
    const t = window.setTimeout(() => el.scrollTo({ top: 26, behavior: still ? "auto" : "smooth" }), 500);
    return () => window.clearTimeout(t);
  }, [fixed]);
  return (
    <>
      <Classes {...twMergeOf(784, "", fixed)} />
      <div
        ref={box}
        className="demo-clamp"
        style={{ overflowY: fixed ? "hidden" : "auto" }}
        {...(fixed ? {} : { tabIndex: 0, role: "region", "aria-label": "Text that should stop after two lines" })}
      >
        Two lines are all this text should get. Anything after them belongs behind three dots, but while the bug is
        here the rest is one scroll away, and the box moves under your finger when it should sit still.
      </div>
    </>
  );
}

const UNDERLINES = { red: "#fb2c36", sky: "#00a6f4", amber: "#fe9a00", emerald: "#00bc7d" } as const;
type Underline = keyof typeof UNDERLINES;

function DecorationScene({ fixed }: SceneProps) {
  const [color, setColor] = useState<Underline>("sky");
  return (
    <>
      <Classes {...twMergeOf(818, color, fixed)} />
      <p className="demo-underline" style={{ textDecorationColor: fixed ? UNDERLINES[color] : "currentcolor" }}>
        Underline me
      </p>
      <Picks
        label="Underline colour"
        options={Object.keys(UNDERLINES) as Underline[]}
        value={color}
        onPick={setColor}
        swatch={(c) => UNDERLINES[c]}
      />
    </>
  );
}

function ClosingTagScene({ fixed }: SceneProps) {
  return (
    <div className="demo-io">
      <p className="demo-label">In</p>
      <p className="mono demo-html">{'<p><a>Home</a> <a href="/docs">Docs</a></p>'}</p>
      <p className="demo-label">Out</p>
      <p className="mono demo-html demo-html-big">
        {"<p>Home "}
        <b>{'<a href="/docs">'}</b>
        {"Docs"}
        <b className="demo-tag">
          <Settle text={fixed ? "</a>" : "</span>"} />
        </b>
        {"</p>"}
      </p>
    </div>
  );
}

const COLOURS: Record<string, Rgb> = {
  "127 176 255": [127, 176, 255],
  "201 162 255": [201, 162, 255],
  "246 192 101": [246, 192, 101],
  "85 224 198": [85, 224, 198],
};

function AlphaScene({ fixed }: SceneProps) {
  const [name, setName] = useState("201 162 255");
  const [alpha, setAlpha] = useState(0.8);
  const out = alphaOf(COLOURS[name], alpha, fixed);
  return (
    <>
      <div className="demo-colour">
        {/* The key makes a new element, so a colour the browser rejects can't leave the last one behind. */}
        <span className="demo-paint" aria-hidden="true">
          <span key={String(fixed)} style={{ background: out }} />
        </span>
        <div className="mono">
          <p className="dim">
            alpha(&quot;rgb({name})&quot;, {alpha})
          </p>
          <p className="demo-out">
            <Settle key={name + alpha} text={out} />
          </p>
        </div>
      </div>
      <Slider label="Opacity" shown={String(alpha)} min={0.05} max={1} step={0.05} value={alpha} onValue={setAlpha} />
      <Picks
        label="Colour"
        options={Object.keys(COLOURS)}
        value={name}
        onPick={setName}
        swatch={(c) => `rgb(${c})`}
      />
    </>
  );
}

function DocsScene({ rows, table, fixed }: SceneProps & { rows: DocRow[]; table: string }) {
  return (
    <ul className="demo-docs" aria-label={table}>
      {rows.map((r) => (
        <li key={r.prop} data-missing={(r.added && !fixed) || undefined} data-new={r.added || r.was ? true : undefined}>
          <div aria-hidden={(r.added && !fixed) || undefined}>
            <span className="mono">{r.prop}</span>
            <span>
              <Settle text={!fixed && r.was ? r.was : r.text} />
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function LaunderScene({ call, runs, fixed }: SceneProps & { call: (input: string) => string; runs: Recorded[] }) {
  const [input, setInput] = useState(runs[0].input);
  const run = runs.find((r) => r.input === input)!;
  const out = fixed ? run.after : run.before;
  return (
    <>
      <Picks label="Input" options={runs.map((r) => r.input)} value={input} onPick={setInput} />
      <div className="demo-io demo-io-mid">
        <p className="mono dim">{call(input)}</p>
        <p className="mono demo-result">
          <Settle text={out ?? "null"} />
        </p>
      </div>
    </>
  );
}

function SuggestScene({ runs, fixed }: SceneProps & { runs: Suggested[] }) {
  const [prefix, setPrefix] = useState(runs[0].prefix);
  const run = runs.find((r) => r.prefix === prefix)!;
  const list = fixed ? run.after : run.before;
  return (
    <>
      <Picks label="Type a class" options={runs.map((r) => r.prefix)} value={prefix} onPick={setPrefix} />
      <div className="demo-suggest">
        <p className="demo-count">
          <b>{list.length}</b> {list.length === 1 ? "suggestion" : "suggestions"}
        </p>
        <ul className="mono" aria-label={`Suggested after ${prefix}`} key={prefix}>
          {list.map((s, i) => (
            <li key={s} style={{ "--i": i } as CSSProperties}>
              {prefix === "-hue-rotate-" && (
                <span className="demo-hue" aria-hidden="true" style={{ filter: `hue-rotate(-${s}deg)` }} />
              )}
              {s}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function MigrateScene({ fixed }: SceneProps) {
  const [runs, setRuns] = useState(4);
  const files = fixed ? 1 : runs;
  return (
    <>
      <ol className="demo-files" aria-label="Migrations">
        {Array.from({ length: Math.min(files, 12) }, (_, i) => (
          <li key={i} style={{ "--i": i } as CSSProperties}>
            <span className="sr-only">{i === 0 ? "Create the tables" : "Change the id default, again"}</span>
          </li>
        ))}
      </ol>
      <p className="demo-count">
        <b>{files}</b> {files === 1 ? "migration" : "migrations"} after {runs} runs
      </p>
      <button type="button" className="btn demo-run" onClick={() => setRuns((n) => n + 1)}>
        Run prisma migrate dev
      </button>
    </>
  );
}

const SCENES: Record<number, (p: SceneProps) => ReactNode> = {
  777: TranslateScene,
  783: ScaleScene,
  784: ClampScene,
  818: DecorationScene,
  5782: ClosingTagScene,
  49965: AlphaScene,
  60043: (p) => <DocsScene {...p} rows={tourRows} table="Tour props" />,
  60285: (p) => <DocsScene {...p} rows={treeRows} table="DirectoryTree props" />,
  5785: (p) => <LaunderScene {...p} runs={urlRuns} call={(i) => `launder.url("${i}")`} />,
  5784: (p) => <LaunderScene {...p} runs={dateRuns} call={(i) => `launder.date("${i}", null)`} />,
  20790: (p) => <SuggestScene {...p} runs={filterRuns} />,
  20792: (p) => <SuggestScene {...p} runs={autoRuns} />,
  12944: MigrateScene,
};

/* ───────── The panel ───────── */

export type PanelPull = Pull & { index: number; project: string };

/**
 * One pull request, opened across the whole stage: the bug first, then the fix.
 * Remount it (by key) to start over. The project's name is drawn in 3D over the
 * heading, so the heading only shows when there is no 3D.
 */
export function PullPanel({
  pull,
  total,
  onFixed,
  onStep,
  onClose,
}: {
  pull: PanelPull;
  total: number;
  /** The switch that was pressed is where the colour spreads from. */
  onFixed: (fixed: boolean, from: HTMLElement | null) => void;
  onStep: (by: 1 | -1) => void;
  onClose: () => void;
}) {
  const demo = pullDemos[pull.number];
  const Scene = SCENES[pull.number];
  const [fixed, setFixed] = useState(false);
  const [touched, setTouched] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const fixButton = useRef<HTMLButtonElement>(null);

  useEffect(() => onFixed(fixed, fixButton.current), [fixed, onFixed]);

  // Show the bug for a moment, then put the fix on, once. Anything the visitor does
  // first cancels it: from then on the switch is theirs.
  useEffect(() => {
    const el = scene.current;
    if (!el || touched) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(timer);
        if (e.isIntersecting) timer = window.setTimeout(() => setFixed(true), still ? 0 : SHOW_BUG_MS);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [touched]);

  const touch = () => setTouched(true);

  return (
    <div className="pull" data-fixed={fixed} style={{ "--len": pull.project.length } as CSSProperties}>
      <div className="pull-top">
        <h3 className="pull-name" id="pull-name" tabIndex={-1}>
          <span>{pull.project}</span>
        </h3>
        <button type="button" className="pull-close" onClick={onClose}>
          Back to the pile
        </button>
      </div>
      <div className="pull-side">
        {/* Both texts share one grid cell, so the box is as tall as the longer one and nothing jumps. */}
        <div className="demo-say" aria-hidden="true">
          <p data-on={!fixed || undefined}>{demo.bug}</p>
          <p data-on={fixed || undefined}>{demo.fix}</p>
        </div>
        <p className="sr-only" aria-live={touched ? "polite" : "off"}>
          {fixed ? demo.fix : demo.bug}
        </p>
        <div className="demo-switch" role="group" aria-label={`Pull request #${pull.number}`}>
          {[false, true].map((on) => (
            <button
              key={String(on)}
              ref={on ? fixButton : undefined}
              type="button"
              aria-pressed={fixed === on}
              onClick={() => {
                touch();
                setFixed(on);
              }}
            >
              {on ? "With my fix" : "Without my fix"}
            </button>
          ))}
        </div>
      </div>
      <div className="demo-scene" ref={scene} onPointerDown={touch} onKeyDown={touch}>
        <Scene fixed={fixed} />
      </div>
      <div className="pull-foot">
        <p>
          <a href={pull.href} target="_blank" rel="noopener">
            Pull request #{pull.number}
            <span className="sr-only"> to {pull.project} (opens in a new tab)</span>
          </a>
          <span>{pull.merged ? "Merged" : "In review"}</span>
        </p>
        <div className="pull-steps">
          <button type="button" aria-label="Previous pull request" onClick={() => onStep(-1)}>
            <span aria-hidden="true">←</span>
          </button>
          <span className="pull-count">
            {pull.index + 1} of {total}
          </span>
          <button type="button" aria-label="Next pull request" onClick={() => onStep(1)}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
