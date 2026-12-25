import Link from "next/link";
import { pages } from "@/data/pages";
import { profile } from "@/data/profile";

export const REPO = "https://github.com/Shahryartariq/portfolio";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <p>
          © {new Date().getUTCFullYear()} {profile.name}, Islamabad
        </p>
        <nav aria-label="Pages, at the end">
          {pages.map((p) => (
            <Link key={p.path} href={p.path}>
              {p.label}
            </Link>
          ))}
          <a href={REPO} target="_blank" rel="noopener">
            Source of this site
          </a>
        </nav>
      </div>
    </footer>
  );
}
