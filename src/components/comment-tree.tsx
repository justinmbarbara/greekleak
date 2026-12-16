import Link from "next/link";
import type { Comment, VoteValue } from "@/lib/data/types";
import { relativeTime } from "@/lib/format";
import { VoteControl } from "./vote-control";
import { CommentForm } from "./comment-form";

type Node = Comment & { children: Node[] };

const MAX_INDENT = 4;

export function buildTree(comments: Comment[]): Node[] {
  const byId = new Map<string, Node>();
  for (const c of comments) byId.set(c.id, { ...c, children: [] });
  const roots: Node[] = [];
  for (const c of comments) {
    const node = byId.get(c.id)!;
    const parent = c.parentId ? byId.get(c.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

type Votes = Record<string, VoteValue>;

export function CommentTree({ comments, votes, now, postId, locked }: { comments: Comment[]; votes: Votes; now: Date; postId: string; locked: boolean }) {
  const roots = buildTree(comments);
  if (roots.length === 0) {
    return <p className="px-3 py-6 text-center text-sm text-muted">No replies yet.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {roots.map((n) => (
        <CommentNode key={n.id} node={n} depth={0} votes={votes} now={now} postId={postId} locked={locked} />
      ))}
    </ul>
  );
}

function CommentNode({ node, depth, votes, now, postId, locked }: { node: Node; depth: number; votes: Votes; now: Date; postId: string; locked: boolean }) {
  return (
    <li id={`c-${node.id}`} className={depth === 0 ? "px-2 py-2.5 sm:px-3" : "pt-2.5"}>
      <article aria-label="Anonymous reply" className="flex gap-2">
        {node.removed ? null : (
          <VoteControl target="comment" id={node.id} score={node.score} initialVote={votes[node.id]} label="this reply" layout="vertical" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            <span className="font-semibold text-text">Anonymous</span> ·{" "}
            <time dateTime={node.createdAt}>{relativeTime(node.createdAt, now)}</time>
          </p>
          {node.removed ? (
            <p className="mt-1 text-sm italic text-muted">[removed by moderators]</p>
          ) : (
            <p className="ugc mt-1 text-[15px]">{node.body}</p>
          )}
          {!node.removed ? (
            <div className="mt-1 flex flex-wrap items-start gap-x-3 text-xs text-muted">
              {!locked ? (
                <details className="group w-full [&:not([open])]:w-auto">
                  <summary className="cursor-pointer list-none py-1 hover:text-text">Reply</summary>
                  <div className="mt-1">
                    <CommentForm postId={postId} parentId={node.id} compact />
                  </div>
                </details>
              ) : null}
              <a href={`#c-${node.id}`} className="py-1 hover:text-text">
                Link
              </a>
              <Link href={`/report/comment/${node.id}`} className="py-1 hover:text-text" rel="nofollow">
                Report
              </Link>
            </div>
          ) : null}
          {node.children.length > 0 ? (
            <ul className={depth < MAX_INDENT ? "ml-1 border-l-2 border-line pl-2.5 sm:pl-3" : ""}>
              {node.children.map((c) => (
                <CommentNode key={c.id} node={c} depth={depth + 1} votes={votes} now={now} postId={postId} locked={locked} />
              ))}
            </ul>
          ) : null}
        </div>
      </article>
    </li>
  );
}
