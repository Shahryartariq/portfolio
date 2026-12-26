import type { CSSProperties } from "react";
import { about } from "@/data/profile";

const METAL = {
  gold: { face: "#ffd866", edge: "#c98a12", glow: "#f0b429" },
  silver: { face: "#e3eaf2", edge: "#8fa1b5", glow: "#aebfd2" },
} as const;

function Medal({ metal }: { metal: keyof typeof METAL }) {
  const { face, edge } = METAL[metal];
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true">
      <path d="M26 0h20l14 44H42zM74 0H54L40 44h18z" fill={edge} opacity=".55" />
      <circle cx="50" cy="78" r="39" fill={edge} />
      <circle cx="50" cy="78" r="33" fill={face} />
      <path
        d="M50 57l6.2 13.2 14.3 1.9-10.5 10 2.7 14.3L50 89.4l-12.7 7L40 82.1l-10.5-10 14.3-1.9z"
        fill={edge}
      />
    </svg>
  );
}

type MedalsProps = {
  as?: "h2" | "h3";
  /** More to say about each degree, by its name. */
  notes?: Record<string, string[]>;
};

/** The two degrees that came with a medal. */
export function Medals({ as: Tag = "h3", notes = {} }: MedalsProps) {
  return (
    <ul className="medals">
      {about.education.map((e, i) => (
        <li key={e.degree} className="medal" data-watch data-reveal style={{ "--n": i, "--glow": METAL[e.medal].glow } as CSSProperties}>
          <Medal metal={e.medal} />
          <div>
            <Tag>{e.medal === "gold" ? "Gold medal" : "Silver medal"}</Tag>
            <p>{e.degree}</p>
            <p>
              {e.school}, {e.years.split(" to ")[1]}
            </p>
            {notes[e.degree]?.map((n) => (
              <p className="medal-note" key={n}>
                {n}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
