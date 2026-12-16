"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { SearchIcon } from "./icons";

export type DirectorySchool = { slug: string; name: string; shortName: string; city: string; state: string };

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/**
 * Alphabetical university directory with instant filtering. Without
 * JavaScript the input still submits to /schools?q=, which filters on the
 * server. Deliberately shows no activity or post counts.
 */
export function SchoolDirectory({ schools, initialQuery = "", autoFocus = false }: { schools: DirectorySchool[]; initialQuery?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState(initialQuery);
  const dq = useDeferredValue(q);
  const groups = useMemo(() => {
    const needle = norm(dq.trim());
    const hits = schools
      .filter((s) => !needle || [s.name, s.shortName, s.city, s.state].some((f) => norm(f).includes(needle)))
      .sort((a, b) => sortKey(a.name).localeCompare(sortKey(b.name)));
    const map = new Map<string, DirectorySchool[]>();
    for (const s of hits) {
      const letter = sortKey(s.name)[0]?.toUpperCase() ?? "#";
      map.set(letter, [...(map.get(letter) ?? []), s]);
    }
    return [...map.entries()];
  }, [schools, dq]);
  const count = groups.reduce((n, [, l]) => n + l.length, 0);

  return (
    <div>
      <form action="/schools" method="get" role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="school-q" className="sr-only">
          Find your university
        </label>
        <SearchIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          id="school-q"
          name="q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={80}
          autoFocus={autoFocus}
          placeholder="Find your university"
          autoComplete="off"
          enterKeyHint="search"
          className="h-13 w-full rounded-full border border-line-strong bg-surface pl-12 pr-4 text-[1.0625rem] text-text placeholder:text-muted focus:border-[var(--focus)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--focus)_22%,transparent)] focus:outline-none"
        />
      </form>

      <section aria-label="Universities" className="bleed mt-5 border-y border-line bg-surface sm:rounded-lg sm:border">
        <p className="border-b border-line px-4 py-2.5 text-[0.8125rem] font-semibold text-muted sm:px-5" aria-live="polite">
          {dq.trim() ? `${count} ${count === 1 ? "match" : "matches"}` : `All universities · A–Z`}
        </p>
        {count === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted sm:px-5">
            No universities match that. Try the city or a short name like “IU”.
          </p>
        ) : (
          groups.map(([letter, list]) => (
            <div key={letter}>
              <h2 className="sticky top-13 z-10 border-b border-line bg-surface-2 px-4 py-1 text-xs font-bold text-muted sm:px-5">{letter}</h2>
              <ul>
                {list.map((s) => (
                  <li key={s.slug} className="border-b border-line last:border-b-0">
                    <Link href={`/schools/${s.slug}`} className="flex items-baseline justify-between gap-3 px-4 py-3 hover:bg-surface-2/70 sm:px-5">
                      <span className="min-w-0 truncate text-[0.9375rem] font-semibold">{s.name}</span>
                      <span className="shrink-0 text-[0.8125rem] text-muted">
                        {s.city}, {s.state}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

// "The Ohio State University" files under O, like people expect.
function sortKey(name: string) {
  return name.replace(/^the\s+/i, "");
}
