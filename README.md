# Iron Horse website preview

A fresh, dependency-free website and club office prototype for discussion. It runs as a static GitHub Pages project at the existing project URL, without a build step.

## Explore
- Home, club history, sample notices and member desk.
- Club office: overview, searchable/filterable sample roster, contact corrections, optional correspondence preferences and CSV export.
- Communications: message composition, recipient review, simulated delivery and bounce reports.
- Notices: add, edit and remove fictional announcements, reflected in the public preview and member desk.
- Reset restores the fictional dataset.

The office is intentionally not authenticated because all records are fictional. This is not a production system. No messages are sent, no real identifiers or documents should be entered, and no actual payments or access permissions are processed. Sample email edits accept reserved example domains only. Local storage is per browser and is not a shared database. Free-text fields are for fictional content only.

## Run locally
Serve this folder with any static web server, for example `python -m http.server 8000`, and open http://localhost:8000. All paths are relative and hash navigation works under a project subdirectory.

## Production discovery
Before connecting real records: inventory the actual data sources and current email failures, agree on retention and permissions, obtain owner approval for content and migration, and establish a separate private environment. Supabase can supply the database, Auth and RLS; Cloudflare can host the frontend and server-side endpoints. Require role-based access, MFA for staff, private-by-default records, backups and tested restore, signed email delivery webhooks, suppression handling and SPF/DKIM/DMARC. Use a provider that explicitly permits the intended correspondence. Do not use a public static preview as a real member portal.

The current official website is https://ironhorsegunclub.com/. The original club emblem is retained for the private redesign discussion; confirm permission before production publication. Sample notices are not actual club announcements. Earlier prototype source remains in Git history.
