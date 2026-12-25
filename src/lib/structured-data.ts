import { chainData } from "@/data/chain";
import { projectPath } from "@/data/pages";
import { about, profile } from "@/data/profile";
import type { Project } from "@/data/projects";

const PERSON = `${profile.siteUrl}/#person`;

const current = chainData.findLast((b) => b.kind === "job" && b.end === null && !b.pending);

/** Who this site is about. The other pages point to it by its id. */
export const person = {
  "@type": "Person",
  "@id": PERSON,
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

/** One product, on the list of projects and on its own page. */
export const projectData = (p: Project) => ({
  "@type": "SoftwareApplication",
  "@id": `${profile.siteUrl}${projectPath(p.slug)}#app`,
  name: p.name,
  url: p.url,
  description: p.pitch,
  applicationCategory: "WebApplication",
  operatingSystem: "Any",
  author: { "@id": PERSON },
});

/** Where a page sits on the site: "Projects > Satscope". */
export const breadcrumbs = (...steps: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: s.name,
    item: `${profile.siteUrl}${s.path}`,
  })),
});
