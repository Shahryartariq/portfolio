import type { MetadataRoute } from "next";
import { pages, projectPath } from "@/data/pages";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

// Set when the site is built, so it changes whenever the content does.
const built = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number) =>
    ({ url: `${profile.siteUrl}${path}`, lastModified: built, changeFrequency: "monthly", priority }) as const;
  return [
    entry("/", 1),
    ...pages.map((p) => entry(p.path, 0.8)),
    ...projects.map((p) => entry(projectPath(p.slug), p.lead ? 0.7 : 0.6)),
  ];
}
