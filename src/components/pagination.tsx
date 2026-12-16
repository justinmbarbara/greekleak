import Link from "next/link";
import { ChevronLeft, ChevronRight } from "./icons";

export function Pagination({ prevHref, nextHref, page }: { prevHref: string | null; nextHref: string | null; page: number }) {
  if (!prevHref && !nextHref) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
      {prevHref ? (
        <Link href={prevHref} className="btn btn-secondary rounded-full pl-2.5" rel="prev">
          <ChevronLeft size={16} /> Newer
        </Link>
      ) : (
        <span />
      )}
      <span className="text-[0.8125rem] text-muted">Page {page}</span>
      {nextHref ? (
        <Link href={nextHref} className="btn btn-secondary rounded-full pr-2.5" rel="next">
          More posts <ChevronRight size={16} />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
