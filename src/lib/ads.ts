import "server-only";
import { db } from "./db";

export const AD_PLACEMENTS = ["sidebar", "in-feed", "post-below", "between-sections"] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];
export type AdsSetting = "off" | "direct" | "network";

export type DirectAd = { id: string; advertiser: string; headline: string; body: string | null };

/** Admin-controlled switch stored in app_settings. ADS_MODE=placeholder overrides for layout work in dev. */
export async function adsSetting(): Promise<AdsSetting> {
  const [r] = await db()<{ mode: string }[]>`select value->>'mode' as mode from app_settings where key = 'ads'`;
  return r?.mode === "direct" || r?.mode === "network" ? r.mode : "off";
}

/** Picks one active direct campaign for this placement (school-specific first). Counts an impression. */
export async function pickDirectAd(placement: AdPlacement, schoolSlug: string | null): Promise<DirectAd | null> {
  const sql = db();
  const [ad] = await sql<DirectAd[]>`
    select c.id::text, c.advertiser, c.headline, c.body
    from ad_campaigns c
    where c.enabled and c.kind = 'direct' and now() between c.starts_at and c.ends_at
      and ${placement} = any(c.placements) and c.headline is not null and c.destination is not null
      and (c.school_id is null or c.school_id = (select id from schools where slug = ${schoolSlug}))
    order by (c.school_id is not null) desc, random() limit 1`;
  if (!ad) return null;
  await sql`insert into ad_impressions_daily (campaign_id, day, placement, impressions) values (${ad.id}, current_date, ${placement}, 1)
            on conflict (campaign_id, day, placement) do update set impressions = ad_impressions_daily.impressions + 1`;
  return ad;
}
