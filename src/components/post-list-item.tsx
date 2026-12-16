import Link from "next/link";
import type { PostSummary, VoteValue } from "@/lib/data/types";
import { relativeTime, plural } from "@/lib/format";
import { VoteControl } from "./vote-control";

export function PostListItem({ post, now, vote = 0 }: { post: PostSummary; now: Date; vote?: VoteValue }) {
  const href = `/schools/${post.schoolSlug}/posts/${post.id}`;
  return (
    <li className="flex gap-2 border-b border-line px-1 py-2.5 last:border-b-0 sm:px-2">
      <VoteControl target="post" id={post.id} score={post.score} initialVote={vote} label={post.title} />
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-semibold leading-snug">
          <Link href={href} className="hover:underline visited:text-muted">
            {post.title}
          </Link>
          {post.locked ? (
            <span className="ml-1.5 align-middle text-[11px] font-normal uppercase tracking-wide text-muted">Locked</span>
          ) : null}
        </h2>
        <p className="ugc mt-0.5 line-clamp-2 text-sm text-muted">{post.preview}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted">
          {post.category ? (
            <span className="rounded-sm bg-surface-2 px-1.5 py-0.5 text-text">{post.category.name}</span>
          ) : null}
          <span>Anonymous</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.createdAt}>{relativeTime(post.createdAt, now)}</time>
          <span aria-hidden="true">·</span>
          <Link href={`${href}#comments`} className="hover:underline">
            {plural(post.commentCount, "reply", "replies")}
          </Link>
          <span aria-hidden="true">·</span>
          <Link href={`/report/post/${post.id}`} className="hover:underline" rel="nofollow">
            Report
          </Link>
        </p>
      </div>
    </li>
  );
}
