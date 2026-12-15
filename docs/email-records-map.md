# Email and records map

The owner's main concern is mass email and distribution lists. This map separates what is public, what I infer, and what only the club can tell us. I didn't open any inbox, list, or member record.

## What is known from public pages (observed Dec 15, 2026)

- **Club email:** the one published address is IronHorseGunClub@gmail.com. It appears on the Membership page, the About page and the rule sheet.
- **Applications:** arrive as PDF attachments to that address.
- **Other channels:** the rule sheet also names Discord and a Facebook group.
- **No sign-up:** the site has no email sign-up form and no list manager.

## What I infer, and why it is only a guess

- **Bulletins probably go out from that Gmail account.** It's the only address the club publishes. This may be wrong: a board member could send from a personal account.
- **If bulletins are sent from a normal Gmail account, Google's limits apply:**
  - Google's help page (support.google.com/mail/answer/22839, checked 2026-12-14) says sending is limited past 500 messages a day, or 500 recipients on one message. Sending comes back within 1 to 24 hours.
  - Google suggests a Google Group for large lists.
  - A roster near or above 500, or several sends in one day, would explain "some members never got it".
  - **This is not verified.**
- **Google's sender guidelines** (support.google.com/a/answer/81126):
  - Every sender needs SPF or DKIM and a spam rate below 0.3%.
  - Senders of more than 5,000 a day also need DMARC and one-click unsubscribe.
  - A gmail.com address can't publish its own DMARC. That matters only if the club moves to its own domain.

I have not invented a root cause. Any of these could be it: the daily limit, an outdated contact group, duplicates across lists, people silently filtered to spam, or bounces nobody saw.

## The map, with unknowns marked

| Question | What we know | What would settle it (owner only) |
|---|---|---|
| Where does the roster come from? | Applications arrive by email. Payment and originals at orientation | Which file or contact group is the list, and who updates it after orientation |
| Who owns the list? | Unknown | Name of the person, and whether one copy exists or several |
| Who can send? | Unknown | Which accounts can send "to all members" |
| How do lists overlap? | Unknown | Whether RSOs, families and renewals are separate groups that get combined in Bcc |
| Who needs paper? | The club keeps a PO Box (observed). Some members may have no email (inferred for a long-running club) | A count of members who get mailed notices |
| Bounces | Unknown | Who reads the bounce messages in the Gmail inbox |
| Opt-outs | No opt-out offered on the site | Whether members ask to stop getting updates, and how that's recorded |
| Retries | Unknown | Whether failed sends are resent by hand, and whether anyone got two copies |

## The two pieces of evidence I'd ask for first

1. **One failed bulletin, anonymized.** Show the sending account, where the recipient list came from, roughly how many recipients, and what happened (Gmail error, bounces, complaints, members saying they never got it).
2. **One walkthrough of an application.** Follow it from the email arriving to the member being added to the list. Show who touches it and where the person's details end up.

Those two will show whether the problem is sending limits, list quality, or process.

## Required notices vs. optional updates

| | Required member notice | Optional update |
|---|---|---|
| Examples | Closures, rule changes, dues, meetings that need notice | Events, work days, news |
| Who gets it | Every current member | Current members who haven't opted out |
| No working email | Paper copy by mail | Left out, with the reason recorded |
| Opt-out | Not offered (inferred; the club decides) | Honored |
| Who decides which kind a message is | Board (owner only) | Secretary |

The office demo builds this split into the send step:

- It joins any chosen lists and merges people who appear more than once into one recipient.
- Lapsed members and pending applicants are left out, each with a reason.
- Paper copies are listed for required notices.
- Each address is sent once. A retry only resends deferred messages, and anything with a final result is skipped.

## What stays offline pending an owner decision

| Record | Where it stays | What a system would note |
|---|---|---|
| Copies of firearms ID, driver's license, NRA card | Club mailbox today. Board decides how long | "Seen", by whom, when. Never the number or image |
| Signed application and member waiver | Paper originals, checked at orientation | "Original checked" yes or no |
| Guest releases and sign-in book | Paper, at the range | Nothing |
| Dues (check or cash) | Treasurer's records | "Payment recorded" yes or no |
| Gate lock codes and badge numbers | Lead RSO and membership chair | Nothing |
| Incident reports | Board | Nothing |
| Contact details and mail preference | Proposed contact register | Name, email, email status, paper preference, opt-out |

**Retention:** I found no legal or retention requirement on the club's public pages, so none is treated as a constraint. If the board names one, it should be checked against the actual rule before it shapes the system.

## Software options, after the evidence

- **Stay in Gmail, add a Google Group per audience.** $0. Fixes the 500-recipient wall only if that is the cause. No paper list, no record of exclusions.
- **A small contact register (Supabase or similar) plus a sending service.** The schema in `supabase/` and its tests show:
  - role-scoped access
  - an append-only audit log
  - one copy per address
  - final results that can't be changed
  - It needs a volunteer owner and a paid plan for backups (see HANDOFF.md).
- **Full club-management software (Wild Apricot and similar), as comparable clubs use.** It covers dues, wait lists and email in one place. Monthly cost and a larger change for members.

I'd pick between these only after the two pieces of evidence above.
