import { ogCard, ogSize } from "@/lib/og";

export const alt = "Get in touch";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogCard({ kicker: "Contact", title: "Get in touch" });
}
