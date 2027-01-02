import Image from "next/image";
import type { Picture } from "@/data/project-pages";

/** A screen of the app, in the theme of the page when the app has both. */
export function Screen({ picture, sizes, first = false }: { picture: Picture; sizes: string; first?: boolean }) {
  const { src, light, alt } = picture;
  // The hidden one of the two is never downloaded, because it loads only when it is shown.
  if (light) {
    return (
      <>
        <Image className="only-dark" src={src} alt={alt} sizes={sizes} fetchPriority={first ? "high" : undefined} />
        <Image className="only-light" src={light} alt={alt} sizes={sizes} fetchPriority={first ? "high" : undefined} />
      </>
    );
  }
  return <Image src={src} alt={alt} sizes={sizes} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />;
}
