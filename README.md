# Iron Horse Gun & Archery Club: review build

This is a clean-slate rebuild for the club's board to review. It is not the official site. The official site is https://ironhorsegunclub.com/.

## What it includes

- **Public pages:** Home, Range, Schedule, Membership, Contact. Paper and ink with the club's gold emblem, set in Source Serif 4 and Source Sans 3 (SIL Open Font License, subset and renamed in `assets/fonts/`).
- **Today at the range:** RSO on duty, when shooting ends and the forecast, then the week as a timetable. Each feed shows when it was last updated and what happens if it fails. Layouts for phone, tablet and desktop.
- **Office demo:** at `office/`, with fictional people and reserved example domains. It shows:
  - an application moving through review
  - a bulletin going from audience to recipient preview to simulated delivery
- **Supabase schema proposal:** in `supabase/`, with role tests run on local Postgres. Nothing is written to a hosted project.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000/. There is no build step. `phone.html` shows three pages at phone width.

Test switches on any public page:

- `?weather=live|fixture|fail|stale`
- `?schedule=fixture|fail|stale|empty`
- `?review=1` shows the items the club still needs to confirm

## Tests

```
node --test tests/*.test.js     # bulletin, intake, sunset logic
bash scripts/test-rls.sh        # database rules; needs PostgreSQL 16, run as a non-root user
```

## Read next

- `docs/research-map.md`: the site audit, contradictions, calendar and weather trace, keep/change/confirm decisions
- `docs/email-records-map.md`: email and records findings and what would settle them
- `docs/test-results.md`: what passed and what wasn't verified
- `HANDOFF.md`: technical notes and citations
- `AGENTS.md`: rules for anyone changing this repo
