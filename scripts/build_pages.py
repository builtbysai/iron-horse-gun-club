"""Writes the public pages from one shared header and footer.
Run from the repo root:  python3 scripts/build_pages.py
The output is plain static HTML; no build step is needed to serve it."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

NAV = [
    ("index.html", "Today"),
    ("membership.html", "Join"),
    ("range.html", "Range"),
    ("calendar.html", "Schedule"),
    ("about.html", "Contact"),
]

FORMS = "https://ironhorsegunclub.com/range-rules-%26-etiquette-1"
MEMBERSHIP = "https://ironhorsegunclub.com/membership-1"

# Target rings, drawn from the headlamp in the club emblem.
RINGS = (
    '<svg class="rings" viewBox="0 0 800 800" aria-hidden="true">'
    + "".join(f'<circle cx="400" cy="400" r="{r}" stroke-width="{w}"/>' for r, w in
              [(390, 2), (320, 2), (250, 2), (180, 26), (110, 2), (46, 40)])
    + "</svg>"
)


def page(file, title, body, review=""):
    nav = "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in NAV)
    slot = f'<div class="review-slot"><div class="wrap" data-review="{review}"></div></div>' if review else ""
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0c0c0b">
<title>{title} · Iron Horse Gun &amp; Archery Club (review build)</title>
<link rel="icon" href="assets/img/logo-240.png">
<link rel="preload" href="assets/fonts/BarlowCondensed-ExtraBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="band" role="note"><div class="wrap"><span>Review build · Not the official site</span><span><a href="https://ironhorsegunclub.com/">ironhorsegunclub.com</a></span></div></div>
<header class="top">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="assets/img/logo-240.png" width="48" height="40" alt=""><b>Iron Horse</b></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu">Menu</button>
    <nav id="site-menu" aria-label="Main"><ul>{nav}</ul></nav>
  </div>
</header>
<main id="main" tabindex="-1">
{slot}
{body}
</main>
<footer class="foot">
  <div class="wrap">
    <div><img src="assets/img/logo-240.png" width="68" height="57" alt="Iron Horse Gun and Archery Club"><p>Since 1947.<br>Private. Members only.</p></div>
    <div><b>Range</b><p>2685 Garwood Rd<br>Sicklerville, NJ 08081</p><p>No mail at the range.</p></div>
    <div><b>Mail</b><p>PO Box 340<br>Blackwood, NJ 08012</p><p><span class="addr">IronHorseGunClub@gmail.com</span></p></div>
    <div><b>Links</b><p><a href="https://membership.nra.org/recruiters/join/XI042384">Join the NRA</a></p><p><a href="https://www.facebook.com/groups/1567274403518234/">Facebook group</a></p><p><a href="office/index.html">Office demo</a></p></div>
  </div>
</footer>
<script src="data/club.js"></script>
<script src="data/schedule-fixture.js"></script>
<script src="assets/lib/sun.js"></script>
<script src="assets/site.js"></script>
</body>
</html>
"""
    (ROOT / file).write_text(html)


def hero(h1, extra=""):
    return f'<section class="page-hero">{RINGS}<div class="wrap">{h1}{extra}</div></section>'


page(
    "index.html",
    "Today",
    f"""
<section class="hero">
  {RINGS}
  <div class="wrap">
    <div>
      <img class="hero-mark" src="assets/img/logo-240.png" width="104" height="87" alt="">
      <p class="eyebrow">Sicklerville, NJ · Since 1947</p>
      <h1>Iron Horse <span>Gun &amp; Archery</span></h1>
      <p class="lede">Rifle · Pistol · Shotgun · Archery</p>
    </div>
    <div class="today" aria-labelledby="h-today">
      <div class="today-head"><h2 id="h-today" class="today-date" data-today-date>Today</h2><span data-today-rso></span></div>
      <p class="stop-label">Last shot today</p>
      <p class="stop-time" data-stop-time>&nbsp;</p>
      <div class="today-row"><div class="wx-now" data-wx-now><span class="dim">Loading forecast</span></div></div>
      <p class="meta" data-feed-meta></p>
    </div>
  </div>
</section>
<section class="block" aria-labelledby="h-week">
  <div class="wrap">
    <div class="block-head"><h2 id="h-week">This week</h2><a class="more" href="calendar.html">Full schedule</a></div>
    <div data-week><p class="dim">Loading…</p></div>
  </div>
</section>
<section class="block join" aria-labelledby="h-join">
  <div class="wrap" data-join></div>
</section>
<section class="block" aria-labelledby="h-notices">
  <div class="wrap">
    <div class="block-head"><h2 id="h-notices">Notices</h2></div>
    <div data-notices></div>
  </div>
</section>
""",
    review="r-access,r-years",
)

page(
    "membership.html",
    "Join",
    hero('<p class="eyebrow">Membership</p><h1>Join <span>Iron Horse</span></h1>',
         '<div data-membership="long"></div>')
    + f"""
<section class="block" aria-labelledby="h-steps">
  <div class="wrap">
    <div class="block-head"><h2 id="h-steps">Six steps</h2><a class="more" href="{MEMBERSHIP}">Application</a></div>
    <ol class="tiles">
      <li class="tile"><span class="num">01</span><h3>Qualify</h3><p>18+, U.S. citizen, NRA member, NJ Firearms ID or out-of-state equivalent.</p></li>
      <li class="tile"><span class="num">02</span><h3>Fill in</h3><p>Download the application. Complete and sign it.</p></li>
      <li class="tile"><span class="num">03</span><h3>Email it</h3><p>Send it with the documents it lists.</p></li>
      <li class="tile"><span class="num">04</span><h3>Board review</h3><p>Once approved, the club emails you an orientation date.</p></li>
      <li class="tile tile-inperson"><span class="tag tag-gold">In person</span><span class="num">05</span><h3>Orientation</h3><p>Bring the originals, and dues by check or cash.</p></li>
      <li class="tile tile-inperson"><span class="tag tag-gold">On paper</span><span class="num">06</span><h3>Sign the waiver</h3><p>Every member signs the release.</p></li>
    </ol>
  </div>
</section>
<section class="block" aria-labelledby="h-dues">
  <div class="wrap">
    <div class="block-head"><h2 id="h-dues">Dues</h2></div>
    <div class="figs">
      <div class="fig"><b>$225</b><span>Per member, per year</span></div>
      <div class="fig"><b>$325</b><span>Family, same address</span></div>
      <div class="fig"><b>$25</b><span>Application fee</span></div>
    </div>
    <p class="fine">New members joining after July 4 save $100. First responders, military and veterans save $25 on renewal. The year runs January to December.</p>
  </div>
</section>
""",
    review="r-waitlist,r-dues,r-gate",
)

page(
    "range.html",
    "Range",
    hero('<p class="eyebrow">The range</p><h1>Know <span>before you go</span></h1>')
    + f"""
<section class="block" aria-labelledby="h-hours">
  <div class="wrap">
    <div class="block-head"><h2 id="h-hours">Hours</h2><a class="more" href="calendar.html">RSO schedule</a></div>
    <div class="hours">
      <div class="fig"><b>9 AM</b><span>Monday to Saturday</span></div>
      <div class="fig"><b>1 PM</b><span>Sunday</span></div>
      <div class="fig"><b>30 min</b><span>Last shot before sunset</span></div>
    </div>
    <p class="fine">Open to members only, and only while a club RSO is on duty. Closed Easter, Thanksgiving, Christmas and Timber Creek High School graduation day.</p>
  </div>
</section>
<section class="block" aria-labelledby="h-rules">
  <div class="wrap two">
    <div>
      <h2 id="h-rules">On the line</h2>
      <ul class="list">
        <li>Badge on. Sign in. Eyes and ears.</li>
        <li>Anyone can call cease fire.</li>
        <li>Red flag hot. Green flag cold.</li>
        <li>One guest, sharing your port.</li>
        <li>Paper or cardboard targets on frames. No steel.</li>
        <li>Two seconds between shots.</li>
        <li>Close the gate. Never lock it.</li>
      </ul>
    </div>
    <div>
      <h2 id="h-forms">Forms</h2>
      <ul class="links">
        <li><a href="{FORMS}"><span>Rule sheet 2026–2027<small>Rules, hours, dues and the member waiver</small></span></a></li>
        <li><a href="{MEMBERSHIP}"><span>Membership application<small>Sign, email, bring originals to orientation</small></span></a></li>
        <li><a href="{FORMS}"><span>Guest release<small>Signed on paper before the firing line</small></span></a></li>
      </ul>
    </div>
  </div>
</section>
<section class="block sos" aria-labelledby="h-sos">
  <div class="wrap">
    <h2 id="h-sos">Emergency</h2>
    <ol>
      <li>Call cease fire. Secure all firearms.</li>
      <li>Call 911. Send someone to the road.</li>
      <li>Trauma kit: metal box by the sign-in book.</li>
      <li>Tell the board. File an incident report.</li>
    </ol>
  </div>
</section>
""",
    review="r-access,r-forms",
)

page(
    "calendar.html",
    "Schedule",
    hero('<p class="eyebrow">RSO schedule</p><h1>Next <span>three weeks</span></h1>',
         '<p class="sub">Members shoot only while an RSO is on duty.</p>')
    + """
<section class="block" aria-labelledby="h-cal">
  <div class="wrap">
    <h2 id="h-cal" class="sr-only">Next 21 days</h2>
    <div data-schedule data-days="21"><p class="dim">Loading…</p></div>
  </div>
</section>
""",
)

page(
    "about.html",
    "Contact",
    hero('<p class="eyebrow">Since 1947</p><h1>Iron Horse <span>Gun &amp; Archery Club</span></h1>',
         '<p class="sub">Private and volunteer-run, with rifle, pistol, shotgun and archery ranges in Camden County. NRA affiliated.</p>')
    + """
<section class="block" aria-labelledby="h-contact">
  <div class="wrap">
    <div class="block-head"><h2 id="h-contact">Contact</h2></div>
    <div class="contact">
      <div class="tile"><p class="eyebrow">Email</p><p><span class="addr">IronHorseGunClub@gmail.com</span></p></div>
      <div class="tile"><p class="eyebrow">Mail</p><p>PO Box 340<br>Blackwood, NJ 08012</p></div>
      <div class="tile"><p class="eyebrow">Range · no mail</p><p>2685 Garwood Rd<br>Sicklerville, NJ 08081</p></div>
    </div>
  </div>
</section>
<section class="block" aria-labelledby="h-links">
  <div class="wrap">
    <div class="block-head"><h2 id="h-links">Elsewhere</h2></div>
    <ul class="links">
      <li><a href="https://membership.nra.org/recruiters/join/XI042384"><span>Join the NRA through the club<small>$10 off</small></span></a></li>
      <li><a href="https://www.facebook.com/groups/1567274403518234/"><span>Club Facebook group</span></a></li>
      <li><a href="https://www.pinevalleygunclub.com"><span>Pine Valley Gun Club<small>Friend of the club · Berlin, NJ</small></span></a></li>
    </ul>
  </div>
</section>
""",
    review="r-years",
)
print("pages written")
