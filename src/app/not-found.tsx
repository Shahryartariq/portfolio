import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist.",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <main id="main" className="wrap lost">
      <h1 className="section-title">Page not found</h1>
      <p>This page doesn&rsquo;t exist. The menu has every page, and my projects are a good place to start.</p>
      <p className="actions">
        <Link className="btn btn-primary" href="/projects">
          See my projects
        </Link>
        <Link className="btn" href="/">
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
