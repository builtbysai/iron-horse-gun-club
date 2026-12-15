# Iron Horse Gun & Archery Club: research map

Checked December 14 to 15, 2026, from public pages only. No sign-ins, no inbox, no member data.

Labels used below:

- **Observed**: seen on a public page, with the URL and date.
- **Inferred**: my reading of what I observed. It could be wrong.
- **Owner only**: only the club can say.

## 1. Public page inventory

| Page | URL | What it holds (observed Dec 15, 2026) |
|---|---|---|
| Home | https://ironhorsegunclub.com/ | Emblem and banner, "Proudly serving for 75 years!", weather box (Open-Meteo, Sicklerville NJ, Eastern Time) with sunset and stop-shooting time, a native list of RSO shifts, the line "Must have a valid NJ CCARE Carry permit to use the pistol range when no RSO is on duty" |
| Membership | https://ironhorsegunclub.com/membership-1 | Steps: fill in the PDF in Acrobat, email it to IronHorseGunClub@gmail.com, board review, orientation by email invitation, bring originals "for signature verification". Links to the application PDF and the rule sheet |
| Range Rules & Etiquette | https://ironhorsegunclub.com/range-rules-%26-etiquette-1 | Its own uploaded copies of the rule sheet, the application and the guest waiver |
| About Us | https://ironhorsegunclub.com/about-us-1 | Founded 1947, private, volunteer-run, contact details |
| Calendar | https://ironhorsegunclub.com/calendar | Google Calendar embed showing "Events from one or more calendars could not be shown here because you do not have the permission to view them." RSO shifts Dec 13 to 17, 20, 27, 30; Dec 25 "Holiday Range Closed" |
| Friends of Iron Horse | https://ironhorsegunclub.com/friends-of-iron-horse | Pine Valley Gun Club, Berlin NJ |
| Join the NRA | https://ironhorsegunclub.com/join-the-nra | Club recruiter link to membership.nra.org |
| Membership Wait List | https://ironhorsegunclub.com/membership-wait-list | **Page Not Found** (Dec 15, 2026) |

**Menu (observed):**

- Main menu: Home, MEMBERSHIP, Range Rules & Etiquette, ABOUT US.
- "More" menu: NRA join, CALENDAR, Friends of Iron Horse.

An About page copy dated September 30, 2026, seen earlier in this research, listed "Membership Wait List" and "Rules & Regs" in the menu. I could not open an archived copy of the wait list page itself, because the Wayback Machine is blocked from this workspace.

**Platform (inferred):**

- GoDaddy Website Builder / Airo, judging by the img1.wsimg.com assets and the page structure.
- Who holds the GoDaddy login is **owner only**.

### Linked forms and PDFs

| Document | Observed | Notes |
|---|---|---|
| Membership application (rev 11-2024) | Linked from Membership and Range Rules pages | Fillable PDF. No fees printed. Office-use block lists "Gate Card issued" |
| Rule sheet 2026-2027 (v2) | Linked from both pages | Hours, closed days, fees, requirements, RSO-only access, lock codes from the Lead RSO, contact by Gmail, Discord or Facebook. No print date. No wait list |
| Guest release and waiver | Range Rules page | Asks for date of birth, ID number, host member, badge number, RSO on duty |

The same PDFs are uploaded separately on two pages (observed). Two copies can drift (inferred).

### Public embeds

| Embed | Source | Who can update | Notes |
|---|---|---|---|
| Weather box (home) | Open-Meteo forecast for Sicklerville, NJ, Eastern Time (observed in the frame) | Whoever edits the GoDaddy site placed the frame. Who wrote the frame's code is **owner only**; I couldn't read its source | Shows "Loading…" first, then the forecast, sunset and a stop time 30 minutes earlier. No last-updated time. Doesn't say what happens if the forecast fails |
| Google Calendar (Calendar page) | A Google Calendar embed combining more than one calendar (inferred from the warning) | The calendar owner(s). **Owner only** | The permission warning shows to every visitor. One of the combined calendars is private or not shared publicly |
| RSO list (home) | Native GoDaddy events list | Site editor. It may be synced from the Google calendar (inferred) | Still showed Dec 14 after that day had passed (observed Dec 15) |

### Member and visitor paths

- **Visitor who wants to join:** Home → Membership → download PDF → Acrobat → email → wait for board → orientation in person with originals, check or cash.
- **Visitor with a guest:** no online path. The guest signs the paper waiver at the range.
- **Member checking whether to drive over:** Home → scroll to weather (about 1,400 px down at phone width) and RSO list (about 2,200 px down) → or Calendar page with the permission warning.
- **Member who wants to know about closures:** calendar, Facebook group or Discord (from the rule sheet). No notices section on the site (observed).

### Desktop and phone

Screenshots are in `docs/screenshots/original/`:

- `home-desktop-1440.png`
- `home-phone-500.png`
- `calendar-desktop-1440.png`

At 500 px wide the menu collapses. The useful information (weather and the RSO list) sits below a large banner and the history text.

## 2. Contradictions found on the club's own pages

| # | Topic | Source A | Source B | Decision in rebuild |
|---|---|---|---|---|
| 1 | Pistol range access | Home: carry permit lets you use the pistol range with no RSO | Rule sheet: access only when an RSO is on duty | **Confirm with owner.** Rebuild uses the rule sheet wording and flags it |
| 2 | Wait list vs. open | Sept 2026 menu had "Membership Wait List"; that page is now Not Found | Membership page invites applications | **Confirm with owner.** Rebuild shows one status, unconfirmed |
| 3 | Dues | Site search description: from $200 | Rule sheet: $225 | **Change** to $225, flagged |
| 4 | Years | "Proudly serving for 75 years" | Founded 1947 = 79 years | **Change** to "Since 1947" |
| 5 | Gate | Application: "Gate Card issued" | Rule sheet: lock codes from Lead RSO | **Confirm with owner.** Rebuild records neither |
| 6 | Calendar | RSO list on home page shows past days | Calendar embed shows a permission warning | **Change**: labeled schedule with a last-updated time and failure states |
| 7 | Forms | Two uploaded copies of each PDF | | **Change**: one link per form |

## 3. What the identity does for this audience

**Observed:**

- **Emblem:** gold triangle on black with the club name, gold #C2A21B.
- **Banner:** gold #DBB71E.
- **Type:** uppercase menu labels.
- **Wording:** plain and rule-focused ("Range Rules & Etiquette").

**Inferred:**

- The black and gold emblem is what members recognize on badges, the gate and Facebook. Keeping it signals that this is the same club, not a takeover.
- The rule-heavy wording tells visitors this is a safety-first, members-only range, which matters for the audience the board wants (and doesn't want).
- The uppercase menu and the "More" menu hide the calendar, which members probably use most.

| Element | Decision |
|---|---|
| Emblem | **Keep** as is. Owner to confirm the artwork may be reused |
| Black and gold | **Keep**, used for header, rules and status only |
| Plain, rule-first wording | **Keep**, and quote the rule sheet with its version |
| Menu | **Change** to Today, Membership, Range rules & forms, RSO schedule, About & contact |
| "75 years" | **Change** to "Since 1947" |
| Photos | **Confirm with owner.** No photos in the rebuild until the club supplies rights-cleared ones |

## 4. Calendar and weather, end to end

| | Weather | Calendar / RSO schedule |
|---|---|---|
| Data source | Open-Meteo forecast API (public, no key) for Sicklerville, NJ | Google Calendar (one or more calendars). Home list is GoDaddy's events widget |
| Who can update | Open-Meteo updates the forecast. Whoever edits the GoDaddy site controls the frame (owner only) | Calendar owners add shifts. Who that is: owner only |
| Public | Yes | Partly. At least one combined calendar isn't public (permission warning) |
| Time zone / place | Eastern Time, town of Sicklerville | Eastern Time (shifts shown in local time) |
| If stale | No last-updated time, so a stale forecast looks current | Home list kept showing a past day |
| If it fails | Stays on "Loading…" (inferred; couldn't force a failure on the live site) | Warning text, or an empty calendar that reads like "no shifts" |
| Official open/closed? | **No.** A forecast isn't a range status | **No.** RSOs are volunteers and can change shifts |

**What the rebuild does:**

- **Forecast:** calls Open-Meteo from the visitor's browser with an 8-second timeout. It keeps the last good forecast and shows "Last updated".
- **If the forecast fails:** sunset and stop-shooting times are calculated locally (NOAA formula), so the stop time never disappears.
- **Schedule:** a labeled sample (fixture). The club's calendar data was not reused.
- **Unavailable, stale and empty states:** each says what it means. For example, "No shifts are listed … not that the range is open".
- **Not a status signal:** neither the forecast nor the schedule is presented as an open or closed signal.

A public calendar embed is not an API key. Turning the club's calendar into a feed would need the calendar owner to publish an iCal link, or to approve read access. **Owner only.**

## 5. Comparable volunteer-run clubs (context only)

| Club | Source | What's useful |
|---|---|---|
| Southern Chester County Sportsmen's & Farmers' Association | https://sccsfa.wildapricot.org/join | Runs on Wild Apricot: online wait list (over a year), card payment, all communications by email. Shows the full-software route and its cost in volunteer setup |
| Somerset County Fish & Game Protective Association | https://scfgpa.wildapricot.org/faq | FID, training and a sponsor before joining. Also Wild Apricot |
| Pine Valley Gun Club (Iron Horse's listed friend) | https://ironhorsegunclub.com/friends-of-iron-horse | Open to the public, a different model from Iron Horse's members-only gate |

These are context, not templates. The rebuild is designed for Iron Horse's paper-first, volunteer process.

## 6. Owner-only items

These can't be settled from public pages:

1. Which access rule is current: RSO-only, or carry permit without an RSO.
2. Whether the club is accepting applications, keeping a wait list, or paused.
3. Who owns the Gmail account, the Google calendars, the GoDaddy site and the domain, and who has recovery access to each.
4. How bulk email is sent today, and where the roster lives (see `email-records-map.md`).
5. Why originals, signatures and payment happen in person. The application gives one reason ("signature verification"). I did not assume others.
6. Which records must be kept, and for how long. I found no legal or retention requirement on the club's pages, so the rebuild treats none as a constraint.
7. Gate card or lock code.
8. Permission to reuse the emblem and any photos.
