import { ogCard, ogSize } from "@/lib/og";

export const alt = "Full-stack and blockchain work, with two medals in computing";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogCard({ kicker: "Experience", title: "Full-stack and blockchain work, with two medals in computing" });
}
