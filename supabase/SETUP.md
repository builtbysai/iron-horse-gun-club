# Iron Horse Gun & Archery Club — Supabase setup guide

How to take the demo live. Nothing here creates an account — the owner (or Hans, with the owner) does each step. Estimated time: about an hour, plus DNS propagation.

## 0. What you need first
- The club's Supabase account (free tier is enough for this club).
- A Resend account (free tier: 100 emails/day, 3,000/month — plenty for this club).
- Access to the club's domain DNS (ironhorsegunclub.com) to add the Resend sending records.
- **You do NOT need a Stripe account.** Dues stay check/cash per the rule book (see "Card payments" below).

## 1. Create the Supabase project
1. https://supabase.com/dashboard → New project. Name it `iron-horse-club`, region US East.
2. Save the database password somewhere safe (password manager, not email).
3. Copy the **Project URL** and the **anon public key** from Settings → API.
4. Paste them into `site/config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) and set `DEMO_MODE: false`.

## 2. Run the schema
1. Supabase Dashboard → SQL Editor → New query.
2. Paste the whole of `supabase/schema.sql` and run it.
3. Check for errors; you should see the 8 tables, the `compute_dues` function, the `dues_overview` view, and 5 seed members.
4. **Delete or replace the seed members** (they are demo names with example.com emails) before going live.

## 3. Storage buckets
Dashboard → Storage → New bucket (both **private**):
- `application-documents` — application uploads (FID, license, NRA card).
- `member-photos` — 1″ × 1.25″ ID photos.

Bucket policies (Storage → bucket → Policies):
- `application-documents`: allow `anon` INSERT only (uploads from the public form); allow `authenticated` (board role) SELECT/DELETE.
- `member-photos`: board role only.

## 4. Board logins (Auth)
1. Dashboard → Authentication → Users → Add user, one per board member (use their real email).
2. For each, set **user metadata → app_metadata → role = `board`** (via the Auth Admin API or a SQL update on `auth.users`).
   The RLS policies in `schema.sql` check that role; without it, a signed-in user sees nothing.
3. The admin page (`#/admin`) needs a small login screen added at go-live (Supabase Auth `signInWithPassword`); the demo skips login so the owner can click through it.

## 5. Email (Resend)
1. https://resend.com → create account → Domains → add `ironhorsegunclub.com` (or a subdomain like `mail.ironhorsegunclub.com`).
2. Add the DNS records Resend shows (SPF, DKIM, DMARC) to the club's DNS.
3. Create an API key. In Supabase, store it as a secret for the Edge Function below (Dashboard → Edge Functions → Secrets: `RESEND_API_KEY`).
4. **Sender:** `Iron Horse Gun & Archery Club <members@ironhorsegunclub.com>`. Never send member mail from the Gmail address again — the Gmail inbox is the problem this replaces.

### Automated emails (Edge Function or Database Webhook)
Create one Supabase Edge Function `send-club-email` that:
- takes `{ template, to, subject, context }`,
- renders the template (the same HTML already in `site/app.js` `emailBody()` — copy it into the function),
- sends via Resend, and
- inserts a row into `email_log` with the Resend message id.

Trigger it from:
- **Application submitted** → `application-received` (Database Webhook on `applications` INSERT, or call it from the site's submit handler).
- **Status → approved** → `application-approved` (webhook on `applications` UPDATE).
- **Orientation booked** → `orientation-reminder` (and a second one the day before, via a daily cron / `pg_cron`).
- **Payment recorded** → `dues-receipt` (webhook on `dues_payments` INSERT).
- **Renewals** → `renewal-30` on Dec 1, `renewal-7` on Dec 24, `renewal-expired` on Jan 2 — a scheduled Edge Function that queries `dues_overview` for `due`/`overdue` members.
- **Safety observation approved** → `gate-code`.

## 6. Deploy the site
The site in `site/` is static (HTML/CSS/JS, no build step). Publish it wherever the club's domain points — the current GoDaddy site can be replaced, or the new site can be hosted on GitHub Pages / Netlify / Cloudflare Pages and the domain pointed at it. Keep the old PDFs linked from the Rules page until the board confirms the new downloads.

**Before launch, the board should:**
- Confirm the waiver text in the online form with Mark (legal counsel) — the demo shortens the rule book's page-5 waiver; the full text must be the binding version.
- Decide the orientation slots (the demo offers the next 4 Saturdays, 10:00 / 11:30 / 1:00).
- Decide who holds the "board" logins and who is the membership chair for dues.
- Import the real member list (from paper forms) into `members` — CSV import in the Supabase Table Editor works.

## 7. Card payments — OFF by default, owner's decision only
The club's rule book says check or cash, and the demo keeps it that way. Do **not** turn on card payments without the owner explicitly asking, because:
- Processors charge ~2.9% + 30¢ per transaction (~$6.80 on $225 dues).
- Major processors restrict firearms-related businesses. Dues are not a firearms sale, but the club must get written confirmation from the processor before taking cards.
- Card payments split payment from the in-person orientation, where originals and signatures are verified.

If the owner says yes later: add a Stripe Checkout step on the dues page, record the payment in `dues_payments` with `method = 'card'` plus a `stripe_payment_intent_id` column, and send the same `dues-receipt` email. The dues math (`compute_dues`) does not change.

## 8. Phase 2 (not in this demo)
- Member sign-in/out to replace the Google Apps Script page (write to a `range_visits` table; RSO on duty confirms).
- RSO shift sign-up (replace the Google Calendar workflow or keep the calendar embed — it works fine).
- Guest passes online (guest waiver + host member + badge no.).
- Annual NRA-card collection: members upload the new card at renewal; the board sees whose NRA is expiring.

## 9. Costs (at club scale)
- Supabase free tier: $0 (500 MB database, 1 GB storage, 50k monthly active users — far above a gun club's needs).
- Resend free tier: $0 (3,000 emails/month).
- Domain/DNS: already owned. Total ongoing: **$0/month** unless the club outgrows the free tiers.
