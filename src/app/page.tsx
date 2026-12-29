import Image from "next/image";
import Link from "next/link";
import { AreaStage } from "@/components/AreaStage";
import { HashName } from "@/components/HashName";
import { JsonLd } from "@/components/JsonLd";
import { StatusSentence } from "@/components/LiveStatus";
import { LogoColours, ProjectLogo } from "@/components/ProjectLogo";
import { Story } from "@/components/Story";
import { chainData } from "@/data/chain";
import { contributions, merged } from "@/data/opensource";
import { projectPath } from "@/data/pages";
import { about, profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { screens } from "@/data/screens";
import { getCalendar } from "@/lib/calendar";
import { person } from "@/lib/structured-data";
import barabarLight from "@/screens/pages/barabar-home-light.webp";

/** The home page shows three products, one at a time. The rest are one click away. */
const shown = ["barabar", "satscope", "bitebox"].map((slug) => projects.find((p) => p.slug === slug) as Project);
const lightScreens: Record<string, string> = { barabar: barabarLight.src };
const story = shown.map((p) => ({ src: screens[p.slug].src, light: lightScreens[p.slug], glow: p.glow }));

const job = chainData.findLast((d) => d.kind === "job" && !d.pending && !d.end)!;
const since = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(job.start));
/** Projects that merged my work, besides the two that are named. */
const otherMerged = contributions.filter((c) => merged(c).length && !c.result).length;
const degree = about.education.find((e) => e.medal === "gold")!;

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

      <section className="home-facts wrap" aria-label="Projects, work, open source and degree">
        <Link href="/projects">
          <b>{projects.length} products</b>
          <span>
            <StatusSentence />
          </span>
        </Link>
        <Link href="/experience">
          <b>{job.org}</b>
          <span>
            {job.title} since {since}
          </span>
        </Link>
        <Link href="/open-source">
          <b>
            <ProjectLogo slug="material-ui" /> Material UI and <ProjectLogo slug="ant-design" /> Ant Design
          </b>
          <span>merged my fixes, with {otherMerged} other projects</span>
        </Link>
        <Link href="/experience#medals">
          <b>Gold medal</b>
          <span>
            {degree.degree}, {degree.school.split(",")[0]}, {degree.years.split(" to ")[1]}
          </span>
        </Link>
      </section>

      <section className="home-end wrap" aria-labelledby="home-contact">
        <h2 id="home-contact">Get in touch</h2>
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
        </p>
      </section>
    </main>
  );
}
