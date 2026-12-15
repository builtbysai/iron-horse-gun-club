# Project instructions

Read `HANDOFF.md` and the files in `docs/` before changing scope.

- **Design:** for an established, volunteer-run local club, not a SaaS product.
  - Keep the black-and-gold identity, descriptive navigation, clear notices, legible type and plain rectangular layouts.
  - No slogans, gradients, excess cards, invented photos, invented testimonials or stock copy.
- **Facts:** every public fact comes from the club's own pages, with source and date in `data/club.js`.
  - Conflicts go in `review`, not silently resolved.
  - Never imply live status, membership eligibility, or that the preview is official.
- **Data:**
  - Use fictional records and reserved example domains only.
  - No real names, identifiers, credentials, access details or sensitive documents in this public repository or browser storage.
  - No send links and no actual email from the preview.
- **Paper steps:** keep required paper and in-person steps visible. Do not create automated enrollment, access or firearms-related transactions.
- **Supabase:** local or synthetic data only. Never put a service key in the browser.
- **Testing:**
  - Test in a real browser, desktop and phone width.
  - Check keyboard use, failure and empty states.
  - Do not claim visual QA that wasn't done. Record results in `docs/test-results.md`.
- **Git:**
  - Small reversible commits.
  - Leave `main` and `archive/pre-clean-slate-2026-12-14` alone; work on a review branch.
