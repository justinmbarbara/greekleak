import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getSchool, listPosts, listRecentlyActiveSchools, listSchools } from "@/lib/data";
import { SchoolSearch } from "@/components/school-search";
import { SchoolList } from "@/components/school-list";
import { ContinueSchool } from "@/components/continue-school";
import { Panel } from "@/components/panel";
import { ArrowUp, ChevronRight, CommentIcon } from "@/components/icons";
import { compactNumber, relativeTime } from "@/lib/format";
import { siteConfig } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="pb-6 pt-8 sm:pb-10 sm:pt-14">
        <h1 className="max-w-2xl text-[2rem] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[3.25rem]">
          Greek life, unfiltered<span className="text-accent">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-base text-text-2 sm:text-lg">
          Anonymous boards and chapter rankings for your campus. No account, no username, no email.
        </p>
        <div className="mt-5 max-w-xl">
          <SchoolSearch size="lg" />
        </div>
        <div className="no-scrollbar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <ContinueSchool />
          <Suspense fallback={null}>
            <PopularChips />
          </Suspense>
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 md:grid-cols-[minmax(0,1fr)_320px] md:gap-5">
        <Suspense fallback={<Skeleton title="Trending now" rows={5} />}>
          <Trending />
        </Suspense>
        <div className="space-y-4">
          <Suspense fallback={<Skeleton title="Active campuses" rows={4} />}>
            <Recent />
          </Suspense>
          <HowItWorks />
        </div>
      </div>
    </>
  );
}

async function PopularChips() {
  await connection();
  const schools = (await listSchools()).filter((s) => s.popular).slice(0, 6);
  return (
    <>
      {schools.map((s) => (
        <Link
          key={s.slug}
          href={`/schools/${s.slug}`}
          className="shrink-0 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium text-text-2 hover:border-line-strong hover:text-text"
        >
          {s.shortName}
        </Link>
      ))}
      <Link href="/schools" className="shrink-0 whitespace-nowrap px-1.5 py-1.5 text-sm font-medium text-muted hover:text-text">
        All schools
      </Link>
    </>
  );
}

/** Real posts only: the launch board's trending list. Empty boards get an invitation, never filler. */
async function Trending() {
  await connection();
  const slug = siteConfig.launchSchool;
  const [school, page] = await Promise.all([getSchool(slug), listPosts({ schoolSlug: slug, sort: "trending", window: "week", page: 1 })]);
  if (!school) return null;
  const posts = page.items.slice(0, 6);
  const now = new Date();
  const base = `/schools/${slug}`;
  return (
    <Panel
      title={<>Trending at {school.shortName}</>}
      action={
        <Link href={base} className="inline-flex items-center text-[0.8125rem] font-semibold text-accent hover:text-accent-hover">
          Open {school.shortName} board <ChevronRight size={14} />
        </Link>
      }
      className="bleed"
    >
      {posts.length === 0 ? (
        <div className="px-5 pb-10 pt-6 text-center">
          <p className="text-lg font-bold tracking-[-0.02em]">The {school.shortName} board is open.</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">Nobody has posted yet. Ask the question everyone is wondering about.</p>
          <Link href={`${base}/new`} className="btn btn-primary mt-4 rounded-full">
            Write the first post
          </Link>
        </div>
      ) : (
        <ol className="pb-1">
          {posts.map((p) => (
            <li key={p.id} className="relative border-b border-line px-4 py-3 last:border-b-0 hover:bg-surface-2/45 sm:px-5">
              <Link
                href={`${base}/posts/${p.id}`}
                className="text-[0.9375rem] font-semibold leading-snug after:absolute after:inset-0 after:content-[''] sm:text-base"
              >
                {p.title}
              </Link>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[0.8125rem] text-muted">
                <span className="inline-flex items-center gap-1">
                  <ArrowUp size={14} /> {compactNumber(p.score)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CommentIcon size={14} /> {compactNumber(p.commentCount)}
                </span>
                {p.category ? <span className="font-medium text-text-2">{p.category.name}</span> : null}
                <time dateTime={p.createdAt}>{relativeTime(p.createdAt, now)}</time>
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

async function Recent() {
  await connection();
  const [recent, all] = await Promise.all([listRecentlyActiveSchools(5), listSchools()]);
  // Early on few boards have activity: fill with popular boards, labeled by post count rather than fake activity.
  const extra = all.filter((s) => s.popular && !recent.some((r) => r.slug === s.slug)).slice(0, Math.max(0, 5 - recent.length));
  return (
    <Panel
      title="Active campuses"
      action={
        <Link href="/schools" className="text-[0.8125rem] font-semibold text-accent hover:text-accent-hover">
          All universities
        </Link>
      }
      className="bleed"
    >
      <div className="pb-2">
        <SchoolList schools={recent} now={new Date()} showActivity empty="No activity yet." />
        {extra.length > 0 ? <SchoolList schools={extra} now={new Date()} /> : null}
      </div>
    </Panel>
  );
}

function HowItWorks() {
  const items = [
    ["Anonymous by default", "Posts show as Anonymous. We never ask who you are, though no site can promise perfect anonymity."],
    ["One vote per browser", "Bot checks and rate limits keep rankings fair without accounts."],
    ["Chapters, not people", "Opinions are fine. Threats, doxxing and naming private people are not."],
  ];
  return (
    <section aria-labelledby="how-h" className="px-0 text-sm md:px-1">
      <h2 id="how-h" className="text-[0.8125rem] font-semibold text-muted">
        How it works
      </h2>
      <ul className="mt-2 space-y-2.5">
        {items.map(([t, d]) => (
          <li key={t}>
            <p className="font-semibold">{t}</p>
            <p className="text-text-2">{d}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex gap-4 text-[0.8125rem]">
        <Link href="/rules" className="link">
          Rules
        </Link>
        <Link href="/privacy" className="link">
          Privacy
        </Link>
      </p>
    </section>
  );
}

function Skeleton({ title, rows }: { title: string; rows: number }) {
  return (
    <Panel title={title} className="bleed">
      <div className="space-y-3 px-4 pb-4 pt-2 sm:px-5" aria-busy="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-md bg-surface-2" />
        ))}
      </div>
    </Panel>
  );
}
