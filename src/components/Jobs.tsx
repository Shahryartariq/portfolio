import Image from "next/image";
import Link from "next/link";
import { clients, type Client } from "@/data/clients";
import type { BlockData, Tx } from "@/data/chain";
import { projects } from "@/data/projects";
import { screens } from "@/data/screens";
import { span } from "@/lib/chain-core";
import { NewTab } from "./Projects";
import { ShowPanel } from "./Showcase";

/** The colour of the light that follows the pointer over each panel. */
const GLOW: Record<string, string> = {
  visiontech: "#7fb0ff",
  freelance: "#4be3a6",
  devsinc: "#f7931a",
  plutus: "#e6007a",
  ameeqcode: "#b0103a",
};

const strip = ["barabar", "satscope", "bitebox", "tensorwire", "authforge", "zaproom"];

function Head({ job }: { job: BlockData }) {
  return (
    <div>
      <p className="job-when">
        {span(job.start, job.end)}, {job.place}
        {!job.end && <span className="job-now">Now</span>}
      </p>
      <h2 id={`job-${job.id}`}>
        {job.org} <span>{job.title}</span>
      </h2>
    </div>
  );
}

function Did({ items, className = "" }: { items: Tx[]; className?: string }) {
  return (
    <ul className={`job-did ${className}`}>
      {items.map((t) => (
        <li key={t.title}>
          <h3>{t.title}</h3>
          {t.detail && <p>{t.detail}</p>}
          {t.stack && <p className="job-tech">{t.stack.join(", ")}</p>}
        </li>
      ))}
    </ul>
  );
}

function ClientWork({ c, lead }: { c: Client; lead: boolean }) {
  return (
    <div className={lead ? "job-client job-client-lead" : "job-client"}>
      <div>
        <h3>{c.name}</h3>
        <p>{c.text}</p>
        <p className="job-tech">{c.stack.join(", ")}</p>
        {c.href && (
          <a className="show-go" href={c.href} target="_blank" rel="noopener">
            Visit {new URL(c.href).hostname}
            <NewTab />
          </a>
        )}
        {c.note && <p className="job-note">{c.note}</p>}
      </div>
      {c.picture && (
        <div className="job-shot">
          <Image
            src={c.picture.src}
            alt={c.picture.alt}
            sizes={lead ? "(max-width: 860px) 100vw, 680px" : "(max-width: 860px) 100vw, 560px"}
          />
        </div>
      )}
      {c.output && (
        <div className="job-docs">
          <p>{c.output.label}</p>
          <ul>
            {c.output.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Job({ job, index }: { job: BlockData; index: number }) {
  const props = {
    glow: GLOW[job.id] ?? "var(--accent)",
    index,
    "aria-labelledby": `job-${job.id}`,
  };
  const summary = <p className="job-sum">{job.summary}</p>;

  // What I do now sits side by side at the top.
  if (!job.end)
    return (
      <ShowPanel className="job" {...props}>
        <Head job={job} />
        {summary}
        {job.txs.length > 0 && <Did items={job.txs} className="job-list" />}
      </ShowPanel>
    );

  if (job.id === "ameeqcode")
    return (
      <ShowPanel className="job job-wide" {...props}>
        <div className="job-split">
          <Head job={job} />
          <p className="job-sum">
            {job.summary} The code belongs to the clients, but I&rsquo;m happy to walk through how it works.
          </p>
        </div>
        <section className="job-clients" id="clients" aria-label="Client work">
          {clients.map((c, i) => (
            <ClientWork key={c.slug} c={c} lead={i === 0} />
          ))}
        </section>
      </ShowPanel>
    );

  // One piece of work says it all, so it takes the place of the summary.
  if (job.txs.length === 1)
    return (
      <ShowPanel className="job job-wide job-split" {...props}>
        <Head job={job} />
        <Did items={job.txs} />
      </ShowPanel>
    );

  return (
    <ShowPanel className="job job-wide" {...props}>
      <div className="job-split">
        <Head job={job} />
        {summary}
      </div>
      <Did items={job.txs} className="job-many" />
    </ShowPanel>
  );
}

/** Between the jobs, the products I build for myself, which have their own page. */
function OwnWork({ work }: { work: BlockData }) {
  return (
    <Link className="home-all job-wide" href="/projects" data-watch data-reveal>
      <span>
        <b>{projects.length} products of my own</b>
        <span>{span(work.start, work.end)}. Each one is live</span>
      </span>
      <span className="home-strip" aria-hidden="true">
        {strip.map((slug) => (
          <Image key={slug} src={screens[slug]} alt="" sizes="160px" />
        ))}
      </span>
    </Link>
  );
}

/** Every job, open: what I do now first, then the rest from the newest to the oldest. */
export function Jobs({ entries }: { entries: BlockData[] }) {
  const newest = entries.filter((e) => e.kind !== "study").sort((a, b) => b.start.localeCompare(a.start));
  const ordered = [...newest.filter((e) => !e.end), ...newest.filter((e) => e.end)];
  return (
    <div className="jobs">
      {ordered.map((e, i) =>
        e.kind === "build" ? <OwnWork key={e.id} work={e} /> : <Job key={e.id} job={e} index={i < 2 ? i : 0} />,
      )}
    </div>
  );
}
