import Link from "next/link";
import type { School } from "@/lib/data/types";
import { plural, relativeTime } from "@/lib/format";

export function SchoolList({ schools, now, showActivity = false }: { schools: School[]; now: Date; showActivity?: boolean }) {
  if (schools.length === 0) return <p className="px-3 py-4 text-sm text-muted">No universities found.</p>;
  return (
    <ul className="divide-y divide-line">
      {schools.map((s) => (
        <li key={s.slug}>
          <Link href={`/schools/${s.slug}`} className="flex items-baseline justify-between gap-3 px-3 py-2.5 hover:bg-surface-2">
            <span className="min-w-0">
              <span className="font-semibold">{s.name}</span>
              <span className="ml-2 text-xs text-muted">
                {s.city}, {s.state}
              </span>
            </span>
            <span className="shrink-0 text-xs text-muted">
              {showActivity && s.lastActivityAt ? `active ${relativeTime(s.lastActivityAt, now)}` : plural(s.postCount, "post")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
