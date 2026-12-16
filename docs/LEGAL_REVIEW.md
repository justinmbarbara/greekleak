# Issues for a lawyer before public launch

Not legal advice. These are the questions a media/internet lawyer should answer before launch. Budget for a short consult; many universities have free student legal services that can at least triage.

1. **Section 230 and moderation.** Confirm our narrow moderation, the report reasons and the "no ads on this post" flag don't create publisher liability. Confirm the removal process for allegedly defamatory content (we remove clear factual claims about identifiable private people).
2. **Defamation of organizations.** Chapters are fair game for opinion. Review how we handle factual allegations about chapters (hazing, assault) that could be true, false, or under investigation.
3. **Legal process and anonymity.** IU has had police investigate anonymous Greek forum posts (2022). Decide what we retain (see SECURITY.md) and write a law-enforcement / subpoena response policy. Confirm what Vercel/Supabase/Cloudflare log, since they may be served directly.
4. **Age.** Terms say 18+. Some first-year students are 17. Decide whether that's enforceable or whether COPPA-adjacent and state minor-privacy laws matter (we collect no personal data, which helps).
5. **Privacy laws.** Confirm the privacy policy satisfies CalOPPA (any US site with California visitors) and state laws (e.g. CCPA thresholds probably not met at launch). Hashed IPs and session ids may still count as personal information in some states.
6. **Advertising.** AdSense program policies on user-generated content; FTC disclosure for sponsored placements ("Advertisement" labels are in place); consent requirements if EU/UK/California visitors see personalized ads (Google requires a certified CMP for EEA/UK).
7. **Trademarks.** Fraternity/sorority names and Greek letters are trademarks of the national organizations. Using names to identify chapters (nominative use) is generally fine; avoid logos/crests. Confirm.
8. **University names.** Using university names in URLs and titles to identify boards (nominative use). Don't imply affiliation; the footer says we aren't affiliated.
9. **DMCA agent.** Register a DMCA designated agent with the U.S. Copyright Office ($6) to get safe-harbor for copyright claims.
10. **Business entity.** Consider an LLC before taking ad revenue, so personal assets are separated from site liability. Ask about media liability insurance.
11. **NCII and threats.** Confirm reporting obligations (e.g. to NCMEC for CSAM, which we must never host) and the federal TAKE IT DOWN Act's 48-hour removal requirement for non-consensual intimate imagery, which applies even though we're text-only.
