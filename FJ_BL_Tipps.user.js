// ==UserScript==
// @name         FJ BL Tipps
// @namespace    FJ
// @version      2026.3.3
// @description  Zeigt den nächsten Bundesliga-Spieltag mit Claudes Bewertungen und Tipps (live: Spielplan, Ergebnisse, Tabelle über OpenLigaDB; Tipps per Auto-Update aus GitHub)
// @author       FJAESCHK
// @match        *://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      api.openligadb.de
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/FJ_BL_Tipps.user.js
// @downloadURL  https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/FJ_BL_Tipps.user.js
// ==/UserScript==

(function () {
  'use strict';

  const VERSION = '2026.3.3';
  const TIPPS_URL = 'https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/tipps.json';
  const API = 'https://api.openligadb.de';
  const LIGA = 'bl1';
  const TZ = 'Europe/Berlin';

  // Fallback, falls GitHub nicht erreichbar ist (Stand bei Auslieferung dieser Version)
  const EINGEBAUTE_TIPPS = {"format": 1, "stand": "2026-12-15T19:30:00+01:00", "standText": "15.12.2026, 19:30 Uhr", "saison": 2026, "spieltage": {"14": {"titel": "14. Spieltag · 18.–20.12.2026", "hinweis": "Quoten können sich bis zum Anpfiff ändern. Aufstellungen kurz vor dem Spiel prüfen. Nur mit Geld spielen, dessen Verlust kein Problem ist.", "spiele": [{"matchID": 83273, "wahrsch": {"1": 70.4, "X": 15.8, "2": 13.8}, "quoten": {"1": 1.3, "X": 7.1, "2": 9.05}, "tipp": {"text": "Beide Teams treffen", "markt": "BTTS", "quote": 1.44}, "alt": {"text": "Werder +1,5 Handicap", "markt": "HC2:+1.5", "quote": 2.19}, "sicherheit": 3, "ausfaelle": {"heim": ["Kane (Syndesmose, Monate)", "Musiala (Oberschenkel)", "Kimmich (gesperrt, Einspruch abgelehnt)", "Laimer", "Neuer (Fuß)", "Saibari", "fraglich: Urbig (Schädelprellung)", "fraglich: Olise (Fuß)"], "gast": []}, "analyse": "Bayern ist stark geschwächt: ohne Kane fiel in zwei Ligaspielen nur ein Tor, zuletzt 1:3 in Hoffenheim. Werder trifft auswärts fast immer (5 von 6), Füllkrug hat 11 Ligatore. Bayern gewinnt trotzdem 26 der letzten 28 Duelle – deshalb eher auf Tore beider Teams als auf den Sieger zur Quote 1,30.", "updates": [{"datum": "15.12.", "text": "Kimmich bleibt gesperrt (Einspruch abgelehnt). Olise/Urbig: Klarheit erst bei der PK am Donnerstag."}]}, {"matchID": 83275, "wahrsch": {"1": 65.2, "X": 17.5, "2": 17.3}, "quoten": {"1": 1.53, "X": null, "2": 5.65}, "tipp": {"text": "Leverkusen-Sieg", "markt": "1", "quote": 1.53}, "alt": null, "sicherheit": 4, "ausfaelle": {"heim": ["Andrich (Wade)", "fraglich: Schick (Oberschenkel, 13 Ligatore)", "Medina: Sperre nach Einspruch verkürzt – Einsatz möglich"], "gast": ["Robin Koch (nach OP bis Januar)"]}, "analyse": "Leverkusen hat die letzten vier Ligaduelle gewonnen und zuletzt auch ohne Schick 3:0 in Bremen. Frankfurt ist auswärts schwach (1 Sieg aus 7, 17 Gegentore), aber seit acht Pflichtspielen ungeschlagen. Handicap −1 nur, wenn Schick sicher spielt.", "updates": [{"datum": "15.12.", "text": "Medinas Sperre laut Sportschau verkürzt – Rückkehr am Samstag möglich, noch nicht bestätigt."}]}, {"matchID": 83277, "wahrsch": {"1": 59.0, "X": 20.5, "2": 20.5}, "quoten": {"1": 1.69, "X": 4.67, "2": 4.72}, "tipp": {"text": "Augsburg-Sieg", "markt": "1", "quote": 1.69}, "alt": null, "sicherheit": 4, "ausfaelle": {"heim": ["Banks (Knie)", "fraglich: Mounié"], "gast": ["Curda (Oberschenkelbruch, Monate)", "Gayret", "Awortwie-Grant"]}, "analyse": "Augsburg hat in allen 13 Ligaspielen getroffen. Paderborn hat auswärts noch nicht gewonnen (2 Tore in 6 Spielen) und in Augsburg noch nie. Risiko: Augsburgs Schwäche bei Standards. Sicherster Tipp des Spieltags.", "updates": []}, {"matchID": 83278, "wahrsch": {"1": 50.1, "X": 24.1, "2": 25.8}, "quoten": {"1": 1.92, "X": 4.11, "2": 3.96}, "tipp": {"text": "Köln oder Remis (X2)", "markt": "X2", "quote": 1.97}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": ["Potulski (Muskel)", "Silas (Trainingsrückstand)"], "gast": ["Hübers (Knie-OP)", "Dallinga (Kreuzband)", "Skhiri (Reha)", "Schmied (bis Jahresende)", "Castro-Montes", "Schwäbe: Rücken, soll aber spielen"]}, "analyse": "Köln ist seit fünf Duellen gegen Mainz ungeschlagen, defensiv stabiler (18 vs. 28 Gegentore) und kommt mit dem 4:1 gegen Leipzig. Mainz kassiert ligaweit die meisten Tore in der Anfangsphase. Fällt Schwäbe doch aus: eher auslassen.", "updates": [{"datum": "15.12.", "text": "Köln plant Schwäbe trotz Rückenproblemen fest ein."}]}, {"matchID": 83281, "wahrsch": {"1": 51.4, "X": 23.7, "2": 24.9}, "quoten": {"1": 1.97, "X": 4.02, "2": 3.85}, "tipp": {"text": "Elversberg-Sieg", "markt": "1", "quote": 1.97}, "alt": {"text": "Elversberg oder Remis (1X)", "markt": "1X", "quote": 1.3}, "sicherheit": 3, "ausfaelle": {"heim": ["Seifert (lange)", "fraglich: Campbell (Sprunggelenk)"], "gast": ["Omari (Syndesmose)", "Remberg (Kreuzband)", "Muheim (Wade)", "fraglich: Poulsen (Hüfte)", "Nadir", "Pherai"]}, "analyse": "Elversberg holte zu Hause 12 von 18 Punkten (17 Tore) und gewann zuletzt 5:2 und 4:1. Der HSV hat die zweitschwächste Offensive und auswärts 6:18 Tore, dazu fehlt die halbe Abwehr.", "updates": []}, {"matchID": 83274, "wahrsch": {"1": 42.8, "X": 23.1, "2": 34.1}, "quoten": {"1": 2.32, "X": 4.11, "2": 2.92}, "tipp": {"text": "Beide Teams treffen", "markt": "BTTS", "quote": null}, "alt": {"text": "Leipzig Draw No Bet", "markt": "DNB1", "quote": 1.77}, "sicherheit": 3, "ausfaelle": {"heim": ["Lukeba (Muskel)", "Estève (Kopf)"], "gast": ["Kobel (Knie-OP, bis Januar) – Meyer im Tor", "Nmecha (5. Gelbe)"]}, "analyse": "Leipzig hat die beste Offensive (36 Tore) und zu Hause 24:5 Tore, aber zuletzt 1:3 gegen Mainz und 1:4 in Köln. Der BVB ist auswärts ungeschlagen, muss aber ohne Kobel und Nmecha ran. Beide Abwehrreihen sind geschwächt – deshalb Tore auf beiden Seiten statt Sieger.", "updates": [{"datum": "15.12.", "text": "Kobel-Ausfall offiziell bestätigt, Meyer steht im Tor."}]}, {"matchID": 83276, "wahrsch": {"1": 46.9, "X": 24.3, "2": 28.8}, "quoten": {"1": 2.2, "X": 4.0, "2": 3.23}, "tipp": {"text": "Freiburg oder Remis (1X)", "markt": "1X", "quote": null}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": ["Scherhant (wohl bis Jahresende)"], "gast": ["Chabot (bis Jahresende)"]}, "analyse": "Freiburg ist Dritter und kommt mit einem 4:1 in Mainz. Stuttgart verlor zuletzt 2:5 in Elversberg, die Abwehr wackelt. Ausfalldaten für dieses Spiel sind weniger aktuell.", "updates": [{"datum": "15.12.", "text": "Beste Quoten im Anbieter-Vergleich (Oddspedia): 2,20 / 4,00 / 3,23."}]}, {"matchID": 83279, "wahrsch": {"1": 23.8, "X": 22.6, "2": 53.6}, "quoten": {"1": 3.39, "X": null, "2": 1.88}, "tipp": {"text": "Hoffenheim-Sieg", "markt": "2", "quote": 1.88}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": [], "gast": []}, "analyse": "Union ist Vorletzter mit 1 Sieg und 11:32 Toren. Hoffenheim kommt mit Rückenwind vom 3:1 gegen Bayern. In den direkten Duellen fallen im Schnitt 3,5 Tore. Ausfalllisten sind hier zu alt, um sie zu werten.", "updates": []}, {"matchID": 83280, "wahrsch": {"1": 44.2, "X": 25.4, "2": 30.4}, "quoten": {"1": 2.21, "X": 3.95, "2": 3.24}, "tipp": {"text": "Unter 2,5 Tore", "markt": "U2.5", "quote": 2.35}, "alt": null, "sicherheit": 2, "ausfaelle": {"heim": [], "gast": []}, "analyse": "Kellerduell: Schalke trifft kaum (wenige Tore, vor allem zu Hause), gewann aber zuletzt 3:1 in Hamburg. Gladbach ist Letzter, holte zuletzt ein 2:2 gegen Frankfurt. Beide spielen unter großem Druck – eher ein zähes Spiel.", "updates": [{"datum": "15.12.", "text": "Beste Quoten im Anbieter-Vergleich (Oddspedia): 2,21 / 3,95 / 3,24. Unter 2,5 Tore steht bei bet365 bei ca. 2,35."}]}], "wetten": [{"art": "kombi", "titel": "3er-Kombi", "einsatz": 10, "teile": [{"matchID": 83277, "text": "Augsburg-Sieg", "markt": "1", "quote": 1.69}, {"matchID": 83275, "text": "Leverkusen-Sieg", "markt": "1", "quote": 1.53}, {"matchID": 83281, "text": "Elversberg oder Remis (1X)", "markt": "1X", "quote": 1.3}]}, {"art": "system", "titel": "System 3 aus 4", "k": 3, "einsatzJe": 5, "teile": [{"matchID": 83281, "text": "Elversberg-Sieg", "markt": "1", "quote": 1.97}, {"matchID": 83278, "text": "Köln oder Remis (X2)", "markt": "X2", "quote": 1.97}, {"matchID": 83279, "text": "Hoffenheim-Sieg", "markt": "2", "quote": 1.88}, {"matchID": 83273, "text": "Bayern–Werder: beide treffen", "markt": "BTTS", "quote": 1.44}]}]}}};

  // Anzeigenamen für Teams, deren Kurzname zu knapp ist
  const NAMEN = { 9: 'Schalke', 100: 'HSV', 80: 'Union', 87: 'Gladbach', 1635: 'Leipzig', 175: 'Hoffenheim' };

  // ---------- Speicher ----------
  const sp = {
    get: (k, d) => { try { const v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { GM_setValue(k, v); } catch (e) { /* egal */ } }
  };

  const HOST = location.hostname;
  const versteckteSeiten = sp.get('versteckteSeiten', []);

  GM_registerMenuCommand(versteckteSeiten.includes(HOST)
    ? 'BL Tipps auf dieser Seite wieder anzeigen'
    : 'BL Tipps auf dieser Seite ausblenden', () => {
    const liste = sp.get('versteckteSeiten', []);
    const i = liste.indexOf(HOST);
    if (i >= 0) liste.splice(i, 1); else liste.push(HOST);
    sp.set('versteckteSeiten', liste);
    location.reload();
  });
  GM_registerMenuCommand('BL Tipps: Positionen zurücksetzen', () => {
    sp.set('posKnopf', null); sp.set('posPanel', null); location.reload();
  });

  if (versteckteSeiten.includes(HOST)) return;

  // ---------- Netzwerk ----------
  function holeJson(url) {
    return new Promise((ok, fehler) => {
      GM_xmlhttpRequest({
        method: 'GET', url, timeout: 15000,
        headers: { 'Accept': 'application/json' },
        onload: r => {
          if (r.status >= 200 && r.status < 300) {
            try { ok(JSON.parse(r.responseText)); } catch (e) { fehler(new Error('Ungültige Daten')); }
          } else fehler(new Error('HTTP ' + r.status));
        },
        onerror: () => fehler(new Error('Netzwerkfehler')),
        ontimeout: () => fehler(new Error('Zeitüberschreitung'))
      });
    });
  }

  function saisonJetzt() {
    const d = new Date();
    return d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  }

  // ---------- Zustand ----------
  const z = {
    tipps: null, tippsQuelle: '', saison: saisonJetzt(),
    aktuellerSpieltag: null, angezeigt: null,
    spiele: {}, tabelle: [], tab: 'spiele',
    offen: sp.get('panelOffen', false), aufgeklappt: {},
    letzteAktualisierung: null, fehler: '', bericht: null
  };

  // ---------- Hilfen ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zahl = q => (q == null || q === '' || isNaN(q)) ? '–' : Number(q).toFixed(2).replace('.', ',');
  // Fehlt die Buchmacher-Quote, wird die faire Quote aus der Wahrscheinlichkeit geschätzt (100 / Prozent)
  const quoteText = (q, p) => (q != null && !isNaN(q)) ? zahl(q)
    : (p ? `<span class="geschaetzt">≈ ${zahl(100 / p)}</span>` : '–');
  // Korrigierte Wappen (OpenLigaDB liefert hier veraltete bzw. falsche Bilder)
  const WAPPEN = {
    40: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/FC_Bayern_M%C3%BCnchen_logo_%282017%29.svg',
    80: 'https://upload.wikimedia.org/wikipedia/commons/4/44/1._FC_Union_Berlin_Logo.svg'
  };
  const wappenUrl = t => WAPPEN[t.teamId] || t.teamIconUrl || '';
  // Wappen auf hellem Kreis, damit dunkle Wappen auf dunklem Grund erkennbar sind
  const wappenImg = t => { const u = wappenUrl(t); return u ? `<span class="wappen"><img src="${esc(u)}" alt="" title="${esc(t.teamName)}"></span>` : ''; };
  const name = t => NAMEN[t.teamId] || t.shortName || t.teamName;
  const tagText = d => d.toLocaleDateString('de-DE', { timeZone: TZ, weekday: 'short', day: '2-digit', month: '2-digit' });
  const zeitText = d => d.toLocaleTimeString('de-DE', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const tagSchluessel = d => d.toLocaleDateString('sv-SE', { timeZone: TZ });

  function anstoss(m) { return new Date(m.matchDateTimeUTC); }

  function endstand(m) {
    const rs = (m.matchResults || []).slice();
    if (!rs.length) return null;
    const end = rs.find(r => r.resultTypeID === 2) || rs.sort((a, b) => b.resultOrderID - a.resultOrderID)[0];
    return { h: end.pointsTeam1, a: end.pointsTeam2 };
  }

  function livestand(m) {
    const g = (m.goals || []).slice().sort((a, b) => (a.goalID || 0) - (b.goalID || 0));
    if (!g.length) return { h: 0, a: 0 };
    const l = g[g.length - 1];
    return { h: l.scoreTeam1, a: l.scoreTeam2 };
  }

  function status(m) {
    if (m.matchIsFinished) return { art: 'ende', stand: endstand(m) || livestand(m) };
    const jetzt = Date.now(), t = anstoss(m).getTime();
    if (jetzt >= t) {
      const min = Math.floor((jetzt - t) / 60000);
      return { art: 'live', stand: livestand(m), minute: min > 47 && min < 63 ? 'HZ' : (min >= 63 ? Math.min(min - 15, 90) + '′' : min + '′') };
    }
    return { art: 'offen', stand: null };
  }

  // Auswertung eines Wettmarkts: 'gewonnen' | 'verloren' | 'zurueck'
  function werte(markt, h, a) {
    if (!markt) return null;
    const m = String(markt).toUpperCase();
    const s = x => x ? 'gewonnen' : 'verloren';
    if (m === '1') return s(h > a);
    if (m === 'X') return s(h === a);
    if (m === '2') return s(a > h);
    if (m === '1X') return s(h >= a);
    if (m === 'X2') return s(a >= h);
    if (m === '12') return s(h !== a);
    if (m === 'BTTS') return s(h > 0 && a > 0);
    if (m === 'NOBTTS') return s(!(h > 0 && a > 0));
    if (m === 'DNB1') return h === a ? 'zurueck' : s(h > a);
    if (m === 'DNB2') return h === a ? 'zurueck' : s(a > h);
    let r = m.match(/^([UO])(\d+(?:[.,]\d+)?)$/);
    if (r) { const g = parseFloat(r[2].replace(',', '.')); return r[1] === 'U' ? s(h + a < g) : s(h + a > g); }
    r = m.match(/^HC([12]):([+-]?\d+(?:[.,]\d+)?)$/);
    if (r) {
      const w = parseFloat(r[2].replace(',', '.'));
      const diff = (r[1] === '1' ? h - a : a - h) + w;
      return diff > 0 ? 'gewonnen' : diff < 0 ? 'verloren' : 'zurueck';
    }
    return null;
  }

  const SYMBOL = { gewonnen: '✅', verloren: '❌', zurueck: '↩️' };
  const SYMBOL_TEXT = { gewonnen: 'Treffer', verloren: 'daneben', zurueck: 'Einsatz zurück' };

  function tippsFuer(spieltag) {
    const t = z.tipps && z.tipps.spieltage && z.tipps.spieltage[String(spieltag)];
    return t || null;
  }

  function tippZuSpiel(st, matchID) {
    return st ? (st.spiele || []).find(s => s.matchID === matchID) || null : null;
  }

  function rang(teamId) {
    const i = z.tabelle.findIndex(t => t.teamId === teamId);
    return i >= 0 ? i + 1 : null;
  }

  // ---------- Daten laden ----------
  async function ladeTipps() {
    try {
      const t = await holeJson(TIPPS_URL + '?t=' + Date.now());
      if (!t || !t.spieltage) throw new Error('leer');
      z.tipps = t; z.tippsQuelle = 'GitHub';
      sp.set('tippsCache', JSON.stringify(t));
    } catch (e) {
      const c = sp.get('tippsCache', null);
      let cache = null;
      try { cache = c ? JSON.parse(c) : null; } catch (x) { cache = null; }
      const neuer = (a, b) => (a && b) ? (new Date(a.stand) >= new Date(b.stand) ? a : b) : (a || b);
      z.tipps = neuer(cache, EINGEBAUTE_TIPPS);
      z.tippsQuelle = z.tipps === cache ? 'Zwischenspeicher' : 'im Script';
    }
  }

  async function ladeSpieltag(nr) {
    const d = await holeJson(`${API}/getmatchdata/${LIGA}/${z.saison}/${nr}`);
    d.sort((a, b) => anstoss(a) - anstoss(b) || a.matchID - b.matchID);
    z.spiele[nr] = d;
    return d;
  }

  async function ladeTabelle() {
    try { z.tabelle = await holeJson(`${API}/getbltable/${LIGA}/${z.saison}`); } catch (e) { /* Tabelle optional */ }
  }

  async function bestimmeNaechsten() {
    const g = await holeJson(`${API}/getcurrentgroup/${LIGA}`);
    let nr = g.groupOrderID;
    let d = await ladeSpieltag(nr);
    if (d.length && d.every(m => m.matchIsFinished) && nr < 34) {
      nr += 1;
      await ladeSpieltag(nr);
    }
    z.aktuellerSpieltag = nr;
    if (z.angezeigt == null) z.angezeigt = nr;
  }

  async function aktualisiere(alles) {
    z.fehler = '';
    zeigeLaden(true);
    try {
      if (alles || !z.tipps) await ladeTipps();
      await ladeTabelle();
      if (alles || z.aktuellerSpieltag == null) await bestimmeNaechsten();
      if (z.angezeigt != null && (z.angezeigt !== z.aktuellerSpieltag || !alles)) await ladeSpieltag(z.angezeigt);
      z.letzteAktualisierung = new Date();
    } catch (e) {
      z.fehler = 'Daten konnten nicht geladen werden (' + e.message + ').';
      if (z.angezeigt == null && z.tipps) {
        const nrs = Object.keys(z.tipps.spieltage || {}).map(Number).sort((a, b) => b - a);
        if (nrs.length) z.angezeigt = z.aktuellerSpieltag = nrs[0];
      }
    }
    zeigeLaden(false);
    zeichne();
    plane();
  }

  // ---------- Oberfläche ----------
  const wirt = document.createElement('div');
  wirt.id = 'fj-bl-tipps-wirt';
  wirt.style.cssText = 'all:initial;position:fixed;z-index:2147483646;top:0;left:0;width:0;height:0;';
  document.documentElement.appendChild(wirt);
  const wurzel = wirt.attachShadow({ mode: 'open' });

  wurzel.innerHTML = `
  <style>
    :host{all:initial}
    *{box-sizing:border-box;font-family:Segoe UI,Roboto,Arial,sans-serif}
    .knopf{position:fixed;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:26px;
      background:#0f1b2d;color:#fff;font-size:16px;font-weight:700;cursor:grab;user-select:none;
      box-shadow:0 4px 16px rgba(0,0,0,.4);border:2px solid #2b4a75}
    .knopf:active{cursor:grabbing}
    .knopf.weg{display:none}
    .knopf .ball{font-size:20px}
    .punkt{width:10px;height:10px;border-radius:50%;background:#e5383b;display:none}
    .punkt.an{display:inline-block;animation:pul 1.2s infinite}
    .neu{display:none;background:#f4c430;color:#111;font-size:11px;padding:2px 6px;border-radius:8px}
    .neu.an{display:inline-block}
    @keyframes pul{50%{opacity:.3}}

    .panel{position:fixed;inset:2.5vh 2vw;display:none;flex-direction:column;
      background:#0d1524;color:#e8edf5;border:2px solid #2b4a75;border-radius:16px;
      box-shadow:0 14px 50px rgba(0,0,0,.6);overflow:hidden;
      font-size:clamp(13px,1.55vh,20px)}
    .panel.an{display:flex}

    .kopf{display:flex;align-items:center;gap:.5em;padding:.55em .9em;background:#16233a;flex:0 0 auto}
    .kopf .titel{font-size:1.45em;font-weight:800;margin:0 .3em;white-space:nowrap}
    .kb{background:#24395c;color:#fff;border:0;border-radius:.45em;padding:.4em .75em;cursor:pointer;font-size:1em;font-weight:600}
    .kb:hover{background:#30507f}
    .kb[disabled]{opacity:.3;cursor:default}
    .kb.aktiv{background:#3a6bb0}
    .platz{flex:1}
    .laden{display:none;font-size:.85em;color:#9fb0c8}
    .laden.an{display:inline}
    .stand-tipps{font-size:.8em;color:#9fb0c8;text-align:right;line-height:1.25}

    .leiste{display:flex;gap:.8em;align-items:stretch;padding:.55em .9em;background:#101b2e;border-bottom:1px solid #22324d;flex:0 0 auto}
    .kombi{flex:1;display:flex;flex-direction:column;gap:.25em;background:#1b2440;border:1px solid #3a4f8a;border-radius:.6em;padding:.4em .8em;font-size:.92em;min-width:0}
    .w-kopf{display:flex;justify-content:space-between;gap:1em;flex-wrap:wrap}
    .w-info{color:#c8f0d8}
    .w-teile{display:flex;flex-wrap:wrap;gap:.2em 1em;color:#d3dcea}
    .kombi b{margin-right:.3em}
    .bilanz{display:flex;align-items:center;background:#1f3b2c;border:1px solid #2f6b4a;border-radius:.6em;padding:.45em .9em;font-weight:700;white-space:nowrap}
    .fehler{background:#4a1d22;color:#ffd5d8;padding:.45em .8em;border-radius:.6em;display:flex;align-items:center}

    .inhalt{flex:1 1 auto;min-height:0;padding:.8em .9em;overflow:auto}
    .raster{display:grid;gap:.75em;height:100%;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
    @media (max-width:1100px){.raster{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:auto;height:auto}}

    .karte{background:#17243a;border:1px solid #2a3f62;border-radius:.8em;padding:.6em .8em;display:flex;flex-direction:column;justify-content:space-between;gap:.35em;min-height:0}
    .karte.live{border-color:#e5383b;box-shadow:0 0 0 1px #e5383b inset}
    .k-oben{display:flex;justify-content:space-between;align-items:center;font-size:.85em;color:#9fb0c8}
    .chip{padding:.1em .55em;border-radius:1em;font-weight:700;font-size:.95em}
    .chip.live{background:#e5383b;color:#fff;animation:pul 1.6s infinite}
    .chip.ende{background:#2c3b55;color:#cfd8e6}
    .sterne{color:#f4c430;letter-spacing:.08em}
    .paarung{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:.5em}
    .team{display:flex;align-items:center;gap:.45em;min-width:0}
    .team.h{justify-content:flex-end;text-align:right}
    .wappen{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;border-radius:50%;
      background:radial-gradient(circle at 35% 30%,#ffffff,#dfe6f0);box-shadow:0 1px 4px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.6)}
    .wappen img{display:block;object-fit:contain}
    .team .wappen{width:min(3.6em,5.4vh);height:min(3.6em,5.4vh)}
    .team .wappen img{width:76%;height:76%}
    .team .n{font-size:1.2em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .team .r{font-size:.8em;color:#8ea2bf;flex:0 0 auto}
    .ergebnis{font-size:1.9em;font-weight:800;min-width:2.6em;text-align:center}
    .ergebnis.live{color:#ff6b6e}
    .ergebnis.offen{font-size:1.2em;color:#7f93b0}
    .balken{display:flex;height:.55em;border-radius:.3em;overflow:hidden}
    .balken i{display:block}
    .b1{background:#3a86ff}.bx{background:#8d99ae}.b2{background:#ef476f}
    .prozent{display:flex;justify-content:space-between;font-size:.8em;color:#a9b8cd;margin-top:.15em}
    .quoten{display:flex;gap:.4em}
    .quoten div{flex:1;text-align:center;background:#0f1828;border-radius:.4em;padding:.2em 0;font-weight:600}
    .quoten small{color:#7f93b0;margin-right:.35em;font-weight:400}
    .quoten .getippt{outline:2px solid #3fae6f}
    .geschaetzt{color:#9fb0c8;font-style:italic;font-weight:500}
    .tipp{display:flex;align-items:center;gap:.5em;padding:.4em .65em;border-radius:.55em;background:#1f3b2c;border:1px solid #2f6b4a;font-size:1.08em}
    .tipp .t{flex:1;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .tipp .q{color:#c8f0d8;font-weight:600;white-space:nowrap}
    .tipp .e{font-size:1.15em}
    .alt{display:flex;align-items:center;gap:.5em;font-size:.88em;color:#c3c8e8;padding:0 .2em}
    .alt .t{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bericht-knopf{align-self:stretch;background:#24395c;color:#fff;border:0;border-radius:.5em;padding:.35em;cursor:pointer;font-size:.95em;font-weight:600}
    .bericht-knopf:hover{background:#30507f}
    .bericht-knopf .upd-zahl{background:#f4c430;color:#111;border-radius:1em;padding:0 .45em;margin-left:.4em;font-size:.85em}
    .leer{font-size:.95em;color:#8ea2bf;text-align:center;padding:.4em}
    @media (max-height:900px){.karte{gap:.2em;padding:.45em .7em}.tipp{padding:.28em .6em}.quoten div{padding:.1em 0}.bericht-knopf{padding:.22em}}
    .ohne{grid-column:1/-1;background:#17243a;border:1px dashed #3a4f6e;border-radius:.8em;padding:1.2em;text-align:center;color:#9fb0c8;font-size:1.1em}

    table{width:100%;height:100%;border-collapse:collapse;font-size:1.05em;color:#e8edf5}
    th{color:#8ea2bf;font-weight:600;text-align:right;padding:.2em .6em;border-bottom:2px solid #2b3d5c}
    th:nth-child(2),td:nth-child(2){text-align:left}
    td{padding:.15em .6em;text-align:right;border-bottom:1px solid #1b2840}
    td .wappen{width:2em;height:2em;vertical-align:middle;margin-right:.6em}
    td .wappen img{width:78%;height:78%}
    tr.dabei td{background:#162a47}
    tr.cl td:first-child{box-shadow:inset 4px 0 #3a86ff}
    tr.el td:first-child{box-shadow:inset 4px 0 #f4a261}
    tr.rel td:first-child{box-shadow:inset 4px 0 #ffb703}
    tr.ab td:first-child{box-shadow:inset 4px 0 #e5383b}
    .legende{display:flex;gap:1.2em;font-size:.8em;color:#9fb0c8;margin-top:.4em}
    .legende i{display:inline-block;width:.8em;height:.8em;border-radius:.2em;margin-right:.35em;vertical-align:-.05em}

    .fuss{flex:0 0 auto;padding:.4em .9em;font-size:.78em;color:#7f93b0;background:#0a111d;border-top:1px solid #22324d;display:flex;justify-content:flex-end;gap:1em}

    .schleier{position:absolute;inset:0;background:rgba(5,10,20,.65);display:none;align-items:center;justify-content:center;z-index:5}
    .schleier.an{display:flex}
    .bericht{width:min(1000px,86vw);max-height:88%;display:flex;flex-direction:column;background:#111c2f;border:2px solid #3a6bb0;border-radius:14px;box-shadow:0 14px 50px rgba(0,0,0,.6);overflow:hidden}
    .b-kopf{display:flex;align-items:center;gap:.7em;padding:.7em 1em;background:#16233a}
    .b-kopf .titel{flex:1;font-size:1.35em;font-weight:800}
    .b-kopf .wappen{width:3.2em;height:3.2em}
    .b-kopf .wappen img{width:78%;height:78%}
    .b-inhalt{padding:1em 1.1em;overflow:auto;display:grid;grid-template-columns:1.25fr 1fr;gap:1em 1.4em}
    .b-inhalt h3{margin:0 0 .4em;font-size:.85em;text-transform:uppercase;letter-spacing:.05em;color:#8ea2bf}
    .b-inhalt p{margin:0;line-height:1.5}
    .b-inhalt ul{margin:0;padding-left:1.2em;line-height:1.5}
    .b-voll{grid-column:1/-1}
    .b-box{background:#17243a;border:1px solid #2a3f62;border-radius:.7em;padding:.7em .9em}
    .neu-marke{background:#f4c430;color:#111;border-radius:.6em;padding:0 .4em;font-size:.8em;font-weight:700}
    .upd{background:#2b2615;border-left:4px solid #f4c430;padding:.4em .7em;margin-top:.4em;border-radius:.4em}
    .zeilen div{display:flex;justify-content:space-between;padding:.15em 0}
  </style>
  <div class="knopf" title="Bundesliga-Tipps (Alt+B)"><span class="ball">⚽</span><span class="ktext">BL</span><span class="punkt"></span><span class="neu">NEU</span></div>
  <div class="panel">
    <div class="kopf">
      <button class="kb" data-a="zurueck" title="Vorheriger Spieltag">◀</button>
      <span class="titel">Bundesliga</span>
      <button class="kb" data-a="vor" title="Nächster Spieltag">▶</button>
      <button class="kb" data-a="heute" title="Zum nächsten Spieltag">⏭ Nächster</button>
      <span style="width:1em"></span>
      <button class="kb" data-tab="spiele">Spiele & Tipps</button>
      <button class="kb" data-tab="tabelle">Tabelle</button>
      <span class="platz"></span>
      <span class="laden">lädt …</span>
      <span class="stand-tipps"></span>
      <button class="kb" data-a="neu" title="Aktualisieren">↻</button>
      <button class="kb" data-a="zu" title="Schließen (Esc)">✕</button>
    </div>
    <div class="leiste"></div>
    <div class="inhalt"></div>
    <div class="fuss"><span class="f1"></span><span class="f2"></span></div>
    <div class="schleier"><div class="bericht"></div></div>
  </div>`;

  const $ = s => wurzel.querySelector(s);
  const knopf = $('.knopf'), panel = $('.panel'), inhalt = $('.inhalt'), leiste = $('.leiste');
  const schleier = $('.schleier'), berichtBox = $('.bericht');

  function zeigeLaden(an) { $('.laden').classList.toggle('an', an); }

  // Knopf verschiebbar, Position wird gespeichert
  (function () {
    const pos = sp.get('posKnopf', null);
    if (pos) { knopf.style.left = pos.x + 'px'; knopf.style.top = pos.y + 'px'; }
    else { knopf.style.right = '18px'; knopf.style.bottom = '18px'; }
    let start = null, bewegt = false;
    knopf.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const r = knopf.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; bewegt = false;
      try { knopf.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    });
    knopf.addEventListener('pointermove', e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!bewegt && Math.abs(dx) + Math.abs(dy) < 5) return;
      bewegt = true;
      const r = knopf.getBoundingClientRect();
      const x = Math.max(0, Math.min(start.l + dx, window.innerWidth - r.width));
      const y = Math.max(0, Math.min(start.t + dy, window.innerHeight - r.height));
      knopf.style.left = x + 'px'; knopf.style.top = y + 'px'; knopf.style.right = 'auto'; knopf.style.bottom = 'auto';
    });
    knopf.addEventListener('pointerup', () => {
      if (!start) return;
      if (bewegt) { const r = knopf.getBoundingClientRect(); sp.set('posKnopf', { x: Math.round(r.left), y: Math.round(r.top) }); }
      else umschalten();
      start = null;
    });
  })();

  function umschalten(an) {
    z.offen = an === undefined ? !z.offen : an;
    sp.set('panelOffen', z.offen);
    if (!z.offen) schliesseBericht();
    panel.classList.toggle('an', z.offen);
    knopf.classList.toggle('weg', z.offen);
    if (z.offen) {
      merkeGesehen();
      zeichne();
      const alt = !z.letzteAktualisierung || (Date.now() - z.letzteAktualisierung) > 60000;
      if (alt) aktualisiere(false);
    } else zeichneKnopf();
  }

  document.addEventListener('keydown', e => {
    if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === 'KeyB') { e.preventDefault(); umschalten(); }
    else if (e.key === 'Escape' && z.offen) {
      if (z.bericht != null) schliesseBericht(); else umschalten(false);
    }
  }, true);

  wurzel.addEventListener('click', e => {
    if (e.target === schleier) { schliesseBericht(); return; }
    const b = e.target.closest('[data-a],[data-tab],[data-bericht]');
    if (!b) return;
    if (b.dataset.tab) { z.tab = b.dataset.tab; zeichne(); return; }
    if (b.dataset.bericht) { oeffneBericht(Number(b.dataset.bericht)); return; }
    const a = b.dataset.a;
    if (a === 'zu') umschalten(false);
    else if (a === 'bzu') schliesseBericht();
    else if (a === 'neu') aktualisiere(true);
    else if (a === 'zurueck' || a === 'vor' || a === 'heute') {
      let nr = z.angezeigt || z.aktuellerSpieltag || 1;
      nr = a === 'heute' ? z.aktuellerSpieltag : nr + (a === 'vor' ? 1 : -1);
      if (!nr || nr < 1 || nr > 34) return;
      z.angezeigt = nr; z.tab = 'spiele';
      if (z.spiele[nr]) zeichne();
      zeigeLaden(true);
      ladeSpieltag(nr).then(() => { zeigeLaden(false); zeichne(); }).catch(err => { zeigeLaden(false); z.fehler = 'Spieltag ' + nr + ' nicht ladbar (' + err.message + ').'; zeichne(); });
    }
  });

  function merkeGesehen() {
    if (z.tipps && z.tipps.stand) sp.set('gesehenStand', z.tipps.stand);
  }

  function sterne(n) { n = Math.max(0, Math.min(5, n || 0)); return '★'.repeat(n) + '☆'.repeat(5 - n); }

  function bewertung(markt, s) {
    if (!markt || !s.stand || s.art === 'offen') return '';
    const w = werte(markt, s.stand.h, s.stand.a);
    if (!w) return '';
    if (s.art === 'live') return `<span class="e" title="Stand jetzt: ${SYMBOL_TEXT[w]}">${w === 'gewonnen' ? '🟢' : w === 'verloren' ? '🔴' : '⚪'}</span>`;
    return `<span class="e" title="${SYMBOL_TEXT[w]}">${SYMBOL[w]}</span>`;
  }

  function teamHtml(t, seite) {
    const r = rang(t.teamId);
    const img = wappenImg(t);
    const rr = r ? `<span class="r">${r}.</span>` : '';
    const n = `<span class="n" title="${esc(t.teamName)}">${esc(name(t))}</span>`;
    return seite === 'h' ? `<div class="team h">${rr}${n}${img}</div>` : `<div class="team">${img}${n}${rr}</div>`;
  }

  function getipptesFeld(markt) {
    const m = String(markt || '').toUpperCase();
    return { '1': '1', 'X': 'X', '2': '2', 'DNB1': '1', 'DNB2': '2' }[m] || null;
  }

  function karteHtml(m, st) {
    const s = status(m);
    const tp = tippZuSpiel(st, m.matchID);
    const d = anstoss(m);
    let chip = '';
    if (s.art === 'live') chip = `<span class="chip live">LIVE ${s.minute}</span>`;
    else if (s.art === 'ende') chip = `<span class="chip ende">Ende</span>`;
    else if (tp) chip = `<span class="sterne" title="Sicherheit des Tipps">${sterne(tp.sicherheit)}</span>`;
    const erg = s.art === 'offen'
      ? `<div class="ergebnis offen">${zeitText(d)}</div>`
      : `<div class="ergebnis ${s.art === 'live' ? 'live' : ''}">${s.stand ? s.stand.h + ':' + s.stand.a : '–:–'}</div>`;
    let html = `<div class="karte ${s.art === 'live' ? 'live' : ''}">
      <div class="k-oben"><span>${tagText(d)}${s.art === 'offen' ? '' : ' · ' + zeitText(d) + ' Uhr'}</span>${chip}</div>
      <div class="paarung">${teamHtml(m.team1, 'h')}${erg}${teamHtml(m.team2, 'g')}</div>`;
    if (!tp) return html + `<div class="leer">Noch keine Tipps für dieses Spiel.</div></div>`;
    const w = tp.wahrsch || {};
    if (w['1'] != null) {
      html += `<div><div class="balken"><i class="b1" style="width:${w['1']}%"></i><i class="bx" style="width:${w['X']}%"></i><i class="b2" style="width:${w['2']}%"></i></div>
        <div class="prozent"><span>Heim ${Math.round(w['1'])} %</span><span>Remis ${Math.round(w['X'])} %</span><span>Gast ${Math.round(w['2'])} %</span></div></div>`;
    }
    const q = tp.quoten || {}, gf = getipptesFeld(tp.tipp && tp.tipp.markt);
    html += `<div class="quoten">${['1', 'X', '2'].map(k => `<div class="${gf === k ? 'getippt' : ''}"${q[k] == null && w[k] ? ' title="Keine Buchmacher-Quote gefunden – faire Quote aus der Wahrscheinlichkeit berechnet"' : ''}><small>${k}</small>${quoteText(q[k], w[k])}</div>`).join('')}</div>`;
    if (tp.tipp) {
      html += `<div class="tipp"><span>🎯</span><span class="t" title="${esc(tp.tipp.text)}">${esc(tp.tipp.text)}</span>${tp.tipp.quote ? `<span class="q">@ ${zahl(tp.tipp.quote)}</span>` : ''}${bewertung(tp.tipp.markt, s)}</div>`;
    }
    if (tp.alt) {
      html += `<div class="alt"><span>↪</span><span class="t" title="${esc(tp.alt.text)}">${esc(tp.alt.text)}</span>${tp.alt.quote ? `<span>@ ${zahl(tp.alt.quote)}</span>` : ''}${bewertung(tp.alt.markt, s)}</div>`;
    }
    const nu = neueUpdates(m.matchID, tp);
    html += `<button class="bericht-knopf" data-bericht="${m.matchID}">📋 Bericht${nu ? `<span class="upd-zahl">${nu} neue${nu > 1 ? '' : 's'} Update${nu > 1 ? 's' : ''}</span>` : ''}</button>`;
    return html + '</div>';
  }

  const euro = v => v.toFixed(2).replace('.', ',') + ' €';

  // Status eines Wett-Teils: 'gewonnen' | 'verloren' | 'zurueck' | null (offen)
  function teilStatus(t, spiele) {
    const m = spiele.find(x => x.matchID === t.matchID);
    const s = m ? status(m) : null;
    if (s && s.art === 'ende' && s.stand) return werte(t.markt, s.stand.h, s.stand.a);
    return null;
  }

  function kombinationen(arr, k) {
    const erg = [];
    (function weiter(start, wahl) {
      if (wahl.length === k) { erg.push(wahl.slice()); return; }
      for (let i = start; i < arr.length; i++) { wahl.push(arr[i]); weiter(i + 1, wahl); wahl.pop(); }
    })(0, []);
    return erg;
  }

  // Auszahlung einer Kombi aus Teilen: max = alle gewinnen; aktuell = nach bisherigen Ergebnissen
  function kombiWert(teile, einsatz, stati) {
    let max = einsatz, tot = false, offen = false;
    teile.forEach(t => {
      const w = stati.get(t);
      if (w === 'verloren') tot = true;
      else if (w === 'zurueck') { /* Quote 1 */ }
      else { max *= (t.quote || 1); if (w == null) offen = true; }
    });
    return { max: tot ? 0 : max, tot, fertig: tot || !offen };
  }

  function wetteHtml(wt, spiele) {
    const teile = wt.teile || [];
    if (!teile.length) return '';
    const stati = new Map(teile.map(t => [t, teilStatus(t, spiele)]));
    const zeilen = teile.map(t => {
      const w = stati.get(t);
      return `<span>${w ? SYMBOL[w] : '⏳'} ${esc(t.text)} <b>${zahl(t.quote)}</b></span>`;
    }).join('');
    let kopf, info;
    if (wt.art === 'system') {
      const k = wt.k || 3, je = wt.einsatzJe || 5;
      const reihen = kombinationen(teile, k).map(r => kombiWert(r, je, stati));
      const einsatz = reihen.length * je;
      const maxAlle = reihen.reduce((a, r) => a + r.max, 0);
      const fertig = teile.every(t => stati.get(t) != null);
      const treffer = teile.filter(t => stati.get(t) === 'gewonnen' || stati.get(t) === 'zurueck').length;
      // Mindestgewinn, wenn genau k Tipps sitzen (schwächste k-er Reihe)
      const minK = Math.min(...kombinationen(teile, k).map(r => r.reduce((a, t) => a * (t.quote || 1), je)));
      kopf = `🎲 ${esc(wt.titel || (k + ' aus ' + teile.length))} · ${reihen.length} × ${euro(je)} = ${euro(einsatz)}`;
      if (fertig) info = maxAlle > 0 ? `✅ Auszahlung ${euro(maxAlle)} (${treffer}/${teile.length} richtig)` : `❌ ${treffer}/${teile.length} richtig – zu wenig`;
      else info = `alle ${teile.length} richtig: <b>${euro(kombinationen(teile, k).reduce((a, r) => a + r.reduce((x, t) => x * (t.quote || 1), je), 0))}</b> · ${k} richtig: ab <b>${euro(minK)}</b>`;
    } else {
      const einsatz = wt.einsatz || 10;
      const r = kombiWert(teile, einsatz, stati);
      const gesamt = teile.reduce((a, t) => a * (t.quote || 1), 1);
      kopf = `🧩 ${esc(wt.titel || 'Kombi')} · Quote ${zahl(gesamt)} · Einsatz ${euro(einsatz)}`;
      if (r.tot) info = '❌ verloren';
      else if (r.fertig) info = `✅ Auszahlung ${euro(r.max)}`;
      else info = `möglicher Gewinn: <b>${euro(einsatz * gesamt)}</b>`;
    }
    return `<div class="kombi"><div class="w-kopf"><b>${kopf}</b><span class="w-info">${info}</span></div><div class="w-teile">${zeilen}</div></div>`;
  }

  function kombiHtml(st, spiele) {
    if (!st) return '';
    const wetten = st.wetten || (st.kombi ? [Object.assign({ art: 'kombi' }, st.kombi)] : []);
    return wetten.map(w => wetteHtml(w, spiele)).join('');
  }

  function bilanzHtml(st, spiele) {
    if (!st) return '';
    let n = 0, r = 0;
    spiele.forEach(m => {
      const tp = tippZuSpiel(st, m.matchID), s = status(m);
      if (tp && tp.tipp && s.art === 'ende' && s.stand) {
        const w = werte(tp.tipp.markt, s.stand.h, s.stand.a);
        if (w && w !== 'zurueck') { n++; if (w === 'gewonnen') r++; }
      }
    });
    return `<div class="bilanz" title="Wie viele Haupttipps bei beendeten Spielen richtig waren">🎯 ${n ? 'Tipps: ' + r + ' von ' + n + ' richtig' : 'Tipps: noch kein Spiel beendet'}</div>`;
  }

  function tabelleHtml() {
    if (!z.tabelle.length) return '<div class="ohne">Tabelle nicht verfügbar.</div>';
    const ids = new Set((z.spiele[z.angezeigt] || []).flatMap(m => [m.team1.teamId, m.team2.teamId]));
    return `<table><tr><th>#</th><th>Team</th><th>Sp</th><th>S</th><th>U</th><th>N</th><th>Tore</th><th>Diff</th><th>Pkt</th></tr>` +
      z.tabelle.map((t, i) => {
        const p = i + 1;
        const kl = (p <= 4 ? 'cl' : p <= 6 ? 'el' : p === 16 ? 'rel' : p >= 17 ? 'ab' : '');
        return `<tr class="${kl}"><td>${p}</td><td>${wappenImg(t)}${esc(t.teamName)}</td><td>${t.matches}</td><td>${t.won}</td><td>${t.draw}</td><td>${t.lost}</td><td>${t.goals}:${t.opponentGoals}</td><td>${t.goalDiff > 0 ? '+' : ''}${t.goalDiff}</td><td><b>${t.points}</b></td></tr>`;
      }).join('') + '</table>';
  }

  // ---------- Bericht-Panel ----------
  // Gelesene Updates merken: Kennung je Update = Datum + Text
  const updKennung = u => (u.datum || '') + '|' + (u.text || '');
  function neueUpdates(matchID, tp) {
    const gelesen = sp.get('gelesen_' + matchID, []);
    return (tp.updates || []).filter(u => !gelesen.includes(updKennung(u))).length;
  }
  function alsGelesen(matchID) {
    const tp = tippZuSpiel(tippsFuer(z.angezeigt), matchID);
    if (tp) sp.set('gelesen_' + matchID, (tp.updates || []).map(updKennung));
  }
  function oeffneBericht(matchID) { z.bericht = matchID; zeichneBericht(); alsGelesen(matchID); }
  function schliesseBericht() { const war = z.bericht != null; z.bericht = null; schleier.classList.remove('an'); if (war && z.offen) zeichne(); }

  function zeichneBericht() {
    if (z.bericht == null) { schleier.classList.remove('an'); return; }
    const spiele = z.spiele[z.angezeigt] || [];
    const m = spiele.find(x => x.matchID === z.bericht);
    const tp = m && tippZuSpiel(tippsFuer(z.angezeigt), m.matchID);
    if (!m || !tp) { schliesseBericht(); return; }
    const s = status(m), h = m.team1, a = m.team2, d = anstoss(m);
    const gelesenVorher = sp.get('gelesen_' + m.matchID, []);
    const stand = s.stand ? ` ${s.stand.h}:${s.stand.a}${s.art === 'live' ? ' (live)' : ''}` : '';
    const liste = arr => (arr && arr.length) ? '<ul>' + arr.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '<p style="color:#8ea2bf">keine aktuellen Angaben</p>';
    const q = tp.quoten || {}, w = tp.wahrsch || {};
    const zeileTipp = (lbl, t) => t ? `<div><span>${lbl}: <b>${esc(t.text)}</b></span><span>${t.quote ? '@ ' + zahl(t.quote) : ''} ${bewertung(t.markt, s)}</span></div>` : '';
    berichtBox.innerHTML = `
      <div class="b-kopf">
        ${wappenImg(h)}
        <span class="titel">${esc(h.teamName)} – ${esc(a.teamName)}${esc(stand)}</span>
        ${wappenImg(a)}
        <button class="kb" data-a="bzu" title="Schließen (Esc)">✕</button>
      </div>
      <div class="b-inhalt">
        <div class="b-box"><h3>Bewertung · ${tagText(d)} ${zeitText(d)} Uhr · Sicherheit <span class="sterne">${sterne(tp.sicherheit)}</span></h3><p>${esc(tp.analyse)}</p></div>
        <div class="b-box zeilen"><h3>Tipps & Quoten</h3>
          ${zeileTipp('🎯 Haupttipp', tp.tipp)}${zeileTipp('↪ Alternative', tp.alt)}
          <div><span>Quoten 1 / X / 2</span><span>${quoteText(q['1'], w['1'])} / ${quoteText(q['X'], w['X'])} / ${quoteText(q['2'], w['2'])}</span></div>
          ${['1', 'X', '2'].some(k => q[k] == null && w[k]) ? '<div style="font-size:.8em;color:#9fb0c8"><span>≈ = keine Buchmacher-Quote gefunden, faire Quote aus der Wahrscheinlichkeit (Buchmacher meist etwas niedriger)</span></div>' : ''}
          ${w['1'] != null ? `<div><span>Wahrscheinlichkeit</span><span>${Math.round(w['1'])} % / ${Math.round(w['X'])} % / ${Math.round(w['2'])} %</span></div>` : ''}
        </div>
        <div class="b-box"><h3>Ausfälle ${esc(name(h))}</h3>${liste((tp.ausfaelle || {}).heim)}</div>
        <div class="b-box"><h3>Ausfälle ${esc(name(a))}</h3>${liste((tp.ausfaelle || {}).gast)}</div>
        ${(tp.updates || []).length ? `<div class="b-box b-voll"><h3>Updates aus den täglichen Checks</h3>${tp.updates.map(u => `<div class="upd"><b>${esc(u.datum)}</b> ${gelesenVorher.includes(updKennung(u)) ? '' : '<span class="neu-marke">NEU</span> '}${esc(u.text)}</div>`).join('')}</div>` : ''}
      </div>`;
    schleier.classList.add('an');
    versteckeKaputteBilder();
  }

  function zeichneKnopf() {
    const nr = z.aktuellerSpieltag;
    $('.ktext').textContent = nr ? 'BL · ' + nr + '. Spieltag' : 'BL';
    const spiele = z.spiele[nr] || [];
    $('.punkt').classList.toggle('an', spiele.some(m => status(m).art === 'live'));
    const gesehen = sp.get('gesehenStand', '');
    $('.neu').classList.toggle('an', !!(z.tipps && z.tipps.stand && z.tipps.stand !== gesehen && !z.offen));
  }

  function zeichne() {
    zeichneKnopf();
    panel.classList.toggle('an', z.offen);
    knopf.classList.toggle('weg', z.offen);
    if (!z.offen) return;
    wurzel.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('aktiv', b.dataset.tab === z.tab));
    const nr = z.angezeigt;
    const st = tippsFuer(nr);
    $('.titel').textContent = nr ? nr + '. Spieltag' + (nr === z.aktuellerSpieltag ? ' · nächster' : '') : 'Bundesliga';
    $('[data-a="zurueck"]').disabled = !nr || nr <= 1;
    $('[data-a="vor"]').disabled = !nr || nr >= 34;
    $('[data-a="heute"]').disabled = !z.aktuellerSpieltag || nr === z.aktuellerSpieltag;
    $('.stand-tipps').innerHTML = z.tipps && z.tipps.standText ? `Tipps vom ${esc(z.tipps.standText)}<br>Quelle: ${esc(z.tippsQuelle)}` : '';

    const spiele = z.spiele[nr] || [];
    let l = z.fehler ? `<div class="fehler">⚠ ${esc(z.fehler)}</div>` : '';
    if (z.tab === 'spiele') l += kombiHtml(st, spiele);
    leiste.innerHTML = l;
    leiste.style.display = l ? 'flex' : 'none';

    let html;
    if (z.tab === 'tabelle') {
      html = tabelleHtml() + `<div class="legende"><span><i style="background:#3a86ff"></i>Champions League</span><span><i style="background:#f4a261"></i>Europa League</span><span><i style="background:#ffb703"></i>Relegation</span><span><i style="background:#e5383b"></i>Abstieg</span></div>`;
      inhalt.innerHTML = `<div style="height:calc(100% - 2em)">${html}</div>`;
    } else {
      html = '<div class="raster">';
      if (!spiele.length) html += `<div class="ohne">Keine Spieldaten geladen.</div>`;
      else if (!st) html += (z.aktuellerSpieltag && nr < z.aktuellerSpieltag)
        ? `<div class="ohne">Für den ${nr}. Spieltag wurden keine Tipps erstellt.</div>`
        : `<div class="ohne">Für den ${nr}. Spieltag gibt es noch keine Tipps – sie erscheinen hier automatisch, sobald Claude sie erstellt hat.</div>`;
      spiele.forEach(m => { html += karteHtml(m, st); });
      inhalt.innerHTML = html + '</div>';
    }
    $('.f1').textContent = '';
    $('.f2').textContent = (z.letzteAktualisierung ? 'aktualisiert ' + zeitText(z.letzteAktualisierung) + ' Uhr · ' : '') + 'v' + VERSION;
    if (z.bericht != null) zeichneBericht();
    versteckeKaputteBilder();
  }

  function versteckeKaputteBilder() {
    wurzel.querySelectorAll('img').forEach(i => {
      if (i.dataset.g) return; i.dataset.g = '1';
      i.addEventListener('error', () => { (i.closest('.wappen') || i).style.visibility = 'hidden'; });
    });
  }
  // ---------- Zeitplan ----------
  let timer = null, tippsTimer = null;
  function plane() {
    clearTimeout(timer);
    const spiele = z.spiele[z.angezeigt] || [];
    const jetzt = Date.now();
    const live = spiele.some(m => status(m).art === 'live');
    const bald = spiele.some(m => !m.matchIsFinished && Math.abs(anstoss(m) - jetzt) < 30 * 60000);
    const ms = live ? 60000 : bald ? 120000 : 10 * 60000;
    timer = setTimeout(() => { if (document.visibilityState === 'visible') aktualisiere(false); else plane(); }, ms);
  }
  tippsTimer = setInterval(() => { if (document.visibilityState === 'visible') ladeTipps().then(zeichne); }, 30 * 60000);

  // Start
  z.tipps = null;
  aktualisiere(true).then(() => { if (z.offen) merkeGesehen(); zeichneKnopf(); });
})();
