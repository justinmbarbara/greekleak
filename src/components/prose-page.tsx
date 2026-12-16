import type { ReactNode } from "react";

export function ProsePage({ title, draft = false, children }: { title: string; draft?: boolean; children: ReactNode }) {
  return (
    <article className="bleed mt-4 max-w-3xl border-y border-line bg-surface px-4 py-6 text-[0.9375rem] leading-relaxed text-text-2 sm:mt-6 sm:rounded-lg sm:border sm:px-8 sm:py-8 [&_h2]:mt-7 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:tracking-[-0.01em] [&_h2]:text-text [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-text [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-text sm:text-3xl">{title}</h1>
      {draft ? (
        <p className="mt-3 rounded-md bg-warning-soft px-3 py-2 text-sm text-text">
          <strong>Draft.</strong> Not yet reviewed by a lawyer. Must be reviewed before public launch.
        </p>
      ) : null}
      {children}
    </article>
  );
}
