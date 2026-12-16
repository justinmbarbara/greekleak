import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { openReports } from "@/lib/admin/data";
import { REPORT_REASONS } from "@/lib/moderation";
import { dismissReportsAction, restrictAuthorAction, setStatusAction } from "../../actions";
import { Act, Card, when } from "../../ui";

const label = (r: string) => REPORT_REASONS.find((x) => x.value === r)?.label ?? r;

export default async function ReportsPage() {
  await requireAdmin();
  const reports = await openReports();
  return (
    <Card title={`Open reports (${reports.length})`}>
      <p className="mb-3 text-xs text-muted">
        Remove only for a listed rule. Unpopular, embarrassing or critical content stays. Dismiss if no rule is broken.
      </p>
      {reports.length === 0 ? <p className="text-sm text-muted">Nothing to review.</p> : null}
      <ul className="divide-y divide-line">
        {reports.map((r) => (
          <li key={`${r.target_type}-${r.target_id}`} className="py-3 text-sm">
            <p className="text-xs text-muted">
              {r.target_type} #{r.target_id} · {r.report_count} report{r.report_count === 1 ? "" : "s"} · first {when(r.first_at)} ·{" "}
              <strong className="text-accent">{r.reasons.map(label).join(", ")}</strong>
              {r.status === "removed" ? " · already removed" : ""}
            </p>
            <p className="mt-1 font-semibold">
              <Link className="link" href={`/schools/${r.school_slug}/posts/${r.post_id}${r.target_type === "comment" ? `#c-${r.target_id}` : ""}`} target="_blank">
                {r.title}
              </Link>
            </p>
            <p className="ugc mt-1 rounded bg-surface-2 p-2">{r.body}</p>
            {r.details.length ? <p className="mt-1 text-xs text-muted">Reporter notes: {r.details.join(" | ")}</p> : null}
            <div className="mt-2 flex flex-wrap gap-2">
              <Act action={setStatusAction} fields={{ type: r.target_type, id: r.target_id, status: "removed", reportAction: "1" }} label="Remove" danger withReason />
              <Act action={dismissReportsAction} fields={{ type: r.target_type, id: r.target_id }} label="Dismiss (no rule broken)" />
              <Act action={restrictAuthorAction} fields={{ type: r.target_type, id: r.target_id, hours: "72" }} label="Restrict author 72h" danger withReason />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
