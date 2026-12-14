/* gravergrav.se/costarica – följ Tomas i läkar-VM (WMFC, Morell Cup) 2026.
   All data ligger i data/costarica.json och uppdateras för hand.
   Två språk: svenska (sv) och rioplatensisk spanska (es, Uruguay). Byts via flaggorna i toppen. */
(function () {
  "use strict";

  var DATA_URL = "../data/costarica.json";
  var LANG_KEY = "cr26:lang";
  var view = document.getElementById("view");
  var D = null;

  var I18N = {
    sv: {
      locale: "sv-SE", tz: "Europe/Stockholm", tzLbl: "sv. tid",
      docTitle: "Paramédicos – Tomas i läkar-VM, Costa Rica 2026",
      brandSub: "Costa Rica 2026",
      lead: function (n) { return n + " och Sveriges läkarlandslag i VM för läkare. San José, Costa Rica, 12–19 december."; },
      next: "Nästa match", noSchedule: "Sveriges matchtider är inte publicerade. Gruppspelet pågår 15–22 svensk tid den 13–15 december.",
      schedTitle: "Veckan", rulesTitle: "Så funkar Morell Cup", venuesTitle: "Arenorna", factsTitle: "Bra att veta", srcLbl: "Källor", today: "Idag", rest: "Vilodag", localNote: "Tider i svensk tid. Costa Rica ligger 7 timmar efter.", showOthers: "Visa övriga grupper",
      live: "Pågår nu (eller borde göra det)", tbd: "Tid ej klar",
      sweMatches: "Sveriges matcher", group: "Grupp", others: "Övriga grupper · Morell Cup",
      news: "Senaste nytt", noNews: "Inga uppdateringar än.",
      team: "Lag", cols: ["S", "V", "O", "F"],
      
      foot: "World Medical Football Championships · Morell Cup · San José, Costa Rica, 12–19 december 2026 · Uppdateras för hand",
      loadErr: "Kunde inte ladda datan. Ladda om sidan.",
      langLbl: "Språk"
    },
    es: {
      locale: "es-UY", tz: "America/Montevideo", tzLbl: "hora de Uruguay",
      docTitle: "Paramédicos – Tomas en el Mundial de Médicos, Costa Rica 2026",
      brandSub: "Costa Rica 2026",
      lead: function (n) { return n + " y la selección sueca de médicos en el Mundial de Fútbol Médico. San José, Costa Rica, del 12 al 19 de diciembre."; },
      next: "Próximo partido", noSchedule: "Los horarios de Suecia no están publicados. La fase de grupos se juega de 11 a 18 (hora de Uruguay) del 13 al 15 de diciembre.",
      schedTitle: "La semana", rulesTitle: "Cómo es la Morell Cup", venuesTitle: "Las canchas", factsTitle: "Para saber", srcLbl: "Fuentes", today: "Hoy", rest: "Día libre", localNote: "Horarios en hora de Uruguay. Costa Rica está 3 horas atrás.", showOthers: "Ver los otros grupos",
      live: "Se está jugando (o debería)", tbd: "Horario a confirmar",
      sweMatches: "Partidos de Suecia", group: "Grupo", others: "Los otros grupos · Morell Cup",
      news: "Últimas novedades", noNews: "Todavía no hay novedades.",
      team: "Equipo", cols: ["PJ", "G", "E", "P"],
      
      foot: "World Medical Football Championships · Morell Cup · San José, Costa Rica, 12 al 19 de diciembre de 2026 · Se actualiza a mano",
      loadErr: "No se pudieron cargar los datos. Recargá la página.",
      langLbl: "Idioma"
    }
  };

  var lang = (function () {
    try { var s = localStorage.getItem(LANG_KEY); if (s === "sv" || s === "es") return s; } catch (e) {}
    return /^es\b/i.test(navigator.language || "") ? "es" : "sv";
  })();
  function T() { return I18N[lang]; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* Hämtar fältet på aktuellt språk: x_es för spanska, annars x (svenska). */
  function loc(obj, field) {
    if (!obj) return "";
    if (lang === "es" && obj[field + "_es"]) return obj[field + "_es"];
    return obj[field];
  }
  function team(code) { return (D.teams[code] || { name: code }); }
  function tname(code) { return loc(team(code), "name") || code; }
  function flag(code, cls) {
    var t = team(code);
    if (!t.flag) return '<span class="cr-flag cr-flag--txt ' + (cls || "") + '" aria-hidden="true">' + esc(code.slice(0, 2)) + "</span>";
    return '<img class="cr-flag ' + (cls || "") + '" src="https://flagcdn.com/' + t.flag + '.svg" alt="" loading="lazy">';
  }
  function played(m) { return m.hs != null && m.as != null; }
  function fmtDate(iso, opts) {
    return new Date(iso).toLocaleString(T().locale, Object.assign({ timeZone: T().tz }, opts));
  }
  function whenTxt(m) {
    if (!m.date) return m.day ? new Date(m.day + "T12:00:00-06:00").toLocaleDateString(T().locale, { weekday: "short", day: "numeric", month: "short", timeZone: "America/Costa_Rica" }) : T().tbd;
    return fmtDate(m.date, { weekday: "short", day: "numeric", month: "short" }) + " · " +
      fmtDate(m.date, { hour: "2-digit", minute: "2-digit" }) + " " + T().tzLbl;
  }
  function isSwe(m) { return m.home === D.player.team || m.away === D.player.team; }

  /* ---------- Språkväljare ---------- */
  function langSwitch() {
    var host = document.querySelector(".topbar-inner");
    var el = document.getElementById("crLang");
    if (!el) {
      el = document.createElement("div");
      el.id = "crLang"; el.className = "cr-lang"; el.setAttribute("role", "group");
      host.appendChild(el);
      el.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-lang]");
        if (!b || b.dataset.lang === lang) return;
        lang = b.dataset.lang;
        try { localStorage.setItem(LANG_KEY, lang); } catch (err) {}
        render();
      });
    }
    el.setAttribute("aria-label", T().langLbl);
    el.innerHTML = [["sv", "se", "Svenska"], ["es", "uy", "Español (Uruguay)"]].map(function (x) {
      return '<button type="button" data-lang="' + x[0] + '" class="' + (lang === x[0] ? "is-on" : "") + '" aria-pressed="' + (lang === x[0]) +
        '" title="' + x[2] + '"><img src="https://flagcdn.com/' + x[1] + '.svg" alt="' + x[2] + '"></button>';
    }).join("");
  }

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
    var c = T().cols;
    var body = standings(g).map(function (r, i) {
      var me = r.c === D.player.team ? " is-me" : "";
      return '<tr class="' + me + '"><td class="pos">' + (anyPlayed ? i + 1 : "–") + '</td><td class="tm">' + flag(r.c) +
        "<span>" + esc(tname(r.c)) + "</span></td>" +
        (big ? "<td>" + r.sp + "</td><td>" + r.v + "</td><td>" + r.o + "</td><td>" + r.f + "</td>" : "") +
        '<td class="gd">' + (r.gm - r.im > 0 ? "+" : "") + (r.gm - r.im) + '</td><td class="pts">' + r.p + "</td></tr>";
    }).join("");
    return '<table class="cr-table' + (big ? " cr-table--big" : "") + '"><thead><tr><th></th><th class="tm">' + T().team + "</th>" +
      (big ? "<th>" + c[0] + "</th><th>" + c[1] + "</th><th>" + c[2] + "</th><th>" + c[3] + "</th>" : "") +
      "<th>+/-</th><th>" + (lang === "es" ? "Pts" : "P") + "</th></tr></thead><tbody>" + body + "</tbody></table>";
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
    var tt = loc(m, "tomas");
    var t = tt ? '<div class="cr-tomas">' + esc(tt) + "</div>" : "";
    return '<li class="cr-match ' + (outcome ? "is-" + outcome : "") + (done ? " is-done" : "") + '">' +
      '<div class="cr-when">' + esc(whenTxt(m)) + (m.venue ? " · " + esc(loc(m, "venue")) : "") + "</div>" +
      '<div class="cr-line"><span class="side home">' + esc(tname(m.home)) + flag(m.home) + "</span>" + res +
      '<span class="side away">' + flag(m.away) + esc(tname(m.away)) + "</span></div>" + t + "</li>";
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
      next = '<div class="cr-next"><div class="cr-next-lbl">' + T().next + "</div>" +
        '<div class="cr-next-vs">' + flag(D.player.team, "lg") + "<span>" + esc(tname(D.player.team)) + " – " + esc(tname(opp)) + "</span>" + flag(opp, "lg") + "</div>" +
        '<div class="cr-next-when">' + esc(whenTxt(nm)) + '</div><div class="cr-countdown" data-t="' + esc(nm.date) + '"></div></div>';
    } else {
      next = '<div class="cr-next"><div class="cr-next-lbl">' + T().next + '</div><div class="cr-next-when">' + T().noSchedule + "</div></div>";
    }
    return '<section class="cr-hero">' +
      '<div class="cr-hero-txt"><div class="cr-kicker">' + esc(D.tournament.edition) + " · " + esc(D.tournament.cup) + "</div>" +
      '<h1 class="cr-title">Para<span>médicos</span></h1>' +
      '<p class="cr-lead">' + esc(T().lead(D.player.name)) + "</p></div>" + next + "</section>";
  }

  /* ---------- Flöde ---------- */
  function feedHtml() {
    var items = (D.feed || []).slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    if (!items.length) return '<p class="cr-muted">' + T().noNews + "</p>";
    return '<ol class="cr-feed">' + items.map(function (p) {
      var title = loc(p, "title"), text = loc(p, "text");
      return '<li class="cr-post"><time>' + esc(fmtDate(p.date, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })) + "</time>" +
        "<h3>" + esc(title) + "</h3>" + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : "") +
        (text ? "<p>" + esc(text) + "</p>" : "") + "</li>";
    }).join("") + "</ol>";
  }

  /* ---------- Veckan ---------- */
  function dayKey(iso) { return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "America/Costa_Rica" }); }
  function hm(iso) { return fmtDate(iso, { hour: "2-digit", minute: "2-digit" }); }
  function scheduleHtml() {
    var todayCR = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Costa_Rica" });
    return '<ol class="cr-week">' + (D.schedule || []).map(function (s) {
      var dt = new Date(s.day + "T12:00:00-06:00");
      var dname = dt.toLocaleDateString(T().locale, { weekday: "short", timeZone: "America/Costa_Rica" });
      var dnum = dt.toLocaleDateString(T().locale, { day: "numeric", month: "short", timeZone: "America/Costa_Rica" });
      var time = s.from ? hm(s.from) + (s.to ? "–" + hm(s.to) : "") : "";
      var cls = (s.day === todayCR ? " is-today" : "") + (s.rest ? " is-rest" : "") + (s.day < todayCR ? " is-past" : "");
      var note = loc(s, "note");
      return '<li class="cr-day' + cls + '"><div class="cr-day-d"><b>' + esc(dname) + "</b><span>" + esc(dnum) + "</span></div>" +
        '<div class="cr-day-b"><div class="cr-day-t">' + esc(loc(s, "title")) + (s.day === todayCR ? ' <em>' + T().today + "</em>" : "") + "</div>" +
        (time || note ? '<div class="cr-day-n">' + esc([time, note].filter(Boolean).join(" · ")) + "</div>" : "") + "</div></li>";
    }).join("") + '</ol><p class="cr-muted">' + T().localNote + "</p>";
  }
  function rulesHtml() {
    return '<ul class="cr-rules">' + (D.rules || []).map(function (r) {
      return '<li><span class="cr-ic" aria-hidden="true">' + r.k + "</span><div><b>" + esc(loc(r, "t")) + "</b><p>" + esc(loc(r, "d")) + "</p></div></li>";
    }).join("") + "</ul>";
  }
  function venuesHtml() {
    return '<ul class="cr-venues">' + (D.venues || []).map(function (v) {
      return "<li><b>" + esc(v.name) + '</b> <span class="cr-muted-i">' + esc(v.where) + "</span><p>" + esc(loc(v, "note")) + "</p></li>";
    }).join("") + "</ul>";
  }
  function factsHtml() {
    return '<div class="cr-facts">' + (D.facts || []).map(function (f) {
      return '<div class="cr-fact"><b>' + esc(loc(f, "t")) + "</b><p>" + esc(loc(f, "d")) + "</p></div>";
    }).join("") + "</div>";
  }
  function sourcesHtml() {
    return '<p class="cr-src">' + T().srcLbl + ": " + (D.sources || []).map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + "</a>";
    }).join(" · ") + "</p>";
  }

  function render() {
    document.documentElement.lang = lang === "es" ? "es-UY" : "sv";
    document.title = T().docTitle;
    var sub = document.querySelector(".brand-txt small"); if (sub) sub.textContent = T().brandSub;
    var foot = document.getElementById("crFoot"); if (foot) foot.textContent = T().foot;
    langSwitch();
    if (!D) return;

    var sweMatches = D.matches.filter(isSwe).sort(function (a, b) {
      if (!a.date) return 1; if (!b.date) return -1; return new Date(a.date) - new Date(b.date);
    });
    var others = Object.keys(D.groups).filter(function (g) { return g !== "D"; });
    view.innerHTML = heroHtml() +
      '<div class="cr-grid">' +
        '<section class="cr-card cr-card--main"><h2>' + T().sweMatches + '</h2><ul class="cr-matches">' + sweMatches.map(matchHtml).join("") + "</ul></section>" +
        '<section class="cr-card"><h2>' + T().group + " D</h2>" + tableHtml("D", true) + '<p class="cr-muted">' + esc(loc(D.tournament, "format")) + "</p></section>" +
        '<section class="cr-card"><h2>' + T().schedTitle + "</h2>" + scheduleHtml() + "</section>" +
        '<section class="cr-card"><h2>' + T().news + "</h2>" + feedHtml() + "</section>" +
        '<section class="cr-card cr-span"><h2>' + T().rulesTitle + "</h2>" + rulesHtml() + "</section>" +
        '<section class="cr-card"><h2>' + T().venuesTitle + "</h2>" + venuesHtml() + "</section>" +
        '<section class="cr-card"><h2>' + T().factsTitle + "</h2>" + factsHtml() + "</section>" +
      "</div>" +
      '<details class="cr-card cr-others"><summary><h2>' + T().others + '</h2></summary><div class="cr-others-grid">' +
        others.map(function (g) { return '<div class="cr-grp"><h3>' + T().group + " " + g + "</h3>" + tableHtml(g, false) + "</div>"; }).join("") +
      "</div></details>" + sourcesHtml();
    tick();
  }

  function tick() {
    var el = view.querySelector(".cr-countdown");
    if (!el) return;
    var ms = new Date(el.getAttribute("data-t")).getTime() - Date.now();
    if (ms <= 0) { el.textContent = T().live; return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    el.innerHTML = [[d, "d"], [h, "h"], [mi, "m"], [s, "s"]].map(function (x) {
      return "<span><b>" + String(x[0]).padStart(2, "0") + "</b>" + x[1] + "</span>";
    }).join("");
  }
  setInterval(tick, 1000);

  render();
  fetch(DATA_URL + "?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { D = d; render(); })
    .catch(function () { view.innerHTML = '<p class="cr-loading">' + esc(T().loadErr) + "</p>"; });
})();
