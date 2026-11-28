# Iron Horse Gun & Archery Club — site + membership system

Redesigned website and membership system for the Iron Horse Gun & Archery Club
(private, members-only outdoor club, Sicklerville, NJ — founded 1947).

Live demo: https://builtbysai.github.io/iron-horse-gun-club/

## What this is

The club's current system is a GoDaddy brochure site plus a PDF application
emailed to a Gmail inbox, with cash or check collected at orientation. This
repo replaces the workflow, not the rules:

- **Online application** (`index.html` + `app.js`) — the same fields as the
  paper form: NRA number, NJ Firearms ID, driver's licence, the two
  background questions, four document uploads, waiver and e-signature.
- **Admin dashboard** — application queue, approve/deny, Saturday
  orientation slots, member roster (dues / NRA expiry / badge), dues ledger,
  email log, renewal reminders. The digital version of the paper form's
  "Official Use Only" box.
- **Dues** — exact rule-book math: $25 application fee, $225/yr individual,
  $325/yr family, $100 off after July 4 (new members only), $25 off renewals
  for active/retired first responders, military and veterans. Membership year
  January 1 – December 31.
- **Emails** — previews of the nine automated messages (received, approved,
  orientation invite/reminder, dues receipt, renewal 30/7/overdue, gate code,
  newsletter).

## Cash/check stays

The rule book says payment is collected at orientation, in person, check or
cash, and refunded if the application is not approved. It gives no reason for
that, so nothing about payment changed: dues are recorded at orientation,
check or cash, with a receipt email. Card payments are an optional add-on
only, off by default, and there is no card form anywhere in this repo.

## Demo mode vs live

Right now the site runs in demo mode (`config.js`: `DEMO_MODE: true`) — the
whole flow runs in the browser's local storage and nothing leaves the machine.
Sample members are labelled as such. Flip `DEMO_MODE` to `false`, fill in
`SUPABASE_URL` and `SUPABASE_ANON_KEY`, and the same code talks to the real
Supabase project. No other code changes; the `DB` object in `app.js` is the
only storage-aware code.

## Supabase backend

`supabase/schema.sql` — members, applications, documents, orientations,
dues_payments, email_log, newsletter_subscribers, safety_observations, the
`compute_dues()` function mirroring the rule book, RLS with a board role,
private storage buckets. `supabase/SETUP.md` — project creation, SQL, Auth,
Resend + sending-domain DNS, deploy, phase 2.

## Research

`research.md` — full findings from the live site and the 2026–2027 rule book,
with sources and what is unverified, including the "why cash/check" section.

## Going live needs (owner's accounts)

Supabase project (free tier), Resend account + sending-domain DNS, board
logins with the `board` role, the waiver text confirmed by the club's legal
counsel, orientation slots confirmed, and the real member list imported.
