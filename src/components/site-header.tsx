import Link from "next/link";
import { Suspense } from "react";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "./theme-toggle";
import { HeaderNav } from "./header-nav";

// Compact sticky header: brand, one contextual link, theme toggle. Nothing
// else competes with the page content.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-13 max-w-[1100px] items-center gap-3 px-4">
        <Link href="/" className="shrink-0 rounded-sm" aria-label="The Greek Leak home">
          <Wordmark />
        </Link>
        <nav aria-label="Primary" className="ml-auto flex items-center gap-0.5">
          {/* Reads the URL, so it streams in after the static shell. */}
          <Suspense fallback={<span className="h-9" />}>
            <HeaderNav />
          </Suspense>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
