import type { ReactNode } from "react";

// Small server-rendered building blocks for admin pages (no client JS).
export function Act({
  action,
  fields,
  label,
  danger = false,
  withReason = false,
}: {
  action: (fd: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: string;
  danger?: boolean;
  withReason?: boolean;
}) {
  return (
    <form action={action} className="inline-flex items-center gap-1">
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {withReason ? <input name="reason" placeholder="reason" maxLength={300} aria-label="Reason" className="w-28 rounded border border-line bg-surface px-1.5 py-0.5 text-xs" /> : null}
      <button className={`rounded border px-2 py-0.5 text-xs ${danger ? "border-accent text-accent hover:bg-accent-soft" : "border-line hover:bg-surface-2"}`}>{label}</button>
    </form>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-4 rounded border border-line bg-surface">
      <h2 className="border-b border-line px-3 py-2 text-sm font-bold">{title}</h2>
      <div className="p-3">{children}</div>
    </section>
  );
}

export const when = (d: Date) => new Intl.DateTimeFormat("en-US", { dateStyle: "short", timeStyle: "short" }).format(d);
