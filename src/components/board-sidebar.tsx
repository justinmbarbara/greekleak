import Link from "next/link";
import type { School } from "@/lib/data/types";
import { AdSlot } from "./ad-slot";

/**
 * Desktop-only rail (lg+). Small on purpose: a one-line description, the
 * three rules that matter most, quick links, then the sidebar ad (which
 * collapses to nothing when ads are off). Phones get the rules link in the
 * feed footer instead of a long block under the posts.
 */
export function BoardSidebar({ school, adsSuppressed = false }: { school: School; adsSuppressed?: boolean }) {
  const base = `/schools/${school.slug}`;
  return (
    <aside aria-label="Board information" className="hidden lg:block">
      <div className="sticky top-[4.5rem] space-y-3">
        <section className="rounded-lg border border-line bg-surface p-4 text-sm">
          <h2 className="font-semibold">About {school.shortName} board</h2>
          <p className="mt-1 text-text-2">
            Anonymous talk about Greek life at {school.name}. Everyone is Anonymous. One vote per browser.
          </p>
          <div className="mt-3 flex gap-2">
            <Link href={`${base}/fraternities`} className="btn btn-secondary min-h-8 flex-1 px-2 text-[0.8125rem]">
              Fraternities
            </Link>
            <Link href={`${base}/sororities`} className="btn btn-secondary min-h-8 flex-1 px-2 text-[0.8125rem]">
              Sororities
            </Link>
          </div>
          <h3 className="mt-4 text-[0.8125rem] font-semibold text-muted">House rules</h3>
          <ol className="mt-1.5 space-y-1 text-[0.8125rem] text-text-2">
            <li>1. Criticize chapters, not private people.</li>
            <li>2. No threats, doxxing or sexual content about real people.</li>
            <li>3. Rumors are opinion, not fact.</li>
          </ol>
          <Link href="/rules" className="link mt-2 inline-block text-[0.8125rem]">
            All rules
          </Link>
        </section>
        <AdSlot placement="sidebar" schoolSlug={school.slug} suppressed={adsSuppressed} />
      </div>
    </aside>
  );
}
