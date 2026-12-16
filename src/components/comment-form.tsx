"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createComment } from "@/app/actions";
import { LIMITS, type FormState } from "@/lib/validation";
import { Turnstile } from "./turnstile";

export function CommentForm({ postId, parentId, compact = false }: { postId: string; parentId?: string; compact?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createComment, { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  // Controlled so a failed check or validation error doesn't wipe the reply.
  const [body, setBody] = useState("");
  const [clearedFor, setClearedFor] = useState<number | undefined>();
  if (state.ok && state.resetKey && state.resetKey !== clearedFor) {
    setClearedFor(state.resetKey);
    setBody("");
  }
  const fid = `reply-${parentId ?? postId}`;

  useEffect(() => {
    if (state.ok && state.resetKey) {
      formRef.current?.closest("details")?.removeAttribute("open");
    }
  }, [state.ok, state.resetKey]);

  return (
    <form ref={formRef} action={action} className="space-y-1.5">
      <input type="hidden" name="postId" value={postId} />
      {parentId ? <input type="hidden" name="parentId" value={parentId} /> : null}
      <label htmlFor={fid} className={compact ? "sr-only" : "block text-sm font-semibold"}>
        {parentId ? "Your reply" : "Add an anonymous reply"}
      </label>
      <textarea
        id={fid}
        name="body"
        required
        maxLength={LIMITS.commentMax}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={compact ? 3 : 4}
        aria-invalid={Boolean(state.fieldErrors?.body) || undefined}
        aria-describedby={`${fid}-msg`}
        className="block w-full rounded border border-line bg-surface px-2 py-1.5 text-[15px] text-text aria-invalid:border-accent"
        placeholder="Be blunt, not cruel. No names of private individuals."
      />
      <Turnstile action="comment" resetKey={state.resetKey} />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "Posting…" : "Reply anonymously"}
        </button>
        <p id={`${fid}-msg`} role="status" className={`text-xs ${state.ok ? "text-muted" : "text-accent"}`}>
          {state.fieldErrors?.body ?? state.message}
        </p>
      </div>
    </form>
  );
}
