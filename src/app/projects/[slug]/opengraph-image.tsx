import { projects } from "@/data/projects";
import { ogCard, ogSize } from "@/lib/og";

export const alt = "The project’s name, and what it does";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug)!;
  return ogCard({ kicker: p.name, title: p.result, glow: p.glow });
}
