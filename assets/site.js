/* Public pages: membership status, notices, RSO schedule, forecast.
   Every feed shows where it came from, when it was last updated, and what
   happens when it fails. Nothing here is an official open/closed signal.

   Test switches (append to any page URL):
     ?weather=live|fixture|fail|stale     ?schedule=fixture|fail|stale|empty
     ?review=0  hides the owner review notes                                  */
(function () {
  "use strict";
  var C = window.IHClub;
  var TZ = C.place.tz;
  var params = new URLSearchParams(location.search);
  var STORE = "ih-demo-v1";
  var WCACHE = "ih-weather-cache-v1";

  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var demo = load(STORE, {});
  var membership = Object.assign({}, C.membership, demo.membership || {});
  var notices = C.notices.concat(demo.notices || []);

  // ---- time helpers (always the club's time zone, not the visitor's) ----
  function fmt(date, opts) { return new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: TZ }, opts)).format(date); }
  function ymd(date) { var p = fmt(date, { year: "numeric", month: "2-digit", day: "2-digit" }).split("/"); return p[2] + "-" + p[0] + "-" + p[1]; }
  function time(date) { return fmt(date, { hour: "numeric", minute: "2-digit" }); }
  function dayLabel(dstr, today) {
    var d = new Date(dstr + "T12:00:00Z");
    var lbl = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }).format(d);
    if (dstr === today) return "Today, " + lbl.split(", ").slice(1).join(", ");
    return lbl;
  }
  function addDays(dstr, n) { var d = new Date(dstr + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function hm(s) { var p = s.split(":"); var h = +p[0], m = p[1]; return (h % 12 || 12) + ":" + m + " " + (h < 12 ? "AM" : "PM"); }
  function ago(iso) {
    var mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + " min ago";
    var h = Math.round(mins / 60);
    if (h < 48) return h + " hr ago";
    return Math.round(h / 24) + " days ago";
  }
  function sunsetFor(dstr) { var p = dstr.split("-"); return window.IHSun.sunset(+p[0], +p[1], +p[2], C.place.lat, C.place.lon); }
  var TODAY = ymd(new Date());

  // ---- nav ----
  function nav() {
    var btn = $(".menu-toggle"); var menu = $("#site-menu");
    if (btn && menu) btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("open", !open);
    });
    if (btn && menu) document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
        btn.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); btn.focus();
      }
    });
    var here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("#site-menu a").forEach(function (a) {
      if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
    });
  }

  // ---- membership status (one source) ----
  function renderMembership() {
    document.querySelectorAll("[data-membership]").forEach(function (el) {
      var long = el.getAttribute("data-membership") === "long";
      var tone = membership.state === "accepting" ? "ok" : membership.state === "waitlist" ? "warn" : "stop";
      el.innerHTML =
        '<p class="status-line status-' + tone + '"><span class="status-dot" aria-hidden="true"></span><strong>' + esc(membership.label) + '</strong></p>' +
        '<p>' + esc(membership.nextStep) + '</p>' +
        (long ? "" : '<p><a class="btn" href="membership.html">' + (membership.state === "accepting" ? "How to apply" : "Membership details") + '</a></p>') +
        '<p class="source">Status from: ' + esc(membership.source) + ', ' + esc(membership.asOf) + '. ' +
        (membership.ownerConfirmed ? "Confirmed by the club." : '<span class="flag">Not yet confirmed by the club.</span>') + '</p>';
    });
  }

  // ---- notices ----
  function renderNotices() {
    var el = $("[data-notices]"); if (!el) return;
    var list = notices.filter(function (n) { return !n.date || n.date >= TODAY; })
      .sort(function (a, b) { return (a.date || "0") < (b.date || "0") ? -1 : 1; });
    if (!list.length) { el.innerHTML = '<p class="muted">No notices right now.</p>'; return; }
    el.innerHTML = '<ul class="notices">' + list.map(function (n) {
      return '<li class="notice notice-' + esc(n.kind) + '"><p class="notice-title">' + esc(n.title) + '</p>' +
        (n.body ? '<p>' + esc(n.body) + '</p>' : '') +
        '<p class="source">' + (n.demo ? '<span class="flag">Added in the office demo.</span> ' : 'From: ' + esc(n.source) + '. ') + '</p></li>';
    }).join("") + '</ul>';
  }

  // ---- schedule (fixture adapter) ----
  function loadSchedule() {
    var mode = params.get("schedule") || "fixture";
    return new Promise(function (resolve) {
      setTimeout(function () {
        if (mode === "fail") return resolve({ state: "error", error: "The schedule could not be loaded." });
        var F = window.IHScheduleFixture;
        var fetchedAt = mode === "stale" ? new Date(Date.now() - 3 * 86400000).toISOString() : new Date().toISOString();
        var items = [];
        if (mode !== "empty") {
          F.shifts.forEach(function (s) { items.push({ date: addDays(TODAY, s.dayOffset), start: s.start, end: s.end, title: s.title, kind: "shift" }); });
          F.closures.forEach(function (c) { items.push({ date: c.date, title: c.title, kind: "closure" }); });
        }
        resolve({ state: "ok", fixture: true, items: items, fetchedAt: fetchedAt, source: F.source });
      }, 150);
    });
  }

  function scheduleStateNote(res) {
    if (res.state === "error") return '<div class="feed-note feed-error" role="status"><strong>Schedule unavailable.</strong> ' + esc(res.error) + ' Check the <a href="' + C.official.calendar + '">club calendar</a> before you drive out. Without a schedule, assume no RSO is on duty.</div>';
    var stale = (Date.now() - new Date(res.fetchedAt).getTime()) > 36 * 3600000;
    var line = '<p class="source">' + esc(res.source) + ' Last updated ' + esc(ago(res.fetchedAt)) + ' (' + esc(fmt(new Date(res.fetchedAt), { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) + ').</p>';
    if (stale) line = '<div class="feed-note feed-warn" role="status"><strong>This schedule may be out of date.</strong> It was last updated ' + esc(ago(res.fetchedAt)) + '. RSOs can add or cancel shifts at short notice. Check the <a href="' + C.official.calendar + '">club calendar</a>.</div>' + line;
    return line;
  }

  function renderSchedule(res) {
    document.querySelectorAll("[data-schedule]").forEach(function (el) {
      var days = +(el.getAttribute("data-days") || 7);
      if (res.state === "error") { el.innerHTML = scheduleStateNote(res); return; }
      var end = addDays(TODAY, days - 1);
      var rows = [];
      for (var d = TODAY; d <= end; d = addDays(d, 1)) {
        var items = res.items.filter(function (i) { return i.date === d; });
        var closure = items.filter(function (i) { return i.kind === "closure"; })[0];
        var shifts = items.filter(function (i) { return i.kind === "shift"; });
        var stop = new Date(sunsetFor(d).getTime() - 30 * 60000);
        var body;
        if (closure) body = '<span class="tag tag-stop">' + esc(closure.title) + '</span>';
        else if (shifts.length) body = shifts.map(function (s) { return '<span class="tag tag-ok">' + esc(s.title) + '</span> ' + hm(s.start) + ' to ' + hm(s.end); }).join("<br>");
        else body = '<span class="muted">No RSO shift listed</span>';
        rows.push('<tr' + (d === TODAY ? ' class="is-today"' : '') + '><th scope="row">' + esc(dayLabel(d, TODAY)) + '</th><td>' + body + '</td><td class="nowrap">' + (closure ? "" : time(stop)) + '</td></tr>');
      }
      var empty = !res.items.some(function (i) { return i.date >= TODAY && i.date <= end; });
      el.innerHTML = scheduleStateNote(res) +
        (empty ? '<p class="feed-note feed-warn">No shifts are listed for the next ' + days + ' days. That usually means no RSO has signed up yet, not that the range is open.</p>' : '') +
        '<div class="table-wrap"><table class="schedule"><caption class="sr-only">RSO shifts and stop-shooting times</caption><thead><tr><th scope="col">Day</th><th scope="col">RSO on duty</th><th scope="col">Stop shooting</th></tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
    });
    var t = $("[data-today]");
    if (t) {
      if (res.state === "error") { t.innerHTML = '<p><strong>Schedule unavailable.</strong> Check the club calendar before you go.</p>'; return; }
      var todays = res.items.filter(function (i) { return i.date === TODAY; });
      var cl = todays.filter(function (i) { return i.kind === "closure"; })[0];
      var sh = todays.filter(function (i) { return i.kind === "shift"; });
      var stopT = time(new Date(sunsetFor(TODAY).getTime() - 30 * 60000));
      var pre = res.fixture ? '<p class="feed-note feed-warn"><strong>Sample schedule.</strong> These shifts are made up to show the layout.</p>' : '';
      var stale = (Date.now() - new Date(res.fetchedAt).getTime()) > 36 * 3600000;
      if (stale) pre += '<p class="feed-note feed-warn"><strong>Schedule may be out of date.</strong> Check the club calendar before you go.</p>';
      var html = pre + (cl ? '<p class="big">' + esc(cl.title) + '</p>'
        : sh.length ? '<p class="big">RSO listed ' + sh.map(function (s) { return hm(s.start) + " to " + hm(s.end); }).join(", ") + '</p>'
        : '<p class="big">No RSO shift listed today</p>');
      html += '<p>All shooting stops at <strong>' + stopT + '</strong> today (30 minutes before sunset).</p>';
      html += '<p class="source">From the schedule below. Not an official open or closed signal: RSOs are volunteers and can change shifts at short notice.</p>';
      t.innerHTML = html;
    }
  }

  // ---- weather (Open-Meteo, the source the club's own widget uses) ----
  var WMO = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 56: "Freezing drizzle", 57: "Freezing drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain", 66: "Freezing rain", 67: "Freezing rain", 71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains", 80: "Showers", 81: "Showers", 82: "Heavy showers", 85: "Snow showers", 86: "Snow showers", 95: "Thunderstorms", 96: "Thunderstorms, hail", 99: "Thunderstorms, hail" };

  function weatherUrl() {
    return "https://api.open-meteo.com/v1/forecast?latitude=" + C.place.lat + "&longitude=" + C.place.lon +
      "&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=" + encodeURIComponent(TZ) + "&forecast_days=7";
  }

  function fixtureWeather(fetchedAt) {
    var daily = { time: [], weather_code: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_probability_max: [], sunset: [] };
    var codes = [3, 2, 61, 1, 0, 3, 2];
    for (var i = 0; i < 7; i++) {
      var d = addDays(TODAY, i);
      daily.time.push(d); daily.weather_code.push(codes[i]);
      daily.temperature_2m_max.push(44 + i); daily.temperature_2m_min.push(31 + i);
      daily.precipitation_probability_max.push([10, 5, 70, 10, 0, 15, 20][i]);
      daily.sunset.push(null);
    }
    return { fixture: true, fetchedAt: fetchedAt, data: { current: { temperature_2m: 41, wind_speed_10m: 6, weather_code: 3 }, daily: daily } };
  }

  function fetchWithTimeout(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); reject(new Error("timed out")); }, ms);
      fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (r) {
        clearTimeout(timer);
        if (!r.ok) return reject(new Error("HTTP " + r.status));
        return r.json().then(resolve, reject);
      }, function (e) { clearTimeout(timer); reject(e); });
    });
  }

  function loadWeather() {
    var mode = params.get("weather") || "live";
    var cache = load(WCACHE, null);
    if (mode === "fixture") return Promise.resolve(Object.assign({ state: "ok" }, fixtureWeather(new Date().toISOString())));
    if (mode === "fail") return Promise.resolve({ state: "error", error: "Simulated failure (test switch)." });
    if (mode === "stale") return Promise.resolve(Object.assign({ state: "stale", error: "Simulated failure (test switch). Showing the last forecast saved on this device." }, fixtureWeather(new Date(Date.now() - 9 * 3600000).toISOString())));
    return fetchWithTimeout(weatherUrl(), 8000).then(function (data) {
      var res = { state: "ok", fetchedAt: new Date().toISOString(), data: data };
      save(WCACHE, { fetchedAt: res.fetchedAt, data: data });
      return res;
    }, function (err) {
      if (cache && cache.data && cache.data.daily && cache.data.daily.time[cache.data.daily.time.length - 1] >= TODAY)
        return { state: "stale", fetchedAt: cache.fetchedAt, data: cache.data, error: "The forecast service did not answer (" + err.message + "). Showing the last forecast saved on this device." };
      return { state: "error", error: "The forecast service did not answer (" + err.message + ")." };
    });
  }

  function renderWeather(res) {
    var el = $("[data-weather]"); if (!el) return;
    var src = '<a href="https://open-meteo.com/">Open-Meteo</a>';
    if (res.state === "error") {
      var rows = [];
      for (var i = 0; i < 7; i++) {
        var d = addDays(TODAY, i); var ss = sunsetFor(d);
        rows.push('<tr><th scope="row">' + esc(dayLabel(d, TODAY)) + '</th><td>' + time(ss) + '</td><td><strong>' + time(new Date(ss.getTime() - 30 * 60000)) + '</strong></td></tr>');
      }
      el.innerHTML = '<div class="feed-note feed-error" role="status"><strong>Forecast unavailable.</strong> ' + esc(res.error) + ' Sunset times below are calculated for Sicklerville, so the stop-shooting time is still right.</div>' +
        '<div class="table-wrap"><table class="weather"><thead><tr><th scope="col">Day</th><th scope="col">Sunset</th><th scope="col">Stop shooting</th></tr></thead><tbody>' + rows.join("") + '</tbody></table></div>' +
        '<p class="source">Sunset calculated on this page (NOAA formula, about a minute of error). Not an official open or closed signal.</p>';
      return;
    }
    var dd = res.data.daily, cur = res.data.current;
    var head = '';
    if (res.state === "stale") head = '<div class="feed-note feed-warn" role="status"><strong>This forecast may be out of date.</strong> ' + esc(res.error) + '</div>';
    if (res.fixture) head += '<p class="feed-note feed-warn"><strong>Sample forecast (fixture).</strong> Not real weather. Used for testing.</p>';
    var rows2 = dd.time.map(function (d, i) {
      var ss = dd.sunset[i] ? new Date(dd.sunset[i] + ":00" + offsetFor(d)) : sunsetFor(d);
      return '<tr' + (d === TODAY ? ' class="is-today"' : '') + '><th scope="row">' + esc(dayLabel(d, TODAY)) + '</th><td>' + esc(WMO[dd.weather_code[i]] || "—") + '</td><td class="nowrap">' + Math.round(dd.temperature_2m_max[i]) + '° / ' + Math.round(dd.temperature_2m_min[i]) + '°F</td><td>' + (dd.precipitation_probability_max[i] == null ? "—" : dd.precipitation_probability_max[i] + "%") + '</td><td class="nowrap">' + time(ss) + '</td><td class="nowrap"><strong>' + time(new Date(ss.getTime() - 30 * 60000)) + '</strong></td></tr>';
    });
    el.innerHTML = head +
      (cur ? '<p class="now">Now in ' + esc(C.place.label) + ': <strong>' + Math.round(cur.temperature_2m) + '°F</strong>, ' + esc(WMO[cur.weather_code] || "") + ', wind ' + Math.round(cur.wind_speed_10m) + ' mph</p>' : '') +
      '<div class="table-wrap"><table class="weather"><caption class="sr-only">Seven-day forecast with sunset and stop-shooting times</caption><thead><tr><th scope="col">Day</th><th scope="col">Sky</th><th scope="col">High / low</th><th scope="col">Rain</th><th scope="col">Sunset</th><th scope="col">Stop shooting</th></tr></thead><tbody>' + rows2.join("") + '</tbody></table></div>' +
      '<p class="source">Forecast: ' + src + ' for ' + esc(C.place.label) + ', times in Eastern Time. Last updated ' + esc(ago(res.fetchedAt)) + ' (' + esc(fmt(new Date(res.fetchedAt), { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) + '). A forecast is not an open or closed signal.</p>';
  }

  // Offset string for a local date in the club's zone, e.g. "-05:00".
  function offsetFor(dstr) {
    var probe = new Date(dstr + "T17:00:00Z");
    var local = new Date(probe.toLocaleString("en-US", { timeZone: TZ }));
    var utc = new Date(probe.toLocaleString("en-US", { timeZone: "UTC" }));
    var mins = Math.round((local - utc) / 60000);
    var sign = mins < 0 ? "-" : "+"; mins = Math.abs(mins);
    return sign + String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
  }

  // ---- owner review notes ----
  function renderReview() {
    var on = params.get("review") !== "0";
    document.documentElement.classList.toggle("review-on", on);
    var el = $("[data-review]"); if (!el || !on) return;
    var ids = (el.getAttribute("data-review") || "").split(",").filter(Boolean);
    var items = C.review.filter(function (r) { return !ids.length || ids.indexOf(r.id) >= 0; });
    el.innerHTML = '<details class="review" open><summary>For the club to confirm (' + items.length + ')</summary><ul>' +
      items.map(function (r) { return '<li><strong>' + esc(r.where) + ':</strong> ' + esc(r.text) + '</li>'; }).join("") + '</ul></details>';
  }

  // ---- fill simple facts ----
  function fill() {
    document.querySelectorAll("[data-fact]").forEach(function (el) {
      var k = el.getAttribute("data-fact");
      if (k === "hours") el.innerHTML = '<table class="facts"><tbody>' + C.hours.map(function (h) { return '<tr><th scope="row">' + esc(h.days) + '</th><td>' + esc(h.time) + '</td></tr>'; }).join("") + '<tr><th scope="row">Closed</th><td>' + esc(C.closedDays) + '</td></tr></tbody></table><p class="source">From: ' + esc(C.hoursSource) + '.</p>';
      if (k === "dues") el.innerHTML = '<table class="facts"><tbody>' + C.dues.map(function (d) { return '<tr><th scope="row">' + esc(d.item) + '</th><td>' + esc(d.amount) + '</td></tr>'; }).join("") + '</tbody></table><p class="source">From: ' + esc(C.duesSource) + '</p>';
    });
  }

  nav(); fill(); renderMembership(); renderNotices(); renderReview();
  if (document.querySelector("[data-schedule],[data-today]")) loadSchedule().then(renderSchedule);
  if (document.querySelector("[data-weather]")) loadWeather().then(renderWeather);

  window.IHSite = { loadWeather: loadWeather, loadSchedule: loadSchedule, offsetFor: offsetFor, TODAY: TODAY };
})();
