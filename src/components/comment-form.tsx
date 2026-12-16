"use client";

import { useActionState, useEffect, useState } from "react";
import { createComment } from "@/app/actions";
import { LIMITS, type FormState } from "@/lib/validation";
import { Turnstile } from "./turnstile";

export function CommentForm({
  postId,
  parentId,
  compact = false,
  autoFocus = false,
  onPosted,
  onCancel,
}: {
  postId: string;
  parentId?: string;
  compact?: boolean;
  autoFocus?: boolean;
  onPosted?: () => void;
  onCancel?: () => void;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(createComment, { ok: false });
  // Controlled so a failed check or validation error doesn't wipe the reply.
  const [body, setBody] = useState("");
  const [focused, setFocused] = useState(false);
  const [clearedFor, setClearedFor] = useState<number | undefined>();
  if (state.ok && state.resetKey && state.resetKey !== clearedFor) {
    setClearedFor(state.resetKey);
    setBody("");
  }
  const fid = `reply-${parentId ?? postId}`;

  useEffect(() => {
    if (state.ok && state.resetKey) onPosted?.();
  }, [state.ok, state.resetKey, onPosted]);

  const error = !state.ok ? (state.fieldErrors?.body ?? state.message) : undefined;
  const expanded = compact || focused || body.length > 0 || Boolean(error);
  const near = body.length > LIMITS.commentMax * 0.85;

  return (
    <form action={action} className={compact ? "rounded-lg border border-line bg-surface p-2" : ""}>
      <input type="hidden" name="postId" value={postId} />
      {parentId ? <input type="hidden" name="parentId" value={parentId} /> : null}
      <label htmlFor={fid} className="sr-only">
        {parentId ? "Your reply" : "Add an anonymous reply"}
      </label>
      <textarea
        id={fid}
        name="body"
        required
        autoFocus={autoFocus}
        maxLength={LIMITS.commentMax}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onFocus={() => setFocused(true)}
        rows={expanded ? 3 : 1}
        enterKeyHint="enter"
        aria-invalid={Boolean(state.fieldErrors?.body) || undefined}
        aria-describedby={`${fid}-msg`}
        className={`field resize-none [field-sizing:content] ${compact ? "min-h-20 border-0 px-2 py-1.5 focus:shadow-none" : expanded ? "min-h-24" : "min-h-11"} max-h-80`}
        placeholder={parentId ? "Reply anonymously" : "Add an anonymous reply"}
      />
      <Turnstile action="comment" resetKey={state.resetKey} />
      <div className={`${expanded ? "flex" : "hidden"} mt-2 flex-wrap items-center gap-2`}>
        <p id={`${fid}-msg`} role="status" className={`mr-auto min-w-0 text-[0.8125rem] ${state.ok ? "text-success" : error ? "text-accent" : "text-muted"}`}>
          {state.ok ? state.message : error ?? (near ? `${body.length}/${LIMITS.commentMax}` : "Be blunt, not cruel. No private names.")}
        </p>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="btn rounded-full text-muted hover:bg-surface-2 hover:text-text">
            Cancel
          </button>
        ) : null}
        <button type="submit" disabled={pending || body.trim().length === 0} className="btn btn-primary rounded-full">
          {pending ? "Posting…" : "Reply anonymously"}
        </button>
      </div>
    </form>
  );
}
