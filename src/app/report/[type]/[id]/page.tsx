import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ReportForm } from "@/components/report-form";

export const metadata: Metadata = { title: "Report content", robots: { index: false, follow: false } };

const paramsSchema = z.object({ type: z.enum(["post", "comment"]), id: z.string().regex(/^\d{1,18}$/) });

export default async function ReportPage({ params }: PageProps<"/report/[type]/[id]">) {
  const parsed = paramsSchema.safeParse(await params);
  if (!parsed.success) notFound();
  const { type } = parsed.data;
  return (
    <div className="bleed mt-4 max-w-2xl border-y border-line bg-surface px-4 py-5 sm:mt-6 sm:rounded-lg sm:border sm:px-6">
      <h1 className="text-xl font-bold tracking-[-0.02em]">Report this {type}</h1>
      <p className="mt-1 text-sm text-muted">
        Reports go to the moderators. Unpopular opinions and criticism are allowed; report content that breaks a specific
        rule.
      </p>
      <ReportForm type={type} id={parsed.data.id} />
    </div>
  );
}
