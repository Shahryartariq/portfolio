import type { Metadata } from "next";
import { BlockExplorer } from "@/components/BlockExplorer";
import { Medals } from "@/components/Medals";
import { ShowTitle, Showcase } from "@/components/Showcase";
import { clients } from "@/data/clients";
import { getChain } from "@/lib/chain";
import { page, pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(page("/experience"));

export default async function ExperiencePage() {
  const { blocks, pending } = await getChain();

  return (
    <main id="main" className="page">
      <section className="wrap" aria-labelledby="experience-title">
        <div className="page-head">
          <h1 className="show-title" id="experience-title">
            Experience
          </h1>
          <p>From my first degree to my current job, oldest on the left. Pick a step to see what I worked on there.</p>
        </div>
        <BlockExplorer blocks={blocks} pending={pending} />
      </section>

      <section className="page-part" id="clients" aria-labelledby="clients-title">
        <div className="wrap">
          <div className="section-head">
            <h2 className="show-title show-title-part" id="clients-title">
              Work for clients
            </h2>
            <p className="section-note">
              Built at AmeeqCode. The code belongs to the clients, so there are no repos to show, but I&rsquo;m happy to
              walk through how they work.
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

      <section className="page-part" id="medals" aria-labelledby="medals-title">
        <Showcase>
          <ShowTitle id="medals-title" text="Two degrees, two medals" />
          <Medals />
        </Showcase>
      </section>
    </main>
  );
}
