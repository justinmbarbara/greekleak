import type { ReactNode } from "react";

export function Panel({ title, children, className = "", headingLevel = 2 }: { title?: ReactNode; children: ReactNode; className?: string; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className={`border-y border-line bg-surface sm:rounded sm:border ${className}`}>
      {title ? <H className="border-b border-line px-3 py-2 text-sm font-bold uppercase tracking-wide text-muted">{title}</H> : null}
      {children}
    </section>
  );
}
