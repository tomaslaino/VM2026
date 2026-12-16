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
      schedTitle: "Veckan", scorersTitle: "Skytteliga", pressTitle: "I medierna", statM: "matcher", statG: "mål", statPer: "per match", statR: "röda kort", noGoals: "Inga mål rapporterade än.", goalsLbl: "mål", liveLbl: "Resultat hämtas automatiskt från turneringen · senast", rulesTitle: "Så funkar Morell Cup", venuesTitle: "Arenorna", factsTitle: "Bra att veta", srcLbl: "Källor", today: "Idag", rest: "Vilodag", localNote: "Tider i svensk tid. Costa Rica ligger 7 timmar efter.", showOthers: "Visa övriga grupper",
      live: "Pågår nu (eller borde göra det)", tbd: "Tid ej klar",
      sweMatches: "Sveriges matcher", group: "Grupp", others: "Övriga grupper · Morell Cup",
      news: "Senaste nytt", noNews: "Inga uppdateringar än.",
      team: "Lag", cols: ["S", "V", "O", "F"],
      
      foot: "World Medical Football Championships · Morell Cup · San José, Costa Rica, 12–19 december 2026 · Uppdateras för hand",
      loadErr: "Kunde inte ladda datan. Ladda om sidan.",
      langLbl: "Språk",
      koTitle: "Slutspelet · Morell Cup", koMain: "Om titeln", koPlaces: "Plats ", koQF: "Kvartsfinal", koSF: "Semifinal", koF: "Final", koTbd: "Obestämt",
      koNote: "Bara gruppsegrarna och de två bästa grupptvåorna spelar om titeln. Övriga lag spelar om plats 9–16 och 17–24. Oavgjort avgörs direkt på straffar. Semifinalernas lottning publiceras efter kvartsfinalerna.",
      koPens: "straffar", numTitle: "Turneringen i siffror"
    },
    es: {
      locale: "es-UY", tz: "America/Montevideo", tzLbl: "hora de Uruguay",
      docTitle: "Paramédicos – Tomas en el Mundial de Médicos, Costa Rica 2026",
      brandSub: "Costa Rica 2026",
      lead: function (n) { return n + " y la selección sueca de médicos en el Mundial de Fútbol Médico. San José, Costa Rica, del 12 al 19 de diciembre."; },
      next: "Próximo partido", noSchedule: "Los horarios de Suecia no están publicados. La fase de grupos se juega de 11 a 18 (hora de Uruguay) del 13 al 15 de diciembre.",
      schedTitle: "La semana", scorersTitle: "Goleadores", pressTitle: "En los medios", statM: "partidos", statG: "goles", statPer: "por partido", statR: "rojas", noGoals: "Todavía no hay goles reportados.", goalsLbl: "goles", liveLbl: "Resultados automáticos del torneo · última vez", rulesTitle: "Cómo es la Morell Cup", venuesTitle: "Las canchas", factsTitle: "Para saber", srcLbl: "Fuentes", today: "Hoy", rest: "Día libre", localNote: "Horarios en hora de Uruguay. Costa Rica está 3 horas atrás.", showOthers: "Ver los otros grupos",
      live: "Se está jugando (o debería)", tbd: "Horario a confirmar",
      sweMatches: "Partidos de Suecia", group: "Grupo", others: "Los otros grupos · Morell Cup",
      news: "Últimas novedades", noNews: "Todavía no hay novedades.",
      team: "Equipo", cols: ["PJ", "G", "E", "P"],
      
      foot: "World Medical Football Championships · Morell Cup · San José, Costa Rica, 12 al 19 de diciembre de 2026 · Se actualiza a mano",
      loadErr: "No se pudieron cargar los datos. Recargá la página.",
      langLbl: "Idioma",
      koTitle: "Fase final · Morell Cup", koMain: "Por el título", koPlaces: "Puestos ", koQF: "Cuartos", koSF: "Semifinal", koF: "Final", koTbd: "A definir",
      koNote: "Solo los ganadores de grupo y los dos mejores segundos juegan por el título. El resto juega por los puestos 9–16 y 17–24. Si empatan, penales directo. Los cruces de semifinales se publican después de los cuartos.",
      koPens: "penales", numTitle: "El torneo en números"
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
    if (code === "CAT") return '<span class="cr-flag cr-flag--cat ' + (cls || "") + '" aria-hidden="true"></span>';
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
    var t = eventsHtml(m) + (tt ? '<div class="cr-tomas">' + esc(tt) + "</div>" : "");
    return '<li class="cr-match ' + (outcome ? "is-" + outcome : "") + (done ? " is-done" : "") + '">' +
      (koInfo(m) ? '<div class="cr-stage">' + esc(stageLbl(m)) + "</div>" : "") +
      '<div class="cr-when">' + esc(whenTxt(m)) + (m.venue ? " · " + esc(loc(m, "venue")) : "") + "</div>" +
      '<div class="cr-line"><span class="side home">' + esc(tname(m.home)) + flag(m.home) + "</span>" + res +
      '<span class="side away">' + flag(m.away) + esc(tname(m.away)) + "</span></div>" + t + "</li>";
  }

  /* Målskyttar och kort ur den officiella datan, per lag. */
  function eventsHtml(m) {
    if (!m.events || !m.events.length) return "";
    function side(code) {
      var byPlayer = {}, order = [];
      m.events.filter(function (e) { return e.team === code; }).forEach(function (e) {
        var key = e.type + "|" + e.player;
        if (!byPlayer[key]) { byPlayer[key] = { type: e.type, player: e.player, mins: [] }; order.push(key); }
        byPlayer[key].mins.push(e.min + "'");
      });
      return order.map(function (k) {
        var x = byPlayer[k];
        var ic = x.type === "goal" ? "⚽" : x.type === "own_goal" ? "⚽ (s.m.)" : x.type === "red" ? "🟥" : "🟨";
        return '<span class="ev ev-' + x.type + '">' + ic + " " + esc(x.player) + " " + x.mins.join(", ") + "</span>";
      }).join("");
    }
    return '<div class="cr-events"><div class="home">' + side(m.home) + '</div><div class="away">' + side(m.away) + "</div></div>";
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
  /* ---------- Automatiska matchinlägg för Sveriges matcher ----------
     Skapas ur den officiella datan när en svensk match är rapporterad. Ett handskrivet
     inlägg med samma "match"-nyckel (t.ex. "CHI-SWE") ersätter det automatiska. */
  function pairKey(a, b) { return [a, b].sort().join("-"); }
  function scorersTxt(m, code) {
    var by = {}, order = [];
    (m.events || []).forEach(function (e) {
      var own = e.type === "own_goal";
      var forTeam = own ? (e.team === m.home ? m.away : m.home) : e.team;
      if ((e.type !== "goal" && !own) || forTeam !== code) return;
      var name = e.player + (own ? (lang === "es" ? " (en contra)" : " (självmål)") : "");
      if (!by[name]) { by[name] = []; order.push(name); }
      by[name].push(e.min + "'");
    });
    return order.map(function (n) { return n + " (" + by[n].join(", ") + ")"; }).join(", ");
  }
  function autoPosts() {
    var me = D.player.team, es = lang === "es";
    var manual = {};
    (D.feed || []).forEach(function (f) { if (f.match) manual[f.match] = true; });
    var mine = D.matches.filter(function (m) { return isSwe(m) && played(m); })
      .sort(function (a, b) { return new Date(a.date || a.day) - new Date(b.date || b.day); });
    var latest = mine.length ? mine[mine.length - 1] : null;
    return mine.filter(function (m) { return !manual[pairKey(m.home, m.away)]; }).map(function (m) {
      var opp = m.home === me ? m.away : m.home;
      var gs = m.home === me ? m.hs : m.as, ga = m.home === me ? m.as : m.hs;
      var score = tname(m.home) + "–" + tname(m.away) + " " + m.hs + "–" + m.as;
      var title = gs > ga ? (es ? "Victoria ante " : "Seger mot ") : gs < ga ? (es ? "Derrota ante " : "Förlust mot ") : (es ? "Empate con " : "Oavgjort mot ");
      if (koInfo(m) && gs === ga) title = (es ? "Penales ante " : "Straffar mot ");
      title += tname(opp) + ": " + gs + "–" + ga;
      if (koInfo(m)) title = stageLbl(m) + ". " + title;
      var parts = [];
      var sw = scorersTxt(m, me), op = scorersTxt(m, opp);
      parts.push(score + ".");
      if (sw) parts.push((es ? "Goles de Suecia: " : "Sveriges mål: ") + sw + ".");
      if (op) parts.push((es ? "Goles de " : "Mål för ") + tname(opp) + ": " + op + ".");
      var reds = (m.events || []).filter(function (e) { return e.type === "red"; });
      reds.forEach(function (e) { parts.push((es ? "Roja para " : "Rött kort för ") + e.player + " (" + tname(e.team) + ", " + e.min + "')."); });
      if (!m.group && m === latest) {
        var nk = nextMatch();
        if (nk) parts.push((es ? "Próximo: " : "Nästa: ") + tname(nk.home) + "–" + tname(nk.away) + ", " + whenTxt(nk) + ".");
      }
      if (m.group && m === latest) {
        var rows = standings(m.group), pos = 0, pts = 0;
        rows.forEach(function (r, i) { if (r.c === me) { pos = i + 1; pts = r.p; } });
        var ord = es ? ["primera", "segunda", "tercera", "cuarta"][pos - 1] : pos + (pos <= 2 ? ":a" : ":e");
        parts.push(es ? "Suecia tiene " + pts + " puntos y está " + ord + " en el grupo " + m.group + "." :
          "Sverige har " + pts + " poäng och ligger " + ord + " i grupp " + m.group + ".");
        var nm = nextMatch();
        if (nm) {
          var o2 = nm.home === me ? nm.away : nm.home;
          parts.push((es ? "Próximo: " : "Nästa: ") + tname(nm.home) + "–" + tname(nm.away) + ", " + whenTxt(nm) + ".");
        }
      }
      var t = m.date ? new Date(new Date(m.date).getTime() + 100 * 60000).toISOString() : m.day + "T18:00:00-06:00";
      return { date: t, title: title, text: parts.join(" "), auto: true };
    });
  }

  /* ---------- Skytteliga + turneringen i siffror (Morell Cup, ur den officiella datan) ---------- */
  function scorersHtml() {
    var playedM = D.matches.filter(played);
    var goals = 0, reds = 0, by = {};
    playedM.forEach(function (m) {
      goals += m.hs + m.as;
      (m.events || []).forEach(function (e) {
        if (e.type === "red") reds++;
        if (e.type !== "goal") return;
        var k = e.player + "|" + e.team;
        (by[k] = by[k] || { player: e.player, team: e.team, n: 0 }).n++;
      });
    });
    var stats = '<div class="cr-stats"><span><b>' + playedM.length + "</b> " + T().statM + "</span><span><b>" + goals + "</b> " + T().statG +
      "</span><span><b>" + (playedM.length ? (goals / playedM.length).toFixed(1).replace(".", ",") : "0") + "</b> " + T().statPer +
      "</span><span><b>" + reds + "</b> " + T().statR + "</span></div>";
    var list = Object.keys(by).map(function (k) { return by[k]; })
      .sort(function (a, b) { return b.n - a.n || a.player.localeCompare(b.player); });
    if (!list.length) return stats + '<p class="cr-muted">' + T().noGoals + "</p>";
    var cut = list.length > 10 ? list[9].n : 0;
    var top = list.filter(function (x, i) { return i < 10 || (x.n === cut && i < 15); });
    var swe = list.filter(function (x) { return x.team === D.player.team && top.indexOf(x) < 0; });
    var rank = 0, prev = -1;
    function row(x, i) {
      if (x.n !== prev) { rank = i + 1; prev = x.n; }
      return '<tr class="' + (x.team === D.player.team ? "is-me" : "") + '"><td class="pos">' + rank + '</td><td class="tm">' + flag(x.team) +
        "<span>" + esc(x.player) + '</span></td><td class="pts">' + x.n + "</td></tr>";
    }
    var body = top.map(row).join("");
    if (swe.length) body += '<tr class="sep"><td colspan="3"></td></tr>' + swe.map(function (x) {
      return '<tr class="is-me"><td class="pos"></td><td class="tm">' + flag(x.team) + "<span>" + esc(x.player) + '</span></td><td class="pts">' + x.n + "</td></tr>";
    }).join("");
    return stats + '<table class="cr-table cr-scorers"><tbody>' + body + "</tbody></table>";
  }
  /* ---------- Slutspelet ----------
     Byggs helt ur matchernas "stage"-namn i det officiella schemat, t.ex. "Cuartos de final 1"
     (om titeln) och "Puestos 9-16 · Cuartos 1". Nya rundor dyker upp av sig själva när
     arrangören lägger in dem; tills dess visas tomma platser. */
  function koInfo(m) {
    var st = String(m.stage || "");
    if (!st || /grupo/i.test(st)) return null;
    var pl = /puestos\s*(\d+)\s*-\s*(\d+)/i.exec(st);
    var rest = st.replace(/puestos\s*\d+\s*-\s*\d+\s*·?\s*/i, "");
    var round = /cuartos/i.test(rest) ? "qf" : /semi/i.test(rest) ? "sf" : /final/i.test(rest) ? "f" : "x";
    var num = /(\d+)\s*$/.exec(rest);
    return { key: pl ? pl[1] + "-" + pl[2] : "1-8", lo: pl ? +pl[1] : 1, hi: pl ? +pl[2] : 8, round: round, idx: num ? +num[1] : 0, label: rest };
  }
  function stageLbl(m) {
    var k = koInfo(m); if (!k) return "";
    var r = k.round === "qf" ? T().koQF : k.round === "sf" ? T().koSF : k.round === "f" ? T().koF : k.label;
    return (k.key === "1-8" ? "" : T().koPlaces + k.lo + "–" + k.hi + " · ") + r + (k.idx && k.round !== "f" ? " " + k.idx : "");
  }
  function koCell(m) {
    if (!m) return '<div class="ko-m is-tbd"><div class="ko-t"><span>' + T().koTbd + '</span></div><div class="ko-t"><span>' + T().koTbd + "</span></div></div>";
    var done = played(m), pens = done && m.hs === m.as;
    function row(code, g, other) {
      var win = done && g > other;
      return '<div class="ko-t' + (win ? " is-win" : "") + (code === D.player.team ? " is-me" : "") + '">' + flag(code) +
        "<span>" + esc(tname(code)) + "</span><b>" + (done ? g : "") + "</b></div>";
    }
    return '<div class="ko-m' + (isSwe(m) ? " has-me" : "") + '">' + row(m.home, m.hs, m.as) + row(m.away, m.as, m.hs) +
      '<div class="ko-when">' + (pens ? T().koPens + " · " : "") + esc(done ? fmtDate(m.date || m.day, { weekday: "short", day: "numeric", month: "short" }) : whenTxt(m)) +
      (!done && m.venue ? " · " + esc(loc(m, "venue")) : "") + "</div></div>";
  }
  function bracketsHtml() {
    var by = {};
    D.matches.forEach(function (m) {
      var k = koInfo(m); if (!k) return;
      var b = by[k.key] = by[k.key] || { lo: k.lo, hi: k.hi, qf: [], sf: [], f: [], x: [] };
      b[k.round].push({ m: m, idx: k.idx });
    });
    var keys = Object.keys(by).sort(function (a, b) { return by[a].lo - by[b].lo; });
    if (!keys.length) return "";
    function col(list, n, cls, title) {
      list.sort(function (a, b) { return a.idx - b.idx; });
      var cells = [];
      for (var i = 0; i < n; i++) {
        var hit = list.filter(function (x) { return x.idx === i + 1; })[0] || (list[i] && !list[i].idx ? list[i] : null);
        cells.push(koCell(hit ? hit.m : null));
      }
      return '<div class="ko-col ' + cls + '"><div class="ko-h">' + title + '</div><div class="ko-cells">' + cells.join("") + "</div></div>";
    }
    var sweKey = null;
    keys.forEach(function (k) { ["qf", "sf", "f", "x"].forEach(function (r) { by[k][r].forEach(function (x) { if (isSwe(x.m)) sweKey = k; }); }); });
    var html = keys.map(function (k) {
      var b = by[k];
      var title = k === "1-8" ? T().koMain : T().koPlaces + b.lo + "–" + b.hi;
      var body;
      if (b.qf.length) {
        var q = Math.max(4, b.qf.length);
        body = '<div class="ko-tree">' + col(b.qf, q, "qf", T().koQF) + col(b.sf, Math.max(q / 2, b.sf.length), "sf", T().koSF) + col(b.f, 1, "f", T().koF) + "</div>";
      } else {
        body = '<div class="ko-list">' + b.sf.concat(b.f, b.x).map(function (x) {
          return '<div class="ko-item"><div class="ko-h">' + esc(stageLbl(x.m)) + "</div>" + koCell(x.m) + "</div>";
        }).join("") + "</div>";
      }
      var open = k === "1-8" || k === sweKey;
      return '<details class="ko-br' + (k === sweKey ? " is-me" : "") + '"' + (open ? " open" : "") + "><summary><h3>" + esc(title) +
        (k === sweKey ? ' <span class="ko-tag">' + flag(D.player.team) + esc(tname(D.player.team)) + "</span>" : "") + "</h3></summary>" + body + "</details>";
    });
    // Sveriges grupp först efter titelträdet
    return '<div class="ko-wrap">' + html.join("") + '</div><p class="cr-muted">' + T().koNote + "</p>";
  }

  /* ---------- Turneringen i siffror (räknas fram ur den officiella datan vid varje uppdatering) ---------- */
  function numbersHtml() {
    var es = lang === "es", me = D.player.team;
    var ms = D.matches.filter(played);
    if (!ms.length) return "";
    var goals = 0, draws = 0, zeros = 0, first = 0, second = 0, late = 0, evGoals = 0, yel = 0, red = 0;
    var tm = {}, hat = [], fastest = null, biggest = null, most = null, latestG = null;
    function t(c) { return tm[c] = tm[c] || { c: c, gf: 0, ga: 0, n: 0, y: 0, r: 0, cs: 0 }; }
    ms.forEach(function (m) {
      var tot = m.hs + m.as; goals += tot;
      if (m.hs === m.as) draws++;
      if (!tot) zeros++;
      var h = t(m.home), a = t(m.away);
      h.gf += m.hs; h.ga += m.as; h.n++; a.gf += m.as; a.ga += m.hs; a.n++;
      if (!m.as) h.cs++; if (!m.hs) a.cs++;
      var diff = Math.abs(m.hs - m.as);
      if (!biggest || diff > biggest.d || (diff === biggest.d && tot > biggest.tot)) biggest = { m: m, d: diff, tot: tot };
      if (!most || tot > most.tot) most = { m: m, tot: tot };
      var per = {};
      (m.events || []).forEach(function (e) {
        if (e.type === "yellow") { yel++; if (e.team) t(e.team).y++; }
        if (e.type === "red") { red++; if (e.team) t(e.team).r++; }
        if (e.type !== "goal" || !(e.min > 0)) return;
        evGoals++;
        if (e.min <= 40) first++; else second++;
        if (e.min > 70) late++;
        var k = e.player + "|" + e.team; per[k] = (per[k] || 0) + 1;
        if (!fastest || e.min < fastest.min) fastest = { min: e.min, list: [e] };
        else if (e.min === fastest.min) fastest.list.push(e);
        if (!latestG || e.min > latestG.min) latestG = { min: e.min, e: e };
      });
      Object.keys(per).forEach(function (k) { if (per[k] >= 3) { var x = k.split("|"); hat.push({ player: x[0], team: x[1], n: per[k], m: m }); } });
    });
    var teams = Object.keys(tm).map(function (k) { return tm[k]; });
    var att = teams.slice().sort(function (a, b) { return b.gf - a.gf || (b.gf - b.ga) - (a.gf - a.ga); });
    var def = teams.slice().sort(function (a, b) { return a.ga / a.n - b.ga / b.n || b.n - a.n; });
    var cards = teams.slice().sort(function (a, b) { return (b.y + 3 * b.r) - (a.y + 3 * a.r); });
    var sw = tm[me];
    function score(m) { return tname(m.home) + "–" + tname(m.away) + " " + m.hs + "–" + m.as; }
    function rankOf(list, c) { var x = tm[c]; return 1 + list.filter(function (y) { return y.gf > x.gf; }).length; }
    function pct(a, b) { return b ? Math.round(100 * a / b) + " %" : "–"; }
    var tiles = [];
    function tile(big, lbl, sub) { tiles.push('<div class="num"><b>' + esc(big) + "</b><span>" + esc(lbl) + "</span>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>"); }
    tile((goals / ms.length).toFixed(2).replace(".", ","), es ? "goles por partido" : "mål per match", ms.length + (es ? " partidos, " : " matcher, ") + goals + (es ? " goles" : " mål"));
    if (biggest) tile(biggest.m.hs + "–" + biggest.m.as, es ? "goleada más grande" : "största segern", tname(biggest.m.home) + "–" + tname(biggest.m.away));
    if (fastest) tile(fastest.min + "'", es ? "gol más rápido" : "snabbaste målet", fastest.list.map(function (e) { return e.player + " (" + tname(e.team) + ")"; }).join(", "));
    if (att[0]) tile(String(att[0].gf), es ? "goles de " + tname(att[0].c) : "mål av " + tname(att[0].c), es ? "el mejor ataque" : "turneringens bästa anfall");
    if (def[0]) tile(String(def[0].ga), es ? "goles recibidos, " + tname(def[0].c) : "insläppta mål, " + tname(def[0].c),
      (es ? "en " + def[0].n + " partidos" : "på " + def[0].n + " matcher") + (def[1] && def[1].ga === def[0].ga ? (es ? ", igual que " : ", samma som ") + tname(def[1].c) : ""));
    if (evGoals) tile(pct(second, evGoals), es ? "de los goles, en el 2.º tiempo" : "av målen i andra halvlek", (es ? "y " : "och ") + pct(late, evGoals) + (es ? " en los últimos 10 minutos" : " under de sista tio minuterna"));
    tile(String(draws), es ? "empates" : "oavgjorda", zeros + (es ? " terminaron 0–0" : " slutade 0–0"));
    tile(yel + " / " + red, es ? "amarillas / rojas" : "gula / röda kort", cards[0] ? (es ? "Más tarjetas: " : "Flest kort: ") + tname(cards[0].c) + " (" + cards[0].y + "+" + cards[0].r + ")" : "");
    var lines = [];
    if (hat.length) lines.push((es ? "Hat-tricks: " : "Hattrick: ") + hat.map(function (x) { return x.player + " (" + tname(x.team) + ", " + x.n + (es ? " goles ante " : " mål mot ") + tname(x.m.home === x.team ? x.m.away : x.m.home) + ")"; }).join(", ") + ".");
    if (most && biggest && most.m !== biggest.m) lines.push((es ? "Partido con más goles: " : "Målrikaste matchen: ") + score(most.m) + ".");
    if (latestG) lines.push((es ? "Gol más tardío: " : "Senaste målet i en match: ") + latestG.e.player + " (" + tname(latestG.e.team) + "), " + latestG.min + "'.");
    if (sw) {
      lines.push(es ? "Suecia: " + sw.gf + " goles a favor y " + sw.ga + " en contra en " + sw.n + " partidos (puesto " + rankOf(att, me) + " de " + teams.length + " en goles hechos), " + sw.y + " amarillas y " + sw.r + " rojas."
        : "Sverige: " + sw.gf + " gjorda och " + sw.ga + " insläppta mål på " + sw.n + " matcher (plats " + rankOf(att, me) + " av " + teams.length + " i gjorda mål), " + sw.y + " gula och " + sw.r + " röda kort.");
    }
    return '<div class="cr-nums">' + tiles.join("") + "</div>" + (lines.length ? '<ul class="cr-numlines">' + lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "");
  }
  function pressHtml() {
    var items = (D.press || []).slice().sort(function (a, b) { return (a.lang === (lang === "es" ? "es" : "sv") ? 0 : 1) - (b.lang === (lang === "es" ? "es" : "sv") ? 0 : 1); });
    return '<ul class="cr-press">' + items.map(function (p) {
      return '<li><a href="' + esc(p.url) + '" target="_blank" rel="noopener"><span>' + esc(p.src) + "</span>" + esc(p.title) + "</a></li>";
    }).join("") + "</ul>";
  }

  function feedHtml() {
    var items = (D.feed || []).concat(autoPosts()).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    if (!items.length) return '<p class="cr-muted">' + T().noNews + "</p>";
    return '<ol class="cr-feed">' + items.map(function (p) {
      var title = loc(p, "title"), text = loc(p, "text");
      return '<li class="cr-post"><time>' + esc(fmtDate(p.date, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })) + "</time>" +
        "<h3>" + esc(title) + (p.auto ? ' <span class="cr-auto">' + (lang === "es" ? "automático" : "automatiskt") + "</span>" : "") + "</h3>" + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : "") +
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
    var live = lastLive ? '<span class="cr-live">' + T().liveLbl + " " + fmtDate(lastLive, { hour: "2-digit", minute: "2-digit" }) + "</span> · " : "";
    return '<p class="cr-src">' + live + T().srcLbl + ": " + (D.sources || []).map(function (s) {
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
    var ko = bracketsHtml(), nums = numbersHtml();
    view.innerHTML = heroHtml() +
      '<div class="cr-grid">' +
        '<section class="cr-card cr-card--main"><h2>' + T().sweMatches + '</h2><ul class="cr-matches">' + sweMatches.map(matchHtml).join("") + "</ul></section>" +
        '<section class="cr-card"><h2>' + T().group + " D</h2>" + tableHtml("D", true) + '<p class="cr-muted">' + esc(loc(D.tournament, "format")) + "</p></section>" +
        (ko ? '<section class="cr-card cr-span cr-ko"><h2>' + T().koTitle + "</h2>" + ko + "</section>" : "") +
        '<section class="cr-card"><h2>' + T().news + "</h2>" + feedHtml() + "</section>" +
        '<section class="cr-card"><h2>' + T().schedTitle + "</h2>" + scheduleHtml() + "</section>" +
        (nums ? '<section class="cr-card cr-span"><h2>' + T().numTitle + " · Morell Cup</h2>" + nums + "</section>" : "") +
        '<section class="cr-card"><h2>' + T().scorersTitle + " · Morell Cup</h2>" + scorersHtml() + "</section>" +
        '<section class="cr-card"><h2>' + T().pressTitle + "</h2>" + pressHtml() + "</section>" +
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

  /* Toppmenyn får mörk, suddig bakgrund när man scrollat (samma som VM-sidan), så att text inte lyser igenom. */
  (function () {
    var hdr = document.querySelector(".hero-header");
    if (!hdr) return;
    function onScroll() { hdr.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  })();

  render();
  /* ---------- Live-data från turneringens officiella sida (wmfc2026.com) ----------
     Två öppna flöden: schemat (tider, planer) och resultaten (mål, kort). Läses direkt i
     webbläsaren varje minut. Den statiska data/costarica.json är reserv om flödena är nere. */
  var FEED_SCHEDULE = "https://admin.wmfc2026.com/flows/trigger/b4b61e91-a4b0-4c62-bd44-3e622cbdb52a";
  var FEED_RESULTS = "https://admin.wmfc2026.com/flows/trigger/c03d9d5c-7e14-4573-ab45-c8cfe623b8d3";
  var CUP = "Morell Cup";
  /* Planerna 8 och 9 ligger i Santa Ana (enligt wmfc2026.com/calendario), övriga på Proyecto Gol. */
  var SANTA_ANA_PITCHES = [8, 9];
  var NAME2CODE = {
    "costa rica": "CRC", "hungria": "HUN", "estados unidos": "USA", "usa": "USA", "nueva zelanda": "NZL", "new zealand": "NZL",
    "great britain": "GBR", "cataluna": "CAT", "catalonia": "CAT", "panama": "PAN", "canada": "CAN",
    "irlanda": "IRL", "ireland": "IRL", "australia": "AUS", "portugal": "POR", "colombia a": "COA",
    "brasil": "BRA", "brazil": "BRA", "ucrania": "UKR", "ukrania": "UKR", "ukraine": "UKR", "chile": "CHI", "sweden": "SWE", "suecia": "SWE",
    "republica czech": "CZE", "republica checa": "CZE", "czech republic": "CZE", "venezuela": "VEN", "espana": "ESP", "spain": "ESP", "ecuador": "ECU",
    "alemania": "GER", "germany": "GER", "mexico a": "MEX", "mexico": "MEX", "polonia": "POL", "poland": "POL", "colombia b": "COB"
  };
  function norm(x) { return String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); }
  function codeOf(t) { return NAME2CODE[norm(t && t.name)] || null; }
  function grp(stage) { var m = /grupo\s+([a-f])/i.exec(stage || ""); return m ? m[1].toUpperCase() : null; }
  var lastLive = null;

  function mergeLive(sched, res) {
    var base = D.base;
    var extras = {};
    base.matches.forEach(function (m) { extras[[m.home, m.away].sort().join("-")] = m; });
    var evByReport = {};
    (res.eventos || []).concat(res.eventos_extra || []).forEach(function (e) {
      (evByReport[e.report_id] = evByReport[e.report_id] || []).push(e);
    });
    var out = {};
    (sched.partidos || []).filter(function (p) { return p.cup === CUP; }).forEach(function (p) {
      var h = codeOf(p.a), a = codeOf(p.b); if (!h || !a) return;
      var st = p.stage || p.group;
      var sa = SANTA_ANA_PITCHES.indexOf(+p.pitch) >= 0, place = sa ? "Santa Ana" : "Proyecto Gol";
      out[[h, a].sort().join("-") + "|" + p.date] = {
        group: grp(st), stage: st, home: h, away: a,
        date: p.date + "T" + (p.time.length === 4 ? "0" + p.time : p.time) + ":00-06:00",
        venue: place + ", plan " + p.pitch, venue_es: place + ", cancha " + p.pitch, hs: null, as: null
      };
    });
    (res.partidos || []).filter(function (p) { return p.category === CUP; }).forEach(function (p) {
      var h = codeOf(p.a), a = codeOf(p.b); if (!h || !a) return;
      var k = [h, a].sort().join("-") + "|" + p.date;
      var m = out[k] || { group: grp(p.stage), stage: p.stage, home: h, away: a, day: p.date, date: null };
      if (!m.stage) m.stage = p.stage;
      m.home = h; m.away = a;
      if (p.jugado) { m.hs = p.ga; m.as = p.gb; }
      var ids = {}; ids[p.a.id] = h; ids[p.b.id] = a;
      m.events = (evByReport[p.id] || []).map(function (e) {
        var team = ids[e.team_id] || null;
        return { type: e.tipo, min: e.minuto, player: e.player, team: team };
      }).filter(function (e) { return e.team; }).sort(function (x, y) { return x.min - y.min; });
      out[k] = m;
    });
    var list = Object.keys(out).map(function (k) { return out[k]; });
    // Behåll våra egna rader (Tomas-kommentarer) och matcher som flödena ännu inte har.
    var seen = {};
    list.forEach(function (m) {
      var key = [m.home, m.away].sort().join("-"); seen[key] = true;
      var x = extras[key];
      if (x) { ["tomas", "tomas_es"].forEach(function (f) { if (x[f]) m[f] = x[f]; }); if (!m.date && x.date) m.date = x.date; }
    });
    base.matches.forEach(function (m) { if (!seen[[m.home, m.away].sort().join("-")]) list.push(m); });
    D.matches = list;
    lastLive = res.generado || sched.generado || new Date().toISOString();
  }

  function getJSON(u) {
    return fetch(u, { cache: "no-store", credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function pollLive() {
    if (!D) return;
    Promise.all([getJSON(FEED_SCHEDULE), getJSON(FEED_RESULTS)])
      .then(function (x) { mergeLive(x[0], x[1]); render(); })
      .catch(function () { /* behåll senast kända data */ });
  }

  fetch(DATA_URL + "?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { D = d; D.base = JSON.parse(JSON.stringify(d)); render(); pollLive(); setInterval(pollLive, 60000); })
    .catch(function () { view.innerHTML = '<p class="cr-loading">' + esc(T().loadErr) + "</p>"; });
})();
