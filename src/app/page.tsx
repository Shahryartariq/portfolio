import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AreaStage } from "@/components/AreaStage";
import { HashName } from "@/components/HashName";
import { JsonLd } from "@/components/JsonLd";
import { StatusSentence } from "@/components/LiveStatus";
import { Medals } from "@/components/Medals";
import { FixPanel, Merged, OpenSourceTitle } from "@/components/OpenSource";
import { LogoColours, ProjectLogo } from "@/components/ProjectLogo";
import { ProjectPanel } from "@/components/Projects";
import { ShowTitle, Showcase } from "@/components/Showcase";
import { chainData } from "@/data/chain";
import { contributions, merged } from "@/data/opensource";
import { profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { screens } from "@/data/screens";
import { getCalendar } from "@/lib/calendar";
import { person } from "@/lib/structured-data";

const bySlug = (slug: string) => projects.find((p) => p.slug === slug) as Project;
/** The home page shows three products. The rest are one click away. */
const shown = ["barabar", "satscope", "bitebox"].map(bySlug);
const strip = ["authforge", "zaproom", "skycast", "luckbox", "whisperbox", "hashwire"];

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
        <ul className="proof">
          <li>
            <Link href="/open-source">
              <b>
                <ProjectLogo slug="material-ui" /> Material UI and <ProjectLogo slug="ant-design" /> Ant Design
              </b>
              <span>have merged my fixes</span>
            </Link>
          </li>
          <li>
            <Link href="/projects">
              <b>{projects.length} products</b>
              <span>
                <StatusSentence />
              </span>
            </Link>
          </li>
          <li>
            <Link href="/experience#medals">
              <b>Gold medal</b>
              <span>MS in Cyber Security, FAST NUCES</span>
            </Link>
          </li>
        </ul>
      </section>

      <section className="home-part" aria-labelledby="home-projects">
        <Showcase className="work">
          <ShowTitle id="home-projects" text="Products you can open right now" />
          <div className="work-big work-two">
            {shown.map((p, i) => (
              <ProjectPanel key={p.slug} p={p} index={Math.max(0, i - 1)} wide={i === 0} as="h3" />
            ))}
          </div>
          <Link className="home-all" href="/projects" data-watch data-reveal>
            <span>
              <b>See all {projects.length} projects</b>
              <span>{projects.length - shown.length} more, each with its own page</span>
            </span>
            <span className="home-strip" aria-hidden="true">
              {strip.map((slug) => (
                <Image key={slug} src={screens[slug]} alt="" sizes="160px" />
              ))}
            </span>
          </Link>
        </Showcase>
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

      <section className="home-part home-end wrap" aria-labelledby="home-contact">
        <h2 className="show-title show-title-part" id="home-contact">
          Get in touch
        </h2>
        <a className="contact-mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <p className="actions">
          <a className="btn" href={profile.links.github} target="_blank" rel="noopener me">
            GitHub
          </a>
          <a className="btn" href={profile.links.linkedin} target="_blank" rel="noopener me">
            LinkedIn
          </a>
          <Link className="btn" href="/contact">
            Send a message
          </Link>
        </p>
      </section>
    </main>
  );
}
