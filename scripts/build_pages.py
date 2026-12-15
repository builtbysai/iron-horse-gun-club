"""Writes the public pages from one shared header and footer.
Run from the repo root:  python3 scripts/build_pages.py
The output is plain static HTML; no build step is needed to serve it."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

NAV = [
    ("index.html", "Today"),
    ("membership.html", "Membership"),
    ("range.html", "Range rules & forms"),
    ("calendar.html", "RSO schedule"),
    ("about.html", "About & contact"),
]


def page(file, title, intro, body, scripts=("site",)):
    nav = "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in NAV)
    js = "\n".join(
        {
            "site": '<script src="data/club.js"></script>\n<script src="data/schedule-fixture.js"></script>\n<script src="assets/lib/sun.js"></script>\n<script src="assets/site.js"></script>',
        }[s]
        for s in scripts
    )
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title} · Iron Horse Gun &amp; Archery Club (review build)</title>
<link rel="icon" href="assets/img/logo-240.png">
<link rel="stylesheet" href="assets/club.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="demo-band" role="note"><div class="wrap">Review build for the club's board. Not the official site, and nothing here is live. The official site is <a href="https://ironhorsegunclub.com/">ironhorsegunclub.com</a>.</div></div>
<header class="masthead">
  <div class="wrap">
    <a class="emblem" href="index.html"><img src="assets/img/logo-240.png" width="64" height="54" alt="Iron Horse Gun and Archery Club emblem"></a>
    <a class="club" href="index.html"><b>Iron Horse</b><span>Gun &amp; Archery Club · Since 1947</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu">Menu</button>
    <nav id="site-menu" aria-label="Main"><ul>{nav}</ul></nav>
  </div>
</header>
<div class="page-head"><div class="wrap"><h1>{title}</h1>{f'<p>{intro}</p>' if intro else ''}</div></div>
<main id="main" class="wrap" tabindex="-1">
{body}
</main>
<footer class="site-foot">
  <div class="wrap">
    <div><h2>Iron Horse Gun &amp; Archery Club</h2><p>Private, members-only club. No public access.</p><p>2685 Garwood Rd, Sicklerville, NJ 08081<br><span class="muted">Physical address. No mail.</span></p></div>
    <div><h2>Mail and email</h2><p>PO Box 340, Blackwood, NJ 08012</p><p><span class="addr">IronHorseGunClub@gmail.com</span> <small>(the club's published address; this preview has no send links)</small></p></div>
    <div><h2>Club office</h2><p><a href="office/index.html">Office demo</a> (fictional records)</p><p><a href="https://membership.nra.org/recruiters/join/XI042384">Join the NRA through the club</a></p></div>
  </div>
</footer>
{js}
</body>
</html>
"""
    (ROOT / file).write_text(html)


page(
    "index.html",
    "Today at Iron Horse",
    "Private, members-only rifle, pistol, shotgun and archery ranges in Sicklerville, NJ.",
    """
<div data-review="r-access,r-years"></div>
<div class="cols">
  <section class="section" aria-labelledby="h-today">
    <h2 id="h-today">Today</h2>
    <div data-today><p>Loading today's schedule…</p></div>
    <p>Range access is for current members only, and only when a club-approved RSO is on duty.</p>
  </section>
  <section class="section" aria-labelledby="h-notices">
    <h2 id="h-notices">Notices</h2>
    <div data-notices></div>
  </section>
</div>
<section class="section" aria-labelledby="h-schedule">
  <h2 id="h-schedule">RSO schedule, next 7 days</h2>
  <div data-schedule data-days="7"><p>Loading schedule…</p></div>
  <p><a href="calendar.html">Full schedule</a></p>
</section>
<section class="section" aria-labelledby="h-weather">
  <h2 id="h-weather">Forecast and sunset</h2>
  <div data-weather><p>Loading forecast…</p></div>
</section>
<div class="cols">
  <section class="section" aria-labelledby="h-join">
    <h2 id="h-join">Membership</h2>
    <div data-membership></div>
  </section>
  <section class="section" aria-labelledby="h-hours">
    <h2 id="h-hours">Range hours</h2>
    <div data-fact="hours"></div>
  </section>
</div>
""",
)

page(
    "membership.html",
    "Membership",
    "One status, one set of steps. Some steps are on paper and in person on purpose.",
    """
<div data-review="r-waitlist,r-dues,r-gate"></div>
<section class="section" aria-labelledby="h-status">
  <h2 id="h-status">Membership status</h2>
  <div data-membership="long"></div>
</section>
<section class="section" aria-labelledby="h-steps">
  <h2 id="h-steps">How to apply</h2>
  <ol class="steps">
    <li><strong>Check that you qualify.</strong> At least 18 and a U.S. citizen, an NRA member (or applied), and a valid NJ Firearms ID card. Out-of-state applicants may use hunter education, a carry permit or another firearms ID.</li>
    <li><strong>Download the application</strong> from the club's <a href="https://ironhorsegunclub.com/membership-1">Membership page</a>. Fill it in with Adobe Acrobat Reader and sign it.</li>
    <li><strong>Email it</strong> to <span class="addr">IronHorseGunClub@gmail.com</span> <small>(the club's published address; this preview has no send links)</small> with the documents the application lists. <span class="flag">The club decides how ID copies are handled; see the note below.</span></li>
    <li><strong>Wait for the board's review.</strong> If approved, the club emails you to schedule orientation. If not approved, any payment is refunded.</li>
    <li><strong>Attend orientation in person.</strong> <span class="paper">In person</span> Bring the original application and documents so they can be checked, plus a check or cash for dues. <span class="paper">Check or cash</span></li>
    <li><strong>Sign the release and waiver.</strong> <span class="paper">Paper</span> Every member signs it. Guests sign the guest release before the firing line.</li>
  </ol>
  <p class="source">Steps from the club's Membership page and rule sheet 2026-2027 (v2), checked Dec 15, 2026.</p>
</section>
<div class="cols">
  <section class="section" aria-labelledby="h-dues">
    <h2 id="h-dues">Dues</h2>
    <div data-fact="dues"></div>
  </section>
  <section class="section" aria-labelledby="h-keep">
    <h2 id="h-keep">Keeping your membership</h2>
    <ul>
      <li>Keep your NRA membership current and show proof when you pay dues each year.</li>
      <li>Wear your photo ID badge at the range and sign in when you arrive.</li>
      <li>Tell the club if your email or mailing address changes, so notices reach you.</li>
      <li>Badges belong to the club. Return yours by mail to the PO Box if you leave.</li>
    </ul>
  </section>
</div>
<section class="section" aria-labelledby="h-paper">
  <h2 id="h-paper">Why some steps stay on paper</h2>
  <p>The club's application says originals are brought to orientation so signatures can be verified. Payment is by check or cash at orientation. This review build does not move either online, and does not store ID copies. Whether the club keeps that practice is the board's decision.</p>
</section>
""",
)

page(
    "range.html",
    "Range rules & forms",
    "A short guide. The full rule sheet is the authority.",
    """
<div data-review="r-access,r-forms"></div>
<section class="section" aria-labelledby="h-forms">
  <h2 id="h-forms">Forms</h2>
  <table class="facts"><tbody>
    <tr><th scope="row">Rule sheet 2026-2027 (v2)</th><td>Range rules, hours, dues, membership agreement and the member release and waiver. <a href="https://ironhorsegunclub.com/range-rules-%26-etiquette-1">Open on the club site</a></td></tr>
    <tr><th scope="row">Membership application (11-2024)</th><td>Fill in, sign and email. Bring originals to orientation. <a href="https://ironhorsegunclub.com/membership-1">Open on the club site</a></td></tr>
    <tr><th scope="row">Guest release and waiver</th><td>Every guest signs before the firing line. A parent or guardian signs for guests under 18. Returned with the sign-in book. <span class="paper">Paper</span> <a href="https://ironhorsegunclub.com/range-rules-%26-etiquette-1">Open on the club site</a></td></tr>
  </tbody></table>
  <p class="source">This build links to the club's own copies instead of keeping duplicates, so there is one version of each form.</p>
</section>
<div class="cols">
  <section class="section" aria-labelledby="h-access">
    <h2 id="h-access">Access and hours</h2>
    <ul>
      <li>Members only. No public access.</li>
      <li>Range access only when a club-approved RSO is on duty. Check the <a href="calendar.html">RSO schedule</a> before you go.</li>
      <li>Close the gate behind you. Do not lock it, and never leave it wide open.</li>
      <li>No shooting after dark. All shooting stops 30 minutes before sunset.</li>
    </ul>
    <div data-fact="hours"></div>
  </section>
  <section class="section" aria-labelledby="h-line">
    <h2 id="h-line">On the line</h2>
    <ul>
      <li>Wear your badge, sign in, and wear eye and ear protection.</li>
      <li>Anyone can call a cease fire. Everyone repeats it and stops.</li>
      <li>Red flag: hot. Green flag: cold, no handling.</li>
      <li>One guest at a time, sharing your port. You are responsible for your guest.</li>
      <li>Paper, cardboard or resealable targets on frames only. No steel or explosive targets.</li>
      <li>Two seconds between shots. 100-yard range is bench rest only.</li>
      <li>Archery range: no firearms, target or field points only.</li>
    </ul>
  </section>
</div>
<section class="section" aria-labelledby="h-emerg">
  <h2 id="h-emerg">In an emergency</h2>
  <p>Call a cease fire and secure all firearms. Call 911 if needed and send someone to the road to guide responders. The trauma and Stop the Bleed kits are in the metal box by the sign-in book. Notify the board and file an incident report if anyone is hurt.</p>
  <p class="source">Summary of the rule sheet 2026-2027 (v2). If anything here differs, the rule sheet wins.</p>
</section>
""",
)

page(
    "calendar.html",
    "RSO schedule",
    "When a club-approved RSO is listed, members may use the range.",
    """
<section class="section" aria-labelledby="h-cal">
  <h2 id="h-cal">Next 21 days</h2>
  <div data-schedule data-days="21"><p>Loading schedule…</p></div>
</section>
<section class="section" aria-labelledby="h-how">
  <h2 id="h-how">How this schedule works</h2>
  <ul>
    <li>RSOs are volunteers and can add or cancel shifts at short notice. Check again before you drive out.</li>
    <li>The club keeps its schedule in a Google calendar. In this review build the schedule is a labeled sample with volunteers' names removed.</li>
    <li>Stop-shooting times are 30 minutes before sunset, calculated for Sicklerville in Eastern Time.</li>
    <li>If the schedule can't load, this page says so. It never shows an empty schedule as if the range were open.</li>
  </ul>
  <p>The club's own calendar: <a href="https://ironhorsegunclub.com/calendar">ironhorsegunclub.com/calendar</a></p>
</section>
""",
)

page(
    "about.html",
    "About & contact",
    "",
    """
<div data-review="r-years"></div>
<section class="section" aria-labelledby="h-story">
  <h2 id="h-story">The club</h2>
  <p>Founded in 1947, Iron Horse Gun &amp; Archery Club is a private, volunteer-run club with rifle, pistol, shotgun and archery ranges in Sicklerville, Camden County, New Jersey. The ranges are mainly for individual shooting by members and their guests. The club is affiliated with the National Rifle Association, and NRA membership is required.</p>
</section>
<div class="cols">
  <section class="section" aria-labelledby="h-contact">
    <h2 id="h-contact">Contact</h2>
    <table class="facts"><tbody>
      <tr><th scope="row">Email (all correspondence)</th><td><span class="addr">IronHorseGunClub@gmail.com</span> <small>(the club's published address; this preview has no send links)</small></td></tr>
      <tr><th scope="row">Mail</th><td>PO Box 340, Blackwood, NJ 08012</td></tr>
      <tr><th scope="row">Range (no mail)</th><td>2685 Garwood Rd, Sicklerville, NJ 08081</td></tr>
    </tbody></table>
  </section>
  <section class="section" aria-labelledby="h-links">
    <h2 id="h-links">Elsewhere</h2>
    <ul>
      <li><a href="https://membership.nra.org/recruiters/join/XI042384">Join the NRA through the club</a> ($10 discount, per the rule sheet)</li>
      <li><a href="https://www.facebook.com/groups/1567274403518234/">Club Facebook group</a></li>
      <li>Friend of the club: <a href="https://www.pinevalleygunclub.com">Pine Valley Gun Club</a>, Berlin, NJ</li>
    </ul>
  </section>
</div>
""",
)
print("pages written")
