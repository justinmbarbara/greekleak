import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";
import { limit } from "@/lib/rate-limit";
import { AD_PLACEMENTS, type AdPlacement } from "@/lib/ads";

// Counts a click (at most once per session per campaign per day; no session = not counted)
// and redirects to the advertiser. Click-fraud resistant by design: counts are aggregate only.
export async function GET(req: NextRequest, ctx: RouteContext<"/api/ads/[id]/click">) {
  const { id } = await ctx.params;
  if (!/^\d{1,18}$/.test(id)) return new NextResponse("Not found", { status: 404 });
  const [c] = await db()<{ destination: string | null }[]>`
    select destination from ad_campaigns where id = ${id} and enabled and now() between starts_at and ends_at`;
  if (!c?.destination?.startsWith("https://")) return new NextResponse("Not found", { status: 404 });

  const p = req.nextUrl.searchParams.get("p");
  const placement: AdPlacement = (AD_PLACEMENTS as readonly string[]).includes(p ?? "") ? (p as AdPlacement) : "sidebar";
  const session = await readSession();
  if (session && (await limit("adclick:session", `${session.id}:${id}`)).success) {
    await db()`insert into ad_impressions_daily (campaign_id, day, placement, clicks) values (${id}, current_date, ${placement}, 1)
               on conflict (campaign_id, day, placement) do update set clicks = ad_impressions_daily.clicks + 1`;
  }
  return NextResponse.redirect(c.destination, { status: 302, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
