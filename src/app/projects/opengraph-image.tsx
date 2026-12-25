import { projects } from "@/data/projects";
import { ogCard, ogSize } from "@/lib/og";

const title = `I shipped ${projects.length} products`;

export const alt = title;
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogCard({ kicker: "Projects", title });
}
