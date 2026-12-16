import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { MIN_RANKING_VOTES } from "@/lib/ranking";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <ProsePage title="About The Greek Leak">
      <p>
        The Greek Leak is an independent, anonymous discussion board for Greek life. There are no accounts, usernames,
        emails or phone numbers. Open your school’s board and read, post, reply and vote.
      </p>
      <h2>What we do to keep it real</h2>
      <ul>
        <li>Invisible bot checks on posting and voting, server-side rate limits, and duplicate-post detection.</li>
        <li>Votes are tied to an anonymous browser session, not to you. We can’t guarantee one vote per person; nobody without accounts can.</li>
        <li>Moderation is narrow and logged. Criticism and unpopular opinions stay up.</li>
      </ul>
      <h2 id="rankings">Rankings</h2>
      <p>
        Chapter ratings are a poll of anonymous visitors, not an objective measure of quality. We rank by the lower bound
        of a 95% Wilson confidence interval on upvote share, so small or lopsided samples don’t jump to the top, and a
        chapter needs {MIN_RANKING_VOTES} votes before it is ranked. Votes showing signs of automation or coordinated
        bursts can be excluded by the system; administrators cannot add, edit or remove individual votes by hand, and
        nobody can pay for placement.
      </p>
      <h2>Not affiliated</h2>
      <p>We are not affiliated with any university, fraternity, sorority or governing council.</p>
    </ProsePage>
  );
}
