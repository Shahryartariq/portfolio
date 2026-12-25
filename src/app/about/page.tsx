import type { Metadata } from "next";
import Image from "next/image";
import { Disciplines } from "@/components/Disciplines";
import { about, profile } from "@/data/profile";
import { page, pageMetadata } from "@/lib/page-metadata";
import portrait from "@/photos/portrait.webp";

export const metadata: Metadata = pageMetadata(page("/about"));

export default function AboutPage() {
  return (
    <main id="main" className="page">
      <section className="wrap" aria-labelledby="about-title">
        <div className="about">
          <h1 className="show-title" id="about-title">
            About me
          </h1>
          <figure className="portrait">
            <Image src={portrait} alt={`Portrait of ${profile.name}`} sizes="(max-width: 860px) 90vw, 400px" preload />
            <figcaption>
              <b>{profile.name}</b>
              <span>
                {profile.role}, {profile.location}
              </span>
            </figcaption>
          </figure>
          <div className="about-text">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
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
              <h2>What I work with</h2>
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
              <h2>Certifications</h2>
              <ul className="plain">
                {about.certifications.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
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
