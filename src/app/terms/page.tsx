import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";

export const metadata: Metadata = { title: "Terms of service", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <ProsePage title="Terms of service" draft>
      <p>By using The Greek Leak you agree to these terms.</p>
      <h2>Eligibility</h2>
      <p>You must be at least 18 years old, or the age of majority where you live, to post or vote.</p>
      <h2>Your content</h2>
      <p>You are responsible for what you post. You keep ownership, and you grant us a license to host, display and distribute it on the service. Don’t post content you don’t have the right to share.</p>
      <h2>Rules</h2>
      <p>Follow the community rules. We may remove content or restrict sessions that break them.</p>
      <h2>No guarantees</h2>
      <p>The service is provided as is. Rankings are opinion polls, not statements of fact. Content is posted by anonymous users and does not reflect our views.</p>
      <h2>Moderation and appeals</h2>
      <p>We remove content only under the published community rules. If you believe a removal was a mistake, contact us with the post link and we will review it. Every moderator action is logged.</p>
      <h2>Advertising</h2>
      <p>Advertisers cannot buy rankings, remove posts or influence moderation.</p>
      <h2>Legal requests and takedowns</h2>
      <p>Send legal notices, including copyright notices, through the contact page. We respond to valid legal process.</p>
    </ProsePage>
  );
}
