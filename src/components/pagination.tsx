import Link from "next/link";

export function Pagination({ prevHref, nextHref, page }: { prevHref: string | null; nextHref: string | null; page: number }) {
  if (!prevHref && !nextHref) return null;
  const cls = "rounded border border-line bg-surface px-3 py-1.5 text-sm hover:bg-surface-2";
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between px-2 py-3 text-sm">
      {prevHref ? (
        <Link href={prevHref} className={cls} rel="prev">
          ← Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-muted">Page {page}</span>
      {nextHref ? (
        <Link href={nextHref} className={cls} rel="next">
          Next →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
