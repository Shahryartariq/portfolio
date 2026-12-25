import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BillSplit } from "@/components/BillSplit";
import { JsonLd } from "@/components/JsonLd";
import { DownNote } from "@/components/LiveStatus";
import { NewTab } from "@/components/Projects";
import { Showcase, Words } from "@/components/Showcase";
import { projectPages, type Picture, type Section } from "@/data/project-pages";
import { projectPath } from "@/data/pages";
import { projects } from "@/data/projects";
import { screens } from "@/data/screens";
import { pageMetadata } from "@/lib/page-metadata";
import { breadcrumbs, projectData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

// Only the projects in the list have a page. Any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug)!;
  return pageMetadata({ path: projectPath(slug), title: p.name, description: p.pitch });
}

/** A screen of the app, in the theme of the page when the app has both. */
function Screen({ picture, sizes, first = false }: { picture: Picture; sizes: string; first?: boolean }) {
  const { src, light, alt } = picture;
  // The hidden one of the two is never downloaded, because it loads only when it is shown.
  if (light) {
    return (
      <>
        <Image className="only-dark" src={src} alt={alt} sizes={sizes} fetchPriority={first ? "high" : undefined} />
        <Image className="only-light" src={light} alt={alt} sizes={sizes} fetchPriority={first ? "high" : undefined} />
      </>
    );
  }
  return <Image src={src} alt={alt} sizes={sizes} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />;
}

const HALF = "(max-width: 860px) 100vw, 640px";
const PHONE = "(max-width: 860px) 46vw, 260px";

function Part({ s, flip }: { s: Section; flip: boolean }) {
  if (s.kind === "points") {
    return (
      <>
        <h2 className="part-title">{s.title}</h2>
        <ul className="points">
          {s.points.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </>
    );
  }
  if (s.kind === "pairs") {
    return (
      <>
        <h2 className="part-title">{s.title}</h2>
        {s.text && <p className="part-text">{s.text}</p>}
        <dl className="pairs">
          {s.pairs.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  }
  const words =
    s.kind === "split" ? (
      <div>
        <h2 className="part-title">Everyone pays for what they had</h2>
        <p className="part-text">
          Three friends share a karahi. Omar also has a kebab, and Ali and Sara have a lemonade each. Split it equally
          and two of them pay Rs&nbsp;230 for food they didn&rsquo;t eat.
        </p>
        <BillSplit />
      </div>
    ) : (
      <div>
        <h2 className="part-title">{s.title}</h2>
        {[s.text].flat().map((text) => (
          <p className="part-text" key={text}>
            {text}
          </p>
        ))}
      </div>
    );
  return (
    <div className="part-row" data-flip={flip || undefined}>
      {words}
      {s.kind === "phones" ? (
        <div className="part-phones" data-one={s.phones.length === 1 || undefined}>
          {s.phones.map((phone) => (
            <div className="phone" key={phone.alt}>
              <Screen picture={phone} sizes={PHONE} />
            </div>
          ))}
        </div>
      ) : (
        <div className="screen">
          <Screen picture={s.picture} sizes={HALF} />
        </div>
      )}
    </div>
  );
}

const hasPicture = (s: Section) => s.kind !== "points" && s.kind !== "pairs";

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  const p = projects[index];
  const page = projectPages[slug];
  const next = projects[(index + 1) % projects.length];
  // Pictures change sides from one row to the next.
  const rows: Section[] = page.sections.filter(hasPicture);

  return (
    <main id="main" className="page project" style={{ "--glow": p.glow } as CSSProperties}>
      <JsonLd
        graph={[projectData(p), breadcrumbs({ name: "Projects", path: "/projects" }, { name: p.name, path: projectPath(slug) })]}
      />
      <Showcase>
        <Link className="show-go project-back" href="/projects">
          All projects
        </Link>
        <p className="project-name">{p.name}</p>
        <h1 className="show-title" data-watch>
          <Words text={p.result} />
        </h1>
        <p className="project-intro">{page.intro}</p>
        <p className="actions">
          <a className="btn btn-primary" href={p.url} target="_blank" rel="noopener">
            Open {p.name}
            <NewTab />
          </a>
          {p.repo && (
            <a className="btn" href={p.repo} target="_blank" rel="noopener">
              See the code
              <NewTab />
            </a>
          )}
          <DownNote slug={slug} />
        </p>
      </Showcase>

      <div className="project-band">
        <Showcase className={page.phone ? "project-hero" : "project-hero project-hero-one"}>
          <div className="screen">
            <Screen picture={page.hero} sizes="(max-width: 1240px) 100vw, 1180px" first />
          </div>
          {page.phone && (
            <div className="phone">
              <Screen picture={page.phone} sizes={PHONE} />
            </div>
          )}
        </Showcase>
      </div>

      <Showcase>
        <dl className="project-facts">
          {page.facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {page.sections.map((s, i) => (
          <section className="project-part" key={i} data-watch data-reveal>
            <Part s={s} flip={rows.indexOf(s) % 2 === 1} />
          </section>
        ))}
        <Link className="project-next" href={projectPath(next.slug)} data-watch data-reveal>
          <span>
            <span>Next project: {next.name}</span>
            <b>{next.result}</b>
          </span>
          <Image src={screens[next.slug]} alt="" sizes="(max-width: 860px) 100vw, 520px" />
        </Link>
      </Showcase>
    </main>
  );
}
