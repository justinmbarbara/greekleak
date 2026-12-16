"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, SearchIcon } from "./icons";

const CAMPUS = /^\/schools\/[^/]+/;

/**
 * Right side of the header. Inside a campus (/schools/<slug>/...) there is no
 * global search, only a quiet way back to the directory, so each board feels
 * like its own community. Everywhere else: a link to the directory.
 */
export function HeaderNav() {
  const path = usePathname();
  if (CAMPUS.test(path)) {
    return (
      <Link
        href="/schools"
        className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full pl-1.5 pr-3 text-[0.8125rem] font-medium text-muted hover:bg-surface-2 hover:text-text"
      >
        <ChevronLeft size={15} />
        <span className="sm:hidden">Schools</span>
        <span className="hidden sm:inline">Change university</span>
      </Link>
    );
  }
  if (path === "/" || path === "/schools") return null; // the directory is the page itself
  return (
    <Link
      href="/schools"
      className="inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-text-2 hover:bg-surface-2 hover:text-text"
    >
      <SearchIcon size={16} />
      <span className="sr-only sm:not-sr-only">Universities</span>
    </Link>
  );
}
