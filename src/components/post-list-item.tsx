import Link from "next/link";
import type { PostSummary, VoteValue } from "@/lib/data/types";
import { compactNumber, relativeTime } from "@/lib/format";
import { VoteControl } from "./vote-control";
import { ShareButton } from "./share-button";
import { CommentIcon, FlagIcon, LockIcon } from "./icons";

/**
 * One row of the feed. The title link stretches over the whole row (tap
 * anywhere to open); votes, replies, share and report sit above it (z-10).
 * Every post is anonymous, so the feed doesn't repeat "Anonymous" on each row.
 */
export function PostListItem({ post, now, vote = 0 }: { post: PostSummary; now: Date; vote?: VoteValue }) {
  const href = `/schools/${post.schoolSlug}/posts/${post.id}`;
  return (
    <li className="relative border-b border-line px-4 pb-2 pt-2.5 transition-colors last:border-b-0 hover:bg-surface-2/45 sm:px-5">
      <p className="flex items-center gap-1.5 text-[0.8125rem] text-muted">
        {post.category ? <span className="font-medium text-text-2">{post.category.name}</span> : null}
        {post.category ? <span aria-hidden="true">·</span> : null}
        <time dateTime={post.createdAt}>{relativeTime(post.createdAt, now)}</time>
        {post.locked ? (
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true">·</span>
            <LockIcon size={13} /> Locked
          </span>
        ) : null}
      </p>
      <h2 className="mt-0.5 text-base font-semibold leading-snug tracking-[-0.01em] text-text sm:text-[1.0625rem]">
        <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-sm focus-visible:after:outline-2 focus-visible:after:outline-[var(--focus)] visited:text-text-2">
          {post.title}
        </Link>
      </h2>
      {post.preview ? <p className="ugc mt-1 line-clamp-2 text-[0.9375rem] leading-normal text-text-2">{post.preview}</p> : null}
      <div className="relative z-10 -ml-1 mt-1.5 flex w-fit items-center gap-0.5">
        <VoteControl target="post" id={post.id} score={post.score} initialVote={vote} label={post.title} size="sm" />
        <Link href={`${href}#comments`} className="action h-8" aria-label={`${post.commentCount} replies`}>
          <CommentIcon size={16} />
          <span aria-hidden="true">{compactNumber(post.commentCount)}</span>
        </Link>
        <ShareButton path={href} title={post.title} className="action h-8" iconOnly />
        <Link href={`/report/post/${post.id}`} rel="nofollow" className="action h-8" aria-label="Report post">
          <FlagIcon size={16} />
        </Link>
      </div>
    </li>
  );
}
