# Product specification: The Greek Leak

**Tagline:** No accounts. Just opinions.
**Launch school:** Indiana University Bloomington. Architecture supports any US university.

## Principles
Anonymous by default; no registration, usernames, email, phone or .edu verification; no app; no social-network features; minimal friction; broad free expression with narrow, logged moderation; strong bot resistance; ads that never pose as content; mobile first.

## Research notes (Dec 2026, kept short on purpose)
- **FreeRank:** could not locate or access a site by that name. Proceeded from GreekRank references and the requirements below.
- **GreekRank** (greekrank.net): university directory → per-school forums for fraternities/sororities, rankings pages, a "Request" flow for new schools. Reporting requires login and has no preset reasons; removals quoted at 7–10 days. Header pushes Login/Register.
- **Common complaints** (student press coverage at Penn, Cornell, Arizona, IU): objectification of named individuals, slurs and threats, spam, stale design. IU specifically had a 2022 police investigation into anonymous antisemitic posts on a Greek forum, which shows anonymity has legal limits and moderation of threats matters.
- **What we keep:** school directory, per-school board, fraternity/sorority ranking tabs, anonymous one-click posting, simple vote arrows, dense list layout.
- **What we change:** no login prompts anywhere; one-click anonymous reports with preset narrow reasons; small-sample-resistant ranking math with published methodology; invisible bot checks instead of accounts; labeled ad slots that can't be confused with posts.

## Pages
| Route | Purpose |
|---|---|
| `/` | Wordmark, school search, popular + recently active schools, direct IU link, short explainer |
| `/schools?q=` | Directory + search |
| `/schools/[school]` | Board: Trending / Latest / Top (24h, 7d, 30d, all), category filter, search, pagination, New post |
| `/schools/[school]/posts/[id]` | Post, votes, nested replies (indent capped at 4), sort best/new/old, share, report |
| `/schools/[school]/new` | Title + body + optional category |
| `/schools/[school]/fraternities` / `sororities` | Ranked orgs, votes, rating, methodology, discussion link |
| `/report/[type]/[id]` | Report form with narrow reasons |
| `/about`, `/rules`, `/privacy`, `/terms`, `/contact` | Policy pages (drafts need legal review) |
| `/admin/*` (Phase 4) | Moderation, orgs, schools, ads, logs. Auth + MFA. Not indexed. |

## Limits
Title 5–150 chars, body 1–5,000, reply 1–2,000. Plain text only. Control and bidi-override characters stripped.

## Voting
Up / down / remove / change on posts, comments and organizations. One vote per target per anonymous session, enforced by a unique DB constraint and an atomic upsert. Clients send only the desired value (-1/0/1); the server computes totals. We state plainly that one vote per *person* cannot be guaranteed without accounts.

## Rankings
Rating = lower bound of the 95% Wilson interval on upvote share. Minimum 20 votes to receive a numbered rank. Votes from sessions flagged for automation or coordinated bursts can be excluded by rule (never by hand). Methodology is published on every ranking page. Sponsors can't affect rank. Only verified organization names are listed in production (fixtures use "Sample ..." names).

## Moderation scope
Removable: credible threats, doxxing/private info, targeted harassment, illegal content, NCII/sexual content about real people, likely-defamatory factual claims about identifiable people, impersonation, spam, ranking manipulation. Not removable: criticism, negativity, profanity, controversy, criticism of the site.

## Acceptance criteria (MVP)
See the original brief, section 12. Tracked in `docs/PROGRESS.md`.
