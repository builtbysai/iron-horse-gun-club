"""Writes the public pages from one shared header and footer.
Run from the repo root:  python3 scripts/build_pages.py
The output is plain static HTML; no build step is needed to serve it."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

NAV = [
    ("range.html", "Range"),
    ("calendar.html", "Schedule"),
    ("membership.html", "Membership"),
    ("about.html", "Contact"),
]

FORMS = "https://ironhorsegunclub.com/range-rules-%26-etiquette-1"
MEMBERSHIP = "https://ironhorsegunclub.com/membership-1"


def page(file, title, body, review=""):
    nav = "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in NAV)
    slot = f'<div class="review-slot"><div class="wrap" data-review="{review}"></div></div>' if review else ""
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#f5f0e6">
<title>{title} · Iron Horse Gun &amp; Archery Club (review build)</title>
<link rel="icon" href="assets/img/logo-240.png">
<link rel="preload" href="assets/fonts/ih-serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/ih-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="band" role="note"><div class="wrap"><span>Review build. Not the club's official site.</span><span>Official site: <a href="https://ironhorsegunclub.com/">ironhorsegunclub.com</a></span></div></div>
<header class="top">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="assets/img/logo-240.png" width="58" height="49" alt=""><span>Iron Horse<small>Gun &amp; Archery Club · Sicklerville, NJ</small></span></a>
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
    <div class="brandline"><img src="assets/img/logo-240.png" width="64" height="54" alt=""><span>Iron Horse Gun &amp; Archery Club<small>Private and volunteer-run since 1947.</small></span></div>
    <div><b>Range</b><p>2685 Garwood Rd<br>Sicklerville, NJ 08081</p><p>No mail at the range.</p></div>
    <div><b>Mail</b><p>PO Box 340<br>Blackwood, NJ 08012</p><p>IronHorseGunClub@gmail.com</p></div>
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


def head(kicker, h1, lede="", extra=""):
    lede = f'<p class="lede">{lede}</p>' if lede else ""
    return f'<section class="head"><div class="wrap"><p class="kicker">{kicker}</p><h1>{h1}</h1>{lede}{extra}</div></section>'


page(
    "index.html",
    "Home",
    """
<section class="head">
  <div class="wrap intro">
    <div>
      <p class="kicker">Sicklerville, New Jersey</p>
      <h1>A members&rsquo; range in Sicklerville since 1947.</h1>
      <p class="lede">Rifle, pistol, shotgun and archery ranges, run by volunteers. Members shoot while a club range safety officer is on duty.</p>
      <p class="go"><a href="range.html">Hours and range rules</a><a href="membership.html">How to join</a><a href="range.html#guests">Bringing a guest</a></p>
    </div>
    <div class="board" aria-labelledby="h-today">
      <div class="board-head"><h2 id="h-today" data-today-date>Today</h2><span>At the range</span></div>
      <dl>
        <div class="row"><dt>RSO on duty</dt><dd data-today-rso><span class="dim">Loading</span></dd></div>
        <div class="row"><dt>Shooting ends</dt><dd data-stop-time>&nbsp;</dd></div>
        <div class="row"><dt>Weather</dt><dd data-wx-now><span class="dim">Loading</span></dd></div>
      </dl>
      <p class="meta" data-feed-meta></p>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap split">
    <div>
      <div class="sec-head"><h2 id="h-week">This week</h2><a href="calendar.html">Three-week schedule</a></div>
      <div data-week><p class="dim">Loading the schedule</p></div>
    </div>
    <aside class="stack">
      <div class="mbox" data-join aria-labelledby="h-join"></div>
      <div><div class="sec-head"><h2 id="h-notices">Notices</h2></div><div data-notices></div></div>
    </aside>
  </div>
</section>
""",
    review="r-access,r-years",
)

page(
    "membership.html",
    "Membership",
    head("Membership", "Joining Iron Horse",
         "Apply by email and the board reviews it. The last two steps happen at the range, in person.",
         '<div data-membership="long"></div>')
    + f"""
<section class="section">
  <div class="wrap split">
    <div>
      <div class="sec-head"><h2 id="h-steps">How to join</h2></div>
      <ol class="steps">
        <li><h3>Check you qualify</h3><p>See the list on this page. Bring proof of each to orientation.</p></li>
        <li><h3>Fill in the application</h3><p>Download it from the club, complete it and sign it.</p></li>
        <li><h3>Email it to the club</h3><p>Send it with the documents it asks for, to IronHorseGunClub@gmail.com.</p></li>
        <li><h3>Board review</h3><p>Once the board approves you, the club emails you an orientation date.</p></li>
        <li><h3>Orientation <span class="tag">In person</span></h3><p>Bring your original documents, and your dues by check or cash.</p></li>
        <li><h3>Sign the waiver <span class="tag">On paper</span></h3><p>Every member signs the club&rsquo;s release.</p></li>
      </ol>
    </div>
    <aside class="side">
      <h2 id="h-who">Who can join</h2>
      <ul class="ticks">
        <li>18 or older</li>
        <li>U.S. citizen</li>
        <li>NRA member</li>
        <li>NJ Firearms ID, or your state&rsquo;s equivalent</li>
      </ul>
      <h2 id="h-dues">Dues</h2>
      <table class="money">
        <tr><th scope="row">Membership, per year</th><td>$225</td></tr>
        <tr><th scope="row">Family, same address</th><td>$325</td></tr>
        <tr><th scope="row">Application fee</th><td>$25</td></tr>
      </table>
      <p class="fine">The year runs January to December. New members joining after July 4 pay $100 less. First responders, military and veterans pay $25 less to renew.</p>
      <p><a class="btn" href="{MEMBERSHIP}">Application on the club site</a></p>
    </aside>
  </div>
</section>
""",
    review="r-waitlist,r-dues,r-gate",
)

page(
    "range.html",
    "Range",
    head("The range", "Before you drive out",
         "2685 Garwood Road, Sicklerville. Members only, and only while a club range safety officer is on duty.")
    + f"""
<section class="section">
  <div class="wrap split">
    <div class="stack">
      <div>
        <div class="sec-head"><h2 id="h-hours">Hours</h2><a href="calendar.html">RSO schedule</a></div>
        <table class="money">
          <tr><th scope="row">Monday to Saturday</th><td>9 AM</td></tr>
          <tr><th scope="row">Sunday</th><td>1 PM</td></tr>
          <tr><th scope="row">Shooting ends</th><td>30 min before sunset</td></tr>
        </table>
        <p class="fine">Closed Easter, Thanksgiving, Christmas and Timber Creek High School graduation day.</p>
      </div>
      <div>
        <div class="sec-head"><h2 id="h-rules">On the line</h2></div>
        <ul class="rules">
          <li>Wear your badge and sign in.</li>
          <li>Eye and ear protection on.</li>
          <li>Anyone can call cease fire.</li>
          <li>Red flag: the line is hot. Green flag: cold.</li>
          <li>Paper or cardboard targets on frames. No steel.</li>
          <li>Two seconds between shots.</li>
          <li>Close the gate behind you. Never lock it.</li>
        </ul>
      </div>
      <div id="guests">
        <div class="sec-head"><h2 id="h-guests">Bringing a guest</h2></div>
        <p>Members may bring one guest, who shares the member&rsquo;s port. Your guest signs the guest release on paper before going to the line.</p>
      </div>
    </div>
    <aside class="stack">
      <div>
        <div class="sec-head"><h2 id="h-forms">Forms</h2></div>
        <ul class="forms">
          <li><a href="{FORMS}"><span>Rule sheet 2026&ndash;2027</span><small>Rules, hours, dues and the member waiver</small></a></li>
          <li><a href="{MEMBERSHIP}"><span>Membership application</span><small>Sign it, email it, bring originals to orientation</small></a></li>
          <li><a href="{FORMS}"><span>Guest release</span><small>Signed on paper at the range</small></a></li>
        </ul>
      </div>
      <div class="sos" aria-labelledby="h-sos">
        <h2 id="h-sos">In an emergency</h2>
        <ol>
          <li>Call cease fire. Secure all firearms.</li>
          <li>Call 911. Send someone to the road.</li>
          <li>Trauma kit: metal box by the sign-in book.</li>
          <li>Tell the board and file an incident report.</li>
        </ol>
      </div>
    </aside>
  </div>
</section>
""",
    review="r-access,r-forms",
)

page(
    "calendar.html",
    "Schedule",
    head("Schedule", "RSO schedule",
         "Members shoot only while an RSO is on duty. Shooting ends 30 minutes before sunset.")
    + """
<section class="section">
  <div class="wrap">
    <h2 id="h-cal" class="sr-only">Next three weeks</h2>
    <div data-schedule data-days="21"><p class="dim">Loading the schedule</p></div>
  </div>
</section>
""",
)

page(
    "about.html",
    "Contact",
    head("Contact", "Getting in touch",
         "Iron Horse is a private club, run by volunteers and affiliated with the NRA. Nobody receives mail at the range, so write to the PO box.")
    + """
<section class="section">
  <div class="wrap">
    <div class="cards3">
      <div><h3>Email</h3><p>IronHorseGunClub@gmail.com</p></div>
      <div><h3>Mail</h3><p>PO Box 340<br>Blackwood, NJ 08012</p></div>
      <div><h3>The range (no mail)</h3><p>2685 Garwood Rd<br>Sicklerville, NJ 08081</p></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap split">
    <div>
      <div class="sec-head"><h2 id="h-links">Elsewhere</h2></div>
      <ul class="forms">
        <li><a href="https://membership.nra.org/recruiters/join/XI042384"><span>Join the NRA through the club</span><small>$10 off</small></a></li>
        <li><a href="https://www.facebook.com/groups/1567274403518234/"><span>Club Facebook group</span></a></li>
        <li><a href="https://www.pinevalleygunclub.com"><span>Pine Valley Gun Club</span><small>Friend of the club, Berlin, NJ</small></a></li>
      </ul>
    </div>
  </div>
</section>
""",
    review="r-years",
)
print("pages written")
