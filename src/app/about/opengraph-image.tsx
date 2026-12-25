import { ogCard, ogSize } from "@/lib/og";

export const alt = "Full-stack engineer with an MS in Cyber Security";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogCard({ kicker: "About", title: "Full-stack engineer with an MS in Cyber Security" });
}
