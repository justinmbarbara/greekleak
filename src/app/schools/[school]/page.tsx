import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSchool, listCategories, listPosts, viewerVotes } from "@/lib/data";
import { readSession } from "@/lib/session";
import { limitAll } from "@/lib/rate-limit";
import { ipKey } from "@/lib/client-ip";
import { parseBoardQuery } from "@/lib/params";
import { SchoolHeader } from "@/components/school-header";
import { BoardControls, boardHref } from "@/components/board-controls";
import { PostListItem } from "@/components/post-list-item";
import { Pagination } from "@/components/pagination";
import { AdSlot } from "@/components/ad-slot";
import { BoardSidebar } from "@/components/board-sidebar";

export async function generateMetadata({ params, searchParams }: PageProps<"/schools/[school]">): Promise<Metadata> {
  const { school: slug } = await params;
  const school = await getSchool(slug);
  if (!school) return { title: "University not found" };
  const sp = await searchParams;
  const filtered = Object.keys(sp).length > 0;
  return {
    title: `${school.shortName} Greek Life Discussion`,
    description: `Anonymous discussion about fraternities, sororities and Greek life at ${school.name}. No accounts required.`,
    alternates: { canonical: `/schools/${school.slug}` },
    // Filtered, searched and paged variants should not compete with the main board in search results.
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: { title: `${school.name} · The Greek Leak`, url: `/schools/${school.slug}` },
  };
}

export default async function BoardPage({ params, searchParams }: PageProps<"/schools/[school]">) {
  const { school: slug } = await params;
  const school = await getSchool(slug);
  if (!school) notFound();

  const query = parseBoardQuery(await searchParams);
  const session = await readSession();
  // Search is the expensive read: rate-limit it per session and per keyed IP hash.
  const searchBlocked =
    query.q !== undefined &&
    !(await limitAll([["search:session", session?.id ?? "none"], ["search:ip", await ipKey()]])).success;
  const [posts, categories] = await Promise.all([
    searchBlocked
      ? { items: [], page: 1, hasNext: false }
      : listPosts({ schoolSlug: slug, sort: query.sort, window: query.t, q: query.q, category: query.category, page: query.page }),
    listCategories(),
  ]);
  const votes = await viewerVotes(session?.id ?? null, "post", posts.items.map((p) => p.id));
  const base = `/schools/${slug}`;
  const now = new Date();

  return (
    <>
      <SchoolHeader school={school} active="discussion" />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_296px] lg:gap-5">
        <section aria-label="Posts" className="bleed relative border-y border-line bg-surface sm:rounded-lg sm:border">
          <BoardControls base={base} query={query} categories={categories} />
          {query.q ? (
            <p className="flex items-center gap-2 border-b border-line bg-surface-2/50 px-4 py-2 text-[0.8125rem] text-muted sm:px-5">
              <span className="min-w-0 truncate">
                Results for <strong className="font-semibold text-text">“{query.q}”</strong>
              </span>
              <Link href={boardHref(base, { ...query, q: undefined, page: 1 })} className="link ml-auto shrink-0">
                Clear search
              </Link>
            </p>
          ) : null}
          {posts.items.length === 0 ? (
            <EmptyFeed base={base} schoolName={school.shortName} blocked={searchBlocked} searching={Boolean(query.q || query.category)} />
          ) : (
            <ol>
              {posts.items.map((p, i) => (
                <FeedRow key={p.id} index={i} schoolSlug={slug}>
                  <PostListItem post={p} now={now} vote={votes[p.id]} />
                </FeedRow>
              ))}
            </ol>
          )}
          <Pagination
            page={posts.page}
            prevHref={posts.page > 1 ? boardHref(base, { ...query, page: posts.page - 1 }) : null}
            nextHref={posts.hasNext ? boardHref(base, { ...query, page: posts.page + 1 }) : null}
          />
          <p className="border-t border-line px-4 py-3 text-[0.8125rem] text-muted lg:hidden">
            Everyone posts as Anonymous. Criticize chapters, not private people.{" "}
            <Link href="/rules" className="link">
              Rules
            </Link>
          </p>
        </section>
        <BoardSidebar school={school} />
      </div>
    </>
  );
}

function EmptyFeed({ base, schoolName, blocked, searching }: { base: string; schoolName: string; blocked: boolean; searching: boolean }) {
  if (blocked) return <p className="px-5 py-12 text-center text-sm text-muted">Too many searches. Wait a minute and try again.</p>;
  if (searching)
    return (
      <div className="px-5 py-12 text-center">
        <p className="font-semibold">Nothing matches that.</p>
        <p className="mt-1 text-sm text-muted">Try fewer words, another category, or start the conversation yourself.</p>
        <Link href={`${base}/new`} className="btn btn-secondary mt-4 rounded-full">
          Start a post
        </Link>
      </div>
    );
  return (
    <div className="px-5 py-14 text-center">
      <p className="text-lg font-bold tracking-[-0.02em]">Be the first to post at {schoolName}.</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
        Ask about rush, rate a formal, or start the tier list. No account, no username. It takes ten seconds.
      </p>
      <Link href={`${base}/new`} className="btn btn-primary mt-5 rounded-full">
        Write the first post
      </Link>
    </div>
  );
}

// Inserts one labeled in-feed ad after the 6th post, and another after the 16th
// on full pages (renders nothing when ads are off).
function FeedRow({ index, schoolSlug, children }: { index: number; schoolSlug: string; children: React.ReactNode }) {
  if (index !== 5 && index !== 15) return children;
  return (
    <>
      {children}
      <AdSlot placement="in-feed" schoolSlug={schoolSlug} asListItem />
    </>
  );
}
