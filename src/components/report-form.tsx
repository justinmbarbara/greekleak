"use client";

import { useActionState, useState } from "react";
import { createReport } from "@/app/actions";
import { REPORT_REASONS } from "@/lib/moderation";
import type { FormState } from "@/lib/validation";

export function ReportForm({ type, id }: { type: "post" | "comment"; id: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createReport, { ok: false });
  // Controlled so a failed submit keeps the chosen reason and details.
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  if (state.ok) return <p role="status" className="mt-4 rounded bg-surface-2 p-3 text-sm">{state.message}</p>;
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <fieldset aria-describedby="reason-err">
        <legend className="text-sm font-semibold">Reason</legend>
        <div className="mt-2 space-y-1.5">
          {REPORT_REASONS.map((r) => (
            <label key={r.value} className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                name="reason"
                value={r.value}
                checked={reason === r.value}
                onChange={() => setReason(r.value)}
                required
                className="mt-1"
              />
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
        <textarea
          id="details"
          name="details"
          rows={3}
          maxLength={500}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="mt-1 block w-full rounded border border-line bg-surface px-2 py-1.5" />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="rounded bg-accent px-4 py-2 font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60">
          {pending ? "Sending…" : "Submit report"}
        </button>
        <p id="reason-err" role="status" className="text-sm text-accent">
          {state.fieldErrors?.reason ?? state.message}
        </p>
      </div>
    </form>
  );
}
