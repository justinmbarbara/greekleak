import Link from "next/link";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "./theme-toggle";
import { SearchIcon } from "./icons";

// Compact sticky header: brand, a university finder (desktop) or search
// shortcut (mobile), and the theme toggle. Nothing else competes with the feed.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-13 max-w-[1100px] items-center gap-3 px-4">
        <Link href="/" className="shrink-0 rounded-sm" aria-label="The Greek Leak home">
          <Wordmark />
        </Link>
        <form action="/schools" method="get" role="search" className="ml-6 hidden max-w-xs flex-1 md:block">
          <label htmlFor="header-q" className="sr-only">
            Find a university
          </label>
          <div className="relative">
            <SearchIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="header-q"
              name="q"
              type="search"
              maxLength={80}
              autoComplete="off"
              placeholder="Find a university"
              className="h-9 w-full rounded-full border border-transparent bg-surface-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-line-strong focus:bg-surface focus:outline-none"
            />
          </div>
        </form>
        <nav aria-label="Primary" className="ml-auto flex items-center gap-0.5">
          <Link
            href="/schools"
            className="hidden h-9 items-center rounded-full px-3 text-sm font-medium text-text-2 hover:bg-surface-2 hover:text-text sm:inline-flex"
          >
            Universities
          </Link>
          <Link
            href="/schools"
            aria-label="Find a university"
            className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text sm:hidden"
          >
            <SearchIcon />
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
