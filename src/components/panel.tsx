import type { ReactNode } from "react";

/** Bordered surface with an optional small heading. Edge-to-edge on phones. */
export function Panel({
  title,
  action,
  children,
  className = "",
  headingLevel = 2,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className={`border-y border-line bg-surface sm:rounded-lg sm:border ${className}`}>
      {title ? (
        <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3.5">
          <H className="text-[0.8125rem] font-semibold text-muted">{title}</H>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
