import { CommandPalette, type PaletteItem } from "@/components/CommandPalette";
import { CopyEmail } from "@/components/CopyEmail";
import { Hash } from "@/components/Hash";
import { Header, SECTIONS } from "@/components/Header";
import { BlockExplorer } from "@/components/BlockExplorer";
import { Disciplines } from "@/components/Disciplines";
import { GitHubSkyline } from "@/components/GitHubSkyline";
import { HashName } from "@/components/HashName";
import { Heatmap } from "@/components/Heatmap";
import { MineMessage } from "@/components/MineMessage";
import { clients } from "@/data/clients";
import { contributions } from "@/data/opensource";
import { AREA_LABEL } from "@/data/disciplines";
import { projects, type Project } from "@/data/projects";
import { about, profile } from "@/data/profile";
import { getChain } from "@/lib/chain";
import { getStatuses, type SiteStatus } from "@/lib/status";
import { getCalendar } from "@/lib/calendar";
import { GITHUB_USER, prettyDate, stats as calendarStats } from "@/lib/contributions";

export const revalidate = 300;

const REPO = "https://github.com/Shahryartariq/portfolio";

function utcTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`;
}

function StatusBadge({ status }: { status?: SiteStatus }) {
  if (!status) return null;
  const text =
    status.state === "down"
      ? "Not responding"
      : `${status.state === "slow" ? "Slow" : "Up"}, ${status.ms} ms`;
  return (
    <span className="status" data-testid={`status-${status.slug}`}>
      <span className="dot" data-state={status.state} aria-hidden="true" />
      {text}
    </span>
  );
}

function Areas({ areas }: { areas: Project["areas"] }) {
  return (
    <ul className="areas" aria-label="Areas">
      {areas.map((a) => (
        <li key={a} data-area={a}>
          {AREA_LABEL[a]}
        </li>
      ))}
    </ul>
  );
}

function ProjectLinks({ p }: { p: Project }) {
  return (
    <p className="links">
      <a href={p.url} target="_blank" rel="noopener">
        Open {p.name}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a href={p.repo} target="_blank" rel="noopener">
        Source
        <span className="sr-only"> for {p.name} (opens in a new tab)</span>
      </a>
    </p>
  );
}

export default async function Home() {
  const [{ blocks, pending }, statuses, calendar] = await Promise.all([getChain(), getStatuses(), getCalendar()]);
  const gh = calendarStats(calendar.days);
  const tip = blocks[blocks.length - 1];
  const statusList = Object.values(statuses);
  const up = statusList.filter((s) => s.state !== "down").length;
  const checkedAt = statusList[0]?.checkedAt;
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  const palette: PaletteItem[] = [
    ...SECTIONS.map((s) => ({
      id: `s-${s.id}`,
      label: s.label,
      hint: "Section",
      action: `#${s.id}`,
      ...("keywords" in s ? { keywords: s.keywords } : {}),
    })),
    ...projects.map((p) => ({
      id: `p-${p.slug}`,
      label: p.name,
      hint: "Open live site",
      action: p.url,
      keywords: `${p.stack.join(" ")} project`,
    })),
    ...projects.map((p) => ({
      id: `r-${p.slug}`,
      label: `${p.name} source`,
      hint: "GitHub",
      action: p.repo,
      keywords: "code repo",
    })),
    ...clients
      .filter((c) => c.href)
      .map((c) => ({ id: `c-${c.slug}`, label: c.name, hint: "Client site", action: c.href!, keywords: "client work" })),
    { id: "s-opensource", label: "Open source", hint: "Section", action: "#opensource", keywords: "contributions pull requests" },
    ...contributions.flatMap((c) =>
      c.pulls.map((pr) => ({
        id: `o-${pr.number}`,
        label: `${c.name} pull request #${pr.number}`,
        hint: c.status === "merged" ? "Merged" : "In review",
        action: pr.href,
        keywords: "open source contribution",
      })),
    ),
    { id: "copy-email", label: "Copy email address", hint: profile.email, action: `copy:${profile.email}`, keywords: "contact mail" },
    { id: "github", label: "GitHub profile", hint: "github.com/Shahryartariq", action: profile.links.github },
    { id: "linkedin", label: "LinkedIn", hint: "Profile", action: profile.links.linkedin },
    { id: "x", label: "X (Twitter)", hint: "@M_Shehryartariq", action: profile.links.x },
    { id: "source", label: "Source of this site", hint: "GitHub", action: REPO, keywords: "code portfolio" },
    { id: "t-light", label: "Light theme", hint: "Theme", action: "theme:light" },
    { id: "t-dark", label: "Dark theme", hint: "Theme", action: "theme:dark" },
    { id: "t-system", label: "Match my device", hint: "Theme", action: "theme:system", keywords: "system auto" },
  ];

  const current = blocks.find((b) => b.kind === "job" && b.end === null);
  const person = {
    "@type": "Person",
    "@id": `${profile.siteUrl}/#person`,
    name: profile.name,
    alternateName: ["Shehryar Tariq", "Muhammad Shehryar", "Shahryar Tariq", "Sherry"],
    givenName: "Muhammad Shehryar",
    familyName: "Tariq",
    jobTitle: current?.title ?? profile.role,
    ...(current ? { worksFor: { "@type": "Organization", name: current.org } } : {}),
    description: profile.lede,
    url: profile.siteUrl,
    image: `${profile.siteUrl}/opengraph-image`,
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
    nationality: { "@type": "Country", name: "Pakistan" },
    alumniOf: [
      {
        "@type": "CollegeOrUniversity",
        name: "National University of Computer and Emerging Sciences (FAST NUCES)",
        sameAs: "https://www.nu.edu.pk/",
      },
      { "@type": "CollegeOrUniversity", name: "University of Sargodha", sameAs: "https://su.edu.pk/" },
    ],
    hasCredential: about.education.map((e) => ({
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "degree",
      name: e.degree,
    })),
    knowsAbout: [
      "Full-stack web development",
      "TypeScript",
      "Next.js",
      "React",
      "Rust",
      "Node.js",
      "PostgreSQL",
      "Artificial intelligence",
      "Federated learning",
      "Blockchain",
      "Bitcoin",
      "Web3",
      "Cyber security",
      "Application security",
    ],
    sameAs: [profile.links.github, profile.links.linkedin, profile.links.x],
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${profile.siteUrl}/#page`,
        url: profile.siteUrl,
        name: `${profile.name} | Full-Stack Engineer`,
        inLanguage: "en",
        dateCreated: "2026-11-11",
        // The newest day in the contribution calendar: it only moves when the page's content does.
        dateModified: calendar.days.at(-1)?.date ?? "2026-11-11",
        mainEntity: { "@id": `${profile.siteUrl}/#person` },
      },
      person,
      {
        "@type": "WebSite",
        "@id": `${profile.siteUrl}/#website`,
        url: profile.siteUrl,
        name: profile.name,
        inLanguage: "en",
        author: { "@id": `${profile.siteUrl}/#person` },
      },
      {
        "@type": "ItemList",
        name: "Live projects",
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: p.name,
            url: p.url,
            description: p.pitch,
            codeRepository: p.repo,
            programmingLanguage: p.stack,
            author: { "@id": `${profile.siteUrl}/#person` },
          },
        })),
      },
    ],
  };

  return (
    <>
      {/* "<" is escaped so no value can ever close the script tag early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main id="main">
        <section className="hero wrap" id="top" aria-labelledby="name">
          <HashName name={profile.name} />
          <Disciplines
            intro={
              <>
                <p className="hero-role">
                  Full-stack engineer working across AI, blockchain and security.
                </p>
                <p className="hero-lede">{profile.lede}</p>
                <p className="actions">
                  <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                    Email me
                  </a>
                  <a className="btn" href={profile.links.github} target="_blank" rel="noopener me">
                    GitHub
                  </a>
                  <a className="btn" href={profile.links.linkedin} target="_blank" rel="noopener me">
                    LinkedIn
                  </a>
                </p>
                <p className="hero-now dim">
                  Now: {tip.title} at {tip.org}, Islamabad.{" "}
                  {up === projects.length
                    ? `All ${projects.length} of my projects are live right now.`
                    : `${up} of my ${projects.length} projects are live right now.`}
                </p>
              </>
            }
          />
        </section>

        <section className="section" id="skyline" aria-labelledby="skyline-title">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="skyline-title">
                A year on GitHub, in 3D
              </h2>
              <div>
                <p className="section-note">
                  Each building is one day of my last year on GitHub. The taller it is, the more I committed that day.{" "}
                  {calendar.source === "live"
                    ? "It updates from my profile every few hours."
                    : "This is a recent snapshot of my profile."}
                </p>
                <dl className="skyline-stats">
                  <div>
                    <dt>Contributions</dt>
                    <dd>{gh.total.toLocaleString("en-US")}</dd>
                  </div>
                  <div>
                    <dt>Active days</dt>
                    <dd>
                      {gh.activeDays} of {calendar.days.length}
                    </dd>
                  </div>
                  <div>
                    <dt>Longest streak</dt>
                    <dd>{gh.longestStreak} days</dd>
                  </div>
                  {gh.busiest && (
                    <div>
                      <dt>Busiest day</dt>
                      <dd>
                        {gh.busiest.count} on {prettyDate(gh.busiest.date)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
            <GitHubSkyline
              start={calendar.days[0]?.date ?? "2025-01-01"}
              counts={calendar.days.map((d) => d.count).join(",")}
              user={GITHUB_USER}
            >
              <Heatmap days={calendar.days} />
            </GitHubSkyline>
          </div>
        </section>

        <section className="section" id="experience" aria-labelledby="chain-title">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="chain-title">
                Experience
              </h2>
              <p className="section-note">
                From my first degree to my current job, oldest on the left. Pick a step to see what I worked on there.
              </p>
            </div>
            <BlockExplorer blocks={blocks} pending={pending} />
          </div>
        </section>

        <section className="section" id="projects" aria-labelledby="projects-title">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="projects-title">
                Shipped and running
              </h2>
              <div>
                <p className="section-note">
                  Seven products I designed, built and deployed myself, across all four areas. Each has tests, CI and a
                  public repo. The status next to each one is checked by this site&rsquo;s server every five minutes.
                </p>
                {checkedAt && (
                  <p className="status-line">
                    <span className="status">
                      <span className="dot" data-state={up === projects.length ? "up" : "slow"} aria-hidden="true" />
                      {up} of {projects.length} up
                    </span>
                    <span>Last checked {utcTime(checkedAt)}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="featured">
              {featured.map((p) => (
                <article className="feature" key={p.slug} aria-labelledby={`p-${p.slug}`}>
                  <div className="feature-top">
                    <StatusBadge status={statuses[p.slug]} />
                    <Areas areas={p.areas} />
                  </div>
                  <h3 className="feature-name" id={`p-${p.slug}`}>
                    {p.name}
                  </h3>
                  <p className="feature-pitch">{p.pitch}</p>
                  <p className="feature-detail">{p.detail}</p>
                  <div className="feature-foot">
                    <ProjectLinks p={p} />
                    <ul className="stack" aria-label="Built with">
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <div className="more">
              {rest.map((p) => (
                <article className="row" key={p.slug} aria-labelledby={`p-${p.slug}`}>
                  <h3 className="row-name" id={`p-${p.slug}`}>
                    {p.name}
                  </h3>
                  <StatusBadge status={statuses[p.slug]} />
                  <p className="row-pitch">{p.pitch}</p>
                  <Areas areas={p.areas} />
                  <ProjectLinks p={p} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="clients" aria-labelledby="clients-title">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="clients-title">
                Work for clients
              </h2>
              <p className="section-note">
                Built at AmeeqCode. The code belongs to the clients, so there are no repos to show, but I&rsquo;m happy
                to walk through how they work.
              </p>
            </div>
            <div className="clients">
              {clients.map((c) => (
                <article className="client" key={c.slug} aria-labelledby={`c-${c.slug}`}>
                  <h3 className="client-name" id={`c-${c.slug}`}>
                    {c.name}
                  </h3>
                  <p className="client-meta">{c.stack.join(", ")}</p>
                  <p>{c.text}</p>
                  {c.href ? (
                    <p className="links">
                      <a href={c.href} target="_blank" rel="noopener">
                        Visit {new URL(c.href).hostname}
                      </a>
                    </p>
                  ) : (
                    <span className="private">Internal tool, no public demo</span>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="opensource" aria-labelledby="opensource-title">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="opensource-title">
                Open source
              </h2>
              <p className="section-note">
                Bug fixes I sent to open-source libraries, each with tests. Merged ones come first.
              </p>
            </div>
            <div className={contributions.length % 3 === 1 ? "clients clients-pairs" : "clients"}>
              {contributions.map((c) => (
                <article className="client" key={c.slug} aria-labelledby={`o-${c.slug}`}>
                  <h3 className="client-name" id={`o-${c.slug}`}>
                    {c.name}
                  </h3>
                  <p className="client-meta">
                    {c.org}, {c.status === "merged" ? "merged" : "in review"}
                  </p>
                  <p>{c.text}</p>
                  <p className="links">
                    {c.pulls.map((pr) => (
                      <a key={pr.number} href={pr.href} target="_blank" rel="noopener">
                        Pull request #{pr.number}
                        <span className="sr-only"> to {c.name} (opens in a new tab)</span>
                      </a>
                    ))}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="about" aria-labelledby="about-title">
          <div className="wrap">
            <div className="section-head">
              <h2 className="section-title" id="about-title">
                About
              </h2>
            </div>
            <div className="about">
              <div className="about-text">
                {about.paragraphs.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
              <div className="facts">
                <div>
                  <h3>Education</h3>
                  <ul className="edu">
                    {about.education.map((e) => (
                      <li key={e.degree}>
                        <p className="edu-degree">{e.degree}</p>
                        <p className="edu-meta">
                          {e.school}, {e.years}
                        </p>
                        <p className="edu-note">{e.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>What I work with</h3>
                  <dl className="skills">
                    {about.stack.map((g) => (
                      <div key={g.group} style={{ display: "contents" }}>
                        <dt>{g.group}</dt>
                        <dd>{g.items.join(", ")}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div>
                  <h3>Certifications</h3>
                  <ul className="plain">
                    {about.certifications.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="contact" aria-labelledby="contact-title">
          <div className="wrap">
            <h2 className="section-title" id="contact-title">
              Get in touch
            </h2>
            <a className="contact-mail" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <p className="actions">
              <CopyEmail email={profile.email} />
              <a className="btn" href={profile.links.github} target="_blank" rel="noopener me">
                GitHub
              </a>
              <a className="btn" href={profile.links.linkedin} target="_blank" rel="noopener me">
                LinkedIn
              </a>
              <a className="btn" href={profile.links.x} target="_blank" rel="noopener me">
                X
              </a>
            </p>
            <MineMessage to={profile.email} prev={tip.hash} height={tip.height + 1} />
          </div>
        </section>
      </main>
      <footer className="foot">
        <div className="wrap">
          <p>
            © {new Date().getUTCFullYear()} {profile.name}
          </p>
          <p>
            Built with Next.js.{" "}
            <a href={REPO} target="_blank" rel="noopener">
              Source on GitHub
            </a>
          </p>
          <p>
            Tip at height {tip.height}: <Hash value={tip.hash} head={10} tail={4} />
          </p>
        </div>
      </footer>
      <CommandPalette items={palette} />
    </>
  );
}
