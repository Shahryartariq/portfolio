import type { Metadata } from "next";
import { Disciplines } from "@/components/Disciplines";
import { Portrait } from "@/components/Portrait";
import { Showcase } from "@/components/Showcase";
import { TechStack } from "@/components/TechStack";
import { about } from "@/data/profile";
import { page, pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(page("/about"));

export default function AboutPage() {
  return (
    <main id="main" className="page">
      <section aria-labelledby="about-title">
        <Showcase>
          <div className="about">
            <h1 className="show-title" id="about-title">
              About me
            </h1>
            <Portrait sizes="(max-width: 860px) 90vw, 400px" />
            <div className="about-text">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
          <TechStack />
          <div className="facts">
            <div>
              <h2>Education</h2>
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
              <h2>Certifications</h2>
              <ul className="plain">
                {about.certifications.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </Showcase>
      </section>

      <section className="page-part wrap" aria-labelledby="areas-title">
        <h2 className="show-title show-title-part" id="areas-title">
          What I do
        </h2>
        <p className="hero-lede">Four areas, and work you can open in each one. The shape changes as you scroll.</p>
        <Disciplines />
      </section>
    </main>
  );
}
