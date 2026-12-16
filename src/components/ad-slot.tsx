import { adsMode } from "@/lib/site";

export type AdPlacement = "sidebar" | "in-feed" | "post-below" | "between-sections";

const sizes: Record<AdPlacement, string> = {
  sidebar: "min-h-[250px]",
  "in-feed": "min-h-[100px]",
  "post-below": "min-h-[100px]",
  "between-sections": "min-h-[90px]",
};

/**
 * Ad container. Renders NOTHING when ads are off (the default), so the
 * site works with no ads configured. When on, it reserves fixed space to
 * avoid layout shift and is always labeled so it can't pass for a post.
 * Live campaign/network rendering arrives in Phase 4.
 */
export function AdSlot({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  const mode = adsMode();
  if (mode === "off") return null;
  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`flex flex-col border border-dashed border-line bg-surface-2 ${className}`}
    >
      <span className="px-2 pt-1 text-[11px] uppercase tracking-wide text-muted">Advertisement</span>
      <div className={`grid flex-1 place-items-center text-xs text-muted ${sizes[placement]}`}>
        {mode === "placeholder" ? `Ad placeholder: ${placement}` : null}
      </div>
    </aside>
  );
}
