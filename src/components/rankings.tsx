import Link from "next/link";
import type { OrgKind, RankedOrganization, School, VoteValue } from "@/lib/data/types";
import { MIN_RANKING_VOTES } from "@/lib/ranking";
import { VoteControl } from "./vote-control";
import { Panel } from "./panel";
import { AdSlot } from "./ad-slot";

export function RankingsView({ school, kind, orgs, votes }: { school: School; kind: OrgKind; orgs: RankedOrganization[]; votes: Record<string, VoteValue> }) {
  const label = kind === "fraternity" ? "Fraternities" : "Sororities";
  const ranked = orgs.filter((o) => o.rank !== null);
  const unranked = orgs.filter((o) => o.rank === null);
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-4">
      <div className="-mx-3 space-y-3 sm:mx-0">
        <Panel title={`${label} at ${school.shortName}: community rating`}>
          {orgs.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted">No organizations listed yet.</p>
          ) : (
            <ol>
              {[...ranked, ...unranked].map((o) => (
                <li key={o.id} className="flex items-center gap-2 border-b border-line px-2 py-2 last:border-b-0 sm:px-3">
                  <span className="w-7 shrink-0 text-right font-serif text-lg font-bold tabular-nums text-muted">
                    {o.rank ?? "–"}
                  </span>
                  <VoteControl target="org" id={o.id} score={o.upvotes - o.downvotes} initialVote={votes[o.id]} label={o.name} layout="horizontal" showScore={false} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-tight">{o.name}</p>
                    <p className="text-xs text-muted">
                      {o.totalVotes} votes · {Math.round((o.upvotes / Math.max(1, o.totalVotes)) * 100)}% up
                      {o.rank === null ? ` · needs ${MIN_RANKING_VOTES - o.totalVotes} more votes to be ranked` : null}
                      <span className="sm:hidden">
                        {" · "}
                        <Link href={`/schools/${school.slug}?q=${encodeURIComponent(o.name)}`} className="underline">
                          Discussion
                        </Link>
                      </span>
                    </p>
                  </div>
                  <div className="w-12 shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums">{(o.rating * 100).toFixed(0)}</p>
                    <p className="text-[11px] text-muted">rating</p>
                  </div>
                  <Link
                    href={`/schools/${school.slug}?q=${encodeURIComponent(o.name)}`}
                    className="hidden shrink-0 rounded px-2 py-1 text-xs text-muted hover:bg-surface-2 hover:text-text sm:inline"
                  >
                    Discussion
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Panel>
        <Methodology />
      </div>
      <aside className="mt-3 space-y-3 lg:mt-0">
        <div className="hidden lg:block">
          <AdSlot placement="sidebar" schoolSlug={school.slug} />
        </div>
      </aside>
    </div>
  );
}

function Methodology() {
  return (
    <Panel title="How the rating works" headingLevel={2}>
      <div className="space-y-2 px-3 py-3 text-sm">
        <p>
          This is a popularity poll of anonymous visitors, not an objective measure of chapter quality. Treat it as one
          noisy opinion signal.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            The <strong>rating</strong> is the lower bound of a 95% Wilson confidence interval on the share of upvotes.
            A chapter with 9 of 10 upvotes ranks below one with 170 of 200, because small samples are less certain.
          </li>
          <li>Chapters need at least {MIN_RANKING_VOTES} votes before they get a numbered rank.</li>
          <li>One vote per chapter per browser session. Bot checks and rate limits filter automated and burst voting.</li>
          <li>Money can’t buy rank. Sponsors and advertisers have no effect on ratings, and admins can’t edit vote totals.</li>
        </ul>
        <p>
          <Link href="/about#rankings" className="link">
            More on rankings
          </Link>
        </p>
      </div>
    </Panel>
  );
}
