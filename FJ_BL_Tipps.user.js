// ==UserScript==
// @name         FJ BL Tipps
// @namespace    FJ
// @version      2026.4.8
// @description  Zeigt den nächsten Bundesliga-Spieltag mit Claudes Bewertungen und Tipps, dazu Tabelle als 4K-Hintergrundbild auf Knopfdruck (live: Spielplan, Ergebnisse, Tabelle über OpenLigaDB; Tipps per Auto-Update aus GitHub)
// @author       FJAESCHK
// @match        https://www.amazonlogistics.eu/gtdr/*
// @match        https://www.google.de/*
// @match        https://www.google.com/*
// @include      /^https:\/\/www\.google\.[a-z.]+\/.*$/
// @noframes
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      api.openligadb.de
// @connect      raw.githubusercontent.com
// @connect      upload.wikimedia.org
// @connect      i.imgur.com
// @connect      assets.dfb.de
// @connect      *
// @updateURL    https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/FJ_BL_Tipps.user.js
// @downloadURL  https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/FJ_BL_Tipps.user.js
// ==/UserScript==

(function () {
  'use strict';

  const VERSION = '2026.4.8';
  const TIPPS_URL = 'https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/tipps.json';
  const API = 'https://api.openligadb.de';
  const LIGA = 'bl1';
  const TZ = 'Europe/Berlin';

  // Fallback, falls GitHub nicht erreichbar ist (Stand bei Auslieferung dieser Version)
  const EINGEBAUTE_TIPPS = {"format": 1, "stand": "2026-12-16T01:45:00+01:00", "standText": "16.12.2026, 01:45 Uhr", "saison": 2026, "spieltage": {"14": {"titel": "14. Spieltag · 18.–20.12.2026", "hinweis": "Quoten können sich bis zum Anpfiff ändern. Aufstellungen kurz vor dem Spiel prüfen. Nur mit Geld spielen, dessen Verlust kein Problem ist.", "spiele": [{"matchID": 83273, "wahrsch": {"1": 70.4, "X": 15.8, "2": 13.8}, "quoten": {"1": 1.3, "X": 7.1, "2": 9.05}, "tipp": {"text": "Beide Teams treffen", "markt": "BTTS", "quote": 1.44}, "alt": {"text": "Werder +1,5 Handicap", "markt": "HC2:+1.5", "quote": 2.19}, "sicherheit": 3, "ausfaelle": {"heim": ["Kane (Syndesmose, Monate)", "Musiala (Oberschenkel)", "Kimmich (gesperrt, Einspruch abgelehnt)", "Laimer", "Neuer (Fuß)", "Saibari", "fraglich: Urbig (Schädelprellung)", "fraglich: Olise (Fuß)"], "gast": []}, "analyse": "Bayern ist stark geschwächt: ohne Kane fiel in zwei Ligaspielen nur ein Tor, zuletzt 1:3 in Hoffenheim. Werder trifft auswärts fast immer (5 von 6), Füllkrug hat 11 Ligatore. Bayern gewinnt trotzdem 26 der letzten 28 Duelle – deshalb eher auf Tore beider Teams als auf den Sieger zur Quote 1,30.", "updates": [{"datum": "15.12.", "text": "Kimmich bleibt gesperrt (Einspruch abgelehnt). Olise/Urbig: Klarheit erst bei der PK am Donnerstag."}], "ergebnisse": ["2:1", "3:1", "1:1"]}, {"matchID": 83275, "wahrsch": {"1": 65.2, "X": 17.5, "2": 17.3}, "quoten": {"1": 1.53, "X": null, "2": 5.65}, "tipp": {"text": "Leverkusen-Sieg", "markt": "1", "quote": 1.53}, "alt": null, "sicherheit": 4, "ausfaelle": {"heim": ["Andrich (Wade)", "fraglich: Schick (Oberschenkel, 13 Ligatore)", "Medina: Sperre nach Einspruch verkürzt – Einsatz möglich"], "gast": ["Robin Koch (nach OP bis Januar)"]}, "analyse": "Leverkusen hat die letzten vier Ligaduelle gewonnen und zuletzt auch ohne Schick 3:0 in Bremen. Frankfurt ist auswärts schwach (1 Sieg aus 7, 17 Gegentore), aber seit acht Pflichtspielen ungeschlagen. Handicap −1 nur, wenn Schick sicher spielt.", "updates": [{"datum": "15.12.", "text": "Medinas Sperre laut Sportschau verkürzt – Rückkehr am Samstag möglich, noch nicht bestätigt."}], "ergebnisse": ["2:0", "2:1", "3:1"]}, {"matchID": 83277, "wahrsch": {"1": 59.0, "X": 20.5, "2": 20.5}, "quoten": {"1": 1.69, "X": 4.67, "2": 4.72}, "tipp": {"text": "Augsburg-Sieg", "markt": "1", "quote": 1.69}, "alt": null, "sicherheit": 4, "ausfaelle": {"heim": ["Banks (Knie)", "fraglich: Mounié"], "gast": ["Curda (Oberschenkelbruch, Monate)", "Gayret", "Awortwie-Grant"]}, "analyse": "Augsburg hat in allen 13 Ligaspielen getroffen. Paderborn hat auswärts noch nicht gewonnen (2 Tore in 6 Spielen) und in Augsburg noch nie. Risiko: Augsburgs Schwäche bei Standards. Sicherster Tipp des Spieltags.", "updates": [], "ergebnisse": ["2:0", "2:1", "1:0"]}, {"matchID": 83278, "wahrsch": {"1": 50.1, "X": 24.1, "2": 25.8}, "quoten": {"1": 1.92, "X": 4.11, "2": 3.96}, "tipp": {"text": "Köln oder Remis (X2)", "markt": "X2", "quote": 1.97}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": ["Potulski (Muskel)", "Silas (Trainingsrückstand)"], "gast": ["Hübers (Knie-OP)", "Dallinga (Kreuzband)", "Skhiri (Reha)", "Schmied (bis Jahresende)", "Castro-Montes", "Schwäbe: Rücken, soll aber spielen"]}, "analyse": "Köln ist seit fünf Duellen gegen Mainz ungeschlagen, defensiv stabiler (18 vs. 28 Gegentore) und kommt mit dem 4:1 gegen Leipzig. Mainz kassiert ligaweit die meisten Tore in der Anfangsphase. Fällt Schwäbe doch aus: eher auslassen.", "updates": [{"datum": "15.12.", "text": "Köln plant Schwäbe trotz Rückenproblemen fest ein."}], "ergebnisse": ["1:1", "1:2", "0:1"]}, {"matchID": 83281, "wahrsch": {"1": 51.4, "X": 23.7, "2": 24.9}, "quoten": {"1": 1.97, "X": 4.02, "2": 3.85}, "tipp": {"text": "Elversberg-Sieg", "markt": "1", "quote": 1.97}, "alt": {"text": "Elversberg oder Remis (1X)", "markt": "1X", "quote": 1.3}, "sicherheit": 3, "ausfaelle": {"heim": ["Seifert (lange)", "fraglich: Campbell (Sprunggelenk)"], "gast": ["Omari (Syndesmose)", "Remberg (Kreuzband)", "Muheim (Wade)", "fraglich: Poulsen (Hüfte)", "Nadir", "Pherai"]}, "analyse": "Elversberg holte zu Hause 12 von 18 Punkten (17 Tore) und gewann zuletzt 5:2 und 4:1. Der HSV hat die zweitschwächste Offensive und auswärts 6:18 Tore, dazu fehlt die halbe Abwehr.", "updates": [], "ergebnisse": ["2:1", "2:0", "1:1"]}, {"matchID": 83274, "wahrsch": {"1": 42.8, "X": 23.1, "2": 34.1}, "quoten": {"1": 2.32, "X": 4.11, "2": 2.92}, "tipp": {"text": "Beide Teams treffen", "markt": "BTTS", "quote": null}, "alt": {"text": "Leipzig Draw No Bet", "markt": "DNB1", "quote": 1.77}, "sicherheit": 3, "ausfaelle": {"heim": ["Lukeba (Muskel)", "Estève (Kopf)"], "gast": ["Kobel (Knie-OP, bis Januar) – Meyer im Tor", "Nmecha (5. Gelbe)"]}, "analyse": "Leipzig hat die beste Offensive (36 Tore) und zu Hause 24:5 Tore, aber zuletzt 1:3 gegen Mainz und 1:4 in Köln. Der BVB ist auswärts ungeschlagen, muss aber ohne Kobel und Nmecha ran. Beide Abwehrreihen sind geschwächt – deshalb Tore auf beiden Seiten statt Sieger.", "updates": [{"datum": "15.12.", "text": "Kobel-Ausfall offiziell bestätigt, Meyer steht im Tor."}], "ergebnisse": ["2:2", "1:2", "2:1"]}, {"matchID": 83276, "wahrsch": {"1": 46.9, "X": 24.3, "2": 28.8}, "quoten": {"1": 2.2, "X": 4.0, "2": 3.23}, "tipp": {"text": "Freiburg oder Remis (1X)", "markt": "1X", "quote": null}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": ["Scherhant (wohl bis Jahresende)"], "gast": ["Chabot (bis Jahresende)"]}, "analyse": "Freiburg ist Dritter und kommt mit einem 4:1 in Mainz. Stuttgart verlor zuletzt 2:5 in Elversberg, die Abwehr wackelt. Ausfalldaten für dieses Spiel sind weniger aktuell.", "updates": [{"datum": "15.12.", "text": "Beste Quoten im Anbieter-Vergleich (Oddspedia): 2,20 / 4,00 / 3,23."}], "ergebnisse": ["2:1", "1:1", "2:0"]}, {"matchID": 83279, "wahrsch": {"1": 23.8, "X": 22.6, "2": 53.6}, "quoten": {"1": 3.39, "X": null, "2": 1.88}, "tipp": {"text": "Hoffenheim-Sieg", "markt": "2", "quote": 1.88}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": [], "gast": []}, "analyse": "Union ist Vorletzter mit 1 Sieg und 11:32 Toren. Hoffenheim kommt mit Rückenwind vom 3:1 gegen Bayern. In den direkten Duellen fallen im Schnitt 3,5 Tore. Ausfalllisten sind hier zu alt, um sie zu werten.", "updates": [], "ergebnisse": ["1:2", "0:2", "1:1"]}, {"matchID": 83280, "wahrsch": {"1": 44.2, "X": 25.4, "2": 30.4}, "quoten": {"1": 2.21, "X": 3.95, "2": 3.24}, "tipp": {"text": "Unter 2,5 Tore", "markt": "U2.5", "quote": 2.35}, "alt": null, "sicherheit": 2, "ausfaelle": {"heim": [], "gast": []}, "analyse": "Kellerduell: Schalke trifft kaum (wenige Tore, vor allem zu Hause), gewann aber zuletzt 3:1 in Hamburg. Gladbach ist Letzter, holte zuletzt ein 2:2 gegen Frankfurt. Beide spielen unter großem Druck – eher ein zähes Spiel.", "updates": [{"datum": "15.12.", "text": "Beste Quoten im Anbieter-Vergleich (Oddspedia): 2,21 / 3,95 / 3,24. Unter 2,5 Tore steht bei bet365 bei ca. 2,35."}], "ergebnisse": ["1:0", "1:1", "0:0"]}], "wetten": [{"art": "kombi", "titel": "3er-Kombi", "einsatz": 10, "teile": [{"matchID": 83277, "text": "Augsburg-Sieg", "markt": "1", "quote": 1.69}, {"matchID": 83275, "text": "Leverkusen-Sieg", "markt": "1", "quote": 1.53}, {"matchID": 83281, "text": "Elversberg oder Remis (1X)", "markt": "1X", "quote": 1.3}]}, {"art": "system", "titel": "System 3 aus 4", "k": 3, "einsatzJe": 5, "teile": [{"matchID": 83281, "text": "Elversberg-Sieg", "markt": "1", "quote": 1.97}, {"matchID": 83278, "text": "Köln oder Remis (X2)", "markt": "X2", "quote": 1.97}, {"matchID": 83279, "text": "Hoffenheim-Sieg", "markt": "2", "quote": 1.88}, {"matchID": 83273, "text": "Bayern–Werder: beide treffen", "markt": "BTTS", "quote": 1.44}]}]}}};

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
  // Vollständige Vereinsnamen für die Karten
  const VOLLNAMEN = {
    40: 'FC Bayern München', 134: 'SV Werder Bremen', 6: 'Bayer 04 Leverkusen', 91: 'Eintracht Frankfurt',
    95: 'FC Augsburg', 31: 'SC Paderborn 07', 81: '1. FSV Mainz 05', 65: '1. FC Köln', 198: 'SV 07 Elversberg',
    100: 'Hamburger SV', 1635: 'RB Leipzig', 7: 'Borussia Dortmund', 112: 'SC Freiburg', 16: 'VfB Stuttgart',
    80: '1. FC Union Berlin', 175: 'TSG Hoffenheim', 9: 'FC Schalke 04', 87: 'Borussia Mönchengladbach'
  };
  const vollName = t => VOLLNAMEN[t.teamId] || t.teamName || t.shortName;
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

    .karte{background:#17243a;border:1px solid #2a3f62;border-radius:.8em;padding:.6em .8em;display:flex;flex-direction:column;justify-content:space-between;gap:.25em;min-height:0}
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
    .team .wappen{width:min(3.8em,5.6vh);height:min(3.8em,5.6vh)}
    .team .wappen img{width:76%;height:76%}
    .team .n{font-size:1.2em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
    .team .n.zweizeilig{white-space:normal;line-height:1.05;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;text-overflow:clip}
    .team .r{font-size:.8em;color:#8ea2bf;flex:0 0 auto}
    .mitte{display:flex;flex-direction:column;align-items:center;gap:.1em;min-width:4.6em}
    .m-datum{font-size:.82em;color:#9fb0c8;white-space:nowrap}
    .mitte .chip{font-size:.75em}
    .ergebnis{font-size:1.9em;font-weight:800;line-height:1.05;text-align:center}
    .ergebnis.live{color:#ff6b6e}
    .ergebnis.offen{font-size:1.35em;color:#8ea2bf}
    .balken{display:flex;height:.55em;border-radius:.3em;overflow:hidden}
    .balken i{display:block}
    .b1{background:#3a86ff}.bx{background:#8d99ae}.b2{background:#ef476f}
    .prozent{display:flex;justify-content:space-between;font-size:.8em;color:#a9b8cd;margin-top:.15em}
    .quoten{display:flex;gap:.4em}
    .quoten div{flex:1;text-align:center;background:#0f1828;border-radius:.4em;padding:.12em 0;font-weight:600}
    .quoten small{color:#7f93b0;margin-right:.35em;font-weight:400}
    .quoten .getippt{outline:2px solid #3fae6f;background:#1f3b2c;cursor:help;font-weight:700}
    .quoten .extra{flex:1.25;white-space:nowrap}
    .quoten .e{margin-left:.35em;font-size:1em}
    .geschaetzt{color:#9fb0c8;font-style:italic;font-weight:500}
    .tipp{display:flex;align-items:center;gap:.5em;padding:.32em .65em;border-radius:.55em;background:#1f3b2c;border:1px solid #2f6b4a;font-size:1.08em}
    .tipp .t{flex:1;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .tipp .q{color:#c8f0d8;font-weight:600;white-space:nowrap}
    .tipp .e{font-size:1.15em}
    .alt{display:flex;align-items:center;gap:.5em;font-size:.88em;color:#c3c8e8;padding:0 .2em}
    .alt .t{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bericht-knopf{align-self:stretch;background:#24395c;color:#fff;border:0;border-radius:.5em;padding:.35em;cursor:pointer;font-size:.95em;font-weight:600;padding:.26em}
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
    .erg-reihe{display:flex;gap:.7em;flex-wrap:wrap}
    .erg-chip{display:inline-flex;align-items:baseline;gap:.4em;font-size:1.5em;font-weight:800;padding:.2em .7em;border-radius:.5em;background:#0f1828;border:1px solid #2a3f62}
    .erg-chip small{font-size:.5em;font-weight:600;color:#f4c430;text-transform:uppercase;letter-spacing:.05em}
    .erg-chip.favorit{border-color:#f4c430;box-shadow:0 0 0 1px #f4c430 inset}
    .erg-chip.treffer{background:#1f3b2c;border-color:#3fae6f}
    .erg-chip.aktuell{border-color:#ff6b6e}
    .erg-fazit{margin-top:.5em;color:#cfd8e6}
    .erg-fazit.gut{color:#6dffc6;font-weight:700}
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
      <button class="kb" data-a="bild" title="Tabelle als 4K-Hintergrundbild (3840 × 2160) speichern">🖼 4K-Bild</button>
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
    else if (a === 'bild') bildSpeichern(b);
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
    const n = `<span class="n" title="${esc(vollName(t))}">${esc(vollName(t))}</span>`;
    return seite === 'h' ? `<div class="team h">${rr}${n}${img}</div>` : `<div class="team">${img}${n}${rr}</div>`;
  }

  // Kurzbezeichnung für Wetten, die kein 1/X/2 sind
  function kurzMarkt(m) {
    m = String(m || '').toUpperCase();
    if (m === 'BTTS') return 'Beide treffen';
    if (m === 'NOBTTS') return 'Nicht beide';
    if (m === '1X' || m === 'X2' || m === '12') return m;
    if (m === 'DNB1') return 'DNB 1'; if (m === 'DNB2') return 'DNB 2';
    let r = m.match(/^([UO])(\d+(?:[.,]\d+)?)$/); if (r) return (r[1] === 'U' ? 'Unter ' : 'Über ') + r[2].replace('.', ',');
    r = m.match(/^HC([12]):([+-]?\d+(?:[.,]\d+)?)$/); if (r) return 'HC ' + r[1] + ' ' + r[2].replace('.', ',');
    return m;
  }

  function getipptesFeld(markt) {
    const m = String(markt || '').toUpperCase();
    return { '1': '1', 'X': 'X', '2': '2', 'DNB1': '1', 'DNB2': '2' }[m] || null;
  }

  function karteHtml(m, st) {
    const s = status(m);
    const tp = tippZuSpiel(st, m.matchID);
    const d = anstoss(m);
    // Mitte: Datum oben, darunter Anstoßzeit bzw. Ergebnis, bei Live/Ende ein kleiner Hinweis
    let chip = '';
    if (s.art === 'live') chip = `<span class="chip live">LIVE ${s.minute}</span>`;
    else if (s.art === 'ende') chip = `<span class="chip ende">Ende</span>`;
    const wert = s.art === 'offen'
      ? `<div class="ergebnis offen">${zeitText(d)}</div>`
      : `<div class="ergebnis ${s.art === 'live' ? 'live' : ''}">${s.stand ? s.stand.h + ':' + s.stand.a : '–:–'}</div>`;
    const erg = `<div class="mitte"><div class="m-datum">${tagText(d)}${s.art === 'offen' ? '' : ' · ' + zeitText(d)}</div>${wert}${chip}</div>`;
    let html = `<div class="karte ${s.art === 'live' ? 'live' : ''}">
      <div class="paarung">${teamHtml(m.team1, 'h')}${erg}${teamHtml(m.team2, 'g')}</div>`;
    if (!tp) return html + `<div class="leer">Noch keine Tipps für dieses Spiel.</div></div>`;
    const w = tp.wahrsch || {};
    if (w['1'] != null) {
      html += `<div><div class="balken"><i class="b1" style="width:${w['1']}%"></i><i class="bx" style="width:${w['X']}%"></i><i class="b2" style="width:${w['2']}%"></i></div>
        <div class="prozent"><span>Heim ${Math.round(w['1'])} %</span><span>Remis ${Math.round(w['X'])} %</span><span>Gast ${Math.round(w['2'])} %</span></div></div>`;
    }
    const q = tp.quoten || {};
    // Tipp ohne Textzeile: 1/X/2 als markiertes Quotenfeld, andere Wetten als kleines Zusatzfeld in derselben Reihe.
    // Wettvorschlag und Alternative stehen im Tooltip.
    const markt = String((tp.tipp && tp.tipp.markt) || '').toUpperCase();
    const tippTitel = tp.tipp ? '🎯 Tipp: ' + tp.tipp.text + (tp.tipp.quote ? ' @ ' + zahl(tp.tipp.quote) : '')
      + (tp.alt ? '\n↪ Alternative: ' + tp.alt.text + (tp.alt.quote ? ' @ ' + zahl(tp.alt.quote) : '') : '') : '';
    const feld = ['1', 'X', '2'].includes(markt) ? markt : null;
    const felder = ['1', 'X', '2'].map(k => {
      const getippt = feld === k;
      let titel = q[k] == null && w[k] ? 'Keine Buchmacher-Quote gefunden – faire Quote aus der Wahrscheinlichkeit berechnet' : '';
      if (getippt) titel = tippTitel + (titel ? '\n' + titel : '');
      return `<div class="${getippt ? 'getippt' : ''}"${titel ? ` title="${esc(titel)}"` : ''}><small>${k}</small>${quoteText(q[k], w[k])}${getippt ? bewertung(tp.tipp.markt, s) : ''}</div>`;
    });
    if (tp.tipp && !feld) {
      felder.push(`<div class="getippt extra" title="${esc(tippTitel)}"><small>${esc(kurzMarkt(markt))}</small>${tp.tipp.quote ? zahl(tp.tipp.quote) : '🎯'}${bewertung(tp.tipp.markt, s)}</div>`);
    }
    html += `<div class="quoten">${felder.join('')}</div>`;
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

  // Ergebnistipps (genaues Endergebnis) – erster Eintrag ist der Favorit; nach Spielende wird der Treffer markiert
  function ergebnisTippsHtml(tp, s) {
    const liste = tp.ergebnisse || [];
    if (!liste.length) return '';
    const ende = s.art === 'ende' && s.stand ? s.stand.h + ':' + s.stand.a : null;
    const live = s.art === 'live' && s.stand ? s.stand.h + ':' + s.stand.a : null;
    const chips = liste.map((e, i) => {
      const treffer = ende && e === ende, aktuell = live && e === live;
      return `<span class="erg-chip${i === 0 ? ' favorit' : ''}${treffer ? ' treffer' : ''}${aktuell ? ' aktuell' : ''}" title="${i === 0 ? 'Wahrscheinlichstes Ergebnis' : 'Weiterer Ergebnistipp'}">${esc(e)}${treffer ? ' ✅' : ''}${i === 0 ? '<small>Favorit</small>' : ''}</span>`;
    }).join('');
    const fazit = ende ? (liste.includes(ende) ? `<div class="erg-fazit gut">Endstand ${ende} – Ergebnistipp getroffen!</div>` : `<div class="erg-fazit">Endstand ${ende} – kein Ergebnistipp getroffen.</div>`) : '';
    return `<div class="b-box b-voll"><h3>Ergebnistipps</h3><div class="erg-reihe">${chips}</div>${fazit}</div>`;
  }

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
        ${ergebnisTippsHtml(tp, s)}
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
    namenEinpassen();
  }

  // Lange Vereinsnamen verkleinern, bis sie in eine Zeile passen (statt abzuschneiden)
  function namenEinpassen() {
    requestAnimationFrame(() => {
      wurzel.querySelectorAll('.team .n').forEach(n => {
        n.removeAttribute('style'); n.classList.remove('zweizeilig');
        const start = parseFloat(getComputedStyle(n).fontSize);
        let fs = start, schritte = 0;
        // 1. einzeilig bis 80 % verkleinern
        while (n.scrollWidth > n.clientWidth + 1 && fs > start * 0.8 && schritte++ < 40) { fs -= 0.5; n.style.fontSize = fs + 'px'; }
        if (n.scrollWidth <= n.clientWidth + 1) return;
        // 2. sonst zweizeilig umbrechen und bei Bedarf weiter verkleinern
        n.classList.add('zweizeilig');
        while ((n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1) && fs > start * 0.55 && schritte++ < 80) { fs -= 0.5; n.style.fontSize = fs + 'px'; }
      });
    });
  }
  window.addEventListener('resize', () => { if (z.offen) namenEinpassen(); });

  function versteckeKaputteBilder() {
    wurzel.querySelectorAll('img').forEach(i => {
      if (i.dataset.g) return; i.dataset.g = '1';
      i.addEventListener('error', () => { (i.closest('.wappen') || i).style.visibility = 'hidden'; });
    });
  }
  // ---------- 4K-Hintergrundbild der Tabelle (Canvas, 3840 × 2160) ----------
  const BILD_SCHRIFTEN = {"Orb700": "d09GMgABAAAAABmAABAAAAAAP7AAABkhAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGnwbkTwcKAZgP1NUQVQqAIRYEQgK0kC+JAuCeAABNgIkA4VsBCAFhEoHg2MMBxsHM0UHYtg4AAjcjSOK6kkm+79M0I4wfruC6BAtolgOKTMZpniIUpNoMmIsC212W/dHSwstX1zHS367Oq7yZhf3LnFvPuF3x/J6hMY+yeX5YH/wnbnz3vty4zIURjFuNRqi1BW3pHVI29YJzsQcT3P2s5ts8CA1C7K7qWFJNoJFaX8bpGZQwXoHpUeBiuclmF+hTqH1GGK5Fq8ouR7QlBMLZ8p9Mf7a7KXtPeo7OP7+UlvSYcA0VQdXblgD3Az+voqLMCeEiVBRUeEJ//buM2fWloUtTZPAs7ZMI+6O5kYjdAhJvCRCI+SVTqM1Ep7miMrtkUPvZ/Y09zkTOHizm70SywqJug5ok9z9PWC0+brCV/gKQ7oF8P9/Ost2vmdnD1AXQoehX4VLKqq8a/N6aaRZeTQeY0jW6gCt6Ej2ob15z/JeXmyHgDuyb/fIAaSWXp+Xios2qVNU6ctcUTd5Si6BG9OFhjRTDrE//Vqvc8HaSWlIdhhkEJ8bfs+Rm9nG1kcWqERuhHH/H6qAvQCEH4wLjDsPGC++MLPMg1mMhOHjwyyzDGaFUBihKBg5BYzKKhitRJhNdsLssQcmRQZMpmwYIzOWFi1YMGA3ihx+xVXajcB98LbcA8DFBsy0AAV/4K6cAzDzJ/2lgQsUDCgg1YCDDRRXWJ0qHLBK42mN3y7hh1HOUZ+B46i9hhcn/kj/KNuodjD3vb1Vk0v4XNgGq8Sod2VnVGLjUtkWZWxDzrs0rrbjbOVi7LgGX4nVjpU1ripwDzS5OB/pMGAX7Ia5eAZegBfiRTgAr8DBWIAlWI4VIhZ08+E3FwOJd2UzMjFrgXOFIZHL3fgF2+tteOvdbm9XtqLt2CaPxWXb3I0rm+R1av1qdayPVuN6YT2xbl5Xr9S6cPlqebKcW04sscvC/qZHu6Bz+53m5//5JHfTkJpos7i+q6YqqvhS12xX479//vqD94anUOkMMzZq245de/YdunDl2o1bT569ePXuE4fL4wuEIrFEKpMrlCq1xlyL6fQGCB/3L7+tiDKohTq7eDcAr8PZfHrkP4mSDHhLfKy5pvpn7osRv0ijYymIlxqvnLyp+Vx4z1xwKBuMYwsAQHgtvBTtIvYFAsbbbdAJBtqWh7t4TwOu/lYMHPxhOn9dDCzOi/Y9Ip9WDRrCJOVV8ycFQYm8suPzoKUp+cObsearHRkvC+WQea5EpmKCHPwGmDO0fke0kPhoarlp0bgNfib8l74qnpURu9Od64PhwfjM8glyAA/lAwEUAhEQQxlQQCXBHGJQB4zAMvcxhccyEo8sRiTAnEiHIx2RoPDLF03N58xbv88eddiuLxruyJyBCSgAlle+AlLQIFSphCMX7GEf3koP5CwKnK9+oq8xfSJxCDzrfIIgH0w1J7KpZFkSIjn71hAYFjAvd/VQIMIR1pd8AhnntPddDLDdLzewQGhK0AUujlIA9Pk3VCZq+xrU3G5J753ooUGOoUEIXAFRYtvAxkpy7yBIQpnDMPH5gD2Rs7TQYRRqitKTDicE46C1vqzqY4YBGF9pS6KCyaxM3CZvJ5Xdrv7UAEXP7QmbCegQ5qQFSyM7Orq5n5LU3GWjhergpI9uTLyNkrVWMWEGHgWLAv8Xe1gByLnnPqQl0vI5+FX+qPjBhtYAq/DEkBmHQPDahuXIrj3Op8MsnBfnSnGq/RanhGm+SOneBPSRgq+dw9MBun5VFFpgw2te0c6QgwNY/Os6l8t2D32vQcIFCERRaTrofh27UTofLe6N1yT7GX8Gmiz0YcHTnWceWcITbc/xiH2ersNKQ3hx3QhFIwUJQM6dZEM0yHqdLu9qgu/J2gu5ZZAvjLZROzj9Brb9/vLgFUyvYf/id/b1EgyQGD14/eYF/vFtT7oiuKFa5JbTbwy3aK54AwiLBoXNQvgAZg7WlmBUJSxhoxLO1JoSXPjMCIcdtxCK+AGwYxdz+Zw5lfsIkJeyFbjePHzdLLx2ej78E+Ae4DL05NbbQiPemX6sP8cDbK/Tn0ABckXswGk4bJR1wVFa+jj8sXsycvcxmQerBb8PcEE/SRZbU0H9/b2MHAEXQmqXU5rdZtWuU7cRb3zqV//wP9NYWG3Io0zkk8ZYLJYr7yhvHm8RL4BH8YwBftMuTgslk6zRbRb/4fp86K3P/e5fZ2Q9hpMf4c3lLfwTLwFgD1DzJ9zzy5rs8YP/frQX9ie2yTbb19cn+n/A+es9662rXz4rh1ECN7vuK+AHAL4pHONis4spJaCuQn9vrzntHINLbrqtXpFielccV+GYAiecdF2TZmfdOtZoPfPqvPhXT/8yhcpVaz/y+F9f4p5SN5x3xkWX9bhLh4BjccHG4cqDLy5vPuaZbY65lgjiLwApUKNQKwULIbJXBAmpKDKRoimsoqYRK1GceAk222GrbXba7poMqdKky0LZBYPNtAMA7wLqUeA9sOc8sPdl0PsB6k+AwOfZSFVgJo1ti3qJrFtXEc9xMlUWDHZpKs4WDe+LAx6J3DoPlmb2oWOxZYxlBaTrBLdxZb5YzqEpSi4wZyFrg03HEPeA9cEiGdO1l3QaIZZGtTXTXNdNXb3WpfXpRLRdG89Ec/JIkH6DX5UNGS1Vs2Eb1Km5MW1wU53tmpQQgsTEPZsWGUtTtHEWfnuY8V7hvkYB5PuvunR9YOCRZR0jkckrJvywW6Nh7hGAjY39fUXRQr5FZKSLLfWTqp0YxCI0wwZq0eBH49qwVULNh6tP1zRJFIrSc7b04yxdofJmaES+/3IAi9HBkufNOXNdHYiUTnfAhYdDQHU4KWdhTxl4Xofrhrt3WuC6/4VVre/Xs6+Xl/Z+mpWoezXIXCQKoe42cn0nMCl22O3ZEclRdN1Sbj1lJqPfbqS2sqHPNXpZHVUq87kKy10WRcHlUaiiV/2rYZSE+QVYz+ZUlaOFpaaZ5fxiEceslJe2Wqgd2mBWHEWu5WmfLSnvpU4DpCc2sIVQ6XncQ081KkFRfxnR+BwKPKxfTpVn6RjgPDaAikJW6TxXtbKm5WtuLB1GXrbeqMilRapuwSxpome+SMnOZ0PVXsWA7QBxLJWS9C0xm0lnq0WM3UqY0I8Bj1Nqw1wC3mEOCkE43eNTD7W/7ic14FoOpthcpnsqWbNwBWskZbCsJnFt4fgMiFotyq41OG2/bAEaTJLCHWINyMkz0sxBZaIxsb64IR6OYA0NQRxY7V2HurqGzOHVRUF169pGWpZqmOsSNGwclHZpSOPmGXxaD+ASDdW5lLWeE7u1ZZ8OPHJmhelXmjKa2ED6k9uIIwPTWEl1JvRupfvYsUQme8bHpWYK4lgkF6ISjDVtHLRWOfMeffN4DGCUYetNcynTFkZLKnCJNmxpMDCfrcVlBuB2nuSLdODMvV+IjkvKBMMiRSn3VeUBFeDRplaflm5V6y+v5lnWe9YlP9abq08uXCGDdqkt/yvnxfFlPj+QImzA3fuRGfXHrk/6gZ2uTaNfrBlGT6m2XjagriZbFWnhW+OsbWuzLDOFVUmLxtoVe+o7m7pjfVgZXLtbYtPe7Fp4po5Q3oitUdNxiuNgo621E7FE5NordMNzqRWEweqg+jPaI9XYphsFi2nbzd7yHSvf0oePmN+Mnz9xHngDCfhyLBuMCQ/PjVDRkh6PnhCrRXLde5X6KhMCsu6zohRSbMp2J+MuvHGuUcfa7NIvdMAwRDMN5vQABasUQ2O1Pg2WzFIvVlXqVv60+YhgRXEuVsVYnb7AOBugWMZEuyLLKru1mFkhAcqsF23zvJvY5mmsn0E7GtMFoXdCaUrAOnq/5NwsZzDD/hXOYXpmrov+WifBfnn0N/1Xfy1+a1989Aq5yYFae9ONkczqC75Toe5fYabrnrVa2bZ/DaOftjSprb7XgCqJUcuvbnl5tw7XAmLPNC4Xzc//dPmtB3vvdw1oCWpjsGIojIZFsG0P8Gp4V290t5qDGsia4iQb1Y8prWK4NrGllCeV9HrjfR4epQ+u7b77eubZySXxr5I7F/cy6fmez+zkyHy6X8BzGHnhb4KyojKQaaikSaqH+iuJ0hj+ePyHHuU9fkrkE2YijXgKDNA6bTH4Nd4tuNvoZzh3nM2HDtK0yyuFCDufmkyiyr3EaziKeReppL8odaX+t6wUkKjkvbOX1xCbCZ0mkFZIgyEG2ya2q8pA+/j7nvEJ8KENILOrjbBtIpx2vaUDM1iQWTfS9TbUvEhSkOWCJzGEq5VmC8/SNRv4XvKqQGrXkw5Sfy6FZXZkh0pGb71eWy4XY3CWrtobyDt/BVVRXgqugqoOxTskSD/c2mkNILFXsxkWU2OW+PiofVXeHzN6vLiG52Ib1xsGDEnb7qIdDOPI3JD95AisV9eAwWB6dEEygkWbQSp5iuqDv3sc77w8oluGJj/zVMg9UB3otdlwUeFTku/ATR98Sr4SaBrmiPVhKYU9UVyOIdrzdJ1wg6IyjOoYAWSwljLYDeRaDK5Fo4/BtK0NhqFx5IIiRBlyXlaCpUCMlJkmbomz/QaNE+XESIbtfz3/g2AguUrYIFn5ZnpsFemt9FZQVeP/P71qSATu2oFLf4T+GnpVO+gFAqji2rwN9nM36KUm46iJZ+uINKIXDb2sbHugi3h3VTKRph+HHktW9Ldez05lD0iqUHFu6PU5S4QMpcAAjnrl7KWhVNwkJdAROIXs6sMDamyXvo9dY9QgemAqzME1sbr/zDFaAdcXHyaYmqWmXoyzSXNBBEeozsf6cewU/BX6agCKnaDftczeJCcneXeeJGXU2KObRUc5KWG6BmY7VePZUAepWwcIQY3UupOgR3pY9iwB2wTo/6qhleh9Kt5JwaFtFIO17ZX0V5+XBX3zv8n/BZWGWelfQK8o5ag+tyIb5QED6hFHS226DiKfGBFu69VgO2Io+lHVUbcZQpcuZaOT7oX8amxqrJ8od7WC8dUHXwNg8ydh2RDbrcq/8cgQuvizSfhGEZtrH172oLAgBBuqrhJFGRuzebOR7wBpcoTwUyTab9MUtZ7Qr4yWghRi6V2jVIe/6VDybVKpoC4x5FKQrVCdSz56h0p+byjIoU9oOBO1foW+Cqd7G0cfQx94eWRD6yOHjRCtqnde//p6fYwKXOBrVWnZptpNRZe36LaUvlWlmXU3dRAMgaOs0X8FVlzsuiUqYuJf4+DA8kt9F/ugZDyL8CqvG7WJLrahSip6rwYGKkvDylDc+aXAEOUgFWQbnTROdVDjSXQbmYYdVIewGI77S2SDz6FAc+8G38IMicbkwKvtIIWZbnPrK1nvmxuGGCSqKGcc3UTGT1Lg9CwZgn7E3OWIKufkE1Xs9KKmTBaC44Qg4Ydb0w30aEWNp0TmFzD/ApCvsAOeQ8fD4y+uHq9P1ad2HJfAv+wwhKHmlsuU2jXyZzY/RTLh+q3MSjnjqcucZjn7vk3OS/RET6EifCXH1jFD7SpdV4k0eANKKDxBL+1PrmIcdNmv/cyZ9hkVUT77ZZR0i1TJ6cvrFChn1yw7oNoinV3RoYKdDv3+NSUpER0YSqz0WBJ10c2lOqjRXfR9EXOboevyDFW/EmAAIQQiBNMoz39uN4gGh0J3Ph0EvyrIGEB6BExfRox0a5D0KXAQR/eUvww8kIdO8+xcOAQqKt5J/kGkEc1ccOq/zwzb0hDKfyPyiSjdUJXCZWqMMDNplPp9c1Tob//PeNjXGQbQ9/8VVTQGMcwM6j07Rzy/RPEcsM6Cd9auTT9C0qeO8M+g00do/vwWyDVpGVptKigh9NoGdHxFWSnqCL9QILxgBWQ4U4vyypUNyBp8zRB2rQXey7YgMK8sswAHyhyK90ocSvgc3sYW8x3q0t6i9D4d56QYNCglW4vt6iCBVVdMOnHOmiTheV6DKxuOnDPQu5wkf+71igrrTY8gYal6blAhAn1D/vlKz0oG7P0o6lkU2uu1RD6LRP12kE0COo9A5AS05ROGEULPOq18CnkB87piYTWMo5feGhFEj2Fan+fP777J+bMKt8GfgeaK6S8Q0twV8MYbOnWdIe9ZkMVZqBM8+66u0ckoWZKsT46h40bpz9Db8j7YKf0pySl0Slr5Fn0G/umQcfjWlonz3IePoWNP9E9WPUFPMqZ+yFmV0947gzoN0hv4k9GUEIWWb6/uWgPtTODX0dFOfkM6Sq/nO+Npti6MyCdqbyZd4sg6Kn6Sbkif7VV3s+7w1bi4IBDq2JZd7A4DDSi5MRmpDF+MH+mMo5frV7LTCQ6Rzm6KQlGNTQjOb4OyYlRcgkrKUXkZtLbCTTCz0FpkZVUkZN2cSlZxnDGzMiETqsFtCppEK6dKXDjGpgpZIiAP5P7k46XBbWhgnWO9X9/8+2G4xYGmPw43/Z7rt08bln0S1Pd5EH0pbZBPqZYoeXN5i1KEJBRCRVP0+vLGKHYO1Tqf0lLzrdQmqnGOmjbC2g873T5xX+f+idtO9xcSvJj5MXnNMfcauZlSIWozlgE7drReuus89PcmVi/XNq+IOvkNHU19e5JaHRa+obYquK1YtHZ7fkxT+IlMLB4k8ondkIO+g2yNg7P/17N16X466SPy0MCRi0M9M8/gTyD/0kgWaj4ci0riQ/4RZNHt8hDpcz+Y5OxZUEekgRWmfvnuyb1k8khxj9DU1qnMw98/+z7S28+Brc+2QlcGPZZEaqmkUXoT6YyntGT8JLmJe/A9Iu2WSSfETp8/F4jSoQE1QOBp0Ov1Cb93cSXzOKx8o+C+QVi9Q/Ab+hWdUHNAyp102ujB+GiY99zC+oWChQ0LRQuLqF3hwh0MDvhFwXAB7EsHuPEU3y3my1MTBDt2BCfu3Qbrr5AbhuAbsHmD9dN6wM+FATuY06RsTW1RG9UmtZW0gLu/aQVReoXGFcQrotRGYsKzjm+WpbaojcQkFyeBayUvcuMVpbaojWoTacEr1Ga1RW0kJikkXCPFtFU2UFvURrVJbSUtSTnk2EtUynZAVHIbmRSxS5MC7c025nnZ19LXiE1yU3S8QW6JOH3bOFptURvVJtIiUwIoO8clKXIHmRSxS5OSmT7TEwGB0TTYY8CkOTuxBMz7h1asa6bb4pn782n9ez1w8ZGhgRNe/b8JoPvTpQAAp14HGejdrCFD+lpV2cjIwR0kIzQHt7uQD1xUkb50lSoGAZ/BEjMBKrS3eQTqWJwNvIUkod7JcmBgi401RPpaVOlzygE2PxORcIc82WIiaMVWRLWylmCEnIkaRoMJLSaCNJuKAcAnsMSMQbH2NiKoI3EceMNnQJ7+LpMrRUTCWuE2ZQ2R91QzhoQT1uEZyyaQwy3eOxtSxplqRxFZvwCnAN5q8F0trtIWmJU/jbbFzNTUmdbyHcEj3jAglJ/35p3JByJ/k1ms7wDvt1cY4PNTWe20Znzr3HbAcOAABeo/Mustxuj//tcC8/xkvZspM1tNdqM1DYNpuYhmSGhqSrL8H32U7WgrvIHUuGWAgsbMBHq0DXZ7xheRtsfujSQtP8lITGhNIuo5ALlcKo9dRpR/mMkt/ihwuUiH6hWCm8I+pUQE6SQcvVw4VC5i0kWgRWVO2uvR85aZKPcszSWMzwjzggBwwPDrwf06mhRgKpawX2PSTcy/Lh1sOU+YBowzM+7xpzELbQVpdRKli1bp2WYtgQJpcXBMlpFvw7SypbwQ1tGkeNwJnGWpkDR1WC4dA5GvMW/w83frT4JEY3xC5jVRblqSZjPqkMP5r3m9CC9uwIkrEOVPWIEk5W9O+RPUDEzNJAgBERnGNIN/ZrUKhjBjQgBHviaD5f4UUeGAXlWfEpgT/HumgHyGrn6+/qsGEIUN7jnl4x/jv6e3iKoztx8JbSGm7xK1gqS6rDSOAbMNTD2YLjBZYBrBrAF1Q+ZKySIRxlD1qxTfm1W1ZtaULcb4woB3bUCIxG4Hry8wYLdTWLDFDcDvxpe7Y3w82h3nqnd3llAVu7PNlwsE2Q4cIt+NS8hzfxjAXiDY4YbbItV+6TLkam2IHyQTEj5knxz7c54blWCHeKZ8utlypAuRIJZWghx77ZcrR7YDVlLKlinFZqlyPKgtzBMuWOitdRh/FK/GLSKqeJx4mrCa4Zmp7+SqYfFBR+XkRWPTkFwS+MYKUodIQSSq4B2p9vFdhTwkIjuL6Tx8PPLQlZtuv9PJsxfL98mWJWTLSZXJfA/xPHl02dKEyI627FIr8Bz2L+dZL9UhZDz/yVNIxHJoGn68PbIUkLUOSLssQDDc81TnknBfzrvA2Z56bC+TfcyqkCgpaHypnnjmeeXXsi+89MpIzRXF9u2nCWf3oXQfsbASEBJhiEmMGpNhnJRMhEg/iqK237syveOALI00mQSrrHYQpXyvemxtWm/kyndYXvXW60m0zhHrHXXcCcec1FJf9v42K7bFVqeccdZp22y3w04/sdlVy2bWjsl5NW2uL++6tk3EPWzNAjQp5IXDTwwPnpLsFk3OR6s2Su06dOpCcMcqHGOBngsDrl/9phuPvyX2cBXITREkOWyMwDiYC+aKuWHuUEGlnMOn3prw2Y68h/eHhipC2ZpHcrJXbikIlbj94+jm1JNfDtz23JGXO2d2GW4eVuGWe19myn1luLgbmzY87HIA", "Orb900": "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", "Raj600": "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", "Raj700": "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"};

  // Vereinsfarben und offizielle DFL-Kürzel (wie auf bundesliga.com) – Kürzel auch für Ersatz-Abzeichen
  const VEREINSFARBEN = {
    7: ['BVB', '#FDE100', '#111111'], 6: ['B04', '#E32221', '#111111'], 112: ['SCF', '#E30613', '#111111'],
    40: ['FCB', '#DC052D', '#0066B2'], 1635: ['RBL', '#DD0741', '#F2F2F2'], 91: ['SGE', '#E1000F', '#111111'],
    134: ['SVW', '#1D9053', '#F2F2F2'], 198: ['ELV', '#F2F2F2', '#111111'], 95: ['FCA', '#BA3733', '#2E7D4F'],
    16: ['VFB', '#F2F2F2', '#E32219'], 65: ['KOE', '#F2F2F2', '#ED1C24'], 81: ['M05', '#C3141E', '#F2F2F2'],
    175: ['TSG', '#1C63B7', '#F2F2F2'], 100: ['HSV', '#0A3F86', '#F2F2F2'], 31: ['SCP', '#005CA9', '#111111'],
    9: ['S04', '#004D9D', '#F2F2F2'], 80: ['FCU', '#D4011D', '#F2F2F2'], 87: ['BMG', '#111111', '#00A651'],
    83: ['HEI', '#E30613', '#1C2A5A'], 131: ['WOB', '#65B32E', '#F2F2F2'], 98: ['STP', '#6B4C3B', '#F2F2F2'],
    55: ['H96', '#1C9E3A', '#111111'], 129: ['BOC', '#005BA4', '#F2F2F2'], 199: ['KIE', '#1C3F94', '#F2F2F2'],
    185: ['F95', '#E2001A', '#F2F2F2'], 54: ['HER', '#005CA9', '#F2F2F2'], 76: ['FCK', '#E2001A', '#F2F2F2']
  };
  const LANGNAMEN = {
    7: 'Borussia Dortmund', 6: 'Bayer 04 Leverkusen', 112: 'SC Freiburg', 40: 'FC Bayern München', 1635: 'RB Leipzig',
    91: 'Eintracht Frankfurt', 134: 'SV Werder Bremen', 198: 'SV 07 Elversberg', 95: 'FC Augsburg', 16: 'VfB Stuttgart',
    65: '1. FC Köln', 81: '1. FSV Mainz 05', 175: 'TSG Hoffenheim', 100: 'Hamburger SV', 31: 'SC Paderborn 07',
    9: 'FC Schalke 04', 80: '1. FC Union Berlin', 87: "Bor. M'gladbach"
  };
  function vereinsInfo(t) {
    const v = VEREINSFARBEN[t.teamId];
    if (v) return { code: v[0], c1: v[1], c2: v[2] };
    let h = 0; for (const ch of String(t.teamId)) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return { code: (t.shortName || t.teamName || '???').replace(/[^A-Za-zÄÖÜäöü0-9]/g, '').slice(0, 3).toUpperCase(), c1: `hsl(${h},70%,45%)`, c2: '#F2F2F2' };
  }
  const langName = t => LANGNAMEN[t.teamId] || t.teamName;

  let schriftenGeladen = null;
  function ladeSchriften() {
    if (schriftenGeladen) return schriftenGeladen;
    schriftenGeladen = Promise.all(Object.entries(BILD_SCHRIFTEN).map(([n, b64]) => {
      const bin = atob(b64), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      const f = new FontFace(n, buf.buffer);
      return f.load().then(ff => { document.fonts.add(ff); });
    })).catch(() => { /* Ersatzschrift */ });
    return schriftenGeladen;
  }

  function hell(farbe) {
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = farbe; const v = c.fillStyle;
    if (v[0] !== '#') return false;
    const r = parseInt(v.slice(1, 3), 16), g = parseInt(v.slice(3, 5), 16), b = parseInt(v.slice(5, 7), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b > 150;
  }

  function rrect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  // Text mit Zeichenabstand
  function sperrText(c, txt, x, y, abstand, ausrichtung) {
    const zeichen = [...txt];
    const breite = zeichen.reduce((a, z) => a + c.measureText(z).width, 0) + abstand * (zeichen.length - 1);
    let px = ausrichtung === 'right' ? x - breite : ausrichtung === 'center' ? x - breite / 2 : x;
    const alt = c.textAlign; c.textAlign = 'left';
    zeichen.forEach(z => { c.fillText(z, px, y); px += c.measureText(z).width + abstand; });
    c.textAlign = alt;
    return breite;
  }
  function kuerze(c, txt, maxB) {
    if (c.measureText(txt).width <= maxB) return txt;
    while (txt.length > 1 && c.measureText(txt + '…').width > maxB) txt = txt.slice(0, -1);
    return txt + '…';
  }

  function abzeichen(c, cx, cy, w, h, t) {
    const v = vereinsInfo(t);
    const punkte = (x0, y0, ww, hh) => [[.5, 0], [1, .18], [1, .62], [.5, 1], [0, .62], [0, .18]].map(([a, b]) => [x0 + a * ww, y0 + b * hh]);
    const pfad = p => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    const x0 = cx - w / 2, y0 = cy - h / 2;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
    let g = c.createLinearGradient(x0, y0, x0 + w, y0 + h);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.4, '#8aa0bb'); g.addColorStop(.7, '#2a3448'); g.addColorStop(1, '#c9d6e6');
    pfad(punkte(x0, y0, w, h)); c.fillStyle = g; c.fill();
    c.restore();
    const r = w * 0.08, ip = punkte(x0 + r, y0 + r, w - 2 * r, h - 2 * r);
    c.save(); pfad(ip); c.clip();
    c.fillStyle = v.c1; c.fillRect(x0, y0, w, h);
    c.beginPath(); c.moveTo(x0 + w * 1.1, y0 + h * 0.1); c.lineTo(x0 + w * 1.1, y0 + h * 1.1); c.lineTo(x0 - w * 0.1, y0 + h * 1.1); c.closePath();
    c.fillStyle = v.c2; c.fill();
    g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
    c.fillStyle = g; c.fillRect(x0, y0, w, h);
    // Kürzel
    const fs = Math.round(w * 0.29);
    c.font = `${fs}px Orb900, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = c.measureText(v.code).width;
    c.fillStyle = v.c1; c.globalAlpha = .75; rrect(c, cx - tw / 2 - 3, cy - fs * 0.62, tw + 6, fs * 1.2, 3); c.fill(); c.globalAlpha = 1;
    c.fillStyle = hell(v.c1) ? '#111' : '#fff'; c.fillText(v.code, cx, cy + 0.5);
    g = c.createLinearGradient(x0, y0, x0 + w * .6, y0 + h * .6);
    g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x0, y0, w, h * .5);
    c.restore();
  }

  // Flaches Bild perspektivisch (rotateY) auf die Zielfläche zeichnen – in schmalen Streifen
  function zeichnePerspektive(ziel, quelle, ox, oy, w, h, grad, f, rechtsDrehpunkt, skala) {
    const th = grad * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    const streifen = 2, cy = h / 2;
    const proj = x => {
      const d = rechtsDrehpunkt ? (w - x) : x;
      const s = f / (f + d * sin), X = d * cos * s;
      return { x: rechtsDrehpunkt ? ox + w - X : ox + X, s };
    };
    for (let x = 0; x < w; x += streifen) {
      const a = proj(x), b = proj(Math.min(w, x + streifen));
      const s = (a.s + b.s) / 2;
      const dx = Math.min(a.x, b.x), dw = Math.abs(b.x - a.x) + 0.6;
      ziel.drawImage(quelle, x * skala, 0, streifen * skala, h * skala, dx, oy + cy - cy * s, dw, h * s);
    }
    const ecken = [proj(0), proj(w)];
    return ecken.map(e => ({ x: e.x, oben: oy + cy - cy * e.s, unten: oy + cy + cy * e.s }));
  }

  function leinwand(w, h, skala) {
    const cv = document.createElement('canvas'); cv.width = w * skala; cv.height = h * skala;
    const c = cv.getContext('2d'); c.scale(skala, skala); return { cv, c };
  }


  // ---- Original-Wappen fürs Bild laden (über GM_xmlhttpRequest, damit das Bild speicherbar bleibt) ----
  let wappenBilder = new Map();
  function rasterUrl(u) {
    const m = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/[^/]+)\/([0-9a-f])\/([0-9a-f]{2})\/([^/?]+\.svg)$/i.exec(u || '');
    return m ? `${m[1]}/thumb/${m[2]}/${m[3]}/${m[4]}/500px-${m[4]}.png` : u;
  }
  function holeBlob(url) {
    return new Promise((ok, fehler) => {
      GM_xmlhttpRequest({
        method: 'GET', url, responseType: 'blob', timeout: 20000,
        onload: r => (r.status >= 200 && r.status < 300 && r.response) ? ok(r.response) : fehler(new Error('HTTP ' + r.status)),
        onerror: () => fehler(new Error('Netzwerkfehler')), ontimeout: () => fehler(new Error('Zeitüberschreitung'))
      });
    });
  }
  const blobZuDataUrl = b => new Promise((ok, f) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = f; r.readAsDataURL(b); });
  function dataUrlZuBlob(d) {
    const [kopf, daten] = d.split(','), typ = (kopf.match(/data:([^;]+)/) || [])[1] || 'image/png';
    const bin = atob(daten), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: typ });
  }
  async function ladeWappenBild(url) {
    const schluessel = 'wappenCache_' + url;
    const cache = sp.get(schluessel, null);
    if (cache) { try { return await createImageBitmap(dataUrlZuBlob(cache)); } catch (e) { /* neu laden */ } }
    let blob;
    try { blob = await holeBlob(url); }
    catch (e) { await new Promise(r => setTimeout(r, 1500)); blob = await holeBlob(url); }
    const bild = await createImageBitmap(blob);
    try { sp.set(schluessel, await blobZuDataUrl(blob)); } catch (e) { /* Cache optional */ }
    return bild;
  }
  async function ladeAlleWappen(teams) {
    const map = new Map();
    for (const t of teams) {
      if (map.has(t.teamId)) continue;
      const u = rasterUrl(wappenUrl(t));
      if (!u) continue;
      try { map.set(t.teamId, await ladeWappenBild(u)); } catch (e) { /* Ersatz: Abzeichen */ }
    }
    return map;
  }
  // Original-Wappen auf leuchtender Glasscheibe; ohne Bild: neutrales Abzeichen
  function wappenZeichnen(c, cx, cy, w, h, t) {
    const bild = wappenBilder.get(t.teamId);
    if (!bild) { abzeichen(c, cx, cy, w, h, t); return; }
    const r = Math.max(w, h) / 2;
    c.save();
    c.shadowColor = 'rgba(0,229,255,.55)'; c.shadowBlur = r * 0.6;
    const g = c.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d5deea');
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    c.shadowBlur = 0; c.lineWidth = Math.max(1, r * 0.08); c.strokeStyle = 'rgba(0,229,255,.8)'; c.stroke();
    const max = r * 1.5, sk = Math.min(max / bild.width, max / bild.height);
    const bw = bild.width * sk, bh = bild.height * sk;
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = r * 0.15; c.shadowOffsetY = r * 0.05;
    c.drawImage(bild, cx - bw / 2, cy - bh / 2, bw, bh);
    c.restore();
  }

  async function ladeFormDaten() {
    const akt = z.aktuellerSpieltag || 1;
    const nrs = [];
    for (let n = Math.max(1, akt - 6); n <= akt; n++) nrs.push(n);
    await Promise.all(nrs.filter(n => !z.spiele[n]).map(n => ladeSpieltag(n).catch(() => null)));
    const form = {};
    nrs.flatMap(n => z.spiele[n] || []).filter(m => m.matchIsFinished)
      .sort((a, b) => anstoss(a) - anstoss(b))
      .forEach(m => {
        const e = endstand(m); if (!e) return;
        const a1 = e.h > e.a ? 'S' : e.h === e.a ? 'U' : 'N', a2 = e.a > e.h ? 'S' : e.h === e.a ? 'U' : 'N';
        (form[m.team1.teamId] = form[m.team1.teamId] || []).push(a1);
        (form[m.team2.teamId] = form[m.team2.teamId] || []).push(a2);
      });
    return form;
  }

  async function erstelleBild() {
    await ladeSchriften();
    if (!z.tabelle.length) await ladeTabelle();
    const form = await ladeFormDaten();
    wappenBilder = await ladeAlleWappen([...z.tabelle, ...(z.spiele[z.aktuellerSpieltag] || []).flatMap(m => [m.team1, m.team2])]);
    const tab = z.tabelle, S = 2, W = 1920, H = 1080;
    const naechste = (z.spiele[z.aktuellerSpieltag] || []).slice();
    const spieltag = Math.max(...tab.map(t => t.matches));
    const { cv, c } = leinwand(W, H, S);

    // ---- Hintergrund ----
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#03060f'); g.addColorStop(.55, '#060b1f'); g.addColorStop(1, '#0a0624');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const glanz = (x, y, rx, ry, farbe) => {
      c.save(); c.translate(x, y); c.scale(1, ry / rx);
      const rg = c.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, farbe); rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
    };
    glanz(345, 86, 1150, 480, 'rgba(0,200,255,.22)');
    glanz(1690, 240, 1050, 540, 'rgba(255,0,170,.20)');
    glanz(960, 1190, 1530, 650, 'rgba(80,40,255,.35)');
    let zuf = 12345; const rnd = () => (zuf = (zuf * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
      c.fillStyle = ['#ffffff', '#99ccff', '#ffccff', '#bbddff'][i % 4]; c.globalAlpha = 0.25 + rnd() * 0.45;
      const r = rnd() < 0.15 ? 1.4 : 0.8; c.beginPath(); c.arc(rnd() * W, rnd() * 620, r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    // Ringe
    c.save(); c.shadowColor = 'rgba(0,229,255,.5)'; c.shadowBlur = 30;
    c.strokeStyle = 'rgba(0,229,255,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(1730, 150, 450, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,43,214,.25)'; c.beginPath(); c.arc(1730, 150, 300, 0, Math.PI * 2); c.stroke(); c.restore();
    // Riesenschrift
    c.save(); c.font = '250px Orb900, sans-serif'; c.textBaseline = 'alphabetic'; c.strokeStyle = 'rgba(0,229,255,.10)'; c.lineWidth = 2;
    let px = -20; for (const z2 of 'BUNDESLIGA') { c.strokeText(z2, px, 650); px += c.measureText(z2).width + 12; } c.restore();
    // Boden-Gitter
    const hy = 640, vx = 960;
    c.save(); c.beginPath(); c.rect(0, hy, W, H - hy); c.clip();
    const lg = c.createLinearGradient(0, hy, 0, H); lg.addColorStop(0, 'rgba(0,230,255,0)'); lg.addColorStop(1, 'rgba(0,230,255,.75)');
    c.strokeStyle = lg; c.lineWidth = 1.6; c.shadowColor = '#00e5ff'; c.shadowBlur = 6;
    for (let k = -40; k <= 40; k++) { c.beginPath(); c.moveTo(vx, hy); c.lineTo(vx + k * 140, H + 300); c.stroke(); }
    for (let t = 0.42; ; t += 0.32) { const y = hy + 260 / t; if (y > H + 10) continue; if (y < hy + 3) break; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); if (t > 60) break; }
    c.restore();
    g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(0,229,255,0)'); g.addColorStop(.3, '#00e5ff'); g.addColorStop(.5, '#ff2bd6'); g.addColorStop(.7, '#00e5ff'); g.addColorStop(1, 'rgba(0,229,255,0)');
    c.save(); c.shadowColor = 'rgba(0,229,255,.9)'; c.shadowBlur = 30; c.fillStyle = g; c.fillRect(0, hy, W, 3); c.restore();

    // ---- Kopf ----
    c.save(); c.font = '64px Orb900, sans-serif'; c.textBaseline = 'alphabetic';
    g = c.createLinearGradient(0, 50, 0, 105); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#9ff4ff'); g.addColorStop(.55, '#00b8ff'); g.addColorStop(1, '#6a5cff');
    c.fillStyle = 'rgba(0,40,90,.9)'; sperrText(c, 'BUNDESLIGA', 72, 112, 6);
    c.shadowColor = 'rgba(0,229,255,.7)'; c.shadowBlur = 18; c.fillStyle = g; const tb = sperrText(c, 'BUNDESLIGA', 70, 106, 6);
    c.restore();
    c.save(); c.font = '22px Orb700, sans-serif'; c.fillStyle = '#ff5be0'; c.shadowColor = 'rgba(255,43,214,.8)'; c.shadowBlur = 12;
    sperrText(c, `TABELLE · NACH DEM ${spieltag}. SPIELTAG`, 70 + tb + 32, 100, 7); c.restore();
    c.save(); c.font = '20px Orb700, sans-serif';
    const saison = `SAISON ${z.saison}/${String((z.saison + 1) % 100).padStart(2, '0')}`;
    const sb = [...saison].reduce((a, ch) => a + c.measureText(ch).width, 0) + 4 * (saison.length - 1);
    c.shadowColor = 'rgba(0,229,255,.6)'; c.shadowBlur = 18; c.strokeStyle = 'rgba(0,229,255,.6)'; c.lineWidth = 2; c.fillStyle = 'rgba(0,40,70,.35)';
    rrect(c, W - 70 - sb - 44, 60, sb + 44, 48, 12); c.fill(); c.stroke();
    c.shadowBlur = 0; c.fillStyle = '#7fe9ff'; c.textBaseline = 'middle'; sperrText(c, saison, W - 70 - 22, 85, 4, 'right'); c.restore();

    // ---- Tabelle (flach zeichnen, dann perspektivisch) ----
    const TW = 1250, TH = 905;
    const tp = leinwand(TW, TH, S), t = tp.c;
    g = t.createLinearGradient(0, 0, TW, TH); g.addColorStop(0, 'rgba(20,40,80,.62)'); g.addColorStop(1, 'rgba(8,12,35,.82)');
    rrect(t, 2, 2, TW - 4, TH - 4, 26); t.fillStyle = g; t.fill();
    g = t.createLinearGradient(0, 0, TW, TH); g.addColorStop(0, '#00e5ff'); g.addColorStop(.35, 'rgba(0,229,255,.45)'); g.addColorStop(.7, 'rgba(0,229,255,.45)'); g.addColorStop(1, '#ff2bd6');
    t.strokeStyle = g; t.lineWidth = 2.5; t.stroke();
    const spalten = [54, 56, 0, 50, 46, 46, 46, 100, 74, 172, 96];
    const innen = TW - 44 - 28, fest = spalten.reduce((a, b) => a + b, 0) + 10 * 6;
    spalten[2] = innen - fest;
    const sx = []; let lx = 22 + 14; spalten.forEach(b => { sx.push(lx); lx += b + 6; });
    const mitte = i => sx[i] + spalten[i] / 2;
    t.font = '14px Orb700, sans-serif'; t.fillStyle = '#7fe9ff'; t.textBaseline = 'middle';
    ['#', '', 'VEREIN', 'SP', 'S', 'U', 'N', 'TORE', 'DIFF', 'FORM', 'PKT'].forEach((txt, i) => {
      if (!txt) return; if (i === 2) sperrText(t, txt, sx[i], 34, 3); else sperrText(t, txt, mitte(i), 34, 3, 'center');
    });
    t.fillStyle = 'rgba(0,229,255,.35)'; t.fillRect(22, 50, TW - 44, 2);
    const zonen = p => p <= 4 ? '#00e5ff' : p === 5 ? '#ff9f1c' : p === 6 ? '#2ee59d' : p === 16 ? '#ffd400' : p >= 17 ? '#ff2d55' : null;
    tab.forEach((tm, i) => {
      const p = i + 1, y = 58 + i * 43.5, zh = 41, zf = zonen(p);
      g = t.createLinearGradient(22, 0, TW - 22, 0);
      if (p <= 4) { g.addColorStop(0, 'rgba(0,229,255,.16)'); g.addColorStop(1, 'rgba(0,229,255,.03)'); }
      else if (p >= 17) { g.addColorStop(0, 'rgba(255,45,85,.16)'); g.addColorStop(1, 'rgba(255,45,85,.03)'); }
      else { g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,.025)'); }
      t.save(); t.shadowColor = 'rgba(0,0,0,.45)'; t.shadowBlur = 10; t.shadowOffsetY = 4;
      rrect(t, 22, y, TW - 44, zh, 12); t.fillStyle = g; t.fill(); t.restore();
      t.strokeStyle = 'rgba(140,200,255,.12)'; t.lineWidth = 1; rrect(t, 22, y, TW - 44, zh, 12); t.stroke();
      const my = y + zh / 2;
      if (zf) { t.save(); t.shadowColor = zf; t.shadowBlur = 12; t.fillStyle = zf; rrect(t, 22, y + 6, 6, zh - 12, 3); t.fill(); t.restore(); }
      t.save(); t.font = '26px Orb900, sans-serif'; t.textAlign = 'center'; t.fillStyle = '#fff'; t.shadowColor = zf || '#5ab8ff'; t.shadowBlur = 10;
      t.fillText(String(p), mitte(0), my + 1); t.restore();
      wappenZeichnen(t, mitte(1), my, 38, 38, tm);
      t.save(); t.font = '28px Raj700, sans-serif'; t.textAlign = 'left'; t.fillStyle = '#e8f4ff'; t.shadowColor = 'rgba(0,0,0,.6)'; t.shadowOffsetY = 2;
      t.fillText(kuerze(t, langName(tm), spalten[2] - 10), sx[2] + 6, my + 1); t.restore();
      t.font = '25px Raj600, sans-serif'; t.textAlign = 'center'; t.fillStyle = '#cfe6ff';
      [tm.matches, tm.won, tm.draw, tm.lost].forEach((v, k) => t.fillText(String(v), mitte(3 + k), my + 1));
      t.fillText(`${tm.goals}:${tm.opponentGoals}`, mitte(7), my + 1);
      const d = tm.goalDiff;
      t.save(); t.fillStyle = d > 0 ? '#3dffb0' : d < 0 ? '#ff6b8a' : '#cfe6ff'; if (d > 0) { t.shadowColor = 'rgba(61,255,176,.6)'; t.shadowBlur = 10; }
      t.fillText((d > 0 ? '+' : '') + d, mitte(8), my + 1); t.restore();
      const fm = (form[tm.teamId] || []).slice(-5), fb = 28, fg = 5, fw = fm.length * fb + (fm.length - 1) * fg;
      fm.forEach((x, k) => {
        const bx = mitte(9) - fw / 2 + k * (fb + fg), by = my - fb / 2;
        const fg1 = x === 'S' ? ['#6dffc6', '#19c97f'] : x === 'U' ? ['#e3ecf7', '#9aa9bd'] : ['#ff8aa2', '#e0284f'];
        const gg = t.createLinearGradient(0, by, 0, by + fb); gg.addColorStop(0, fg1[0]); gg.addColorStop(1, fg1[1]);
        t.save(); t.shadowColor = fg1[1]; t.shadowBlur = 8; rrect(t, bx, by, fb, fb, 7); t.fillStyle = gg; t.fill(); t.restore();
        t.fillStyle = 'rgba(0,0,0,.25)'; t.fillRect(bx + 4, by + fb - 3, fb - 8, 2);
        t.font = '14px Orb700, sans-serif'; t.fillStyle = x === 'N' ? '#fff' : '#03121c'; t.fillText(x, bx + fb / 2, my + 1);
      });
      t.save(); const pb = spalten[10], pxx = sx[10];
      g = t.createLinearGradient(0, y + 3, 0, y + zh - 3); g.addColorStop(0, 'rgba(0,229,255,.30)'); g.addColorStop(1, 'rgba(90,60,255,.30)');
      t.shadowColor = 'rgba(0,229,255,.5)'; t.shadowBlur = 14; rrect(t, pxx, y + 3, pb, zh - 6, 10); t.fillStyle = g; t.fill();
      t.shadowBlur = 0; t.strokeStyle = 'rgba(0,229,255,.6)'; t.lineWidth = 1; t.stroke();
      t.font = '28px Orb900, sans-serif'; t.fillStyle = '#fff'; t.shadowColor = 'rgba(0,229,255,.9)'; t.shadowBlur = 12;
      t.fillText(String(tm.points), pxx + pb / 2, my + 1); t.restore();
    });
    // Legende
    let lgx = 36; t.font = '13px Orb700, sans-serif'; t.textAlign = 'left';
    [['#00e5ff', 'CHAMPIONS LEAGUE'], ['#ff9f1c', 'EUROPA LEAGUE'], ['#2ee59d', 'CONFERENCE LEAGUE'], ['#ffd400', 'RELEGATION'], ['#ff2d55', 'ABSTIEG']].forEach(([f, txt]) => {
      t.save(); t.shadowColor = f; t.shadowBlur = 10; t.fillStyle = f; rrect(t, lgx, TH - 34, 22, 8, 4); t.fill(); t.restore();
      t.fillStyle = '#9fc4e8'; lgx += 30 + sperrText(t, txt, lgx + 30, TH - 30, 2) + 26;
    });
    // Leuchtschatten hinter der Tabelle, dann Tabelle perspektivisch
    const ecken = (() => { const th2 = 8 * Math.PI / 180, f = 2200, s = f / (f + TW * Math.sin(th2)); return { r: 56 + TW * Math.cos(th2) * s, s }; })();
    c.save(); c.shadowColor = 'rgba(0,229,255,.45)'; c.shadowBlur = 60; c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath(); c.moveTo(56, 140); c.lineTo(ecken.r, 140 + TH / 2 - TH / 2 * ecken.s); c.lineTo(ecken.r, 140 + TH / 2 + TH / 2 * ecken.s); c.lineTo(56, 140 + TH); c.closePath(); c.fill(); c.restore();
    zeichnePerspektive(c, tp.cv, 56, 140, TW, TH, 8, 2200, false, S);

    // ---- Seitenkarten ----
    const karte = (titel, hoehe, inhalt) => {
      const KW = 500, k = leinwand(KW, hoehe, S), kc = k.c;
      g = kc.createLinearGradient(0, 0, KW, hoehe); g.addColorStop(0, 'rgba(40,20,80,.62)'); g.addColorStop(1, 'rgba(8,12,35,.82)');
      rrect(kc, 2, 2, KW - 4, hoehe - 4, 20); kc.fillStyle = g; kc.fill();
      kc.strokeStyle = 'rgba(255,43,214,.6)'; kc.lineWidth = 2.5; kc.stroke();
      kc.save(); kc.font = '16px Orb700, sans-serif'; kc.fillStyle = '#ff7be6'; kc.shadowColor = 'rgba(255,43,214,.8)'; kc.shadowBlur = 10; kc.textBaseline = 'middle';
      sperrText(kc, titel, 20, 28, 5); kc.restore();
      inhalt(kc, KW);
      return k;
    };
    const fuehrer = tab[0];
    const k1 = karte('TABELLENFÜHRER', 150, (kc, KW) => {
      wappenZeichnen(kc, 52, 92, 62, 62, fuehrer);
      kc.font = '32px Raj700, sans-serif'; kc.fillStyle = '#e8f4ff'; kc.textBaseline = 'middle'; kc.textAlign = 'left';
      const nm = langName(fuehrer).split(' '); const z1 = nm.length > 1 ? nm.slice(0, -1).join(' ') : nm[0], z2 = nm.length > 1 ? nm[nm.length - 1] : '';
      kc.fillText(kuerze(kc, z1, 220), 92, z2 ? 74 : 88); if (z2) kc.fillText(kuerze(kc, z2, 220), 92, 106);
      kc.font = '17px Orb700, sans-serif'; kc.fillStyle = '#9fc4e8'; sperrText(kc, `${fuehrer.won}S · ${fuehrer.draw}U · ${fuehrer.lost}N`, 92, 134, 2);
      kc.save(); kc.font = '58px Orb900, sans-serif'; kc.textAlign = 'right'; kc.fillStyle = '#fff'; kc.shadowColor = '#00e5ff'; kc.shadowBlur = 22;
      kc.fillText(String(fuehrer.points), KW - 78, 96); kc.restore();
      kc.font = '18px Orb700, sans-serif'; kc.fillStyle = '#7fe9ff'; kc.textAlign = 'left'; kc.fillText('PKT', KW - 72, 106);
    });
    const toreGes = tab.reduce((a, x) => a + x.goals, 0), spieleGes = Math.round(tab.reduce((a, x) => a + x.matches, 0) / 2);
    const bOff = tab.reduce((a, x) => x.goals > a.goals ? x : a), bDef = tab.reduce((a, x) => x.opponentGoals < a.opponentGoals ? x : a);
    const k2 = karte('STATISTIK', 248, kc => {
      const kach = [['TORE GESAMT', toreGes, (toreGes / Math.max(1, spieleGes)).toFixed(2).replace('.', ',') + ' pro Spiel'], ['SPIELE', spieleGes, spieltag + ' Spieltage'],
        ['BESTER ANGRIFF', bOff.goals, langName(bOff)], ['BESTE ABWEHR', bDef.opponentGoals, langName(bDef)]];
      kach.forEach(([l, v, s], i) => {
        const x = 18 + (i % 2) * 236, y = 50 + Math.floor(i / 2) * 96;
        kc.fillStyle = 'rgba(0,229,255,.07)'; kc.strokeStyle = 'rgba(0,229,255,.35)'; kc.lineWidth = 1; rrect(kc, x, y, 226, 88, 14); kc.fill(); kc.stroke();
        kc.textAlign = 'left'; kc.textBaseline = 'middle';
        kc.font = '12px Orb700, sans-serif'; kc.fillStyle = '#7fe9ff'; sperrText(kc, l, x + 12, y + 16, 2);
        kc.save(); kc.font = '28px Orb900, sans-serif'; kc.fillStyle = '#e8f4ff'; kc.shadowColor = 'rgba(0,229,255,.7)'; kc.shadowBlur = 12; kc.fillText(String(v), x + 12, y + 45); kc.restore();
        kc.font = '19px Raj600, sans-serif'; kc.fillStyle = '#cfe6ff'; kc.fillText(kuerze(kc, s, 200), x + 12, y + 72);
      });
    });
    const k3 = karte(`NÄCHSTER SPIELTAG · ${z.aktuellerSpieltag}.`, 58 + naechste.length * 38 + 10, kc => {
      naechste.forEach((m, i) => {
        const y = 66 + i * 38, d = anstoss(m);
        kc.textBaseline = 'middle';
        kc.font = '17px Raj700, sans-serif'; kc.fillStyle = '#ff7be6'; kc.textAlign = 'left';
        const wt = d.toLocaleDateString('de-DE', { timeZone: TZ, weekday: 'short' }).replace('.', '');
        kc.fillText(wt, 18, y);
        kc.font = '17px Raj600, sans-serif'; kc.fillStyle = '#9fc4e8';
        kc.fillText(d.toLocaleDateString('de-DE', { timeZone: TZ, day: '2-digit', month: '2-digit' }) + ' · ' + zeitText(d), 44, y);
        kc.font = '16px Orb700, sans-serif'; kc.fillStyle = '#e8f4ff';
        kc.textAlign = 'right'; kc.fillText(vereinsInfo(m.team1).code, 230, y);
        wappenZeichnen(kc, 258, y, 32, 32, m.team1);
        kc.save(); kc.font = '12px Orb900, sans-serif'; kc.fillStyle = '#ff5be0'; kc.textAlign = 'center'; kc.shadowColor = 'rgba(255,43,214,.9)'; kc.shadowBlur = 8; kc.fillText('VS', 300, y); kc.restore();
        wappenZeichnen(kc, 342, y, 32, 32, m.team2);
        kc.textAlign = 'left'; kc.fillStyle = '#e8f4ff'; kc.font = '16px Orb700, sans-serif'; kc.fillText(vereinsInfo(m.team2).code, 370, y);
        if (i < naechste.length - 1) { kc.fillStyle = 'rgba(255,255,255,.07)'; kc.fillRect(18, y + 19, 464, 1); }
      });
    });
    let ky = 140;
    [k1, k2, k3].forEach(k => {
      const kh = k.cv.height / S;
      c.save(); c.shadowColor = 'rgba(255,43,214,.35)'; c.shadowBlur = 40; c.fillStyle = 'rgba(0,0,0,.3)'; rrect(c, W - 56 - 470, ky + 10, 460, kh - 20, 20); c.fill(); c.restore();
      zeichnePerspektive(c, k.cv, W - 56 - 500, ky, 500, kh, 10, 1600, true, S);
      ky += kh + 14;
    });
    // Fußzeile
    c.font = '13px Orb700, sans-serif'; c.fillStyle = 'rgba(127,233,255,.6)'; c.textBaseline = 'alphabetic';
    const heute = new Date().toLocaleDateString('de-DE', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
    sperrText(c, `STAND ${heute} · DATEN: OPENLIGADB`, W - 62, H - 24, 3, 'right');

    return new Promise(ok => cv.toBlob(b => ok({ blob: b, spieltag }), 'image/png'));
  }

  async function bildSpeichern(knopf) {
    const alt = knopf.textContent;
    knopf.disabled = true; knopf.textContent = '⏳ Bild wird erstellt …';
    try {
      const { blob, spieltag } = await erstelleBild();
      const datum = new Date().toLocaleDateString('sv-SE', { timeZone: TZ });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `BL_Tabelle_4K_${spieltag}.Spieltag_${datum}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      knopf.textContent = '✅ Gespeichert';
    } catch (e) {
      knopf.textContent = '⚠ Fehler beim Erstellen';
      console.error('[FJ BL Tipps] 4K-Bild', e);
    }
    setTimeout(() => { knopf.textContent = alt; knopf.disabled = false; }, 2500);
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
