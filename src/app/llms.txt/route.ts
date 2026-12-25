import { chainData } from "@/data/chain";
import { clients } from "@/data/clients";
import { contributions, statusText } from "@/data/opensource";
import { pages, projectPath } from "@/data/pages";
import { projects } from "@/data/projects";
import { about, profile } from "@/data/profile";
import { span } from "@/lib/chain-core";

export const dynamic = "force-static";

/** A plain-text summary for AI assistants and crawlers (llmstxt.org). */
export function GET() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.role} in ${profile.location}. ${profile.lede}`,
    "",
    "## Pages",
    ...pages.map((p) => `- [${p.title}](${profile.siteUrl}${p.path}): ${p.description}`),
    "",
    "## Contact",
    `- Email: ${profile.email}`,
    `- GitHub: ${profile.links.github}`,
    `- LinkedIn: ${profile.links.linkedin}`,
    "",
    "## Experience",
    ...[...chainData]
      .filter((d) => !d.pending)
      .reverse()
      .map((d) => `- ${d.org}, ${d.title} (${span(d.start, d.end)}): ${d.summary}`),
    "",
    "## Live projects",
    ...projects.map((p) => `- [${p.name}](${p.url}): ${p.pitch} More: ${profile.siteUrl}${projectPath(p.slug)}${p.repo ? ` Source: ${p.repo}` : ""}`),
    "",
    "## Client work",
    ...clients.map((c) => `- ${c.name} (${c.stack.join(", ")}): ${c.text}`),
    "",
    "## Open source",
    ...contributions.map(
      (c) =>
        `- ${c.name} (${c.org}, ${statusText(c)}): ${c.text} ${c.pulls.map((pr) => pr.href).join(" ")}`,
    ),
    "",
    "## Education",
    ...about.education.map((e) => `- ${e.degree}, ${e.school}, ${e.years}. ${e.note}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
