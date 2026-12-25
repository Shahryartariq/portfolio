import type { PaletteItem } from "@/components/CommandPalette";
import { REPO } from "@/components/Footer";
import { clients } from "@/data/clients";
import { contributions } from "@/data/opensource";
import { pages, projectPath, type Page } from "@/data/pages";
import { profile } from "@/data/profile";
import { projects, publicCode } from "@/data/projects";

/** Everything "Jump to" can find, on every page. */
export const paletteItems: PaletteItem[] = [
  { id: "home", label: "Home", hint: "Page", action: "/" },
  ...pages.map((p: Page) => ({
    id: p.path.slice(1),
    label: p.label,
    hint: "Page",
    action: p.path,
    ...(p.keywords ? { keywords: p.keywords } : {}),
  })),
  { id: "areas", label: "What I do", hint: "About", action: "/about#fullstack", keywords: "full-stack ai blockchain security areas" },
  { id: "skyline", label: "Activity", hint: "Open source", action: "/open-source#skyline", keywords: "github skyline 3d contributions commits city" },
  { id: "clients", label: "Client work", hint: "Experience", action: "/experience#clients" },
  ...projects.map((p) => ({
    id: `p-${p.slug}`,
    label: p.name,
    hint: "Project",
    action: projectPath(p.slug),
    keywords: p.stack.join(" "),
  })),
  ...projects.map((p) => ({ id: `l-${p.slug}`, label: `${p.name} live site`, hint: "Opens the app", action: p.url })),
  ...publicCode.map((p) => ({ id: `r-${p.slug}`, label: `${p.name} source`, hint: "GitHub", action: p.repo!, keywords: "code repo" })),
  ...clients
    .filter((c) => c.href)
    .map((c) => ({ id: `c-${c.slug}`, label: c.name, hint: "Client site", action: c.href!, keywords: "client work" })),
  ...contributions.flatMap((c) =>
    c.pulls.map((pr) => ({
      id: `o-${pr.number}`,
      label: `${c.name} pull request #${pr.number}`,
      hint: pr.merged ? "Merged" : "In review",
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
