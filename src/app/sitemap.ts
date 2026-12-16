import type { MetadataRoute } from "next";
import { listSchools } from "@/lib/data";
import { siteConfig } from "@/lib/site";

// Phase 2: add recent posts (excluding removed ones) via a paged sitemap index.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.APP_ENV !== "production") return [];
  const schools = await listSchools();
  const u = (p: string) => `${siteConfig.url}${p}`;
  return [
    { url: u("/"), changeFrequency: "daily", priority: 1 },
    { url: u("/schools"), changeFrequency: "weekly" },
    ...schools.flatMap((s) => [
      { url: u(`/schools/${s.slug}`), changeFrequency: "hourly" as const, priority: 0.9 },
      { url: u(`/schools/${s.slug}/fraternities`), changeFrequency: "daily" as const },
      { url: u(`/schools/${s.slug}/sororities`), changeFrequency: "daily" as const },
    ]),
  ];
}
