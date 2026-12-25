"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  contributions,
  leadIntro,
  mergedSearch,
  mergedText,
  pullsLink,
  starsText,
  type Contribution,
  type Pull,
} from "@/data/opensource";
import { alphaOf, rampColour, rampSteps, tourRows } from "@/data/pull-demos";
import { LogoColours, ProjectLogo } from "./ProjectLogo";

const merged = (c: Contribution) => c.pulls.filter((p) => p.merged);
const open = (c: Contribution) => c.pulls.filter((p) => !p.merged);

const leads = contributions.filter((c) => c.result);
const small = contributions.filter((c) => !c.result && merged(c).length);
// Projects that only have work in review come first here, because they aren't named above.
const waiting = contributions.filter((c) => open(c).length).sort((a, b) => Number(merged(a).length > 0) - Number(merged(b).length > 0));
const mergedCount = contributions.flatMap(merged).length;
const waitingCount = contributions.flatMap(open).length;

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

function Merged({ children }: { children: ReactNode }) {
  return (
    <span className="oss-merged">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M3.5 8.5l3 3 6-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {children}
    </span>
  );
}

function PullLink({ pull, project, label }: { pull: Pull; project: string; label?: string }) {
  return (
    <a className="oss-go" href={pull.href} target="_blank" rel="noopener">
      {label ?? <span className="sr-only">Pull request </span>}#{pull.number}
      {pull.version && `, in v${pull.version}`}
      <span className="sr-only"> to {project}</span>
      <NewTab />
    </a>
  );
}

/** "My work is in Material UI and Ant Design", in words that rise into place one by one. */
function Title() {
  let n = 0;
  const words = (text: string) =>
    text.split(" ").map((w, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="oss-word" style={{ "--n": n++ } as CSSProperties}>
          <span>{w}</span>
        </span>
      </Fragment>
    ));
  return (
    <h2 className="oss-title" id="opensource-title" data-watch>
      {words("My work is in")}
      {leads.map((c, i) => (
        <Fragment key={c.slug}>
          {i > 0 && <> {words("and")}</>}{" "}
          <span className="oss-title-name">
            <span className="oss-word" style={{ "--n": n } as CSSProperties}>
              <ProjectLogo slug={c.slug} />
            </span>
            {words(c.name)}
          </span>
        </Fragment>
      ))}
    </h2>
  );
}

/** One blue at ten strengths, as Material UI's alpha() returns it: nothing before the fix, a colour after. */
function Ramp({ fixed }: { fixed: boolean }) {
  const lean = (e: PointerEvent<HTMLDivElement>, on: boolean) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const at = ((e.clientX - r.left) / r.width) * rampSteps.length - 0.5;
    [...e.currentTarget.children].forEach((bar, i) => {
      const h = on ? Math.max(0, 1 - Math.abs(i - at) / 2.6) : 0;
      (bar as HTMLElement).style.setProperty("--h", h.toFixed(3));
    });
  };
  return (
    <>
      <p className="oss-cap">One blue, ten strengths</p>
      <div
        className="oss-ramp"
        role="img"
        aria-label={fixed ? "Ten bars of blue, from faint to full strength" : "Ten empty boxes where the blue should be"}
        onPointerMove={(e) => lean(e, true)}
        onPointerLeave={(e) => lean(e, false)}
      >
        {rampSteps.map((a, i) => (
          <span key={a}>
            <i style={{ "--i": i, background: alphaOf(rampColour, a, true) } as CSSProperties} />
            <b>{a.toFixed(1)}</b>
          </span>
        ))}
      </div>
    </>
  );
}

/** The table in Ant Design's guide that had a wrong word and a missing row. */
function Guide({ fixed }: { fixed: boolean }) {
  return (
    <div className="oss-sheet">
      <p>Tour</p>
      <ul>
        {tourRows.map((r) => (
          <li key={r.prop} data-added={r.added || undefined}>
            <div>
              <span className="mono">{r.prop}</span>
              <span>
                {r.text.map((t, i) =>
                  typeof t === "string" ? (
                    t
                  ) : (
                    <span className="oss-swap" key={i}>
                      <span aria-hidden={fixed || undefined}>{t[0]}</span>
                      <span aria-hidden={!fixed || undefined}>{t[1]}</span>
                    </span>
                  ),
                )}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SCENES: Record<string, { glow: string; Scene: (props: { fixed: boolean }) => ReactNode }> = {
  "material-ui": { glow: "#007fff", Scene: Ramp },
  "ant-design": { glow: "#ff4d5e", Scene: Guide },
};

/** One of the two large fixes. It shows the bug first, then puts the fix on by itself. */
function Panel({ c, index }: { c: Contribution; index: number }) {
  // The page arrives with the fix on, for readers without scripts and with less motion.
  const [fixed, setFixed] = useState(true);
  const see = useRef<HTMLDivElement>(null);
  const stop = useRef(() => {});
  const { glow, Scene } = SCENES[c.slug];
  const done = merged(c);

  useEffect(() => {
    if (!see.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    // The first call comes at once, long before the panel is on screen in most visits.
    const seen = new IntersectionObserver(
      ([e]) => {
        setFixed(false);
        if (!e.isIntersecting) return;
        seen.disconnect();
        timer = window.setTimeout(() => setFixed(true), 1300);
      },
      { threshold: 0.55 },
    );
    seen.observe(see.current);
    stop.current = () => {
      seen.disconnect();
      window.clearTimeout(timer);
    };
    return () => stop.current();
  }, []);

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
      className="oss-panel"
      aria-labelledby={`o-${c.slug}`}
      data-watch
      data-reveal
      data-fixed={fixed}
      style={{ "--glow": glow, "--n": index } as CSSProperties}
      onPointerMove={follow}
    >
      <div className="oss-say">
        <p className="oss-top">
          <ProjectLogo slug={c.slug} />
          {c.name}
          {c.stars && <span className="oss-stars">{starsText(c.stars)} stars</span>}
        </p>
        <h3 className="oss-result" id={`o-${c.slug}`}>
          {c.result}
        </h3>
        <p className="oss-short">{c.short}</p>
        <p className="oss-facts">
          <Merged>{mergedText(done)}</Merged>
          {done.map((p) => (
            <PullLink key={p.number} pull={p} project={c.name} label={done.length === 1 ? "Pull request " : undefined} />
          ))}
        </p>
      </div>
      <div className="oss-see" ref={see}>
        <Scene fixed={fixed} />
        <div className="oss-flip js-only" role="group" aria-label={`${c.name}, before and after my fix`}>
          {[false, true].map((on) => (
            <button
              key={String(on)}
              type="button"
              aria-pressed={fixed === on}
              onClick={() => {
                stop.current();
                setFixed(on);
              }}
            >
              {on ? "After" : "Before"}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

/**
 * My pull requests to other people's projects. The two best-known projects lead, each
 * with a before and after of what I fixed. Then the smaller merged fixes, and last the
 * ones still in review.
 */
export function OpenSource() {
  const root = useRef<HTMLDivElement>(null);

  // Let each part arrive once, the first time it comes on screen.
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
    <div className="wrap oss" ref={root}>
      <LogoColours />
      <Title />
      <div className="oss-lead" data-watch data-reveal>
        <p>
          {leadIntro.before}
          <b>{leadIntro.figure}</b>
          {leadIntro.after} In all, <b>{mergedCount} of my pull requests are merged</b> across{" "}
          {leads.length + small.length} open source projects.
        </p>
        <a className="oss-go" href={mergedSearch} target="_blank" rel="noopener">
          See them on GitHub
          <NewTab />
        </a>
      </div>

      <div className="oss-big">
        {leads.map((c, i) => (
          <Panel key={c.slug} c={c} index={i} />
        ))}
      </div>

      <div className="oss-more">
        {small.map((c, i) => (
          <article
            className="oss-small"
            key={c.slug}
            aria-labelledby={`o-${c.slug}`}
            data-watch
            data-reveal
            style={{ "--n": i } as CSSProperties}
          >
            <h3 className="oss-name" id={`o-${c.slug}`}>
              {c.name}
            </h3>
            <p className="oss-short">{c.short}</p>
            {c.change && (
              <p className="oss-line">
                {c.change.same}
                <del>{c.change.before}</del>
                {!c.change.joined && " "}
                <ins>{c.change.after}</ins>
              </p>
            )}
            <p className="oss-facts">
              <Merged>{merged(c).length === 1 ? "Merged" : `${merged(c).length} merged`}</Merged>
              {merged(c).map((p) => (
                <PullLink key={p.number} pull={p} project={c.name} />
              ))}
            </p>
          </article>
        ))}
      </div>

      <div className="oss-wait" data-watch data-reveal>
        <div>
          <h3 className="oss-name">Waiting for review</h3>
          <p>{waitingCount} more fixes are sent. These are not merged yet.</p>
        </div>
        <ul>
          {waiting.map((c) => (
            <li key={c.slug}>
              <a href={pullsLink(open(c))} target="_blank" rel="noopener">
                <b>{c.name}</b>
                <span>{c.waiting}</span>
                <span>
                  {open(c).length} in review
                  <NewTab />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
