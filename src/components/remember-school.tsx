"use client";

import { useEffect } from "react";

const KEY = "lastSchool";

/** Remembers the last board visited, in this browser only (localStorage). Nothing is sent to the server. */
export function RememberSchool({ slug, name }: { slug: string; name: string }) {
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ slug, name }));
    } catch {
      /* storage blocked: nothing to remember */
    }
  }, [slug, name]);
  return null;
}

export function readLastSchool(): { slug: string; name: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && typeof v.slug === "string" && /^[a-z0-9-]{1,80}$/.test(v.slug) && typeof v.name === "string") {
      return { slug: v.slug, name: v.name.slice(0, 120) };
    }
  } catch {
    /* ignore */
  }
  return null;
}
