import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AREA_LABEL } from "@/data/disciplines";
import { projectPath } from "@/data/pages";
import { projects, publicCode, type Project } from "@/data/projects";
import { screens } from "@/data/screens";
import { DownNote, ProjectsTitle, StatusSummary } from "./LiveStatus";
import { ShowPanel, Showcase } from "./Showcase";

const leads = projects.filter((p) => p.lead);
const tiles = projects.filter((p) => !p.lead);

export const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

type PanelProps = { p: Project; index?: number; wide?: boolean; as?: "h2" | "h3" };

/** One of the leading projects: what it does, beside its real screen. */
export function ProjectPanel({ p, index = 0, wide = false, as: Tag = "h2" }: PanelProps) {
  const { short, alt, focus = "0" } = p.lead!;
  return (
    <ShowPanel
      className={wide ? "work-panel work-wide" : "work-panel"}
      glow={p.glow}
      index={index}
      aria-labelledby={`p-${p.slug}`}
    >
      <div className="show-say">
        <p className="work-name">
          {p.name}
          <span>{p.areas.map((a) => AREA_LABEL[a]).join(", ")}</span>
        </p>
        <Tag className="show-result" id={`p-${p.slug}`}>
          {p.result}
        </Tag>
        <p className="show-short">{short}</p>
        <p className="work-links">
          {/* This link covers the panel, so a click anywhere on it opens the project's page. */}
          <Link className="show-go work-cover" href={projectPath(p.slug)}>
            More about {p.name}
          </Link>
          <a className="show-go" href={p.url} target="_blank" rel="noopener">
            Open it
            <span className="sr-only">: {p.name}</span>
            <NewTab />
          </a>
          <DownNote slug={p.slug} />
        </p>
      </div>
      <div className="work-shot">
        <Image
          src={screens[p.slug]}
          alt={alt}
          sizes={wide ? "(max-width: 960px) 135vw, 760px" : "(max-width: 960px) 135vw, 640px"}
          style={{ objectPosition: `${focus} 0` }}
        />
      </div>
    </ShowPanel>
  );
}

/** Every product I run, shown by its real screen: the leading ones large, the rest as tiles. */
export function Projects() {
  return (
    <Showcase className="work">
      <ProjectsTitle total={projects.length} />
      <div className="show-lead" data-watch data-reveal>
        <p>
          I designed, built and deployed each one myself. <b>{publicCode.length} of them have tests and public code</b>,
          and you can open any of them right now.
        </p>
        <StatusSummary />
      </div>

      <div className="work-big">
        {leads.map((p, i) => (
          <ProjectPanel key={p.slug} p={p} index={Math.max(0, i - 1)} wide={i === 0} />
        ))}
      </div>

      <ul className="work-more">
        {tiles.map((p, i) => (
          <li className="work-tile" key={p.slug} data-watch data-reveal style={{ "--n": i % 5 } as CSSProperties}>
            <span className="work-pic">
              <Image src={screens[p.slug]} alt="" sizes="(max-width: 960px) 50vw, 240px" />
            </span>
            <h2>
              <Link className="work-cover" href={projectPath(p.slug)}>
                {p.name}
              </Link>
            </h2>
            <p className="work-line">{p.line}</p>
            <p className="work-open">
              <a className="show-go" href={p.url} target="_blank" rel="noopener">
                Open it
                <span className="sr-only">: {p.name}</span>
                <NewTab />
              </a>
              <DownNote slug={p.slug} />
            </p>
          </li>
        ))}
      </ul>
    </Showcase>
  );
}
