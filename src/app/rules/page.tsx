import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { REPORT_REASONS } from "@/lib/moderation";

export const metadata: Metadata = { title: "Community rules", alternates: { canonical: "/rules" } };

export default function Rules() {
  return (
    <ProsePage title="Community rules" draft>
      <p>Say what you think. Criticism, negative opinions, profanity, rankings, controversy and disagreement are allowed, including criticism of this site and its owner.</p>
      <h2>What gets removed</h2>
      <ul>
        {REPORT_REASONS.map((r) => (
          <li key={r.value}>
            <strong>{r.label}:</strong> {r.hint}
          </li>
        ))}
      </ul>
      <h2>Talk about chapters, not private people</h2>
      <p>Organizations are fair game. Naming or describing private individuals, especially with claims about their behavior, body or private life, is not.</p>
      <h2>Opinion versus fact</h2>
      <p>“I think that house is the worst” is opinion. “Person X did Y” is a factual claim about a person and can be removed if it looks false or unverifiable.</p>
      <h2>How moderation works</h2>
      <p>Moderators act on reports and automated spam signals. Removed posts show as removed. Every moderator action is logged. We don’t remove content because a chapter finds it embarrassing.</p>
    </ProsePage>
  );
}
