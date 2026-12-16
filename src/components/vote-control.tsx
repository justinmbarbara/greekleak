"use client";

import { useState } from "react";

type Props = {
  target: "post" | "comment" | "org";
  id: string;
  score: number;
  initialVote?: -1 | 0 | 1;
  layout?: "vertical" | "horizontal";
  label: string; // accessible name of the thing being voted on
  showScore?: boolean;
};

// Phase 1: optimistic local state only. Phase 2 wires this to a server
// action that validates the session and applies the vote atomically.
export function VoteControl({ score, initialVote = 0, layout = "vertical", label, showScore = true }: Props) {
  const [vote, setVote] = useState<-1 | 0 | 1>(initialVote);
  const shown = score - initialVote + vote;

  const press = (v: 1 | -1) => setVote((cur) => (cur === v ? 0 : v));

  const btn =
    "grid h-8 w-8 place-items-center rounded text-muted hover:bg-surface-2 disabled:opacity-50 aria-pressed:bg-accent-soft";
  return (
    <div
      className={`flex items-center ${layout === "vertical" ? "flex-col" : "flex-row gap-0.5"}`}
      role="group"
      aria-label={`Vote on ${label}`}
    >
      <button
        type="button"
        className={`${btn} aria-pressed:text-accent`}
        aria-pressed={vote === 1}
        aria-label={vote === 1 ? "Remove upvote" : "Upvote"}
        onClick={() => press(1)}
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
        type="button"
        className={`${btn} aria-pressed:text-down`}
        aria-pressed={vote === -1}
        aria-label={vote === -1 ? "Remove downvote" : "Downvote"}
        onClick={() => press(-1)}
      >
        <Arrow />
      </button>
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
