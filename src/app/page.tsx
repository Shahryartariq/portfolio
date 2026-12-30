import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AreaStage } from "@/components/AreaStage";
import { Closing } from "@/components/Closing";
import { CopyEmail } from "@/components/CopyEmail";
import { HashName } from "@/components/HashName";
import { JsonLd } from "@/components/JsonLd";
import { StatusSentence } from "@/components/LiveStatus";
import { Medals } from "@/components/Medals";
import { FixPanel, Merged, OpenSourceTitle } from "@/components/OpenSource";
import { LogoColours, ProjectLogo } from "@/components/ProjectLogo";
import { ProjectDeck } from "@/components/ProjectDeck";
import { ShowTitle, Showcase } from "@/components/Showcase";
import { Story } from "@/components/Story";
import { chainData } from "@/data/chain";
import { contributions, merged } from "@/data/opensource";
import { projectPath } from "@/data/pages";
import { profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { deckScreens, screens } from "@/data/screens";
import { getCalendar } from "@/lib/calendar";
import { person } from "@/lib/structured-data";
import barabarLight from "@/screens/pages/barabar-home-light.webp";

/** The home page shows three products, one at a time. The rest are one click away. */
const shown = ["barabar", "satscope", "bitebox"].map((slug) => projects.find((p) => p.slug === slug) as Project);
const lightScreens: Record<string, string> = { barabar: barabarLight.src };
const story = shown.map((p) => ({ src: screens[p.slug].src, light: lightScreens[p.slug], glow: p.glow }));

/** The turning row under them has the rest, in the order of its screens. */
const order = Object.keys(deckScreens);
const place = (p: Project) => (order.indexOf(p.slug) + order.length + 1) % (order.length + 1);
const others = projects
  .filter((p) => !shown.includes(p))
  .sort((a, b) => place(a) - place(b))
  .map((p) => ({ name: p.name, line: p.result, href: projectPath(p.slug), glow: p.glow, screen: deckScreens[p.slug] ?? screens[p.slug] }));

const [firstFix, ...otherFixes] = contributions.filter((c) => merged(c).length);
const pullCount = contributions.flatMap((c) => c.pulls).length;

const jobs = chainData.filter((d) => d.kind === "job" && !d.pending).reverse();
const years = (start: string, end: string | null) => {
  const [from, to] = [start.slice(0, 4), end?.slice(0, 4) ?? "now"];
  return from === to ? from : `${from} to ${to}`;
};

export default async function Home() {
  const calendar = await getCalendar();

  return (
    <main id="main">
      <JsonLd
        graph={[
          {
            "@type": "ProfilePage",
            "@id": `${profile.siteUrl}/#page`,
            url: profile.siteUrl,
            name: `${profile.name} | Full-Stack Engineer`,
            inLanguage: "en",
            dateCreated: "2026-11-11",
            // The newest day in the contribution calendar: it only moves when my work does.
            dateModified: calendar.days.at(-1)?.date ?? "2026-11-11",
            mainEntity: { "@id": person["@id"] },
          },
          person,
          {
            "@type": "WebSite",
            "@id": `${profile.siteUrl}/#website`,
            url: profile.siteUrl,
            name: profile.name,
            inLanguage: "en",
            author: { "@id": person["@id"] },
          },
        ]}
      />
      <LogoColours />

      <Story products={story}>
        <section className="home-hero wrap" aria-labelledby="name">
          <HashName name={profile.name} />
          <div className="home-intro">
            <div>
              <p className="hero-role">Full-stack engineer working across AI, blockchain and security.</p>
              <p className="hero-lede">{profile.lede}</p>
              <p className="actions">
                <Link className="btn btn-primary" href="/projects">
                  See my projects
                </Link>
                <Link className="btn" href="/contact">
                  Contact me
                </Link>
              </p>
            </div>
            <AreaStage />
          </div>
        </section>

        <section className="tour" data-tour aria-label="Three of my products">
          <div className="tour-pin">
            <div className="tour-laptop" data-laptop />
            {shown.map((p) => (
              <article className="tour-panel wrap" key={p.slug} data-panel aria-labelledby={`home-${p.slug}`}>
                <div className="tour-say">
                  <p>{p.name}</p>
                  <h2 id={`home-${p.slug}`}>{p.result}</h2>
                  <Link className="show-go" href={projectPath(p.slug)}>
                    See how I built it<span className="sr-only">: {p.name}</span>
                  </Link>
                </div>
                <Image className="tour-shot" src={screens[p.slug]} alt={p.lead!.alt} sizes="(max-width: 860px) 100vw, 640px" />
              </article>
            ))}
          </div>
        </section>
      </Story>

      <section className="home-part home-more" aria-labelledby="home-more">
        <Showcase>
          <div className="deck-head">
            <ShowTitle id="home-more" text={`And ${others.length} more`} />
            <p data-watch data-reveal>
              <Link className="show-go" href="/projects">
                See all {projects.length} projects
              </Link>
              <span>
                <StatusSentence />
              </span>
            </p>
          </div>
        </Showcase>
        <ProjectDeck cards={others} />
      </section>

      <section className="home-part" aria-labelledby="opensource-title">
        <Showcase className="oss">
          <OpenSourceTitle />
          <div className="oss-big home-oss">
            <FixPanel c={firstFix} as="h3" />
            <div className="home-fixes" data-watch data-reveal style={{ "--n": 1 } as CSSProperties}>
              <ul>
                {otherFixes.map((c) => (
                  <li key={c.slug}>
                    <h3>
                      <ProjectLogo slug={c.slug} />
                      {c.name}
                      <Merged>{merged(c).length === 1 ? "Merged" : `${merged(c).length} merged`}</Merged>
                    </h3>
                    <p>{c.brief}</p>
                  </li>
                ))}
              </ul>
              <Link className="show-go" href="/open-source">
                See all {pullCount} pull requests and my year on GitHub
              </Link>
            </div>
          </div>
        </Showcase>
      </section>

      <section className="home-part" aria-labelledby="home-experience">
        <Showcase>
          <ShowTitle id="home-experience" text={`Now at ${jobs[0].org}, with two medals in computing`} />
          <div className="home-jobs">
            <div data-watch data-reveal>
              <ul>
                {jobs.map((j) => (
                  <li key={j.id}>
                    <h3>{j.org}</h3>
                    <span>{years(j.start, j.end)}</span>
                    <p>
                      {j.title}. {j.summary}
                    </p>
                  </li>
                ))}
              </ul>
              <Link className="show-go" href="/experience">
                See my full experience
              </Link>
            </div>
            <Medals />
          </div>
        </Showcase>
      </section>

      <section className="home-end" aria-labelledby="home-contact">
        <Closing words="Let’s talk" id="home-contact">
          <Showcase className="closing-ways">
            <p data-watch data-reveal>
              <a className="show-go" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <CopyEmail email={profile.email} className="closing-quiet" />
            </p>
            <p data-watch data-reveal style={{ "--n": 1 } as CSSProperties}>
              <Link className="btn btn-primary" href="/contact">
                Send me a message
              </Link>
              <a className="btn" href={profile.links.github} target="_blank" rel="noopener me">
                GitHub
              </a>
              <a className="btn" href={profile.links.linkedin} target="_blank" rel="noopener me">
                LinkedIn
              </a>
            </p>
          </Showcase>
        </Closing>
      </section>
    </main>
  );
}
