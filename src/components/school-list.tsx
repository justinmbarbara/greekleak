import Link from "next/link";
import type { School } from "@/lib/data/types";
import { plural, relativeTime } from "@/lib/format";
import { SchoolMonogram } from "./school-header";

export function SchoolList({ schools, now, showActivity = false, empty = "No universities found." }: { schools: School[]; now: Date; showActivity?: boolean; empty?: string }) {
  if (schools.length === 0) return <p className="px-4 py-6 text-sm text-muted sm:px-5">{empty}</p>;
  return (
    <ul>
      {schools.map((s) => (
        <li key={s.slug}>
          <Link href={`/schools/${s.slug}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-2/70 sm:px-5">
            <SchoolMonogram school={s} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.9375rem] font-semibold leading-tight">{s.name}</span>
              <span className="block truncate text-[0.8125rem] text-muted">
                {s.city}, {s.state}
              </span>
            </span>
            <span className="shrink-0 text-[0.8125rem] text-muted">
              {showActivity && s.lastActivityAt ? relativeTime(s.lastActivityAt, now) : plural(s.postCount, "post")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
