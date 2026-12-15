# Test results

Run December 15, 2026. The browser tests were run in a remote Chromium (time zone UTC) against the branch preview, at `https://raw.githack.com/builtbysai/iron-horse-gun-club/<commit>/`. Commits tested: 603749e, f04ce1e, 9fbe6fc and b91aaf3.

## Automated

| Suite | Command | Result |
|---|---|---|
| Bulletin, intake and sunset logic | `node --test tests/*.test.js` | **18 of 18 pass** |
| Database rules (local Postgres 16, Supabase stubs) | `bash scripts/test-rls.sh` (run as a non-root user) | **28 of 28 pass** |

The database checks cover:

- **Access:** no access for anon or for a user with no role; nobody can grant themselves a role.
- **Secretary:** can write bulletins but not applications.
- **Recipients:** duplicate recipients are rejected; delivered and bounced rows are final.
- **Chair:** cannot record a board decision.
- **Board:** cannot change paperwork.
- **Applications:** only one open application per email.
- **Audit log:** cannot be updated or deleted.

## In the browser

| Test | Width | Result |
|---|---|---|
| Home with live Open-Meteo forecast | 1440 | **Pass.** 63°F, 7-day table. Sunset 4:36 PM and stop 4:06 PM, matching the club's own widget. "Last updated" shown. Sample schedule labeled |
| Forecast and schedule both failing (`?weather=fail&schedule=fail`) | 1440 | **Pass.** "Forecast unavailable" with calculated sunset table; "Schedule unavailable … assume no RSO is on duty"; Today box says the same |
| Stale schedule (`calendar.html?schedule=stale`) | 1440 | **Pass.** "May be out of date … 3 days ago" |
| Stale forecast (`?weather=stale`) | 1440 | **Pass.** Labeled sample, "Last updated 9 hr ago" |
| Empty schedule (`?schedule=empty`) | 1440 | **Pass.** "No shifts are listed … not that the range is open" |
| Phone home page | 500 | **Pass.** Today box, notices and the stop-shooting time are in the first two screens (original: weather about 1,400 px down) |
| Phone menu | 500 | **Pass** after a fix. Opens and closes with the button. Escape did not close it; fixed in f04ce1e |
| Phone office | 500 | **Pass.** Tabs wrap; application list and detail readable |
| Keyboard tabs in office | 1440 | **Pass.** Arrow, Home and End keys move between tabs and update the address |
| Role limits in the demo | 1440 | **Pass.** Chair can't approve; secretary can't see paperwork; member sees "No office access" |
| Application walkthrough A-101 | 1440 | **Pass.** Send to board blocked with 4 of 5 checks; board approves; orientation blocked until originals and payment are ticked; history recorded |
| Contradictory intake | 1440 | **Pass** after a fix. A-103 shows 3 problems. A closed duplicate no longer flags itself (fixed in 603749e) |
| Bulletin, required notice, all 4 lists | 1280/1440 | **Pass.** 21 to 22 list entries become 13 to 14 people; merged and left-out people listed with reasons; paper copies listed |
| Simulated delivery and retry | 1440 | **Pass.** First send: 4 delivered, 2 deferred, 1 bounced. Retry resends only the 2 deferred. Third press sends nothing ("skipped 7") |
| Status change in office reaches public pages | 500 | **Pass** after a fix. Membership and home pages show the new status. Fixed: changing status now suggests a matching next step (it used to keep "download the application" under "Not accepting"), shows a saved message, and the home button reads "Membership details" when not accepting |
| List counts after a new member | 1440 | Bug found: picker showed 11 when the list had 12. Fixed in f04ce1e; not re-checked in the browser |
| No send links | all | **Pass.** 0 mailto links in built pages (grep) |
| No real people | repo | **Pass.** grep found no calendar volunteer names or board phone numbers |

## Second pass (design), December 15

Commits 1af0b16 to bf7e69a. Same preview host and browser.

| Test | Width | Result |
|---|---|---|
| Node tests after the redesign | n/a | **18 of 18 pass** |
| Home, membership, range, schedule | 1440 | **Pass.** Today panel shows RSO 12–4 PM, last shot 4:06 PM, live forecast 63° cloudy; 7-day tiles; 21-day schedule with Christmas closed |
| Home, membership, range, contact | 500 | **Pass.** Today panel first on screen; tiles stack; footer readable |
| Both feeds failing | 500 | **Pass.** "Schedule unavailable"; every tile "Unknown"; last-shot time still shown |
| Real forecast timeout | 500 | **Pass.** One live request timed out; the page fell back to the saved forecast and said "Forecast offline · last saved 2 min ago" |
| Phone menu | 500 | **Pass.** Opens with the button; Escape closes it and returns focus to the button |
| Office restyle, role limits | 1440 | **Pass.** Chair can't approve A-102; board can |
| Bulletin retry after redesign | 1440 | **Pass.** First send: 3 delivered, 2 deferred, 1 bounced. Second press retried only the 2 deferred (2 attempts each); "skipped 4 … nobody got a second copy" |
| No send links, no volunteer names | all | **Pass** (grep) |

| Stale schedule (`calendar.html?schedule=stale`) | 500 | **Pass.** "Schedule last updated 3 days ago. Check the club calendar before you drive out." |
| Empty schedule (`?schedule=empty`) | 500 | **Pass.** "No shifts listed yet. That means no RSO, not an open range." Today panel says "No RSO listed" |
| Review mode (`?review=1`) | 500 | **Pass.** "For the club to confirm (2)" shows the access rule and history items; hidden without the switch |

Not re-checked after the redesign: an office status change reaching the public pages.

## Third pass (redesign), December 15

Commits 83c4f17 to 1efb56d. Same preview host and remote browser.

| Test | Width | Result |
|---|---|---|
| Node tests | n/a | **18 of 18 pass** |
| Home with live forecast | 1440 | **Pass.** Today board: RSO 12–4 PM, shooting ends 4:06 PM, 64° cloudy; 7-day timetable with forecast highs |
| Home | 820 | **Pass.** Intro and today board side by side; timetable full width |
| Home | 500 | **Pass.** Menu button; board stacks; timetable rows in two lines |
| Phone menu | 500 | **Pass.** Opens with the button; Escape closes it and focus stays on the button |
| Membership, range, contact | 1440 | **Pass** |
| Both feeds failing | 1440 | **Pass.** "Schedule unavailable … assume no RSO"; "Forecast unavailable"; stop time still shown from the sunset table |
| Stale schedule (`calendar.html?schedule=stale`) | 1440 | **Pass.** Stale alert; three weekly tables; Christmas shown closed |
| Empty schedule and review mode (`?review=1&schedule=empty`) | 1440 | **Pass.** "No RSO listed. No shooting without an RSO."; two items to confirm |
| Office status change reaching the public pages | 1440 | **Pass.** Wait list set in the office showed on the home membership box; reset after |
| Office role limits | 1440 | **Pass.** Board can approve A-102; secretary can't |
| Bulletin preview | 1440 | **Pass.** 21 entries, 13 people, 6 email, 4 paper, 4 left out or merged with reasons |
| No send links, no volunteer names, no phone numbers | all | **Pass** (grep) |

Not re-run in the third pass: the bulletin retry (office logic unchanged since the second pass) and the database rule tests (schema unchanged).

## Final pass (colour and cleanup), December 15

Commits 78cb232 to 3989811. Same preview host and remote browser.

| Test | Width | Result |
|---|---|---|
| Node tests | n/a | **18 of 18 pass** |
| Home with live forecast | 1440 | **Pass.** Today board: RSO 12–4 PM, shooting ends 4:06 PM, 64° drizzle; 7-day timetable |
| Home | 820 | **Pass.** Intro and today board side by side |
| Home | 500 | **Pass.** Board stacks; timetable rows in two lines |
| Phone menu | 500 | **Pass after a fix.** The header row lost height when the menu opened; fixed in 3989811. Escape closes the menu and focus stays on the button |
| Membership, range, contact | 1440 | **Pass** |
| Both feeds failing | 1440 | **Pass.** "Schedule unavailable"; "Forecast unavailable"; stop time still shown |
| Forecast timeout with a saved copy | 500 | **Pass.** Seen live: "Forecast offline. Last saved just now." |
| Office role limits | 1440 | **Pass.** Board can approve A-102; secretary can't |
| Bulletin preview | 1440 | **Pass.** 21 entries, 13 people, 6 email, 4 paper |
| No send links, no volunteer names, no phone numbers | all | **Pass** (grep) |

Not re-run in the final pass, because only styles and page text changed: the stale and empty schedule states, the office status change reaching the public pages, the bulletin retry and the database rule tests.

## Not verified

- **A full forecast outage with no saved copy:** tested only with `?weather=fail`. A real timeout with a saved copy was seen once in the second pass.
- **Real phones:** iPhone Safari and Android Chrome were not tested. Phone width was checked in desktop Chromium at 500 px, the smallest the test browser allows. 390 px was viewed only through `phone.html` frames.
- **Assistive technology:** screen reader output and a colour contrast audit.
- **A hosted Supabase project:** not created, by instruction. Unauthorized access was tested on local Postgres with stubbed auth only.
- **The club's actual calendar as a feed:** it would need the calendar owner's permission.
- **Unauthorized office access in the browser demo:** no real check exists there. Roles are a demo switch; the database rules are where access is enforced.
- **Opening a link with only `#bulletin` changed:** it does not switch tabs without a reload. Minor.
