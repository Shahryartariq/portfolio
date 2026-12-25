import { ogCard, ogSize } from "@/lib/og";

export const alt = "My work is in Material UI and Ant Design";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogCard({ kicker: "Open source", title: "My work is in Material UI and Ant Design" });
}
