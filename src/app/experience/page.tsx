import type { Metadata } from "next";
import { Jobs } from "@/components/Jobs";
import { Medals } from "@/components/Medals";
import { Seal } from "@/components/Seal";
import { ShowTitle, Showcase } from "@/components/Showcase";
import { getChain } from "@/lib/chain";
import { page, pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(page("/experience"));

export default async function ExperiencePage() {
  const { blocks } = await getChain();
  const studies = blocks.filter((b) => b.kind === "study");
  const notes = Object.fromEntries(studies.map((s) => [s.title, s.txs.map((t) => t.title)]));

  return (
    <main id="main" className="page">
      <Showcase>
        <div className="page-head">
          <h1 className="show-title">Experience</h1>
          <p>Where I work now, then every job before that, newest first.</p>
        </div>
        <Jobs entries={blocks} />
        <section className="page-part" id="medals" aria-labelledby="medals-title">
          <ShowTitle id="medals-title" text="Two degrees, two medals" />
          <Medals notes={notes} />
        </section>
        <Seal blocks={blocks} />
      </Showcase>
    </main>
  );
}
