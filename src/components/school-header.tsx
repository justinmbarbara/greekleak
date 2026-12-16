import Link from "next/link";
import type { School } from "@/lib/data/types";

type Tab = "discussion" | "fraternities" | "sororities";

export function SchoolHeader({ school, active }: { school: School; active: Tab }) {
  const base = `/schools/${school.slug}`;
  const tabs: Array<{ key: Tab; label: string; short: string; href: string }> = [
    { key: "discussion", label: "Discussion", short: "Discussion", href: base },
    { key: "fraternities", label: "Fraternity rankings", short: "Fraternities", href: `${base}/fraternities` },
    { key: "sororities", label: "Sorority rankings", short: "Sororities", href: `${base}/sororities` },
  ];
  return (
    <div className="-mx-3 mb-3 border-b border-line bg-surface px-3 pt-3 sm:mx-0 sm:mt-3 sm:rounded-t sm:border sm:px-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h1 className="font-serif text-xl font-extrabold leading-tight sm:text-2xl">
          <Link href={base} className="hover:underline">
            {school.name}
          </Link>
        </h1>
        <span className="text-xs text-muted">
          {school.city}, {school.state}
        </span>
      </div>
      <nav aria-label={`${school.shortName} sections`} className="-mb-px mt-2 flex gap-1 overflow-x-auto text-sm">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={t.key === active ? "page" : undefined}
            className="whitespace-nowrap border-b-2 border-transparent px-2.5 py-2 text-muted hover:text-text aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-text"
          >
            <span className="sm:hidden">{t.short}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
