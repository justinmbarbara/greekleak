import Link from "next/link";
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

export function BoardControls({ base, query, categories }: { base: string; query: Q; categories: Category[] }) {
  const pill =
    "rounded px-2.5 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-text aria-[current=true]:bg-text aria-[current=true]:text-bg";
  return (
    <div className="space-y-2 border-b border-line px-2 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <nav aria-label="Sort posts" className="flex gap-1">
          {sorts.map((s) => (
            <Link key={s.key} href={boardHref(base, { ...query, sort: s.key })} aria-current={query.sort === s.key} className={pill}>
              {s.label}
            </Link>
          ))}
        </nav>
        {query.sort === "top" ? (
          <nav aria-label="Time range" className="flex gap-1 border-l border-line pl-2">
            {windows.map((w) => (
              <Link key={w.key} href={boardHref(base, { ...query, t: w.key })} aria-current={query.t === w.key} className={pill}>
                {w.label}
              </Link>
            ))}
          </nav>
        ) : null}
        <form action={base} method="get" role="search" className="ml-auto flex w-full gap-1 sm:w-auto">
          {query.sort !== "trending" ? <input type="hidden" name="sort" value={query.sort} /> : null}
          {query.category ? <input type="hidden" name="category" value={query.category} /> : null}
          <label htmlFor="board-search" className="sr-only">
            Search this board
          </label>
          <input
            id="board-search"
            name="q"
            type="search"
            defaultValue={query.q}
            maxLength={100}
            placeholder="Search this board"
            className="min-w-0 flex-1 rounded border border-line bg-surface px-2 py-1.5 text-sm sm:w-56"
          />
          <button type="submit" className="rounded border border-line bg-surface-2 px-3 text-sm hover:bg-line">
            Search
          </button>
        </form>
      </div>
      <nav aria-label="Categories" className="flex gap-1 overflow-x-auto text-xs">
        <Link href={boardHref(base, { ...query, category: undefined })} aria-current={!query.category} className={pill}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={boardHref(base, { ...query, category: c.slug })}
            aria-current={query.category === c.slug}
            className={`${pill} whitespace-nowrap`}
          >
            {c.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
