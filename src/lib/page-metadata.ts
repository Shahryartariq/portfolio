import type { Metadata } from "next";
import { pages } from "@/data/pages";
import { profile } from "@/data/profile";

/**
 * The search result, canonical address and link preview of one page. Next.js replaces
 * `openGraph` and `twitter` as a whole, so each page has to give all of them.
 */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  const full = `${title} | ${profile.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: profile.name, title: full, description, locale: "en_US" },
    twitter: { card: "summary_large_image", title: full, description, site: "@M_Shehryartariq", creator: "@M_Shehryartariq" },
  };
}

type Path = (typeof pages)[number]["path"];

/** One of the pages in the menu. */
export const page = (path: Path) => pages.find((p) => p.path === path)!;
