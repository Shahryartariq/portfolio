import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const ogSize = { width: 1200, height: 630 };

/** The picture people see when a page is shared: what the page says, and whose it is. */
export function ogCard({ kicker, title, glow = "#a9b6ff" }: { kicker: string; title: string; glow?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#0a1a2f",
          borderBottom: `18px solid ${glow}`,
          color: "#e8eef6",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 36, color: glow }}>{kicker}</div>
          <div style={{ fontSize: 80, fontWeight: 800, letterSpacing: -3, lineHeight: 1.08, marginTop: 22, maxWidth: 1000 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#97aac0" }}>{profile.name}, full-stack engineer</div>
      </div>
    ),
    ogSize,
  );
}
