"use client";

import { useState } from "react";
import { ShareIcon } from "./icons";

export function ShareButton({ path, title, className = "action", iconOnly = false }: { path: string; title: string; className?: string; iconOnly?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled: fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: nothing else to do */
    }
  }
  return (
    <button type="button" onClick={share} className={className} aria-label={iconOnly ? (copied ? "Link copied" : "Share") : undefined}>
      <ShareIcon size={16} />
      <span aria-live="polite" className={copied ? "text-success" : iconOnly ? "sr-only" : undefined}>
        {copied ? (iconOnly ? "Copied" : "Link copied") : "Share"}
      </span>
    </button>
  );
}
