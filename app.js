/* Iron Horse Gun & Archery Club — public site.
   Black + gold, minimal. No frameworks, no accounts, no online apply flow.
   The club runs on paper, email, and in person: applications and payment
   happen at orientation. Cash or check only. */
(function(){
"use strict";
var DUES = { fee: 25, individual: 225, family: 325, july4: 100, responder: 25 };
var RB = "downloads/Iron-Horse-Rule-Book-2026-2027.pdf";
var APP = "downloads/Iron-Horse-Membership-Application.pdf";
var WAIVER = "downloads/Iron-Horse-Guest-Waiver.pdf";
var SAFETY = "downloads/Member-Firearm-Safety-Observation.pdf";
var NRA = "https://membership.nra.org/recruiters/join/XI042384";
var view = document.getElementById("view");

function duesTable(){
  return '<table>' +
    '<tr><th>Membership</th><th>Per year</th><th>Notes</th></tr>' +
    '<tr><td><b>Individual</b></td><td><b>$' + DUES.individual + '</b></td><td>Plus $' + DUES.fee + ' application fee for new members</td></tr>' +
    '<tr><td><b>Family</b></td><td><b>$' + DUES.family + '</b></td><td>Same address; each member applies and meets the same requirements</td></tr>' +
    '<tr><td>New member, after July 4</td><td>&minus;$' + DUES.july4 + '</td><td>New members only — no discount on renewals</td></tr>' +
    '<tr><td>Renewal — first responder / military / veteran</td><td>&minus;$' + DUES.responder + '</td><td>Active and retired; renewals only</td></tr>' +
  '</table>' +
  '<p class="small muted">Membership year: January 1 – December 31. If an application is not approved, payment is refunded. Pay by check or cash at orientation (new members) or to the membership chair (renewals).</p>';
}

function hoursTable(){
  return '<table>' +
    '<tr><th>Day</th><th>Hours</th></tr>' +
    '<tr><td>Monday to Saturday</td><td><strong>9:00 am to 30 minutes before sundown</strong></td></tr>' +
    '<tr><td>Sunday</td><td><strong>1:00 pm to 30 minutes before sundown</strong></td></tr>' +
    '<tr><td>Closed</td><td><strong>Easter, Thanksgiving, Christmas, Timber Creek High School graduation</strong></td></tr>' +
  '</table><p class="hint">No shooting after dark.</p>';
}

function calc(){
  var t = document.querySelector('input[name="mtype"]:checked');
  var w = document.querySelector('input[name="mwhen"]:checked');
  var el = document.getElementById("calc-out");
  if(!t || !w || !el) return;
  var base = t.value === "family" ? DUES.family : DUES.individual;
  var disc = w.value === "after" ? DUES.july4 : 0;
  var total = DUES.fee + base - disc;
  el.innerHTML = 'Amount due at orientation: <strong>$' + total + '</strong> (' +
    DUES.fee + ' application fee + ' + base + ' dues' +
    (disc ? ' &minus; ' + disc + ' after July 4' : '') + '). Bring check or cash.';
}

function home(){
  return '' +
  '<div class="hero"><div class="wrap grid">' +
    '<div>' +
      '<p class="kicker" style="color:var(--gold)">Private · Members-only · Est. 1947</p>' +
      '<h1>Iron Horse Gun &amp; <em>Archery</em> Club</h1>' +
      '<p class="lede">Private outdoor club in Sicklerville, Camden County. Rifle, pistol, shotgun, archery. Open only when a volunteer RSO is on duty. No public access.</p>' +
      '<div class="btn-row">' +
        '<a class="btn" href="#/join">Join the club</a>' +
        '<a class="btn ghost" href="#/ranges" style="background:transparent;color:#fff;border-color:#666">Ranges &amp; rules</a>' +
      '</div>' +
      '<p class="small" style="color:#9a978c">Range open to members only — an RSO must be on duty.</p>' +
    '</div>' +
    '<div class="badge-img"><img src="images/logo-900.png" alt="Iron Horse Gun and Archery Club badge — gold triangle with a locomotive" width="900" height="752"></div>' +
  '</div></div>' +

  '<section class="block"><div class="wrap">' +
    '<p class="kicker">The ranges</p>' +
    '<h2>Four disciplines, one outdoor range</h2>' +
    '<div class="cards">' +
      '<div class="card"><h3>Rifle</h3><p>25, 50 and 100-yard ranges. The 100-yard range is bench-rest shooting only.</p></div>' +
      '<div class="card"><h3>Pistol</h3><p>25-yard range. No holster draws without an NJ Permit to Carry or law-enforcement credentials.</p></div>' +
      '<div class="card"><h3>Shotgun</h3><p>Buckshot on the 25 and 50-yard ranges only.</p></div>' +
      '<div class="card"><h3>Archery</h3><p>Target and field points only. No firearms on the archery range.</p></div>' +
    '</div>' +
    '<p class="rule">Paper and cardboard targets only. No steel or explosive targets. Two seconds between shots. Red flag means the range is hot, green flag means cold.</p>' +
  '</div></section>' +

  '<section class="block"><div class="wrap"><div class="two-col">' +
    '<div><p class="kicker">Range hours</p><h2>When the range is open</h2>' + hoursTable() + '</div>' +
    '<div><p class="kicker">At the gate</p><h2>Coming to the range</h2>' +
    '<div class="notice"><p>Gate always closed. Wear your badge. Check in when you arrive and check out when you leave. One guest at a time, and the guest shoots from your port.</p></div>' +
    '<p><a class="btn ghost" href="#/ranges">Read the range rules</a></p></div>' +
  '</div></div></section>' +

  '<section class="block"><div class="wrap"><div class="two-col">' +
    '<div><p class="kicker">Dues</p><h2>Membership dues</h2>' + duesTable() +
    '<p><a href="#/join">How to join &rarr;</a></p></div>' +
    '<div><p class="kicker">Notices</p><h2>Club notices</h2>' +
    '<div class="notice"><h3>Range hours</h3><p>Monday to Saturday, 9:00 am to 30 minutes before sundown. Sunday, 1:00 pm to 30 minutes before sundown. No shooting after dark.</p><p class="small muted">Standing notice · Nov 27, 2026</p></div>' +
    '<div class="notice"><h3>Closed days</h3><p>The range is closed Easter, Thanksgiving, Christmas, and Timber Creek High School graduation. Other closures are posted here and emailed to members.</p><p class="small muted">Standing notice · Nov 27, 2026</p></div>' +
    '<p><a href="#/notices">View all notices &rarr;</a></p></div>' +
  '</div></div></section>';
}

function about(){
  return '<section class="block"><div class="wrap">' +
    '<p class="kicker">The club</p><h1>Iron Horse, since 1947</h1>' +
    '<p style="font-size:18px;max-width:56ch">Private, volunteer-run outdoor club in Sicklerville, Camden County. Rifle, pistol, shotgun, archery. Members only.</p>' +
    '<h3>The ranges</h3>' +
    '<p>Rifle at 25, 50, and 100 yards, pistol, shotgun, and archery. The 100-yard range is bench-rest only. The range is open only when a volunteer RSO is on duty.</p>' +
    '<h3>Board</h3>' +
    '<table><tr><th>Name</th><th>Phone</th></tr>' +
    '<tr><td><b>Dean</b></td><td><a href="tel:8565358622">856-535-8622</a></td></tr>' +
    '<tr><td><b>Bill</b></td><td><a href="tel:6099223212">609-922-3212</a></td></tr>' +
    '<tr><td><b>Brian</b></td><td><a href="tel:8564717229">856-471-7229</a></td></tr>' +
    '<tr><td><b>Mark</b> <span class="muted">— legal counsel</span></td><td><a href="tel:8568163360">856-816-3360</a></td></tr>' +
    '<tr><td><b>Sue</b></td><td><a href="tel:8563660516">856-366-0516</a></td></tr>' +
    '<tr><td><b>Joe</b></td><td><a href="tel:8565167958">856-516-7958</a></td></tr></table>' +
    '<h3>Training</h3>' +
    '<p><img class="training" src="images/shoot-safe-nj.jpg" alt="Shoot Safe NJ"></p>' +
    '<p>Shoot Safe NJ, Brian Nolder, <a href="tel:8564717229">856-471-7229</a>, <a href="mailto:Brian@ShootSafeNJ.com">Brian@ShootSafeNJ.com</a>. NRA Basic Pistol, USCCA, and NJ PTC/CCARE qualifications at the club.</p>' +
    '<p>NRA affiliated. US Law Shield discount code <strong>IronHorse1</strong>.</p>' +
    '<h3>Friends of Iron Horse</h3>' +
    '<p>Pine Valley Gun Club, Berlin, NJ, since 1937.</p>' +
    '<h3>Rule book</h3>' +
    '<p>The rule book 2026–2027 is the source for the hours, rules, and dues on this site.</p>' +
    '<p><a class="btn" href="' + RB + '">Rule book 2026–2027 (PDF)</a></p>' +
  '</div></section>';
}

function ranges(){
  return '<section class="block"><div class="wrap">' +
    '<p class="kicker">Ranges &amp; rules</p><h1>Ranges &amp; rules</h1>' +
    '<p style="font-size:18px;max-width:56ch">The rule book 2026–2027 is the full text. This page is a summary.</p>' +
    '<h3>Range hours</h3>' +
    '<p>Monday to Saturday, 9:00 am to 30 minutes before sundown. Sunday, 1:00 pm to 30 minutes before sundown. No shooting after dark. Closed Easter, Thanksgiving, Christmas, and Timber Creek High School graduation.</p>' +
    '<h3>The ranges</h3>' +
    '<ul class="plain">' +
    '<li><strong>Rifle</strong> — 25, 50, and 100 yards. 100-yard range is bench-rest only.</li>' +
    '<li><strong>Pistol</strong> — 25-yard range.</li>' +
    '<li><strong>Shotgun</strong> — Buckshot on the 25 and 50-yard ranges only, not the 100-yard range.</li>' +
    '<li><strong>Archery</strong> — Target and field points only. No firearms on the archery range. No pistol-style crossbows.</li></ul>' +
    '<h3>On the property</h3>' +
    '<ul class="plain">' +
    '<li>Gate always closed, not locked. The combination lock is for RSOs and authorized users only.</li>' +
    '<li>Wear your photo ID badge. Check in when you arrive and check out when you leave.</li>' +
    '<li>One guest at a time. The guest shares your port, checks in and out, and fills out a guest pass and guest waiver.</li>' +
    '<li>No guests under 12 unless the board approves or an instructor supervises.</li>' +
    '<li>Firearms unloaded arriving and leaving, except law enforcement and NJ Permit to Carry holders.</li></ul>' +
    '<h3>On the line</h3>' +
    '<ul class="plain">' +
    '<li>Muzzle in a safe direction. Finger off the trigger until ready to shoot. Two seconds between shots.</li>' +
    '<li>Red flag means the range is hot, green flag means cold. No handling firearms while anyone is downrange.</li>' +
    '<li>Paper and cardboard targets only. No steel or explosive targets. No .50 BMG, no automatics, no binary or forced-reset triggers, no steel-core, armor-piercing, tracer, or incendiary ammunition.</li>' +
    '<li>No holster draws without a NJ Permit to Carry or law-enforcement credentials.</li>' +
    '<li>No one under 21 shoots a handgun unsupervised by someone over 21. Under 15 only with RSO approval.</li></ul>' +
    '<h3>Full text</h3>' +
    '<p><a class="btn" href="' + RB + '">Rule book 2026–2027 (PDF)</a></p>' +
  '</div></section>';
}

function join(){
  return '<section class="block"><div class="wrap">' +
    '<p class="kicker">Join</p><h1>How to join</h1>' +
    '<p style="font-size:18px;max-width:56ch">Membership is open to adults who are US citizens, hold a NJ Firearms ID card, and are NRA members or applying to be. The membership year runs January 1 to December 31.</p>' +
    '<h3>The steps</h3>' +
    '<ol class="steps-list">' +
    '<li><strong>Download the application below</strong> and fill it out.</li>' +
    '<li><strong>The board reviews the application.</strong></li>' +
    '<li><strong>If approved, the club emails an orientation date.</strong></li>' +
    '<li><strong>Come to orientation.</strong> Bring the original application and documents, with check or cash.</li>' +
    '<li><strong>After orientation and the safety observation,</strong> the board issues your badge, armband, and gate card.</li></ol>' +
    '<h3>What you need</h3>' +
    '<ul class="plain">' +
    '<li>18 or older, US citizen.</li>' +
    '<li>NRA member, or applying. Join through the club at a $10 discount: <a href="' + NRA + '">membership.nra.org/recruiters/join/XI042384</a>.</li>' +
    '<li>Valid NJ Firearms ID card, or an out-of-state hunter education card, carry permit, or firearms ID card.</li>' +
    '<li>Driver&rsquo;s license or government ID.</li>' +
    '<li>Copies of your NJ Firearms ID card, driver&rsquo;s license, and NRA card, plus a 1 inch by 1.25 inch color photo.</li></ul>' +
    '<h3>Dues</h3>' + duesTable() +
    '<div class="calc"><h3>What you owe at orientation</h3>' +
    '<div class="radio-row"><label><input type="radio" name="mtype" value="individual" checked> Individual</label>' +
    '<label><input type="radio" name="mtype" value="family"> Family</label></div>' +
    '<div class="radio-row"><label><input type="radio" name="mwhen" value="before" checked> Joining before July 4</label>' +
    '<label><input type="radio" name="mwhen" value="after"> Joining after July 4</label></div>' +
    '<div class="notice out"><p id="calc-out" style="margin:0">Amount due at orientation: <strong>$250</strong> (25 application fee + 225 dues). Bring check or cash.</p></div></div>' +
    '<h3>Application</h3>' +
    '<p>Download the forms, fill them out, and bring the originals to orientation with check or cash. Payment is collected in person with the paperwork and refunded if the application is not approved.</p>' +
    '<div class="btn-row">' +
    '<a class="btn" href="' + APP + '">Membership application (PDF)</a>' +
    '<a class="btn ghost" href="' + WAIVER + '">Guest waiver (PDF)</a>' +
    '<a class="btn ghost" href="' + SAFETY + '">Firearm safety observation (PDF)</a>' +
    '<a class="btn ghost" href="' + RB + '">Rule book 2026–2027 (PDF)</a></div>' +
    '<p class="small muted">Questions? Email <a href="mailto:IronHorseGunClub@gmail.com">IronHorseGunClub@gmail.com</a> or call Dean at <a href="tel:8565358622">856-535-8622</a>.</p>' +
  '</div></section>';
}

function notices(){
  return '<section class="block"><div class="wrap">' +
    '<p class="kicker">Notices</p><h1>Club notices</h1>' +
    '<p style="font-size:18px;max-width:56ch">Hours, closures, and announcements from the club.</p>' +
    '<div class="notice"><h3>Range hours</h3><p>Monday to Saturday, 9:00 am to 30 minutes before sundown. Sunday, 1:00 pm to 30 minutes before sundown. No shooting after dark.</p><p class="small muted">Standing notice · Nov 27, 2026</p></div>' +
    '<div class="notice"><h3>Closed days</h3><p>The range is closed Easter, Thanksgiving, Christmas, and Timber Creek High School graduation. Other closures are posted here and emailed to members.</p><p class="small muted">Standing notice · Nov 27, 2026</p></div>' +
  '</div></section>';
}

var routes = { "": home, "about": about, "ranges": ranges, "join": join, "notices": notices };
var titles = {
  "": "Iron Horse Gun & Archery Club — Sicklerville, NJ",
  "about": "The club — Iron Horse Gun & Archery Club",
  "ranges": "Ranges & rules — Iron Horse Gun & Archery Club",
  "join": "Join — Iron Horse Gun & Archery Club",
  "notices": "Notices — Iron Horse Gun & Archery Club"
};

function render(){
  var r = (location.hash || "#/").replace(/^#\/?/, "");
  var fn = routes[r] || routes[""];
  view.innerHTML = fn();
  document.title = titles[r] || titles[""];
  var nav = document.getElementById("nav");
  nav.querySelectorAll("a").forEach(function(a){
    if(a.getAttribute("data-route") === r) a.classList.add("active");
    else a.classList.remove("active");
  });
  nav.classList.remove("open");
  var btn = document.getElementById("menu-btn");
  if(btn) btn.setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
}

document.getElementById("menu-btn").addEventListener("click", function(){
  var nav = document.getElementById("nav");
  var open = nav.classList.toggle("open");
  this.setAttribute("aria-expanded", String(open));
});
document.addEventListener("change", function(e){
  if(e.target.name === "mtype" || e.target.name === "mwhen") calc();
});
window.addEventListener("hashchange", render);
render();
})();
