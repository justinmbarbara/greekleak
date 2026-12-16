"use client";

import { useState, type ReactNode } from "react";
import { CommentForm } from "./comment-form";
import { CommentIcon } from "./icons";

/** Action row under a reply: vote, a Reply toggle that opens an inline composer, then the rest. */
export function ReplyToggle({ postId, parentId, vote, rest }: { postId: string; parentId: string; vote: ReactNode; rest: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="-ml-1 mt-1 flex flex-wrap items-center gap-0.5">
        {vote}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="action h-8 aria-expanded:bg-surface-2 aria-expanded:text-text"
        >
          <CommentIcon size={15} /> Reply
        </button>
        {rest}
      </div>
      {open ? (
        <div className="mt-2">
          <CommentForm postId={postId} parentId={parentId} compact autoFocus onPosted={() => setOpen(false)} onCancel={() => setOpen(false)} />
        </div>
      ) : null}
    </>
  );
}
