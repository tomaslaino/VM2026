/* gravergrav.se/costarica – följ Tomas i läkar-VM (WMFC, Morell Cup) 2026.
   All data ligger i data/costarica.json och uppdateras för hand. */
(function () {
  "use strict";

  var DATA_URL = "../data/costarica.json";
  var TZ = "Europe/Stockholm";
  var view = document.getElementById("view");
  var D = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function team(code) { return (D.teams[code] || { name: code }); }
  function flag(code, cls) {
    var t = team(code);
    if (!t.flag) return '<span class="cr-flag cr-flag--txt ' + (cls || "") + '" aria-hidden="true">' + esc(code.slice(0, 2)) + "</span>";
    return '<img class="cr-flag ' + (cls || "") + '" src="https://flagcdn.com/' + t.flag + '.svg" alt="" loading="lazy">';
  }
  function played(m) { return m.hs != null && m.as != null; }
  function fmtDate(iso, opts) {
    return new Date(iso).toLocaleString("sv-SE", Object.assign({ timeZone: TZ }, opts));
  }
  function whenTxt(m) {
    if (!m.date) return "Tid ej klar";
    return fmtDate(m.date, { weekday: "short", day: "numeric", month: "short" }) + " · " +
      fmtDate(m.date, { hour: "2-digit", minute: "2-digit" }) + " sv. tid";
  }
  function isSwe(m) { return m.home === D.player.team || m.away === D.player.team; }

  /* ---------- Tabell ---------- */
  function standings(g) {
    var rows = {};
    D.groups[g].forEach(function (c) { rows[c] = { c: c, sp: 0, v: 0, o: 0, f: 0, gm: 0, im: 0, p: 0 }; });
    D.matches.forEach(function (m) {
      if (m.group !== g || !played(m) || !rows[m.home] || !rows[m.away]) return;
      var h = rows[m.home], a = rows[m.away];
      h.sp++; a.sp++; h.gm += m.hs; h.im += m.as; a.gm += m.as; a.im += m.hs;
      if (m.hs > m.as) { h.v++; a.f++; h.p += 3; }
      else if (m.hs < m.as) { a.v++; h.f++; a.p += 3; }
      else { h.o++; a.o++; h.p++; a.p++; }
    });
    return Object.keys(rows).map(function (k) { return rows[k]; }).sort(function (x, y) {
      return y.p - x.p || (y.gm - y.im) - (x.gm - x.im) || y.gm - x.gm || D.groups[g].indexOf(x.c) - D.groups[g].indexOf(y.c);
    });
  }
  function tableHtml(g, big) {
    var anyPlayed = D.matches.some(function (m) { return m.group === g && played(m); });
    var body = standings(g).map(function (r, i) {
      var me = r.c === D.player.team ? " is-me" : "";
      return '<tr class="' + me + '"><td class="pos">' + (anyPlayed ? i + 1 : "–") + '</td><td class="tm">' + flag(r.c) +
        "<span>" + esc(team(r.c).name) + "</span></td>" +
        (big ? "<td>" + r.sp + "</td><td>" + r.v + "</td><td>" + r.o + "</td><td>" + r.f + "</td>" : "") +
        '<td class="gd">' + (r.gm - r.im > 0 ? "+" : "") + (r.gm - r.im) + '</td><td class="pts">' + r.p + "</td></tr>";
    }).join("");
    return '<table class="cr-table' + (big ? " cr-table--big" : "") + '"><thead><tr><th></th><th class="tm">Lag</th>' +
      (big ? "<th>S</th><th>V</th><th>O</th><th>F</th>" : "") + "<th>+/-</th><th>P</th></tr></thead><tbody>" + body + "</tbody></table>";
  }

  /* ---------- Matcher ---------- */
  function matchHtml(m) {
    var done = played(m);
    var res = done ? '<span class="cr-score">' + m.hs + "–" + m.as + "</span>" : '<span class="cr-vs">–</span>';
    var outcome = "";
    if (done && isSwe(m)) {
      var swe = m.home === D.player.team ? m.hs : m.as, opp = m.home === D.player.team ? m.as : m.hs;
      outcome = swe > opp ? "win" : swe < opp ? "loss" : "draw";
    }
    var t = m.tomas ? '<div class="cr-tomas">' + esc(m.tomas) + "</div>" : "";
    return '<li class="cr-match ' + (outcome ? "is-" + outcome : "") + (done ? " is-done" : "") + '">' +
      '<div class="cr-when">' + esc(whenTxt(m)) + (m.venue ? " · " + esc(m.venue) : "") + "</div>" +
      '<div class="cr-line"><span class="side home">' + esc(team(m.home).name) + flag(m.home) + "</span>" + res +
      '<span class="side away">' + flag(m.away) + esc(team(m.away).name) + "</span></div>" + t + "</li>";
  }

  function nextMatch() {
    var now = Date.now();
    return D.matches.filter(function (m) { return isSwe(m) && !played(m) && m.date && new Date(m.date).getTime() > now - 2 * 3600e3; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); })[0] || null;
  }

  /* ---------- Hero ---------- */
  function heroHtml() {
    var nm = nextMatch();
    var next;
    if (nm) {
      var opp = nm.home === D.player.team ? nm.away : nm.home;
      next = '<div class="cr-next"><div class="cr-next-lbl">Nästa match</div>' +
        '<div class="cr-next-vs">' + flag("SWE", "lg") + '<span>Sverige – ' + esc(team(opp).name) + "</span>" + flag(opp, "lg") + "</div>" +
        '<div class="cr-next-when">' + esc(whenTxt(nm)) + '</div><div class="cr-countdown" data-t="' + esc(nm.date) + '"></div></div>';
    } else {
      next = '<div class="cr-next"><div class="cr-next-lbl">Nästa match</div><div class="cr-next-when">Schemat kommer så fort Tomas skickar det.</div></div>';
    }
    return '<section class="cr-hero">' +
      '<div class="cr-hero-txt"><div class="cr-kicker">' + esc(D.tournament.edition) + " · " + esc(D.tournament.cup) + "</div>" +
      '<h1 class="cr-title">Para<span>médicos</span></h1>' +
      '<p class="cr-lead">' + esc(D.player.name) + " och Sveriges läkarlandslag i VM för läkare. San José, Costa Rica, 12–19 december. " +
      "Vi följer det här så han kan fokusera på knäna.</p></div>" + next + "</section>";
  }

  /* ---------- Flöde ---------- */
  function feedHtml() {
    var items = (D.feed || []).slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    if (!items.length) return '<p class="cr-muted">Inga uppdateringar än.</p>';
    return '<ol class="cr-feed">' + items.map(function (p) {
      return '<li class="cr-post"><time>' + esc(fmtDate(p.date, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })) + "</time>" +
        "<h3>" + esc(p.title) + "</h3>" + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : "") +
        (p.text ? "<p>" + esc(p.text) + "</p>" : "") + "</li>";
    }).join("") + "</ol>";
  }

  function render() {
    var sweMatches = D.matches.filter(isSwe).sort(function (a, b) {
      if (!a.date) return 1; if (!b.date) return -1; return new Date(a.date) - new Date(b.date);
    });
    var others = Object.keys(D.groups).filter(function (g) { return g !== "D"; });
    view.innerHTML = heroHtml() +
      '<div class="cr-grid">' +
        '<section class="cr-card cr-card--main"><h2>Sveriges matcher</h2><ul class="cr-matches">' + sweMatches.map(matchHtml).join("") + "</ul></section>" +
        '<section class="cr-card"><h2>Grupp D</h2>' + tableHtml("D", true) + '<p class="cr-muted">' + esc(D.tournament.format) + "</p></section>" +
        '<section class="cr-card cr-card--feed"><h2>Senaste nytt</h2>' + feedHtml() + "</section>" +
      "</div>" +
      '<section class="cr-card cr-others"><h2>Övriga grupper · Morell Cup</h2><div class="cr-others-grid">' +
        others.map(function (g) { return '<div class="cr-grp"><h3>Grupp ' + g + "</h3>" + tableHtml(g, false) + "</div>"; }).join("") +
      "</div></section>";
    tick();
  }

  function tick() {
    var el = view.querySelector(".cr-countdown");
    if (!el) return;
    var ms = new Date(el.getAttribute("data-t")).getTime() - Date.now();
    if (ms <= 0) { el.textContent = "Pågår nu (eller borde göra det)"; return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    el.innerHTML = [[d, "d"], [h, "h"], [mi, "m"], [s, "s"]].map(function (x) {
      return '<span><b>' + String(x[0]).padStart(2, "0") + "</b>" + x[1] + "</span>";
    }).join("");
  }
  setInterval(tick, 1000);

  fetch(DATA_URL + "?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { D = d; render(); })
    .catch(function () { view.innerHTML = '<p class="cr-loading">Kunde inte ladda datan. Ladda om sidan.</p>'; });
})();
