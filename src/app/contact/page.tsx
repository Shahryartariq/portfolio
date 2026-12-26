import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";
import { Portrait } from "@/components/Portrait";
import { profile } from "@/data/profile";
import { page, pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(page("/contact"));

export default function ContactPage() {
  return (
    <main id="main" className="page">
      <section className="wrap" aria-labelledby="contact-title">
        <h1 className="show-title" id="contact-title">
          Get in touch
        </h1>
        <div className="contact">
          <ContactForm to={profile.email} />
          <Portrait sizes="(max-width: 860px) 104px, 368px">
            <div className="contact-links">
              <a className="show-go" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <CopyEmail email={profile.email} className="show-go" />
              <a className="show-go" href={profile.links.github} target="_blank" rel="noopener me">
                GitHub
              </a>
              <a className="show-go" href={profile.links.linkedin} target="_blank" rel="noopener me">
                LinkedIn
              </a>
              <a className="show-go" href={profile.links.x} target="_blank" rel="noopener me">
                X
              </a>
            </div>
          </Portrait>
        </div>
      </section>
    </main>
  );
}
