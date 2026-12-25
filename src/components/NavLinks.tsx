"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavPage = { path: string; label: string };

/** The links to every page. On phones they open from a "Menu" button. */
export function NavLinks({ pages }: { pages: NavPage[] }) {
  const path = usePathname();
  // Remembering where the menu was opened closes it on every other page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpenOn(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div className="nav-box" ref={root}>
      <button
        ref={button}
        type="button"
        className="menu-btn"
        aria-expanded={open}
        aria-controls="pages"
        onClick={() => setOpenOn(open ? null : path)}
      >
        Menu
      </button>
      <nav className="nav" id="pages" aria-label="Pages" data-open={open || undefined}>
        {pages.map((p) => (
          <Link
            key={p.path}
            href={p.path}
            aria-current={path === p.path ? "page" : path.startsWith(`${p.path}/`) ? "true" : undefined}
            // The page that is already open doesn't change the address, so close the menu by hand.
            onClick={() => setOpenOn(null)}
          >
            {p.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
