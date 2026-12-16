import Link from "next/link";
import type { School } from "@/lib/data/types";
import { AdSlot } from "./ad-slot";
import { Panel } from "./panel";

export function BoardSidebar({ school, adsSuppressed = false }: { school: School; adsSuppressed?: boolean }) {
  return (
    <aside aria-label="Board information" className="mt-3 space-y-3 lg:mt-0">
      <Panel title={`About this board`} className="-mx-3 sm:mx-0">
        <div className="space-y-2 px-3 py-3 text-sm">
          <p>
            Anonymous discussion about Greek life at {school.name}. Everyone posts as “Anonymous”. Votes are one per browser
            session.
          </p>
          <ul className="list-disc space-y-1 pl-5 text-muted">
            <li>Criticize chapters, not private individuals.</li>
            <li>No threats, doxxing or sexual content about real people.</li>
            <li>Present rumors as opinion, not fact.</li>
          </ul>
          <p>
            <Link href="/rules" className="link">
              Full community rules
            </Link>
          </p>
        </div>
      </Panel>
      <div className="hidden lg:block lg:sticky lg:top-3">
        <AdSlot placement="sidebar" schoolSlug={school.slug} suppressed={adsSuppressed} />
      </div>
    </aside>
  );
}
