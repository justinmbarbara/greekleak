import { requireAdmin } from "@/lib/admin/auth";
import { suspiciousOrgVotes } from "@/lib/admin/data";
import { excludeVotesAction } from "../../actions";
import { Act, Card } from "../../ui";

export default async function VotesPage() {
  await requireAdmin();
  const rows = await suspiciousOrgVotes();
  return (
    <Card title="Ranking votes: suspicious patterns">
      <p className="mb-3 text-xs text-muted">
        You can&apos;t edit totals or individual votes. The only tool is a logged, reversible rule: exclude every vote on one
        organization from sessions that never passed a bot check, within a time window. Use it for clear bursts, not for
        results you dislike.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-1">Organization</th>
              <th>Votes 24h</th>
              <th>Unverified</th>
              <th>Brand-new sessions</th>
              <th>Excluded</th>
              <th>Rule</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const share = r.votes_24h ? Math.round((r.unverified_24h / r.votes_24h) * 100) : 0;
              const hot = r.votes_24h >= 10 && share >= 50;
              return (
                <tr key={r.org_id} className={hot ? "bg-accent-soft" : ""}>
                  <td className="py-1.5">
                    {r.name} <span className="text-xs text-muted">({r.school}, {r.kind})</span>
                  </td>
                  <td className="tabular-nums">{r.votes_24h}</td>
                  <td className="tabular-nums">{share}%</td>
                  <td className="tabular-nums">{r.fresh_session_24h}</td>
                  <td className="tabular-nums">{r.excluded_total}</td>
                  <td className="space-x-1 whitespace-nowrap">
                    <Act action={excludeVotesAction} fields={{ org: r.org_id, hours: "24", exclude: "1" }} label="Exclude unverified (24h)" danger withReason />
                    {r.excluded_total > 0 ? <Act action={excludeVotesAction} fields={{ org: r.org_id, hours: "168", exclude: "0" }} label="Undo (7d)" withReason /> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted">No ranking votes in the last 24 hours.</p> : null}
    </Card>
  );
}
