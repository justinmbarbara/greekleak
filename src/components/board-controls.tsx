import Link from "next/link";
import { SearchIcon } from "./icons";
import type { Category, PostSort, TopWindow } from "@/lib/data/types";

type Q = { sort: PostSort; t: TopWindow; q?: string; category?: string };

export function boardHref(base: string, q: Partial<Q> & { page?: number }) {
  const sp = new URLSearchParams();
  if (q.sort && q.sort !== "trending") sp.set("sort", q.sort);
  if (q.sort === "top" && q.t && q.t !== "week") sp.set("t", q.t);
  if (q.q) sp.set("q", q.q);
  if (q.category) sp.set("category", q.category);
  if (q.page && q.page > 1) sp.set("page", String(q.page));
  const s = sp.toString();
  return s ? `${base}?${s}` : base;
}

const sorts: Array<{ key: PostSort; label: string }> = [
  { key: "trending", label: "Trending" },
  { key: "latest", label: "Latest" },
  { key: "top", label: "Top" },
];
const windows: Array<{ key: TopWindow; label: string }> = [
  { key: "day", label: "24h" },
  { key: "week", label: "7d" },
  { key: "month", label: "30d" },
  { key: "all", label: "All" },
];

function SearchForm({ base, query, id, className = "" }: { base: string; query: Q; id: string; className?: string }) {
  return (
    <form action={base} method="get" role="search" className={`flex items-center gap-1.5 ${className}`}>
      {query.sort !== "trending" ? <input type="hidden" name="sort" value={query.sort} /> : null}
      {query.category ? <input type="hidden" name="category" value={query.category} /> : null}
      <label htmlFor={id} className="sr-only">
        Search this board
      </label>
      <div className="relative min-w-0 flex-1">
        <SearchIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={query.q}
          maxLength={100}
          placeholder="Search this board"
          enterKeyHint="search"
          className="h-9 w-full rounded-full border border-line bg-surface-2 pl-9 pr-3 text-base text-text placeholder:text-muted focus:border-[var(--focus)] focus:bg-surface focus:outline-none sm:text-sm"
        />
      </div>
      <button type="submit" className="btn btn-secondary h-9 min-h-0 rounded-full px-3.5">
        Search
      </button>
    </form>
  );
}

export function BoardControls({ base, query, categories }: { base: string; query: Q; categories: Category[] }) {
  return (
    <div className="border-b border-line">
      <div className="flex items-center gap-2 px-4 pt-3 sm:px-5">
        <nav aria-label="Sort posts" className="flex gap-1">
          {sorts.map((s) => (
            <Link key={s.key} href={boardHref(base, { ...query, sort: s.key })} aria-current={query.sort === s.key} className="chip font-semibold">
              {s.label}
            </Link>
          ))}
        </nav>
        <SearchForm base={base} query={query} id="board-search" className="ml-auto hidden w-72 sm:flex" />
        {/* Phones: search folds behind an icon so the feed starts higher. Open when a search is active. */}
        <details className="group ml-auto sm:hidden" open={Boolean(query.q)}>
          <summary
            aria-label="Search this board"
            className="grid size-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text group-open:bg-surface-2 group-open:text-text"
          >
            <SearchIcon />
          </summary>
          <div className="absolute inset-x-4 z-20 mt-2">
            <SearchForm base={base} query={query} id="board-search-m" className="rounded-full bg-surface p-1 shadow-md ring-1 ring-line" />
          </div>
        </details>
      </div>
      {query.sort === "top" ? (
        <nav aria-label="Time range" className="flex gap-1 px-4 pt-2 sm:px-5">
          {windows.map((w) => (
            <Link
              key={w.key}
              href={boardHref(base, { ...query, t: w.key })}
              aria-current={query.t === w.key}
              className="rounded-full px-2.5 py-1 text-[0.8125rem] font-medium text-muted hover:text-text aria-[current=true]:bg-surface-2 aria-[current=true]:text-text"
            >
              {w.label}
            </Link>
          ))}
        </nav>
      ) : null}
      <nav aria-label="Categories" className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3 pt-2.5 sm:px-5">
        <Link
          href={boardHref(base, { ...query, category: undefined })}
          aria-current={!query.category}
          className="rounded-full border border-line px-3 py-1 text-[0.8125rem] font-medium text-text-2 hover:border-line-strong hover:text-text aria-[current=true]:border-text aria-[current=true]:text-text"
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={boardHref(base, { ...query, category: c.slug })}
            aria-current={query.category === c.slug}
            className="whitespace-nowrap rounded-full border border-line px-3 py-1 text-[0.8125rem] font-medium text-text-2 hover:border-line-strong hover:text-text aria-[current=true]:border-text aria-[current=true]:text-text"
          >
            {c.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
