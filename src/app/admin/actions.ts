"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { login, logout, requireAdmin, type Admin } from "@/lib/admin/auth";
import { limit } from "@/lib/rate-limit";
import { ipKey } from "@/lib/client-ip";
import { AD_PLACEMENTS } from "@/lib/ads";

// Every action re-checks the admin session itself: never rely on the page.

const id = z.string().regex(/^\d{1,18}$/);
const reason = z.string().trim().max(300).optional().default("");
const f = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : undefined;
};
async function requireOwner(): Promise<Admin> {
  const a = await requireAdmin();
  if (a.role !== "owner") throw new Error("Only the owner can do this.");
  return a;
}
async function log(a: Admin, action: string, type: string, target: string, why?: string) {
  await db()`insert into moderation_actions (admin_id, action, target_type, target_id, reason) values (${a.id}, ${action}, ${type}, ${target}, ${why ?? null})`;
}
const refresh = () => revalidatePath("/admin", "layout");

export async function loginAction(_prev: { message?: string }, fd: FormData): Promise<{ message?: string }> {
  if (!(await limit("admin:login:ip", await ipKey())).success) return { message: "Too many attempts. Wait 15 minutes." };
  const parsed = z
    .object({ email: z.string().email().max(200), password: z.string().min(1).max(200), code: z.string().regex(/^\d{6}$/) })
    .safeParse({ email: f(fd, "email"), password: f(fd, "password"), code: f(fd, "code")?.replace(/\s/g, "") });
  if (!parsed.success) return { message: "Enter your email, password and the 6-digit code." };
  const r = await login(parsed.data.email, parsed.data.password, parsed.data.code);
  if (!r.ok) return { message: r.message };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function setStatusAction(fd: FormData) {
  const a = await requireAdmin();
  const p = z.object({ type: z.enum(["post", "comment"]), id, status: z.enum(["visible", "removed"]), reason }).parse({
    type: f(fd, "type"), id: f(fd, "id"), status: f(fd, "status"), reason: f(fd, "reason"),
  });
  await db()`select admin_set_status(${a.id}, ${p.type}, ${p.id}, ${p.status}, ${p.reason})`;
  if (f(fd, "reportAction")) {
    await db()`update reports set status = 'actioned', resolved_at = now()
               where status = 'open' and ${p.type === "post" ? db()`post_id` : db()`comment_id`} = ${p.id}`;
  }
  refresh();
  revalidatePath("/schools", "layout");
}

export async function setPostFlagAction(fd: FormData) {
  const a = await requireAdmin();
  const p = z.object({ id, flag: z.enum(["lock", "unlock", "ads_disable", "ads_enable"]), reason }).parse({
    id: f(fd, "id"), flag: f(fd, "flag"), reason: f(fd, "reason"),
  });
  if (p.flag === "lock" || p.flag === "unlock") await db()`update posts set locked = ${p.flag === "lock"} where id = ${p.id}`;
  else await db()`update posts set ads_disabled = ${p.flag === "ads_disable"} where id = ${p.id}`;
  await log(a, p.flag, "post", p.id, p.reason);
  refresh();
  revalidatePath("/schools", "layout");
}

export async function restrictAuthorAction(fd: FormData) {
  const a = await requireAdmin();
  const p = z.object({ type: z.enum(["post", "comment"]), id, hours: z.coerce.number().int().min(0).max(24 * 90), reason }).parse({
    type: f(fd, "type"), id: f(fd, "id"), hours: f(fd, "hours"), reason: f(fd, "reason"),
  });
  await db()`select admin_restrict_author(${a.id}, ${p.type}, ${p.id}, ${p.hours}, ${p.reason})`;
  refresh();
}

export async function dismissReportsAction(fd: FormData) {
  const a = await requireAdmin();
  const p = z.object({ type: z.enum(["post", "comment"]), id }).parse({ type: f(fd, "type"), id: f(fd, "id") });
  await db()`update reports set status = 'dismissed', resolved_at = now()
             where status = 'open' and ${p.type === "post" ? db()`post_id` : db()`comment_id`} = ${p.id}`;
  await log(a, "dismiss_report", p.type, p.id);
  refresh();
}

export async function excludeVotesAction(fd: FormData) {
  const a = await requireAdmin();
  const p = z.object({ org: id, hours: z.coerce.number().int().min(1).max(168), exclude: z.enum(["1", "0"]), reason }).parse({
    org: f(fd, "org"), hours: f(fd, "hours"), exclude: f(fd, "exclude"), reason: f(fd, "reason"),
  });
  await db()`select admin_exclude_unverified_org_votes(${a.id}, ${p.org}, now() - make_interval(hours => ${p.hours}), now(), ${p.exclude === "1"}, ${p.reason})`;
  refresh();
  revalidatePath("/schools", "layout");
}

const slug = z.string().regex(/^[a-z0-9-]{2,80}$/);

export async function upsertSchoolAction(fd: FormData) {
  const a = await requireOwner();
  const p = z
    .object({ slug, name: z.string().trim().min(3).max(120), short: z.string().trim().min(2).max(40), city: z.string().trim().min(2).max(80), state: z.string().regex(/^[A-Z]{2}$/) })
    .parse({ slug: f(fd, "slug"), name: f(fd, "name"), short: f(fd, "short"), city: f(fd, "city"), state: f(fd, "state")?.toUpperCase() });
  await db()`insert into schools (slug, name, short_name, city, state) values (${p.slug}, ${p.name}, ${p.short}, ${p.city}, ${p.state})
             on conflict (slug) do update set name = excluded.name, short_name = excluded.short_name, city = excluded.city, state = excluded.state`;
  await log(a, "school_update", "school", p.slug, "upsert");
  refresh();
}

export async function toggleSchoolAction(fd: FormData) {
  const a = await requireOwner();
  const p = z.object({ id, field: z.enum(["active", "popular"]) }).parse({ id: f(fd, "id"), field: f(fd, "field") });
  if (p.field === "active") await db()`update schools set active = not active where id = ${p.id}`;
  else await db()`update schools set popular = not popular where id = ${p.id}`;
  await log(a, "school_update", "school", p.id, `toggle ${p.field}`);
  refresh();
}

export async function addOrgAction(fd: FormData) {
  const a = await requireOwner();
  const p = z
    .object({ school: slug, kind: z.enum(["fraternity", "sorority"]), name: z.string().trim().min(2).max(120), verified: z.boolean() })
    .parse({ school: f(fd, "school"), kind: f(fd, "kind"), name: f(fd, "name"), verified: f(fd, "verified") === "on" });
  await db()`insert into organizations (school_id, kind, name, verified)
             values ((select id from schools where slug = ${p.school}), ${p.kind}, ${p.name}, ${p.verified})
             on conflict (school_id, kind, name) do update set verified = excluded.verified, active = true`;
  await log(a, "org_update", "org", `${p.school}:${p.name}`, p.verified ? "added (verified)" : "added (unverified)");
  refresh();
}

export async function toggleOrgAction(fd: FormData) {
  const a = await requireOwner();
  const p = z.object({ id, field: z.enum(["active", "verified"]) }).parse({ id: f(fd, "id"), field: f(fd, "field") });
  if (p.field === "active") await db()`update organizations set active = not active where id = ${p.id}`;
  else await db()`update organizations set verified = not verified where id = ${p.id}`;
  await log(a, "org_update", "org", p.id, `toggle ${p.field}`);
  refresh();
}

export async function setAdsModeAction(fd: FormData) {
  const a = await requireOwner();
  const mode = z.enum(["off", "direct", "network"]).parse(f(fd, "mode"));
  await db()`insert into app_settings (key, value) values ('ads', ${db().json({ mode })})
             on conflict (key) do update set value = excluded.value`;
  await log(a, "ad_update", "settings", "ads", `mode=${mode}`);
  refresh();
  revalidatePath("/", "layout");
}

export async function createCampaignAction(fd: FormData) {
  const a = await requireOwner();
  const p = z
    .object({
      name: z.string().trim().min(2).max(100),
      advertiser: z.string().trim().min(2).max(100),
      headline: z.string().trim().min(3).max(90),
      body: z.string().trim().max(200).optional(),
      destination: z.string().url().startsWith("https://"),
      school: slug.optional().or(z.literal("").transform(() => undefined)),
      placements: z.array(z.enum(AD_PLACEMENTS)).min(1),
      starts: z.coerce.date(),
      ends: z.coerce.date(),
    })
    .refine((v) => v.ends > v.starts, "End must be after start")
    .parse({
      name: f(fd, "name"), advertiser: f(fd, "advertiser"), headline: f(fd, "headline"), body: f(fd, "body") || undefined,
      destination: f(fd, "destination"), school: f(fd, "school") ?? "", placements: fd.getAll("placements"),
      starts: f(fd, "starts"), ends: f(fd, "ends"),
    });
  const [row] = await db()`
    insert into ad_campaigns (name, advertiser, kind, headline, body, destination, school_id, placements, starts_at, ends_at, enabled)
    values (${p.name}, ${p.advertiser}, 'direct', ${p.headline}, ${p.body ?? null}, ${p.destination},
            (select id from schools where slug = ${p.school ?? null}), ${p.placements}, ${p.starts}, ${p.ends}, false)
    returning id`;
  await log(a, "ad_update", "campaign", String(row.id), "created (disabled)");
  refresh();
}

export async function toggleCampaignAction(fd: FormData) {
  const a = await requireOwner();
  const cid = id.parse(f(fd, "id"));
  const [r] = await db()`update ad_campaigns set enabled = not enabled where id = ${cid} returning enabled`;
  await log(a, "ad_update", "campaign", cid, r?.enabled ? "enabled" : "disabled");
  refresh();
}
