import { requireAdmin } from "@/lib/admin/auth";
import { overviewStats } from "@/lib/admin/data";
import { Card } from "../ui";

export default async function AdminHome() {
  const admin = await requireAdmin();
  const s = await overviewStats();
  const tiles: Array<[string, number]> = [
    ["Open reports", s.open_reports],
    ["Posts (24h)", s.posts_24h],
    ["Replies (24h)", s.comments_24h],
    ["Votes (24h)", s.votes_24h],
    ["Active sessions (24h)", s.active_sessions_24h],
    ["New sessions (24h)", s.new_sessions_24h],
    ["Visible posts (all)", s.total_posts],
    ["Restricted sessions", s.restricted_sessions],
  ];
  return (
    <>
      <p className="mb-3 text-sm text-muted">
        Signed in as {admin.email} ({admin.role}). All actions are logged.
      </p>
      <Card title="Platform activity (aggregate only)">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map(([k, v]) => (
            <div key={k} className="rounded bg-surface-2 p-2">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="text-xl font-bold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  );
}
