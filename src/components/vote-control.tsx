"use client";

import { useState, useTransition } from "react";
import { castVote, castVoteForm } from "@/app/actions";
import { Turnstile } from "./turnstile";

type Vote = -1 | 0 | 1;
type Props = {
  target: "post" | "comment" | "org";
  id: string;
  score: number;
  initialVote?: Vote;
  layout?: "vertical" | "horizontal";
  label: string; // accessible name of the thing being voted on
  showScore?: boolean;
};

// Optimistic UI; the server validates the session, applies the vote atomically
// and returns the authoritative totals, which replace the optimistic ones.
export function VoteControl({ target, id, score, initialVote = 0, layout = "vertical", label, showScore = true }: Props) {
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
  const btn =
    "grid h-8 w-8 place-items-center rounded text-muted hover:bg-surface-2 aria-pressed:bg-accent-soft disabled:cursor-wait";
  return (
    // A real form so taps work even before JavaScript loads; once hydrated, clicks are handled optimistically.
    <div role="group" aria-label={`Vote on ${label}`} aria-busy={pending || undefined} className="relative">
    <form
      action={castVoteForm}
      className={`flex items-center ${layout === "vertical" ? "flex-col" : "flex-row gap-0.5"}`}
    >
      <input type="hidden" name="target" value={target} />
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        name="value"
        value={vote === 1 ? 0 : 1}
        className={`${btn} aria-pressed:text-accent`}
        aria-pressed={vote === 1}
        aria-label={vote === 1 ? "Remove upvote" : "Upvote"}
        onClick={(e) => {
          e.preventDefault();
          press(1);
        }}
      >
        <Arrow up />
      </button>
      <span
        hidden={!showScore}
        className={`min-w-6 text-center text-sm font-semibold tabular-nums ${
          vote === 1 ? "text-accent" : vote === -1 ? "text-down" : ""
        }`}
        aria-live="polite"
        aria-label={`Score ${shown}`}
      >
        {shown}
      </span>
      <button
        type="submit"
        name="value"
        value={vote === -1 ? 0 : -1}
        className={`${btn} aria-pressed:text-down`}
        aria-pressed={vote === -1}
        aria-label={vote === -1 ? "Remove downvote" : "Downvote"}
        onClick={(e) => {
          e.preventDefault();
          press(-1);
        }}
      >
        <Arrow />
      </button>
      {challenge !== null ? (
        <div role="dialog" aria-label="Human check" className="absolute left-full top-0 z-10 ml-1 w-72 rounded border border-line bg-surface p-2 text-xs shadow-sm">
          <p className="mb-1">Quick check to confirm you&apos;re human, then your vote counts.</p>
          <Turnstile action="vote" onToken={(t) => submit(challenge, t)} />
          <button type="button" className="mt-1 underline" onClick={() => setChallenge(null)}>
            Cancel
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="absolute left-full top-0 z-10 ml-1 w-48 rounded border border-line bg-surface p-1.5 text-xs shadow-sm">
          {error}
        </p>
      ) : null}
    </form>
    </div>
  );
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={up ? "" : "rotate-180"}>
      <path d="M8 2.5 14 9.5H10.2V13.5H5.8V9.5H2Z" fill="currentColor" />
    </svg>
  );
}
