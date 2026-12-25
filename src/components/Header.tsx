import Link from "next/link";
import { pages } from "@/data/pages";
import { profile } from "@/data/profile";
import { NavLinks } from "./NavLinks";
import { SearchButton } from "./SearchButton";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="top">
      <div className="wrap">
        <Link className="mark" href="/">
          {profile.initials}
          <span className="sr-only">, {profile.name}, home page</span>
        </Link>
        <NavLinks pages={pages.map(({ path, label }) => ({ path, label }))} />
        <div className="top-actions">
          <SearchButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
