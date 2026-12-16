export const siteConfig = {
  name: "The Greek Leak",
  tagline: "No accounts. Just opinions.",
  description:
    "Anonymous discussion boards and chapter rankings for Greek life at your university. No accounts, no usernames, no email.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@example.com",
  launchSchool: "indiana-university-bloomington",
};

/**
 * Env override for ads. "placeholder" shows labeled empty slots for layout work (dev only).
 * Otherwise the admin dashboard setting (off by default) decides.
 */
export function adsMode(): "placeholder" | "admin" {
  return process.env.ADS_MODE === "placeholder" && process.env.APP_ENV !== "production" ? "placeholder" : "admin";
}
