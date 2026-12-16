import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (process.env.APP_ENV !== "production") {
    // Never let previews or staging get indexed.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/report/", "/schools/*/new"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
