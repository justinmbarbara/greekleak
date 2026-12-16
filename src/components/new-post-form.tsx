"use client";

import { useActionState, useState } from "react";
import { createPost } from "@/app/actions";
import { LIMITS, type FormState } from "@/lib/validation";
import type { Category } from "@/lib/data/types";
import { Turnstile } from "./turnstile";

export function NewPostForm({ schoolSlug, categories }: { schoolSlug: string; categories: Category[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createPost, { ok: false });
  // Controlled fields: React resets uncontrolled forms after every action,
  // which would wipe the user's text when a check or validation fails.
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("");
  const err = state.fieldErrors ?? {};
  const input = "mt-1 block w-full rounded border border-line bg-surface px-2 py-2 text-base text-text aria-invalid:border-accent";
  return (
    <form action={action} className="mt-4 space-y-4" noValidate>
      <input type="hidden" name="schoolSlug" value={schoolSlug} />
      <div>
        <label htmlFor="title" className="text-sm font-semibold">
          Title
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={LIMITS.titleMin}
          maxLength={LIMITS.titleMax}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={Boolean(err.title) || undefined}
          aria-describedby="title-hint"
          className={input}
        />
        <p id="title-hint" className={`mt-1 text-xs ${err.title ? "text-accent" : "text-muted"}`}>
          {err.title ?? `${title.length}/${LIMITS.titleMax}`}
        </p>
      </div>
      <div>
        <label htmlFor="body" className="text-sm font-semibold">
          Body
        </label>
        <textarea
          id="body"
          name="body"
          required
          rows={8}
          maxLength={LIMITS.bodyMax}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-invalid={Boolean(err.body) || undefined}
          aria-describedby="body-hint"
          className={input}
        />
        <p id="body-hint" className={`mt-1 text-xs ${err.body ? "text-accent" : "text-muted"}`}>
          {err.body ?? `${body.length}/${LIMITS.bodyMax.toLocaleString()} · Plain text only. Links are shown as text.`}
        </p>
      </div>
      <div>
        <label htmlFor="category" className="text-sm font-semibold">
          Category <span className="font-normal text-muted">(optional)</span>
        </label>
        <select id="category" name="category" value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} sm:w-60`}>
          <option value="">None</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <Turnstile action="post" resetKey={state.resetKey} />
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-accent px-4 py-2 font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "Posting…" : "Post anonymously"}
        </button>
        <p role="status" className="text-sm text-accent">
          {state.message}
        </p>
      </div>
    </form>
  );
}
