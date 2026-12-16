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
        <li><strong>Short-lived abuse signals.</strong> Rate-limit counters and a keyed hash of your IP address, used to stop bots and spam. Raw IP addresses are not stored in our database. Retention periods are listed in our security documentation and will be published here before launch.</li>
        <li><strong>Bot-check data.</strong> Cloudflare Turnstile processes limited browser data to tell people from bots, under Cloudflare’s privacy policy.</li>
        <li><strong>Hosting logs.</strong> Our hosting and database providers keep standard server logs, which can include IP addresses, for limited periods.</li>
      </ul>
      <h2>Anonymity has limits</h2>
      <p>Posts are anonymous to other users. That is not the same as untraceable. We, or our service providers, may be legally required to disclose the limited data we hold in response to valid legal process. Don’t post anything you couldn’t stand behind.</p>
      <h2>Advertising</h2>
      <p>Ads are currently off. If we enable third-party ads, we will update this policy and, where required, ask for consent.</p>
      <h2>Contact</h2>
      <p>Questions or requests: see the contact page.</p>
    </ProsePage>
  );
}
