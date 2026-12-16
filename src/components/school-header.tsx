import Link from "next/link";
import type { School } from "@/lib/data/types";
import { plural } from "@/lib/format";
import { PlusIcon } from "./icons";
import { RememberSchool } from "./remember-school";

type Tab = "discussion" | "fraternities" | "sororities";

/** Neutral campus monogram: initials from the short name, never school colors or logos. */
export function SchoolMonogram({ school, size = "md" }: { school: Pick<School, "shortName">; size?: "xs" | "sm" | "md" }) {
  const words = school.shortName.replace(/[^A-Za-z ]/g, "").split(/\s+/).filter(Boolean);
  // "IU", "UGA", "LSU" stay as-is; "Ohio State" -> "OS"; "Purdue" -> "P".
  const text = words.length === 1 && /^[A-Z]{2,4}$/.test(words[0]) ? words[0] : words.map((w) => w[0]).join("").slice(0, 3) || "?";
  const cls = size === "xs" ? "size-5 text-[0.5rem] rounded" : size === "sm" ? "size-8 text-[0.6875rem] rounded-md" : "size-11 text-sm rounded-lg sm:size-12";
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center bg-ink font-bold tracking-[-0.02em] text-on-ink ${cls}`}>
      {text}
    </span>
  );
}

export function SchoolHeader({ school, active, showNewPost = true }: { school: School; active: Tab; showNewPost?: boolean }) {
  const base = `/schools/${school.slug}`;
  const tabs: Array<{ key: Tab; label: string; short: string; href: string }> = [
    { key: "discussion", label: "Discussion", short: "Discussion", href: base },
    { key: "fraternities", label: "Fraternity rankings", short: "Fraternities", href: `${base}/fraternities` },
    { key: "sororities", label: "Sorority rankings", short: "Sororities", href: `${base}/sororities` },
  ];
  return (
    <div className="bleed mb-3 border-b border-line bg-surface px-4 pt-4 sm:mt-5 sm:rounded-lg sm:border sm:px-5 sm:pt-5">
      <RememberSchool slug={school.slug} name={school.name} />
      <div className="flex items-center gap-3">
        <SchoolMonogram school={school} />
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold leading-tight tracking-[-0.02em] sm:text-2xl">
            <Link href={base} className="hover:underline hover:decoration-1 hover:underline-offset-4">
              {school.name}
            </Link>
          </h1>
          <p className="mt-0.5 truncate text-[0.8125rem] text-muted">
            {school.city}, {school.state} · {plural(school.postCount, "post")}
          </p>
        </div>
        {showNewPost ? <Link href={`${base}/new`} className="btn btn-primary shrink-0 px-3 sm:px-4" aria-label="New post">
          <PlusIcon size={16} strokeWidth={2.25} />
          <span className="sm:hidden">Post</span>
          <span className="hidden sm:inline">New post</span>
        </Link> : null}
      </div>
      <nav aria-label={`${school.shortName} sections`} className="no-scrollbar -mx-1 -mb-px mt-3 flex overflow-x-auto">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={t.key === active ? "page" : undefined}
            className="whitespace-nowrap border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-muted hover:text-text aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-text"
          >
            <span className="sm:hidden">{t.short}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
