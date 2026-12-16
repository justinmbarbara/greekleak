"use client";

import { useState, useTransition } from "react";
import { castVote, castVoteForm } from "@/app/actions";
import { Turnstile } from "./turnstile";
import { ArrowDown, ArrowUp } from "./icons";
import { compactNumber } from "@/lib/format";

type Vote = -1 | 0 | 1;
type Props = {
  target: "post" | "comment" | "org";
  id: string;
  score: number;
  initialVote?: Vote;
  layout?: "vertical" | "horizontal";
  label: string; // accessible name of the thing being voted on
  showScore?: boolean;
  size?: "sm" | "md";
};

// Optimistic UI; the server validates the session, applies the vote atomically
// and returns the authoritative totals, which replace the optimistic ones.
export function VoteControl({ target, id, score, initialVote = 0, layout = "horizontal", label, showScore = true, size = "md" }: Props) {
  const [state, setState] = useState<{ vote: Vote; score: number }>({ vote: initialVote, score });
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<Vote | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(next: Vote, token?: string) {
    const prev = state;
    setError(null);
    setChallenge(null);
    setState({ vote: next, score: prev.score - prev.vote + next });
    startTransition(async () => {
      const r = await castVote({ target, id, value: next, token });
      if (r.ok) setState({ vote: r.value, score: r.score });
      else {
        setState(prev);
        if (r.challenge) setChallenge(next);
        else setError(r.message);
      }
    });
  }

  function press(v: 1 | -1) {
    if (pending) return;
    submit(state.vote === v ? 0 : v);
  }

  const { vote, score: shown } = state;
  const vertical = layout === "vertical";
  const tone = vote === 1 ? "bg-accent-soft" : vote === -1 ? "bg-down-soft" : "bg-surface-2";
  const btn =
    `grid ${size === "sm" ? "size-8" : "size-9"} place-items-center rounded-full text-muted transition-colors hover:bg-surface-3 hover:text-text active:scale-95 disabled:cursor-wait`;
  return (
    // A real form so taps work even before JavaScript loads; once hydrated, clicks are handled optimistically.
    <div role="group" aria-label={`Vote on ${label}`} aria-busy={pending || undefined} className="relative z-10 inline-flex">
      <form
        action={castVoteForm}
        className={`inline-flex items-center rounded-full ${tone} ${vertical ? "flex-col" : "flex-row"} transition-colors`}
      >
        <input type="hidden" name="target" value={target} />
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          name="value"
          value={vote === 1 ? 0 : 1}
          className={`${btn} aria-pressed:text-accent aria-pressed:hover:text-accent`}
          aria-pressed={vote === 1}
          aria-label={vote === 1 ? "Remove upvote" : "Upvote"}
          onClick={(e) => {
            e.preventDefault();
            press(1);
          }}
        >
          <ArrowUp filled={vote === 1} size={size === "sm" ? 16 : 18} />
        </button>
        <span
          hidden={!showScore}
          className={`min-w-5 px-0.5 text-center text-[0.8125rem] font-semibold tabular-nums ${
            vote === 1 ? "text-accent" : vote === -1 ? "text-down" : "text-text"
          }`}
          aria-live="polite"
          aria-label={`Score ${shown}`}
        >
          {compactNumber(shown)}
        </span>
        <button
          type="submit"
          name="value"
          value={vote === -1 ? 0 : -1}
          className={`${btn} aria-pressed:text-down aria-pressed:hover:text-down`}
          aria-pressed={vote === -1}
          aria-label={vote === -1 ? "Remove downvote" : "Downvote"}
          onClick={(e) => {
            e.preventDefault();
            press(-1);
          }}
        >
          <ArrowDown filled={vote === -1} size={size === "sm" ? 16 : 18} />
        </button>
      </form>
      {challenge !== null ? (
        <div
          role="dialog"
          aria-label="Human check"
          className="absolute left-0 top-full z-30 mt-1.5 w-72 rounded-md border border-line bg-surface p-3 text-sm shadow-lg"
        >
          <p className="mb-2 text-text-2">Quick check to confirm you&apos;re human, then your vote counts.</p>
          <Turnstile action="vote" onToken={(t) => submit(challenge, t)} />
          <button type="button" className="action mt-1 -ml-2" onClick={() => setChallenge(null)}>
            Cancel
          </button>
        </div>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="absolute left-0 top-full z-30 mt-1.5 w-60 rounded-md border border-line bg-surface px-3 py-2 text-[0.8125rem] text-text shadow-lg"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
