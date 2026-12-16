import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { REPORT_REASONS } from "@/lib/moderation";

export const metadata: Metadata = { title: "Report content", robots: { index: false, follow: false } };

const paramsSchema = z.object({ type: z.enum(["post", "comment"]), id: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/) });

export default async function ReportPage({ params }: PageProps<"/report/[type]/[id]">) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) notFound();
  const { type } = parsed.data;
  return (
    <div className="-mx-3 mt-4 max-w-2xl border-y border-line bg-surface px-3 py-4 sm:mx-0 sm:rounded sm:border sm:px-4">
      <h1 className="font-serif text-xl font-bold">Report this {type}</h1>
      <p className="mt-1 text-sm text-muted">
        Reports go to the moderators. Unpopular opinions and criticism are allowed; report content that breaks a specific
        rule.
      </p>
      <form className="mt-4 space-y-3">
        <fieldset>
          <legend className="text-sm font-semibold">Reason</legend>
          <div className="mt-2 space-y-1.5">
            {REPORT_REASONS.map((r) => (
              <label key={r.value} className="flex items-start gap-2 text-sm">
                <input type="radio" name="reason" value={r.value} required className="mt-1" />
                <span>
                  <strong>{r.label}.</strong> <span className="text-muted">{r.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="details" className="text-sm font-semibold">
            Details <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea id="details" name="details" rows={3} maxLength={500} className="mt-1 block w-full rounded border border-line bg-surface px-2 py-1.5" />
        </div>
        <button type="button" disabled className="rounded bg-accent px-4 py-2 font-semibold text-on-accent opacity-60">
          Submit report
        </button>
        <p className="text-xs text-muted">Report submission is connected in the moderation milestone.</p>
      </form>
    </div>
  );
}
