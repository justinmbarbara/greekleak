export const siteConfig = {
  name: "The Greek Leak",
  tagline: "No accounts. Just opinions.",
  description:
    "Anonymous discussion boards and chapter rankings for Greek life at your university. No accounts, no usernames, no email.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@example.com",
  launchSchool: "indiana-university-bloomington",
};

/** Ads are OFF unless explicitly configured. "placeholder" shows labeled empty slots for layout work. */
export type AdsMode = "off" | "placeholder" | "live";
export function adsMode(): AdsMode {
  const v = process.env.ADS_MODE;
  return v === "placeholder" || v === "live" ? v : "off";
}
