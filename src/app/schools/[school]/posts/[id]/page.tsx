import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getSchool, listComments, viewerVotes } from "@/lib/data";
import { readSession } from "@/lib/session";
import { commentSortSchema, first } from "@/lib/params";
import { absoluteTime, plural, relativeTime } from "@/lib/format";
import { SchoolHeader } from "@/components/school-header";
import { VoteControl } from "@/components/vote-control";
import { CommentTree } from "@/components/comment-tree";
import { CommentForm } from "@/components/comment-form";
import { AdSlot } from "@/components/ad-slot";
import { BoardSidebar } from "@/components/board-sidebar";
import { ShareButton } from "@/components/share-button";

type P = PageProps<"/schools/[school]/posts/[id]">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { school: slug, id } = await params;
  const [school, post] = await Promise.all([getSchool(slug), getPost(slug, id)]);
  if (!school || !post) return { title: "Post not found", robots: { index: false } };
  const description = post.body.slice(0, 160);
  return {
    title: `${post.title} · ${school.shortName}`,
    description,
    alternates: { canonical: `/schools/${slug}/posts/${id}` },
    openGraph: { type: "article", title: post.title, description, url: `/schools/${slug}/posts/${id}` },
  };
}

export default async function PostPage({ params, searchParams }: P) {
  const { school: slug, id } = await params;
  const [school, post] = await Promise.all([getSchool(slug), getPost(slug, id)]);
  if (!school || !post) notFound();

  const sort = commentSortSchema.parse(first((await searchParams).sort));
  const comments = await listComments(post.id, sort);
  const session = await readSession();
  const [postVote, commentVotes] = await Promise.all([
    viewerVotes(session?.id ?? null, "post", [post.id]),
    viewerVotes(session?.id ?? null, "comment", comments.map((c) => c.id)),
  ]);
  const now = new Date();
  const path = `/schools/${slug}/posts/${post.id}`;

  return (
    <>
      <SchoolHeader school={school} active="discussion" />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-4">
        <div className="-mx-3 space-y-3 sm:mx-0">
          <p className="px-3 text-sm sm:px-0">
            <Link href={`/schools/${slug}`} className="link">
              ← Back to {school.shortName} board
            </Link>
          </p>
          <article className="flex gap-2 border-y border-line bg-surface px-2 py-3 sm:rounded sm:border sm:px-3">
            <VoteControl target="post" id={post.id} score={post.score} initialVote={postVote[post.id]} label={post.title} />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">
                {post.category ? <span className="mr-2 rounded-sm bg-surface-2 px-1.5 py-0.5 text-text">{post.category.name}</span> : null}
                <span className="font-semibold text-text">Anonymous</span> ·{" "}
                <time dateTime={post.createdAt} title={absoluteTime(post.createdAt)}>
                  {relativeTime(post.createdAt, now)} ({absoluteTime(post.createdAt)})
                </time>
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold leading-snug sm:text-2xl">{post.title}</h2>
              <div className="ugc mt-2 text-[15px] leading-relaxed">{post.body}</div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                <span>
                  {post.upvotes} up · {post.downvotes} down
                </span>
                <ShareButton path={path} title={post.title} />
                <Link href={`/report/post/${post.id}`} className="hover:text-text" rel="nofollow">
                  Report
                </Link>
              </div>
            </div>
          </article>

          <AdSlot placement="post-below" schoolSlug={slug} suppressed={post.adsDisabled} />

          <section id="comments" aria-labelledby="comments-h" className="border-y border-line bg-surface sm:rounded sm:border">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
              <h2 id="comments-h" className="text-sm font-bold">
                {plural(comments.filter((c) => !c.removed).length, "reply", "replies")}
              </h2>
              <nav aria-label="Sort replies" className="flex gap-1 text-xs">
                {(["best", "new", "old"] as const).map((s) => (
                  <Link
                    key={s}
                    href={s === "best" ? `${path}#comments` : `${path}?sort=${s}#comments`}
                    aria-current={sort === s}
                    className="rounded px-2 py-1 capitalize text-muted hover:bg-surface-2 aria-[current=true]:bg-text aria-[current=true]:text-bg"
                  >
                    {s}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="border-b border-line px-3 py-3">
              {post.locked ? (
                <p className="text-sm text-muted">This discussion is locked. New replies are closed.</p>
              ) : (
                <CommentForm postId={post.id} />
              )}
            </div>
            <CommentTree comments={comments} votes={commentVotes} now={now} postId={post.id} locked={post.locked} />
          </section>
        </div>
        <BoardSidebar school={school} adsSuppressed={post.adsDisabled} />
      </div>
    </>
  );
}
