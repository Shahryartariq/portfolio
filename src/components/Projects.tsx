import Link from "next/link";
import type { CSSProperties } from "react";
import { AREA_LABEL, type Area } from "@/data/disciplines";
import { projectPath } from "@/data/pages";
import { mainScreen, scenes } from "@/data/project-scenes";
import { projects, publicCode, type Project } from "@/data/projects";
import { DownNote, ProjectsTitle, StatusSummary } from "./LiveStatus";
import { NewTab } from "./NewTab";
import { ProjectPicker } from "./ProjectPicker";
import { Scenes } from "./Scenes";
import { Screen } from "./Screen";
import { ShowTitle, Showcase } from "./Showcase";

const leads = projects.filter((p) => p.lead);
const tiles = projects.filter((p) => !p.lead);

const inArea = (area: Area) => projects.flatMap((p, i) => (p.areas.includes(area) ? [i] : []));
/** Every project is full-stack, so that area has no button. */
const filters = [
  { label: "All", cards: projects.map((_, i) => i) },
  ...(["ai", "blockchain", "security"] as const).map((a) => ({ label: AREA_LABEL[a], cards: inArea(a) })),
];

/** A project's screen, with its phones or a card in front. */
function Pictures({ p, sizes }: { p: Project; sizes: string }) {
  const { screen, phones, card } = scenes[p.slug];
  return (
    <div className="set">
      <div className="set-screen">
        <Screen picture={screen} sizes={sizes} />
      </div>
      {phones?.map((phone, i) => (
        <div className="set-phone" key={i}>
          <Screen picture={phone} sizes="(max-width: 700px) 36vw, 240px" />
        </div>
      ))}
      {card && (
        <div className="set-card">
          <Screen picture={card} sizes="(max-width: 700px) 55vw, 320px" />
        </div>
      )}
    </div>
  );
}

/** One of the leading projects, on a band of its own colour. */
function Band({ p }: { p: Project }) {
  return (
    <article className={`band band-${p.slug}`} data-scene aria-labelledby={`p-${p.slug}`} style={{ "--glow": p.glow } as CSSProperties}>
      <div className="band-in">
        <div className="band-say">
          <p className="work-name">
            {p.name}
            <span>{p.areas.map((a) => AREA_LABEL[a]).join(", ")}</span>
          </p>
          <h2 id={`p-${p.slug}`}>{p.result}</h2>
          <p className="band-short">{p.lead!.short}</p>
          <p className="work-links">
            {/* This link covers the band, so a click anywhere on it opens the project's page. */}
            <Link className="band-go work-cover" href={projectPath(p.slug)}>
              See how I built it<span className="sr-only">: {p.name}</span>
            </Link>
            <a className="show-go" href={p.url} target="_blank" rel="noopener">
              Open {p.name}
              <NewTab />
            </a>
            <DownNote slug={p.slug} />
          </p>
        </div>
        <Pictures p={p} sizes="(max-width: 900px) 100vw, 880px" />
      </div>
    </article>
  );
}

/**
 * Every product I run, shown by its real screens: all of them beside one large screen, then the
 * leading ones on wide bands, then the rest as large pictures.
 */
export function Projects() {
  return (
    <div className="work">
      <Showcase className="work-intro">
        <ProjectsTitle total={projects.length} />
        <StatusSummary />
      </Showcase>

      <ProjectPicker
        filters={filters}
        cards={projects.map((p, i) => ({
          slug: p.slug,
          name: p.name,
          // Every project is full-stack, so only the other areas tell them apart.
          areas: p.areas.filter((a) => a !== "fullstack").map((a) => AREA_LABEL[a]).join(", "),
          result: p.result,
          href: projectPath(p.slug),
          url: p.url,
          glow: p.glow,
          screen: <Screen picture={mainScreen(p.slug)} sizes="(max-width: 900px) 100vw, 800px" first={i === 0} />,
        }))}
      />

      <Scenes>
        <div className="bands">
          {leads.map((p) => (
            <Band key={p.slug} p={p} />
          ))}
        </div>

        <Showcase className="work-rest">
          <div className="show-lead">
            <ShowTitle text={`And ${tiles.length} more`} />
            <p>
              I designed, built and deployed all {projects.length} myself.{" "}
              <b>{publicCode.length} of them have tests and public code.</b>
            </p>
          </div>
          <ul className="work-more">
            {tiles.map((p) => (
              <li className="work-tile" key={p.slug} data-scene data-tilt style={{ "--glow": p.glow } as CSSProperties}>
                <Pictures p={p} sizes="(max-width: 900px) 100vw, 680px" />
                <h3>
                  <Link className="work-cover" href={projectPath(p.slug)}>
                    {p.name}
                  </Link>
                </h3>
                <p>{p.result}</p>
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
      </Scenes>
    </div>
  );
}
