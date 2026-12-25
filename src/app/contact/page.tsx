import type { Metadata } from "next";
import { CopyEmail } from "@/components/CopyEmail";
import { MineMessage } from "@/components/MineMessage";
import { profile } from "@/data/profile";
import { getChain } from "@/lib/chain";
import { page, pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(page("/contact"));

export default async function ContactPage() {
  const { blocks } = await getChain();
  const tip = blocks[blocks.length - 1];

  return (
    <main id="main" className="page">
      <section className="wrap" aria-labelledby="contact-title">
        <h1 className="show-title" id="contact-title">
          Get in touch
        </h1>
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
      </section>
    </main>
  );
}
