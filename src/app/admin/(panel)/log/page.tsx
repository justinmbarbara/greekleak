import { requireAdmin } from "@/lib/admin/auth";
import { moderationLog } from "@/lib/admin/data";
import { Card, when } from "../../ui";

export default async function LogPage() {
  await requireAdmin();
  const rows = await moderationLog();
  return (
    <Card title="Moderation log (last 200)">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-1">When</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Target</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap py-1">{when(r.created_at)}</td>
                <td>{r.email}</td>
                <td>{r.action}</td>
                <td>
                  {r.target_type} {r.target_id}
                </td>
                <td className="ugc">{r.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
