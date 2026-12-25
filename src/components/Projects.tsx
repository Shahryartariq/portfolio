import Image from "next/image";
import type { CSSProperties } from "react";
import { AREA_LABEL } from "@/data/disciplines";
import { projects, publicCode, type Project } from "@/data/projects";
import { screens } from "@/data/screens";
import { DownNote, ProjectsTitle, StatusSummary } from "./LiveStatus";
import { ShowPanel, Showcase } from "./Showcase";

const leads = projects.filter((p) => p.lead);
const tiles = projects.filter((p) => !p.lead);

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

function Panel({ p, index }: { p: Project; index: number }) {
  const { result, short, glow, alt, focus = "0" } = p.lead!;
  const wide = index === 0;
  return (
    <ShowPanel
      className={wide ? "work-panel work-wide" : "work-panel"}
      glow={glow}
      index={Math.max(0, index - 1)}
      aria-labelledby={`p-${p.slug}`}
    >
      <div className="show-say">
        <p className="work-name">
          {p.name}
          <span>{p.areas.map((a) => AREA_LABEL[a]).join(", ")}</span>
        </p>
        <h3 className="show-result" id={`p-${p.slug}`}>
          {result}
        </h3>
        <p className="show-short">{short}</p>
        <p className="work-links">
          <a className="show-go" href={p.url} target="_blank" rel="noopener">
            Open {p.name}
            <NewTab />
          </a>
          {p.repo && (
            <a className="show-go" href={p.repo} target="_blank" rel="noopener">
              Code
              <span className="sr-only"> of {p.name}</span>
              <NewTab />
            </a>
          )}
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
          <Panel key={p.slug} p={p} index={i} />
        ))}
      </div>

      <ul className="work-more">
        {tiles.map((p, i) => (
          <li key={p.slug} data-watch data-reveal style={{ "--n": i % 5 } as CSSProperties}>
            <a className="work-tile" href={p.url} target="_blank" rel="noopener">
              <span className="work-pic">
                <Image src={screens[p.slug]} alt="" sizes="(max-width: 960px) 50vw, 240px" />
              </span>
              <h3>
                {p.name}
                <NewTab />
              </h3>
              <span className="work-line">{p.line}</span>
              <DownNote slug={p.slug} />
            </a>
          </li>
        ))}
      </ul>
    </Showcase>
  );
}
