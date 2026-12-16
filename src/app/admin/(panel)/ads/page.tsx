import { requireAdmin } from "@/lib/admin/auth";
import { adCampaigns, directory } from "@/lib/admin/data";
import { AD_PLACEMENTS, adsSetting } from "@/lib/ads";
import { createCampaignAction, setAdsModeAction, toggleCampaignAction } from "../../actions";
import { Act, Card, when } from "../../ui";

const input = "rounded border border-line bg-surface px-2 py-1 text-sm";

export default async function AdsPage() {
  const admin = await requireAdmin();
  const [mode, campaigns, dir] = await Promise.all([adsSetting(), adCampaigns(), directory()]);
  const owner = admin.role === "owner";
  return (
    <>
      <Card title="Ads switch">
        <p className="mb-2 text-sm">
          Current: <strong>{mode}</strong>. Off = no ad slots render. Direct = your own sponsor campaigns below. Network = Google AdSense
          (requires an approved account, IDs in env, CSP update and a consent banner where required).
        </p>
        {owner ? (
          <div className="flex gap-2">
            {(["off", "direct", "network"] as const).map((m) => (
              <Act key={m} action={setAdsModeAction} fields={{ mode: m }} label={m === mode ? `${m} ✓` : m} />
            ))}
          </div>
        ) : null}
      </Card>
      {owner ? (
        <Card title="New direct campaign (starts disabled)">
          <form action={createCampaignAction} className="grid gap-2 text-sm sm:grid-cols-2">
            <input name="name" placeholder="Internal name" required className={input} aria-label="Name" />
            <input name="advertiser" placeholder="Advertiser (shown)" required className={input} aria-label="Advertiser" />
            <input name="headline" placeholder="Headline (≤90)" maxLength={90} required className={input} aria-label="Headline" />
            <input name="body" placeholder="Text (≤200, optional)" maxLength={200} className={input} aria-label="Body" />
            <input name="destination" type="url" placeholder="https://…" required className={input} aria-label="Destination URL" />
            <select name="school" className={input} aria-label="University">
              <option value="">All universities</option>
              {dir.schools.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.short_name}
                </option>
              ))}
            </select>
            <label>
              Starts <input name="starts" type="datetime-local" required className={input} />
            </label>
            <label>
              Ends <input name="ends" type="datetime-local" required className={input} />
            </label>
            <fieldset className="flex flex-wrap gap-3 sm:col-span-2">
              <legend className="sr-only">Placements</legend>
              {AD_PLACEMENTS.map((p) => (
                <label key={p} className="flex items-center gap-1">
                  <input type="checkbox" name="placements" value={p} defaultChecked={p === "sidebar"} /> {p}
                </label>
              ))}
            </fieldset>
            <button className="rounded border border-line px-3 py-1 sm:col-span-2">Create campaign</button>
          </form>
        </Card>
      ) : null}
      <Card title={`Campaigns (${campaigns.length})`}>
        <ul className="divide-y divide-line text-sm">
          {campaigns.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-2 py-2">
              <span className="flex-1">
                <strong>{c.name}</strong> · {c.advertiser} · {c.school ?? "all schools"} · {c.placements.join(", ")}
                <span className="block text-xs text-muted">
                  {when(c.starts_at)} → {when(c.ends_at)} · {c.impressions} impressions · {c.clicks} clicks ·{" "}
                  {c.enabled ? "ENABLED" : "disabled"}
                </span>
              </span>
              {owner ? <Act action={toggleCampaignAction} fields={{ id: c.id }} label={c.enabled ? "Disable" : "Enable"} /> : null}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
