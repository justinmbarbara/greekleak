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
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_296px] lg:gap-5">
      <div className="min-w-0 space-y-3">
        <section aria-labelledby="rank-h" className="bleed border-y border-line bg-surface sm:rounded-lg sm:border">
          <div className="flex items-end justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div>
              <h2 id="rank-h" className="text-base font-bold tracking-[-0.01em]">
                {label} at {school.shortName}
              </h2>
              <p className="text-[0.8125rem] text-muted">Community rating from anonymous votes. Vote once per chapter.</p>
            </div>
            <a href="#how" className="link shrink-0 text-[0.8125rem]">
              How it works
            </a>
          </div>
          {orgs.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-muted">No organizations listed yet.</p>
          ) : (
            <ol>
              {ranked.map((o) => (
                <OrgRow key={o.id} o={o} school={school} vote={votes[o.id]} />
              ))}
              {unranked.length > 0 ? (
                <li className="border-b border-line bg-surface-2/60 px-4 py-2 text-[0.8125rem] font-medium text-muted sm:px-5">
                  Not ranked yet · needs {MIN_RANKING_VOTES} votes
                </li>
              ) : null}
              {unranked.map((o) => (
                <OrgRow key={o.id} o={o} school={school} vote={votes[o.id]} />
              ))}
            </ol>
          )}
        </section>
        <Methodology />
      </div>
      <aside aria-label="Sponsored" className="hidden lg:block">
        <div className="sticky top-[4.5rem]">
          <AdSlot placement="sidebar" schoolSlug={school.slug} />
        </div>
      </aside>
    </div>
  );
}

function OrgRow({ o, school, vote }: { o: RankedOrganization; school: School; vote: VoteValue | undefined }) {
  const pct = Math.round((o.upvotes / Math.max(1, o.totalVotes)) * 100);
  const discuss = `/schools/${school.slug}?q=${encodeURIComponent(o.name)}`;
  return (
    <li className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 sm:px-5">
      <span
        className={`w-7 shrink-0 text-center text-lg font-bold tabular-nums tracking-[-0.02em] ${
          o.rank !== null && o.rank <= 3 ? "text-text" : "text-muted"
        }`}
        aria-label={o.rank !== null ? `Rank ${o.rank}` : "Unranked"}
      >
        {o.rank ?? "–"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-tight">
          <Link href={discuss} className="hover:underline hover:underline-offset-2" title={`Discussion about ${o.name}`}>
            {o.name}
          </Link>
        </p>
        <p className="mt-0.5 text-[0.8125rem] text-muted">
          {o.totalVotes > 0 ? `${pct}% up · ` : null}
          {o.totalVotes} {o.totalVotes === 1 ? "vote" : "votes"}
          <span className="hidden sm:inline">
            <span aria-hidden="true"> · </span>
            <Link href={discuss} className="font-medium text-text-2 hover:text-text hover:underline">
              Discussion
            </Link>
          </span>
        </p>
      </div>
      <div className="w-11 shrink-0 text-right" title="Rating: lower bound of the 95% Wilson interval on the upvote share">
        <p className="text-base font-bold tabular-nums leading-none">{o.rank !== null ? (o.rating * 100).toFixed(0) : "–"}</p>
        <p className="mt-1 text-[0.6875rem] text-muted">rating</p>
      </div>
      <VoteControl target="org" id={o.id} score={o.upvotes - o.downvotes} initialVote={vote} label={o.name} showScore={false} size="sm" />
    </li>
  );
}

function Methodology() {
  return (
    <Panel title="How the rating works" headingLevel={2} >
      <div id="how" className="scroll-mt-20 space-y-2 px-4 pb-4 text-sm text-text-2 sm:px-5">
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
