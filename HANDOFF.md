# Codex handoff: Iron Horse

Updated November 27, 2026. Start here.

## Purpose
A private club asked for a website redesign and help with member email problems. Treat this as a communications and administrative modernization project, not just visual decoration. The real cause of the email problem is not yet diagnosed.

## What exists
- index.html and site.css: new black-and-gold masthead and compact information-first design based on the original emblem.
- app.js: public pages, fictional member desk, office overview, searchable/filterable roster, edit dialogs, CSV export, message composer, recipient review, simulated delivery reports, notice management, reset. Previous tested interaction logic was retained; the visual shell and public homepage were rebuilt.
- Browser localStorage only, using fictional records; no live sends or backend.
- presentations/owner.html and presentations/internal.html: distinct printable 16:9 decks, with shared deck.css. The internal deck is a public-safe revision; keep the original private PDF/PPTX outside the public repo.
- Previous research and old implementations are recoverable in Git history (research.md at 86c627dd8ccbe91a21a3ef036256469875129ed8).

## Public evidence
Official home https://ironhorsegunclub.com/; about https://ironhorsegunclub.com/about-us-1; membership https://ironhorsegunclub.com/membership-1; calendar https://ironhorsegunclub.com/calendar.
The club dates to 1947 in Sicklerville, Camden County, NJ; it describes itself as private and volunteer-run. The public website exposes an email-based PDF workflow and calendar. GoDaddy-style wsimg assets suggest its website platform. Prior research identified Google tools, but ownership and actual internal data flow are unverified. The public Gmail address does not prove the bulk sender or root cause. No assumptions about membership counts, age, owner authority or operating status.

## Design criteria
Use actual black, mustard gold, off-white, modest text hierarchy, crisp rules and factual copy. Prioritize notices and useful existing-member tasks. Keep the office visually distinct, familiar and accessible. Obtain rights-cleared club photos and approved copy before adding them. Do not invent facilities, events or history. Avoid giant headlines, SaaS marketing grids and ornamental visuals.

## Next steps in order
1. Run real browser QA: 1440/1024/768/390/320 widths, Chrome/Safari mobile, keyboard/focus, screen reader landmarks, contrast, overflow and responsive nav. Capture screenshots. Verify the Pages deployment; all paths must work on the project subdirectory. Test every modal and link, search, notice changes, reload persistence, export and reset. Present screenshots for user review before further visual changes.
2. Conduct a discovery call. Confirm the authorized club representative, control of domain/DNS, website, mail provider, lists/spreadsheets/database and backups. Ask for redacted bounce examples, sender headers, sending cadence, duplicates, current volunteer duties, permission needs and retention constraints. Do not request passwords by email or chat.
3. Diagnose real sending failures before choosing a provider. Confirm provider terms allow the intended correspondence. Validate SPF, DKIM and DMARC alignment, suppressions, consent, opt-out, verified webhooks, retry/idempotency, rate limits, and staging allowlist. Keep administrative messages distinct from optional updates.
4. Compare managed membership software with custom development. If custom, Cloudflare may host the public frontend and controlled server endpoints; Supabase may provide a private minimal contact register, Auth, RLS, backups and exports. Separate public and protected environments. Require staff MFA, least privilege, audit trail, signed webhook handling and no service keys in the browser. Never put real records in GitHub Pages/localStorage.
5. Agree on minimal data, retention and legal preservation before any migration. Dry-run imports, reconcile duplicate/invalid records, back up and test restore, stage with allowlisted test recipients, and get written approval for cutover. Retain manual options and rollback.
6. Document club-owned accounts, billing, recovery, access revocation, support scope, maintenance, and administrator training. Do not promise pricing or timelines before discovery.

## Demo walkthrough
Open public site, member desk, office. Filter contact issues and correct the fictional Martin address. Compose a sample notice and review recipients. Run simulated delivery, inspect results. Publish a fictional notice, revisit public site, export sample records and reset.

## Limitations
No actual sending, server-side auth, shared database, calendar integration, real policy document hosting or migration. This is not the official website. Browser visual QA and real interactions have not been verified in this environment. The earlier private deck has not been published as a binary; it is held separately. Current deployment may lag the commit. Verify authorization to use the emblem before production.

## 2026-11-28 rebuild (de-slop)

Hans: the site read as ChatGPT slop. Rebuilt the public site from the rule book 2026-2027: real hours, ranges, rules, dues, board contacts, and a new Join page with the paper-form application and a dues calculator. All "preview / fictional / sample / simulation" branding removed from public pages; the office keeps one plain line stating it runs in the browser and sends no email. No Supabase schema exists in this repo (the 86c627dd commit message mentions one, but no supabase/ directory is in the tree); the office still runs on localStorage under key ironhorse-office-v4. Fixed a phone overflow in the office layout (grid items needed min-width:0). Verified: all routes desktop + phone, join submit to office approve, mail record, notice publish, zero console errors.
