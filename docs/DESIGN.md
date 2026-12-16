# Design system

Direction: a campus social feed with minimalist forum structure. Reddit's hierarchy (meta, title, preview, actions), a college-native voice, and plain anonymous-forum simplicity. Design comes from type, spacing and restraint, not decoration.

## Brand
- **Wordmark:** `the greek leak.` lowercase, Geist ExtraBold, tracking -0.045em, closed by an accent full stop. Component: `src/components/wordmark.tsx` (screen readers hear "The Greek Leak").
- **Favicon:** `src/app/icon.svg`, a charcoal rounded square with a drawn lowercase "gl" and an accent dot (paths, no font dependency).
- **Accent:** raspberry `#d6245f` light / `#ff5c8d` dark. Chosen because it belongs to no major university (unlike the old crimson, which read as Indiana/Alabama/Oklahoma), stands out in a feed, and passes AA as text on white (4.9:1). It is one token: change `--accent` to rebrand.
- **No** serif type, Greek letters, columns, crests or school colors. Campuses get a neutral monogram (`SchoolMonogram`) built from the short name.

## Tokens (`src/app/globals.css`)
All colors are CSS variables mapped into Tailwind (`bg-surface`, `text-muted`, `border-line`, ...). Never hard-code a hex value in a component.

| Token | Use |
| --- | --- |
| `bg` | page background (warm off-white / near-black) |
| `surface`, `surface-2`, `surface-3` | header, feed, cards / hover, chips / pressed |
| `text`, `text-2`, `muted` | titles / body and previews / metadata (all ≥4.5:1) |
| `line`, `line-strong` | hairlines / input borders |
| `accent`, `accent-hover`, `accent-soft`, `on-accent` | brand, upvote, primary buttons |
| `down`, `down-soft` | downvote |
| `ink`, `on-ink` | selected chips (inverts per theme) |
| `success`, `warning-soft`, `focus` | states |

Dark mode is a separate palette (neutral charcoal, softer text, lifted accent), not an inversion. Theme follows the OS; the header toggle stores `light`/`dark` in `localStorage` and sets `<html data-theme>` before paint (`themeScript` in `theme-toggle.tsx`). Nothing is sent to the server.

## Type and spacing
- Geist (via `next/font`, self-hosted at build). Body 15px, post titles 16–17px semibold (feed) and 20–26px bold (post page), metadata 13px, chips 13px. Inputs are 16px so iOS never zooms.
- Radii: 4 / 6 / 8 / 10px; pills for chips, vote control and actions. Shadows only on popovers.
- Content max width 1100px; feed column + 296px rail from `lg`. Phones are edge to edge (`bleed` utility), inset panels from `sm`.

## Shared utilities
`btn`, `btn-primary`, `btn-secondary`, `field`, `chip`, `action`, `bleed`, `no-scrollbar` (defined with `@utility` in globals.css). Use them instead of re-styling buttons and inputs per page. Icons come only from `src/components/icons.tsx` (20px grid, 1.75 stroke).

## Patterns
- **Feed:** continuous list with hairline separators, not boxed cards. Row = category · time, title, 2-line preview, then a horizontal action row (vote pill, replies, share, report). The title link stretches over the row; actions sit above it. "Anonymous" is not repeated on every row because every post is anonymous.
- **Votes:** horizontal pill under content everywhere (frees ~50px of width on phones). Upvoted = accent tint + filled arrow; downvoted = blue tint. Optimistic, server totals win (unchanged logic).
- **Board header:** monogram, school name, location, New post, then underline tabs. Sort is a pill group; categories are a horizontally scrolling chip row; search folds behind an icon on phones.
- **Rules:** a compact card in the desktop rail and one line at the bottom of the feed on phones. Full rules at `/rules`.
- **Replies:** no vertical vote column; actions row under each reply; thread lines with 12–16px indent, capped at 4 levels. Inline reply composer opens under the reply.
- **Navigation (campus-first):** home and `/schools` are the same searchable A–Z directory (instant filter, `/schools?q=` without JS). Nothing campus-specific (posts, rankings, activity, post counts) appears before a school is chosen. Inside `/schools/<slug>/…` the header drops global search and shows only a discreet "Change university" ("Schools" on phones) back to the directory; no other-campus links or switchers anywhere on campus pages.
- **Empty states:** invite the first post; never fake activity.
- **Ads:** `AdSlot` renders nothing when ads are off (no empty rows). When on: labeled "Sponsored", bordered like content but never styled as a post; in-feed after posts 6 and 16, sidebar on `lg`, one below a post. No pop-ups or interstitials.
