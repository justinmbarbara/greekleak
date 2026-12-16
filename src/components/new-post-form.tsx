"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createPost } from "@/app/actions";
import { LIMITS, type FormState } from "@/lib/validation";
import type { Category } from "@/lib/data/types";
import { Turnstile } from "./turnstile";

export function NewPostForm({ schoolSlug, categories, cancelHref }: { schoolSlug: string; categories: Category[]; cancelHref: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createPost, { ok: false });
  // Controlled fields: React resets uncontrolled forms after every action,
  // which would wipe the user's text when a check or validation fails.
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("");
  const err = state.fieldErrors ?? {};
  const counter = (n: number, max: number) => (n > max * 0.8 ? `${n.toLocaleString()}/${max.toLocaleString()}` : "");
  return (
    <form action={action} className="mt-5 space-y-5" noValidate>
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
          placeholder="What do you want to know or say?"
          enterKeyHint="next"
          className="field mt-1.5 font-semibold"
        />
        <p id="title-hint" className={`mt-1 min-h-4 text-xs ${err.title ? "text-accent" : "text-muted"}`}>
          {err.title ?? counter(title.length, LIMITS.titleMax)}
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
          rows={7}
          maxLength={LIMITS.bodyMax}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-invalid={Boolean(err.body) || undefined}
          aria-describedby="body-hint"
          placeholder="Add details. Plain text; links show as text."
          className="field mt-1.5 min-h-40 resize-y [field-sizing:content] max-h-[60vh]"
        />
        <p id="body-hint" className={`mt-1 min-h-4 text-xs ${err.body ? "text-accent" : "text-muted"}`}>
          {err.body ?? counter(body.length, LIMITS.bodyMax)}
        </p>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">
          Category <span className="font-normal text-muted">(optional)</span>
        </legend>
        {/* Chips are radio buttons: one tap, no dropdown. */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[{ slug: "", name: "None" }, ...categories].map((c) => (
            <label
              key={c.slug || "none"}
              className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-[0.8125rem] font-medium text-text-2 hover:border-line-strong has-checked:border-text has-checked:bg-ink has-checked:text-on-ink has-focus-visible:outline-2 has-focus-visible:outline-[var(--focus)]"
            >
              <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} className="sr-only" />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>
      <Turnstile action="post" resetKey={state.resetKey} />
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <p role="status" className="mr-auto text-sm text-accent">
          {state.message}
        </p>
        <Link href={cancelHref} className="btn rounded-full text-muted hover:bg-surface-2 hover:text-text">
          Cancel
        </Link>
        <button type="submit" disabled={pending} className="btn btn-primary rounded-full px-5">
          {pending ? "Posting…" : "Post anonymously"}
        </button>
      </div>
    </form>
  );
}
