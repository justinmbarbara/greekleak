import Link from "next/link";
import type { Comment, VoteValue } from "@/lib/data/types";
import { absoluteTime, relativeTime } from "@/lib/format";
import { VoteControl } from "./vote-control";
import { ReplyToggle } from "./reply-toggle";
import { FlagIcon, LinkIcon } from "./icons";

type Node = Comment & { children: Node[] };

// Indent at most this many levels; deeper replies keep the thread line but stop shifting right.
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
    return (
      <div className="px-5 py-10 text-center">
        <p className="font-semibold">No replies yet.</p>
        <p className="mt-1 text-sm text-muted">{locked ? "Replies are closed." : "Say what everyone is thinking."}</p>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {roots.map((n) => (
        <li key={n.id} className="px-4 py-3 sm:px-5">
          <CommentNode node={n} depth={0} votes={votes} now={now} postId={postId} locked={locked} />
        </li>
      ))}
    </ul>
  );
}

function CommentNode({ node, depth, votes, now, postId, locked }: { node: Node; depth: number; votes: Votes; now: Date; postId: string; locked: boolean }) {
  return (
    <div id={`c-${node.id}`} className="scroll-mt-20 target:rounded-md target:bg-accent-soft/40">
      <article aria-label="Anonymous reply">
        <p className="text-[0.8125rem] text-muted">
          <span className="font-semibold text-text-2">Anonymous</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={node.createdAt} title={absoluteTime(node.createdAt)}>
            {relativeTime(node.createdAt, now)}
          </time>
        </p>
        {node.removed ? (
          <p className="mt-1 text-sm italic text-muted">[removed by moderators]</p>
        ) : (
          <p className="ugc mt-0.5 text-[0.9375rem] leading-relaxed text-text">{node.body}</p>
        )}
        {!node.removed ? (
          (() => {
            const vote = <VoteControl target="comment" id={node.id} score={node.score} initialVote={votes[node.id]} label="this reply" size="sm" />;
            const rest = (
              <>
                <a href={`#c-${node.id}`} className="action h-8" aria-label="Link to this reply">
                  <LinkIcon size={15} />
                </a>
                <Link href={`/report/comment/${node.id}`} className="action h-8" rel="nofollow" aria-label="Report reply">
                  <FlagIcon size={15} />
                </Link>
              </>
            );
            return locked ? (
              <div className="-ml-1 mt-1 flex flex-wrap items-center gap-0.5">
                {vote}
                {rest}
              </div>
            ) : (
              <ReplyToggle postId={postId} parentId={node.id} vote={vote} rest={rest} />
            );
          })()
        ) : null}
      </article>
      {node.children.length > 0 ? (
        <ul className={`mt-2 space-y-3 border-l-2 border-line ${depth < MAX_INDENT ? "ml-1 pl-3 sm:ml-2 sm:pl-4" : "pl-3"}`}>
          {node.children.map((c) => (
            <li key={c.id}>
              <CommentNode node={c} depth={depth + 1} votes={votes} now={now} postId={postId} locked={locked} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
