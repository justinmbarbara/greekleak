import Link from "next/link";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-3 px-3 sm:px-4">
        <Link href="/" className="shrink-0 no-underline" aria-label="The Greek Leak home">
          <Wordmark />
        </Link>
        <nav aria-label="Primary" className="ml-auto flex items-center gap-1 text-sm">
          <Link href="/schools" className="rounded px-2 py-1.5 text-muted hover:bg-surface-2 hover:text-text">
            Schools
          </Link>
          <Link href="/rules" className="hidden rounded px-2 py-1.5 text-muted hover:bg-surface-2 hover:text-text sm:inline">
            Rules
          </Link>
        </nav>
      </div>
    </header>
  );
}
