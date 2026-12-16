import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <ProsePage title="Privacy policy" draft>
      <p>We built The Greek Leak to collect as little as possible. This page explains what we do collect and why.</p>
      <h2>What we don’t collect</h2>
      <ul>
        <li>No names, usernames, email addresses, phone numbers or passwords from visitors.</li>
        <li>No invasive device fingerprinting. No selling of personal data.</li>
      </ul>
      <h2>What we do collect</h2>
      <ul>
        <li><strong>Anonymous session cookie.</strong> A random, signed identifier stored in an HttpOnly cookie so your votes stick and so we can limit abuse. It is not linked to your identity by us.</li>
        <li><strong>Short-lived abuse signals.</strong> Rate-limit counters keyed by a hash of your IP address that changes every day. These live in a cache for at most an hour. Raw IP addresses are not stored in our database.</li>
        <li><strong>Link between your session and what you post.</strong> Kept for 30 days so we can stop spam and abuse, then deleted. Your votes stay tied to the random session id so each session votes once.</li>
        <li><strong>Bot-check data.</strong> Cloudflare Turnstile processes limited browser data to tell people from bots, under Cloudflare’s privacy policy.</li>
        <li><strong>Hosting logs.</strong> Our hosting and database providers keep standard server logs, which can include IP addresses, for limited periods.</li>
      </ul>
      <h2>Anonymity has limits</h2>
      <p>Posts are anonymous to other users. That is not the same as untraceable. We, or our service providers, may be legally required to disclose the limited data we hold in response to valid legal process. Don’t post anything you couldn’t stand behind.</p>
      <h2>Cookies</h2>
      <ul>
        <li><code>gl_sid</code>: the anonymous session cookie described above (necessary, up to 180 days).</li>
        <li><code>gl_admin</code>: only for site staff who sign in to moderate.</li>
      </ul>
      <h2>Advertising</h2>
      <p>Sponsored placements are labeled “Advertisement”. Our own sponsor ads record only total impressions and clicks per day, not who saw or clicked them. Third-party ad networks (such as Google AdSense) are currently off; if we turn them on, they may set their own cookies, and we will update this policy and ask for consent where the law requires it.</p>
      <h2>Retention summary</h2>
      <ul>
        <li>Bot-check token fingerprints: 1 hour.</li>
        <li>Session link on posts, replies and reports: 30 days.</li>
        <li>Inactive sessions with no votes: deleted after 180 days.</li>
        <li>Posts and replies: until removed by moderators. Removed content may be kept for a limited time for legal and safety reasons.</li>
      </ul>
      <h2>Contact</h2>
      <p>Questions or requests: see the contact page.</p>
    </ProsePage>
  );
}
