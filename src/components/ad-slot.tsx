import { adsMode } from "@/lib/site";
import { adsSetting, pickDirectAd, type AdPlacement } from "@/lib/ads";
import { AdSenseUnit } from "./adsense-unit";

export type { AdPlacement };

const sizes: Record<AdPlacement, string> = {
  sidebar: "min-h-[250px]",
  "in-feed": "min-h-[100px]",
  "post-below": "min-h-[100px]",
  "between-sections": "min-h-[90px]",
};

const ADSENSE_SLOTS: Partial<Record<AdPlacement, string | undefined>> = {
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR,
  "in-feed": process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFEED,
  "post-below": process.env.NEXT_PUBLIC_ADSENSE_SLOT_POST,
};

/**
 * Ad container. Renders NOTHING when ads are off (the default), so the site
 * works with no ads configured. When on, it reserves fixed space (no layout
 * shift), is always labeled "Advertisement", and never looks like a post.
 * `suppressed` = the page's content was flagged unsuitable for ads.
 */
export async function AdSlot({
  placement,
  schoolSlug = null,
  suppressed = false,
  className = "",
  asListItem = false,
}: {
  placement: AdPlacement;
  schoolSlug?: string | null;
  suppressed?: boolean;
  className?: string;
  /** Wrap in an <li> (for feeds) only when an ad actually renders, so no empty row is left behind. */
  asListItem?: boolean;
}) {
  if (suppressed) return null;
  const override = adsMode();
  const setting = override === "placeholder" ? "placeholder" : await adsSetting();
  if (setting === "off") return null;

  let inner: React.ReactNode = null;
  if (setting === "placeholder") {
    inner = <span className="text-xs text-muted">Ad placeholder: {placement}</span>;
  } else if (setting === "direct") {
    const ad = await pickDirectAd(placement, schoolSlug);
    if (!ad) return null;
    inner = (
      <a href={`/api/ads/${ad.id}/click?p=${placement}`} rel="sponsored nofollow noopener" target="_blank" className="block w-full rounded-md px-3 py-2.5 text-left hover:bg-surface-2">
        <span className="block text-[0.9375rem] font-semibold">{ad.headline}</span>
        {ad.body ? <span className="mt-0.5 block text-sm text-text-2">{ad.body}</span> : null}
        <span className="mt-1 block text-xs text-muted">{ad.advertiser}</span>
      </a>
    );
  } else {
    const slot = ADSENSE_SLOTS[placement];
    if (!slot || !process.env.NEXT_PUBLIC_ADSENSE_CLIENT) return null;
    inner = <AdSenseUnit client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT} slot={slot} />;
  }

  const placeholder = setting === "placeholder";
  const box = (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`flex flex-col rounded-lg border bg-surface ${placeholder ? "border-dashed border-line-strong" : "border-line"} ${className}`}
    >
      <span className="px-3 pt-2 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted">Sponsored</span>
      <div className={`grid flex-1 place-items-center ${sizes[placement]}`}>{inner}</div>
    </aside>
  );
  return asListItem ? <li className="list-none border-b border-line px-4 py-3 sm:px-5">{box}</li> : box;
}
