import type { ReactNode } from "react";

export function ProsePage({ title, draft = false, children }: { title: string; draft?: boolean; children: ReactNode }) {
  return (
    <article className="-mx-3 mt-4 max-w-3xl border-y border-line bg-surface px-3 py-5 sm:mx-0 sm:rounded sm:border sm:px-6 [&_h2]:mt-5 [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-bold [&_li]:mt-1 [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="font-serif text-2xl font-extrabold">{title}</h1>
      {draft ? (
        <p className="mt-2 rounded border border-accent bg-accent-soft px-3 py-2 text-sm">
          <strong>Draft.</strong> Not yet reviewed by a lawyer. Must be reviewed before public launch.
        </p>
      ) : null}
      {children}
    </article>
  );
}
