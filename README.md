# Iron Horse Gun & Archery Club: review build

This is a clean-slate rebuild for the club's board to review. It is not the official site. The official site is https://ironhorsegunclub.com/.

## What it includes

- **Public pages:** Today, Membership, Range rules & forms, RSO schedule, About. Each fact names its source and date.
- **Notices, forecast, schedule and membership status:** these come first on a phone, and each shows when it was last updated and what happens if it fails.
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
- `?review=0` hides the "for the club to confirm" box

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
