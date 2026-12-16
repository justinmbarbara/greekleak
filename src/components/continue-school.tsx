"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readLastSchool } from "./remember-school";
import { ChevronRight } from "./icons";

const noop = () => () => {};
let cache: { raw: string | null; value: ReturnType<typeof readLastSchool> } = { raw: null, value: null };
function snapshot() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem("lastSchool");
  } catch {
    /* blocked */
  }
  if (raw !== cache.raw) cache = { raw, value: readLastSchool() };
  return cache.value;
}

/** "Back to IU" shortcut for returning visitors. Read from this browser only. */
export function ContinueSchool() {
  const last = useSyncExternalStore(noop, snapshot, () => null);
  if (!last) return null;
  return (
    <Link
      href={`/schools/${last.slug}`}
      className="group inline-flex max-w-[17rem] shrink-0 items-center gap-1 rounded-full bg-ink py-1.5 pl-3.5 pr-2.5 text-sm font-semibold text-on-ink hover:opacity-90"
    >
      <span className="truncate">Back to {last.name}</span>
      <ChevronRight size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
