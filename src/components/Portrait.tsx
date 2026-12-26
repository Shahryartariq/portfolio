import Image from "next/image";
import type { ReactNode } from "react";
import { profile } from "@/data/profile";
import portrait from "@/photos/portrait.webp";

/** My photo with my name under it, and anything else that belongs on the same card. */
export function Portrait({ sizes, children }: { sizes: string; children?: ReactNode }) {
  return (
    <figure className="portrait">
      <Image src={portrait} alt={`Portrait of ${profile.name}`} sizes={sizes} preload />
      <figcaption>
        <b>{profile.name}</b>
        <span>
          {profile.role}, {profile.location}
        </span>
      </figcaption>
      {children}
    </figure>
  );
}
