import Image from "next/image";
import { logos, type Logo } from "@/data/logos";
import { about } from "@/data/profile";
import { NewTab } from "./Projects";
import { ShowPanel } from "./Showcase";

const CREDITS = "https://github.com/Shahryartariq/portfolio/blob/main/src/logos/README.md";

/** Vercel asks for this statement, word for word, wherever its logos are shown. */
const VERCEL_NOTICE =
  "Vercel, the Vercel design, Next.js and related marks, designs and logos are trademarks or registered trademarks of Vercel, Inc. or its affiliates in the US and other countries.";

function Mark({ logo }: { logo: Logo }) {
  return (
    <>
      <Image src={logo.dark} alt="" unoptimized className={logo.light && "on-dark"} />
      {logo.light && <Image src={logo.light} alt="" unoptimized className="on-light" />}
    </>
  );
}

/** Everything I work with, in one panel: a line for each group, each tool beside its logo. */
export function TechStack() {
  return (
    <ShowPanel className="tech" glow="var(--accent)" aria-labelledby="tech-title">
      <h2 id="tech-title">What I work with</h2>
      {about.stack.map(({ group, items }) => (
        <div className="tech-group" key={group}>
          <h3>{group}</h3>
          <ul>
            {items.map((item) => {
              const { name, note } = typeof item === "string" ? { name: item, note: undefined } : item;
              const logo = logos[name];
              return (
                <li key={name}>
                  {logo ? (
                    <a href={logo.href} target="_blank" rel="noopener">
                      <Mark logo={logo} />
                      {name}
                      <NewTab />
                    </a>
                  ) : (
                    name
                  )}
                  {note && <small>{note}</small>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <p className="tech-credit">
        Each logo belongs to its owner and links to the project&rsquo;s own site (
        <a href={CREDITS} target="_blank" rel="noopener">
          logo credits
          <NewTab />
        </a>
        ). {VERCEL_NOTICE}
      </p>
    </ShowPanel>
  );
}
