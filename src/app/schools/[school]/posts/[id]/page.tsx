import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getSchool, listComments, viewerVotes } from "@/lib/data";
import { readSession } from "@/lib/session";
import { commentSortSchema, first } from "@/lib/params";
import { absoluteTime, plural, relativeTime } from "@/lib/format";
import { SchoolMonogram } from "@/components/school-header";
import { RememberSchool } from "@/components/remember-school";
import { VoteControl } from "@/components/vote-control";
import { CommentTree } from "@/components/comment-tree";
import { CommentForm } from "@/components/comment-form";
import { AdSlot } from "@/components/ad-slot";
import { BoardSidebar } from "@/components/board-sidebar";
import { ShareButton } from "@/components/share-button";
import { ChevronLeft, CommentIcon, FlagIcon, LockIcon } from "@/components/icons";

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

  const replyCount = comments.filter((c) => !c.removed).length;

  return (
    <>
      <RememberSchool slug={school.slug} name={school.name} />
      <div className="pt-3 sm:pt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_296px] lg:gap-5">
        <div className="min-w-0 space-y-3">
          <article className="bleed border-y border-line bg-surface px-4 pb-3 pt-3 sm:rounded-lg sm:border sm:px-5 sm:pt-4">
            <div className="flex items-center gap-2 text-[0.8125rem] text-muted">
              <Link href={`/schools/${slug}`} className="action -ml-2 h-8 gap-2 pl-1.5 font-semibold text-text">
                <ChevronLeft size={16} />
                <SchoolMonogram school={school} size="xs" />
                {school.shortName}
              </Link>
              {post.category ? (
                <>
                  <Link href={`/schools/${slug}?category=${post.category.slug}`} className="font-medium text-text-2 hover:text-text">
                    {post.category.name}
                  </Link>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
              <time dateTime={post.createdAt} title={absoluteTime(post.createdAt)}>
                {relativeTime(post.createdAt, now)}
              </time>
            </div>
            <h1 className="mt-2 text-xl font-bold leading-tight tracking-[-0.02em] text-text sm:text-[1.625rem]">{post.title}</h1>
            <p className="mt-1.5 text-[0.8125rem] text-muted">
              Posted by <span className="font-semibold text-text-2">Anonymous</span> · {absoluteTime(post.createdAt)}
              {post.locked ? " · Locked" : null}
            </p>
            <div className="ugc mt-3 text-base leading-relaxed text-text-2">{post.body}</div>
            <div className="-ml-1 mt-4 flex flex-wrap items-center gap-1">
              <VoteControl target="post" id={post.id} score={post.score} initialVote={postVote[post.id]} label={post.title} />
              <a href="#comments" className="action h-9">
                <CommentIcon size={16} /> {replyCount}
              </a>
              <ShareButton path={path} title={post.title} className="action h-9" />
              <Link href={`/report/post/${post.id}`} className="action h-9" rel="nofollow">
                <FlagIcon size={16} /> Report
              </Link>
              <span className="ml-auto hidden text-xs text-muted sm:inline">
                {post.upvotes} up · {post.downvotes} down
              </span>
            </div>
          </article>

          <AdSlot placement="post-below" schoolSlug={slug} suppressed={post.adsDisabled} className="bleed rounded-none border-x-0 sm:rounded-lg sm:border-x" />

          <section id="comments" aria-labelledby="comments-h" className="bleed scroll-mt-16 border-y border-line bg-surface sm:rounded-lg sm:border">
            <div className="px-4 pt-4 sm:px-5">
              {post.locked ? (
                <p className="flex items-center gap-2 rounded-md bg-surface-2 px-3 py-2.5 text-sm text-muted">
                  <LockIcon size={16} /> This discussion is locked. New replies are closed.
                </p>
              ) : (
                <CommentForm postId={post.id} />
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-y border-line px-4 py-2 sm:px-5">
              <h2 id="comments-h" className="text-sm font-semibold">
                {plural(replyCount, "reply", "replies")}
              </h2>
              <nav aria-label="Sort replies" className="flex gap-1">
                {(["best", "new", "old"] as const).map((s) => (
                  <Link
                    key={s}
                    href={s === "best" ? `${path}#comments` : `${path}?sort=${s}#comments`}
                    aria-current={sort === s}
                    className="rounded-full px-2.5 py-1 text-[0.8125rem] font-medium capitalize text-muted hover:text-text aria-[current=true]:bg-surface-2 aria-[current=true]:text-text"
                  >
                    {s}
                  </Link>
                ))}
              </nav>
            </div>
            <CommentTree comments={comments} votes={commentVotes} now={now} postId={post.id} locked={post.locked} />
          </section>
        </div>
        <BoardSidebar school={school} adsSuppressed={post.adsDisabled} />
      </div>
    </>
  );
}
