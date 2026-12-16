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
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-4">
        <div className="-mx-3 sm:mx-0">
          <div className="flex items-center justify-between gap-2 px-3 pb-2 sm:px-0">
            <p className="text-sm text-muted">
              {query.q ? (
                <>
                  Results for <strong className="text-text">“{query.q}”</strong> ·{" "}
                  <Link href={boardHref(base, { ...query, q: undefined, page: 1 })} className="link">
                    clear
                  </Link>
                </>
              ) : (
                "Anonymous posts from students and alumni"
              )}
            </p>
            <Link
              href={`${base}/new`}
              className="shrink-0 rounded bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
            >
              New post
            </Link>
          </div>
          <section aria-label="Posts" className="border-y border-line bg-surface sm:rounded sm:border">
            <BoardControls base={base} query={query} categories={categories} />
            {posts.items.length === 0 ? (
              <p className="px-3 py-10 text-center text-sm text-muted">
                {searchBlocked
                  ? "Too many searches. Wait a minute and try again."
                  : query.q
                    ? "No posts match that search."
                    : "No posts here yet. Start the first discussion."}
              </p>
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
          </section>
        </div>
        <BoardSidebar school={school} />
      </div>
    </>
  );
}

// Inserts one labeled in-feed ad after the 6th post (renders nothing when ads are off).
function FeedRow({ index, schoolSlug, children }: { index: number; schoolSlug: string; children: React.ReactNode }) {
  if (index !== 5) return children;
  return (
    <>
      {children}
      <li className="list-none border-b border-line p-2">
        <AdSlot placement="in-feed" schoolSlug={schoolSlug} />
      </li>
    </>
  );
}
