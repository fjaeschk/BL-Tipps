// ==UserScript==
// @name         FJ BL Tipps
// @namespace    FJ
// @version      2026.1.0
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

  const VERSION = '2026.1.0';
  const TIPPS_URL = 'https://raw.githubusercontent.com/fjaeschk/BL-Tipps/main/tipps.json';
  const API = 'https://api.openligadb.de';
  const LIGA = 'bl1';
  const TZ = 'Europe/Berlin';

  // Fallback, falls GitHub nicht erreichbar ist (Stand bei Auslieferung dieser Version)
  const EINGEBAUTE_TIPPS = {"format": 1, "stand": "2026-12-15T17:55:00+01:00", "standText": "15.12.2026, 17:55 Uhr", "saison": 2026, "spieltage": {"14": {"titel": "14. Spieltag · 18.–20.12.2026", "hinweis": "Quoten können sich bis zum Anpfiff ändern. Aufstellungen kurz vor dem Spiel prüfen. Nur mit Geld spielen, dessen Verlust kein Problem ist.", "kombi": {"titel": "Solide Dreier-Kombi", "teile": [{"matchID": 83277, "text": "Augsburg-Sieg", "markt": "1", "quote": 1.69}, {"matchID": 83281, "text": "Elversberg oder Remis (1X)", "markt": "1X", "quote": 1.3}, {"matchID": 83275, "text": "Leverkusen-Sieg", "markt": "1", "quote": 1.53}]}, "spiele": [{"matchID": 83273, "wahrsch": {"1": 70.4, "X": 15.8, "2": 13.8}, "quoten": {"1": 1.3, "X": 7.1, "2": 9.05}, "tipp": {"text": "Beide Teams treffen", "markt": "BTTS", "quote": 1.44}, "alt": {"text": "Werder +1,5 Handicap", "markt": "HC2:+1.5", "quote": 2.19}, "sicherheit": 3, "ausfaelle": {"heim": ["Kane (Syndesmose, Monate)", "Musiala (Oberschenkel)", "Kimmich (gesperrt, Einspruch abgelehnt)", "Laimer", "Neuer (Fuß)", "Saibari", "fraglich: Urbig (Schädelprellung)", "fraglich: Olise (Fuß)"], "gast": []}, "analyse": "Bayern ist stark geschwächt: ohne Kane fiel in zwei Ligaspielen nur ein Tor, zuletzt 1:3 in Hoffenheim. Werder trifft auswärts fast immer (5 von 6), Füllkrug hat 11 Ligatore. Bayern gewinnt trotzdem 26 der letzten 28 Duelle – deshalb eher auf Tore beider Teams als auf den Sieger zur Quote 1,30.", "updates": [{"datum": "15.12.", "text": "Kimmich bleibt gesperrt (Einspruch abgelehnt). Olise/Urbig: Klarheit erst bei der PK am Donnerstag."}]}, {"matchID": 83275, "wahrsch": {"1": 65.2, "X": 17.5, "2": 17.3}, "quoten": {"1": 1.53, "X": null, "2": 5.65}, "tipp": {"text": "Leverkusen-Sieg", "markt": "1", "quote": 1.53}, "alt": null, "sicherheit": 4, "ausfaelle": {"heim": ["Andrich (Wade)", "fraglich: Schick (Oberschenkel, 13 Ligatore)", "Medina: Sperre nach Einspruch verkürzt – Einsatz möglich"], "gast": ["Robin Koch (nach OP bis Januar)"]}, "analyse": "Leverkusen hat die letzten vier Ligaduelle gewonnen und zuletzt auch ohne Schick 3:0 in Bremen. Frankfurt ist auswärts schwach (1 Sieg aus 7, 17 Gegentore), aber seit acht Pflichtspielen ungeschlagen. Handicap −1 nur, wenn Schick sicher spielt.", "updates": [{"datum": "15.12.", "text": "Medinas Sperre laut Sportschau verkürzt – Rückkehr am Samstag möglich, noch nicht bestätigt."}]}, {"matchID": 83277, "wahrsch": {"1": 59.0, "X": 20.5, "2": 20.5}, "quoten": {"1": 1.69, "X": 4.67, "2": 4.72}, "tipp": {"text": "Augsburg-Sieg", "markt": "1", "quote": 1.69}, "alt": null, "sicherheit": 4, "ausfaelle": {"heim": ["Banks (Knie)", "fraglich: Mounié"], "gast": ["Curda (Oberschenkelbruch, Monate)", "Gayret", "Awortwie-Grant"]}, "analyse": "Augsburg hat in allen 13 Ligaspielen getroffen. Paderborn hat auswärts noch nicht gewonnen (2 Tore in 6 Spielen) und in Augsburg noch nie. Risiko: Augsburgs Schwäche bei Standards. Sicherster Tipp des Spieltags.", "updates": []}, {"matchID": 83278, "wahrsch": {"1": 50.1, "X": 24.1, "2": 25.8}, "quoten": {"1": 1.92, "X": 4.11, "2": 3.96}, "tipp": {"text": "Köln oder Remis (X2)", "markt": "X2", "quote": 1.97}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": ["Potulski (Muskel)", "Silas (Trainingsrückstand)"], "gast": ["Hübers (Knie-OP)", "Dallinga (Kreuzband)", "Skhiri (Reha)", "Schmied (bis Jahresende)", "Castro-Montes", "Schwäbe: Rücken, soll aber spielen"]}, "analyse": "Köln ist seit fünf Duellen gegen Mainz ungeschlagen, defensiv stabiler (18 vs. 28 Gegentore) und kommt mit dem 4:1 gegen Leipzig. Mainz kassiert ligaweit die meisten Tore in der Anfangsphase. Fällt Schwäbe doch aus: eher auslassen.", "updates": [{"datum": "15.12.", "text": "Köln plant Schwäbe trotz Rückenproblemen fest ein."}]}, {"matchID": 83281, "wahrsch": {"1": 51.4, "X": 23.7, "2": 24.9}, "quoten": {"1": 1.97, "X": 4.02, "2": 3.85}, "tipp": {"text": "Elversberg-Sieg", "markt": "1", "quote": 1.97}, "alt": {"text": "Elversberg oder Remis (1X)", "markt": "1X", "quote": 1.3}, "sicherheit": 3, "ausfaelle": {"heim": ["Seifert (lange)", "fraglich: Campbell (Sprunggelenk)"], "gast": ["Omari (Syndesmose)", "Remberg (Kreuzband)", "Muheim (Wade)", "fraglich: Poulsen (Hüfte)", "Nadir", "Pherai"]}, "analyse": "Elversberg holte zu Hause 12 von 18 Punkten (17 Tore) und gewann zuletzt 5:2 und 4:1. Der HSV hat die zweitschwächste Offensive und auswärts 6:18 Tore, dazu fehlt die halbe Abwehr.", "updates": []}, {"matchID": 83274, "wahrsch": {"1": 42.8, "X": 23.1, "2": 34.1}, "quoten": {"1": 2.32, "X": 4.11, "2": 2.92}, "tipp": {"text": "Beide Teams treffen", "markt": "BTTS", "quote": null}, "alt": {"text": "Leipzig Draw No Bet", "markt": "DNB1", "quote": 1.77}, "sicherheit": 3, "ausfaelle": {"heim": ["Lukeba (Muskel)", "Estève (Kopf)"], "gast": ["Kobel (Knie-OP, bis Januar) – Meyer im Tor", "Nmecha (5. Gelbe)"]}, "analyse": "Leipzig hat die beste Offensive (36 Tore) und zu Hause 24:5 Tore, aber zuletzt 1:3 gegen Mainz und 1:4 in Köln. Der BVB ist auswärts ungeschlagen, muss aber ohne Kobel und Nmecha ran. Beide Abwehrreihen sind geschwächt – deshalb Tore auf beiden Seiten statt Sieger.", "updates": [{"datum": "15.12.", "text": "Kobel-Ausfall offiziell bestätigt, Meyer steht im Tor."}]}, {"matchID": 83276, "wahrsch": {"1": 46.9, "X": 24.3, "2": 28.8}, "quoten": {"1": 2.07, "X": null, "2": 3.05}, "tipp": {"text": "Freiburg oder Remis (1X)", "markt": "1X", "quote": null}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": ["Scherhant (wohl bis Jahresende)"], "gast": ["Chabot (bis Jahresende)"]}, "analyse": "Freiburg ist Dritter und kommt mit einem 4:1 in Mainz. Stuttgart verlor zuletzt 2:5 in Elversberg, die Abwehr wackelt. Ausfalldaten für dieses Spiel sind weniger aktuell.", "updates": []}, {"matchID": 83279, "wahrsch": {"1": 23.8, "X": 22.6, "2": 53.6}, "quoten": {"1": 3.39, "X": null, "2": 1.88}, "tipp": {"text": "Hoffenheim-Sieg", "markt": "2", "quote": 1.88}, "alt": null, "sicherheit": 3, "ausfaelle": {"heim": [], "gast": []}, "analyse": "Union ist Vorletzter mit 1 Sieg und 11:32 Toren. Hoffenheim kommt mit Rückenwind vom 3:1 gegen Bayern. In den direkten Duellen fallen im Schnitt 3,5 Tore. Ausfalllisten sind hier zu alt, um sie zu werten.", "updates": []}, {"matchID": 83280, "wahrsch": {"1": 44.2, "X": 25.4, "2": 30.4}, "quoten": {"1": 2.21, "X": null, "2": 2.88}, "tipp": {"text": "Unter 2,5 Tore", "markt": "U2.5", "quote": null}, "alt": null, "sicherheit": 2, "ausfaelle": {"heim": [], "gast": []}, "analyse": "Kellerduell: Schalke trifft kaum (wenige Tore, vor allem zu Hause), gewann aber zuletzt 3:1 in Hamburg. Gladbach ist Letzter, holte zuletzt ein 2:2 gegen Frankfurt. Beide spielen unter großem Druck – eher ein zähes Spiel.", "updates": []}]}}};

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
    letzteAktualisierung: null, fehler: ''
  };

  // ---------- Hilfen ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zahl = q => (q == null || q === '' || isNaN(q)) ? '–' : Number(q).toFixed(2).replace('.', ',');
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
    .knopf{position:fixed;display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:20px;
      background:#0f1b2d;color:#fff;font-size:13px;font-weight:600;cursor:grab;user-select:none;
      box-shadow:0 3px 12px rgba(0,0,0,.35);border:1px solid #2b4a75}
    .knopf:active{cursor:grabbing}
    .punkt{width:8px;height:8px;border-radius:50%;background:#e5383b;display:none}
    .punkt.an{display:inline-block;animation:pul 1.2s infinite}
    .neu{display:none;background:#f4c430;color:#111;font-size:10px;padding:1px 5px;border-radius:8px}
    .neu.an{display:inline-block}
    @keyframes pul{50%{opacity:.3}}
    .panel{position:fixed;width:440px;max-width:96vw;max-height:84vh;display:none;flex-direction:column;
      background:#101826;color:#e8edf5;border:1px solid #2b4a75;border-radius:12px;
      box-shadow:0 10px 35px rgba(0,0,0,.5);font-size:13px;overflow:hidden}
    .panel.an{display:flex}
    .kopf{display:flex;align-items:center;gap:6px;padding:9px 10px;background:#16233a;cursor:move;user-select:none}
    .kopf b{flex:1;font-size:14px}
    .kb{background:#24395c;color:#fff;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:12px}
    .kb:hover{background:#30507f}
    .kb[disabled]{opacity:.35;cursor:default}
    .reiter{display:flex;gap:4px;padding:6px 10px;background:#121d30;border-bottom:1px solid #22324d}
    .reiter button{flex:1}
    .reiter .aktiv{background:#3a6bb0}
    .inhalt{overflow-y:auto;padding:8px 10px 10px}
    .hinweis{font-size:11px;color:#9fb0c8;margin:4px 0 8px}
    .fehler{background:#4a1d22;color:#ffd5d8;padding:6px 8px;border-radius:6px;margin-bottom:8px;font-size:12px}
    .tag{margin:10px 0 4px;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#7f93b0}
    .spiel{background:#18253b;border:1px solid #243756;border-radius:9px;padding:8px;margin-bottom:7px}
    .zeile{display:flex;align-items:center;gap:6px}
    .zeit{width:42px;font-size:12px;color:#9fb0c8}
    .team{flex:1;display:flex;align-items:center;gap:5px;min-width:0}
    .team.r{justify-content:flex-end;text-align:right}
    .team span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .team img{width:18px;height:18px;object-fit:contain}
    .rang{font-size:10px;color:#7f93b0}
    .stand{min-width:52px;text-align:center;font-weight:700;font-size:15px}
    .stand.live{color:#ff6b6e}
    .min{font-size:10px;color:#ff6b6e;display:block;font-weight:600}
    .balken{display:flex;height:5px;border-radius:3px;overflow:hidden;margin:7px 0 3px}
    .balken i{display:block}
    .b1{background:#3a86ff}.bx{background:#8d99ae}.b2{background:#ef476f}
    .prozent{display:flex;justify-content:space-between;font-size:10px;color:#9fb0c8}
    .quoten{display:flex;gap:4px;margin-top:5px}
    .quoten div{flex:1;text-align:center;background:#111b2c;border-radius:5px;padding:3px 0;font-size:11px}
    .quoten small{color:#7f93b0;margin-right:4px}
    .tipp{display:flex;align-items:center;gap:6px;margin-top:7px;padding:6px 8px;border-radius:7px;background:#1f3b2c;border:1px solid #2f6b4a}
    .tipp.alt{background:#2a2a3d;border-color:#46467a;margin-top:4px}
    .tipp .t{flex:1;font-weight:600}
    .tipp .q{font-size:12px;color:#c8f0d8}
    .sterne{color:#f4c430;font-size:11px;letter-spacing:1px}
    .erg{font-size:13px}
    .mehr{margin-top:6px;font-size:11px;color:#8fb3ff;cursor:pointer;user-select:none}
    .details{margin-top:6px;font-size:12px;line-height:1.45;color:#d3dcea;display:none}
    .details.an{display:block}
    .details h4{margin:6px 0 2px;font-size:11px;color:#9fb0c8;text-transform:uppercase}
    .details ul{margin:0;padding-left:16px}
    .upd{background:#2b2615;border-left:3px solid #f4c430;padding:4px 6px;margin-top:4px;border-radius:4px}
    .kombi{background:#1b2440;border:1px solid #3a4f8a;border-radius:9px;padding:8px;margin:10px 0 4px}
    .kombi b{display:block;margin-bottom:4px}
    .kombi div{display:flex;justify-content:space-between;font-size:12px;padding:2px 0}
    .bilanz{text-align:center;font-size:12px;color:#c8d4e6;margin:8px 0}
    .fuss{padding:6px 10px;font-size:10px;color:#7f93b0;background:#0d1522;border-top:1px solid #22324d;display:flex;justify-content:space-between;gap:6px}
    table{width:100%;border-collapse:collapse;font-size:12px}
    th{color:#7f93b0;font-weight:600;text-align:right;padding:3px 4px;border-bottom:1px solid #2b3d5c}
    th:nth-child(2){text-align:left}
    td{padding:4px;text-align:right;border-bottom:1px solid #1b2840}
    td:nth-child(2){text-align:left}
    tr.markiert td{background:#1c2f4d}
    tr.cl td:first-child{box-shadow:inset 3px 0 #3a86ff}
    tr.el td:first-child{box-shadow:inset 3px 0 #f4a261}
    tr.ab td:first-child{box-shadow:inset 3px 0 #e5383b}
    tr.rel td:first-child{box-shadow:inset 3px 0 #ffb703}
    .laden{display:none;font-size:11px;color:#9fb0c8}
    .laden.an{display:inline}
    .ohne{background:#18253b;border:1px dashed #3a4f6e;border-radius:9px;padding:10px;text-align:center;color:#9fb0c8;margin:8px 0}
  </style>
  <div class="knopf" title="Bundesliga-Tipps (Alt+B)"><span>⚽</span><span class="ktext">BL</span><span class="punkt"></span><span class="neu">NEU</span></div>
  <div class="panel">
    <div class="kopf">
      <button class="kb" data-a="zurueck" title="Vorheriger Spieltag">◀</button>
      <b class="titel">Bundesliga</b>
      <span class="laden">lädt …</span>
      <button class="kb" data-a="vor" title="Nächster Spieltag">▶</button>
      <button class="kb" data-a="heute" title="Zum nächsten Spieltag">⏭</button>
      <button class="kb" data-a="neu" title="Aktualisieren">↻</button>
      <button class="kb" data-a="zu" title="Schließen">✕</button>
    </div>
    <div class="reiter">
      <button class="kb" data-tab="spiele">Spiele & Tipps</button>
      <button class="kb" data-tab="tabelle">Tabelle</button>
    </div>
    <div class="inhalt"></div>
    <div class="fuss"><span class="f1"></span><span class="f2"></span></div>
  </div>`;

  const $ = s => wurzel.querySelector(s);
  const knopf = $('.knopf'), panel = $('.panel'), inhalt = $('.inhalt');

  function zeigeLaden(an) { $('.laden').classList.toggle('an', an); }

  // Verschiebbar (Knopf und Panel), Position wird gespeichert
  function verschiebbar(el, griff, schluessel, beiKlick) {
    const pos = sp.get(schluessel, null);
    const setze = (x, y) => {
      const r = el.getBoundingClientRect();
      x = Math.max(0, Math.min(x, window.innerWidth - Math.max(r.width, 40)));
      y = Math.max(0, Math.min(y, window.innerHeight - Math.max(r.height, 30)));
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
    };
    if (pos) { el.style.left = pos.x + 'px'; el.style.top = pos.y + 'px'; }
    let start = null, bewegt = false;
    griff.addEventListener('pointerdown', e => {
      if (e.button !== 0 || (e.target.closest && e.target.closest('button') && griff !== el)) return;
      const r = el.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; bewegt = false;
      griff.setPointerCapture(e.pointerId);
    });
    griff.addEventListener('pointermove', e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!bewegt && Math.abs(dx) + Math.abs(dy) < 5) return;
      bewegt = true; setze(start.l + dx, start.t + dy);
    });
    griff.addEventListener('pointerup', e => {
      if (!start) return;
      if (bewegt) { const r = el.getBoundingClientRect(); sp.set(schluessel, { x: Math.round(r.left), y: Math.round(r.top) }); }
      else if (beiKlick) beiKlick(e);
      start = null;
    });
  }

  // Standardpositionen
  if (!sp.get('posKnopf', null)) { knopf.style.right = '18px'; knopf.style.bottom = '18px'; }
  if (!sp.get('posPanel', null)) { panel.style.right = '18px'; panel.style.top = '60px'; }

  verschiebbar(knopf, knopf, 'posKnopf', () => umschalten());
  verschiebbar(panel, $('.kopf'), 'posPanel', null);

  function umschalten(an) {
    z.offen = an === undefined ? !z.offen : an;
    sp.set('panelOffen', z.offen);
    panel.classList.toggle('an', z.offen);
    if (z.offen) {
      merkeGesehen();
      zeichne();
      const alt = !z.letzteAktualisierung || (Date.now() - z.letzteAktualisierung) > 60000;
      if (alt) aktualisiere(false);
    }
  }

  document.addEventListener('keydown', e => {
    if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === 'KeyB') { e.preventDefault(); umschalten(); }
  }, true);

  wurzel.addEventListener('click', e => {
    const b = e.target.closest('[data-a],[data-tab],[data-auf]');
    if (!b) return;
    if (b.dataset.tab) { z.tab = b.dataset.tab; zeichne(); return; }
    if (b.dataset.auf) { const id = b.dataset.auf; z.aufgeklappt[id] = !z.aufgeklappt[id]; zeichne(); return; }
    const a = b.dataset.a;
    if (a === 'zu') umschalten(false);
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

  function tippHtml(tp, st, klasse) {
    if (!tp) return '';
    let erg = '';
    if (st.art === 'ende' && st.stand) {
      const w = werte(tp.markt, st.stand.h, st.stand.a);
      if (w) erg = `<span class="erg" title="${SYMBOL_TEXT[w]}">${SYMBOL[w]}</span>`;
    } else if (st.art === 'live' && st.stand) {
      const w = werte(tp.markt, st.stand.h, st.stand.a);
      if (w) erg = `<span class="erg" title="Stand jetzt: ${SYMBOL_TEXT[w]}">⏳</span>`;
    }
    return `<div class="tipp ${klasse || ''}"><span>${klasse ? '↪' : '🎯'}</span><span class="t">${esc(tp.text)}</span>` +
      (tp.quote ? `<span class="q">@ ${zahl(tp.quote)}</span>` : '') + erg + `</div>`;
  }

  function spielHtml(m, st) {
    const s = status(m);
    const tp = tippZuSpiel(st, m.matchID);
    const h = m.team1, a = m.team2;
    const rh = rang(h.teamId), ra = rang(a.teamId);
    let mitte;
    if (s.art === 'offen') mitte = `<div class="stand" style="font-size:12px;color:#9fb0c8">–:–</div>`;
    else mitte = `<div class="stand ${s.art === 'live' ? 'live' : ''}">${s.stand ? s.stand.h + ':' + s.stand.a : '–:–'}${s.art === 'live' ? `<span class="min">LIVE ${s.minute}</span>` : ''}</div>`;
    let html = `<div class="spiel"><div class="zeile">
      <div class="zeit">${zeitText(anstoss(m))}</div>
      <div class="team r"><span>${esc(name(h))}</span>${rh ? `<span class="rang">${rh}.</span>` : ''}${h.teamIconUrl ? `<img src="${esc(h.teamIconUrl)}" alt="">` : ''}</div>
      ${mitte}
      <div class="team">${a.teamIconUrl ? `<img src="${esc(a.teamIconUrl)}" alt="">` : ''}${ra ? `<span class="rang">${ra}.</span>` : ''}<span>${esc(name(a))}</span></div>
    </div>`;
    if (tp) {
      const w = tp.wahrsch || {};
      if (w['1'] != null) {
        html += `<div class="balken"><i class="b1" style="width:${w['1']}%"></i><i class="bx" style="width:${w['X']}%"></i><i class="b2" style="width:${w['2']}%"></i></div>
          <div class="prozent"><span>Heim ${Math.round(w['1'])} %</span><span>Remis ${Math.round(w['X'])} %</span><span>Gast ${Math.round(w['2'])} %</span></div>`;
      }
      const q = tp.quoten || {};
      html += `<div class="quoten"><div><small>1</small>${zahl(q['1'])}</div><div><small>X</small>${zahl(q['X'])}</div><div><small>2</small>${zahl(q['2'])}</div></div>`;
      html += tippHtml(tp.tipp, s, '');
      html += tippHtml(tp.alt, s, 'alt');
      const neuUpd = (tp.updates || []).length;
      html += `<div class="mehr" data-auf="${m.matchID}">${z.aufgeklappt[m.matchID] ? '▾' : '▸'} Bewertung, Ausfälle${neuUpd ? ' & Updates (' + neuUpd + ')' : ''} · <span class="sterne" title="Sicherheit">${sterne(tp.sicherheit)}</span></div>`;
      const au = tp.ausfaelle || {};
      const liste = arr => (arr && arr.length) ? '<ul>' + arr.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '<div style="color:#7f93b0">keine aktuellen Angaben</div>';
      html += `<div class="details ${z.aufgeklappt[m.matchID] ? 'an' : ''}">
        <h4>Bewertung</h4><div>${esc(tp.analyse)}</div>
        <h4>Ausfälle ${esc(name(h))}</h4>${liste(au.heim)}
        <h4>Ausfälle ${esc(name(a))}</h4>${liste(au.gast)}
        ${(tp.updates || []).length ? '<h4>Updates</h4>' + tp.updates.map(u => `<div class="upd"><b>${esc(u.datum)}</b> ${esc(u.text)}</div>`).join('') : ''}
      </div>`;
    } else {
      html += `<div class="hinweis" style="margin:6px 0 0">Noch keine Tipps für dieses Spiel.</div>`;
    }
    return html + '</div>';
  }

  function kombiHtml(st, spiele) {
    const k = st && st.kombi;
    if (!k || !k.teile || !k.teile.length) return '';
    let gesamt = 1, alleBewertet = true, alleRichtig = true, einerFalsch = false;
    const zeilen = k.teile.map(t => {
      const m = spiele.find(x => x.matchID === t.matchID);
      gesamt *= t.quote || 1;
      let sym = '⏳';
      if (m) {
        const s = status(m);
        if (s.art === 'ende' && s.stand) {
          const w = werte(t.markt, s.stand.h, s.stand.a);
          sym = SYMBOL[w] || '?';
          if (w === 'verloren') { einerFalsch = true; alleRichtig = false; }
          if (w === 'zurueck') gesamt /= (t.quote || 1);
        } else { alleBewertet = false; alleRichtig = false; }
      } else { alleBewertet = false; alleRichtig = false; }
      return `<div><span>${sym} ${esc(t.text)}</span><span>${zahl(t.quote)}</span></div>`;
    }).join('');
    const ergebnis = einerFalsch ? ' · ❌ verloren' : (alleBewertet && alleRichtig ? ' · ✅ gewonnen' : '');
    return `<div class="kombi"><b>🧩 ${esc(k.titel || 'Kombi')} · Gesamtquote ${zahl(gesamt)}${ergebnis}</b>${zeilen}</div>`;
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
    return n ? `<div class="bilanz">Bilanz Haupttipps: <b>${r} von ${n}</b> richtig</div>` : '';
  }

  function tabelleHtml() {
    if (!z.tabelle.length) return '<div class="ohne">Tabelle nicht verfügbar.</div>';
    const ids = new Set((z.spiele[z.angezeigt] || []).flatMap(m => [m.team1.teamId, m.team2.teamId]));
    return `<table><tr><th>#</th><th>Team</th><th>Sp</th><th>S-U-N</th><th>Tore</th><th>Diff</th><th>Pkt</th></tr>` +
      z.tabelle.map((t, i) => {
        const p = i + 1;
        const kl = p <= 4 ? 'cl' : p <= 6 ? 'el' : p === 16 ? 'rel' : p >= 17 ? 'ab' : '';
        return `<tr class="${kl}"><td>${p}</td><td>${esc(NAMEN[t.teamId] || t.shortName || t.teamName)}</td><td>${t.matches}</td><td>${t.won}-${t.draw}-${t.lost}</td><td>${t.goals}:${t.opponentGoals}</td><td>${t.goalDiff > 0 ? '+' : ''}${t.goalDiff}</td><td><b>${t.points}</b></td></tr>`;
      }).join('') + '</table>';
  }

  function zeichneKnopf() {
    const nr = z.aktuellerSpieltag;
    $('.ktext').textContent = nr ? 'BL · ' + nr + '.' : 'BL';
    const spiele = z.spiele[nr] || [];
    $('.punkt').classList.toggle('an', spiele.some(m => status(m).art === 'live'));
    const gesehen = sp.get('gesehenStand', '');
    $('.neu').classList.toggle('an', !!(z.tipps && z.tipps.stand && z.tipps.stand !== gesehen && !z.offen));
  }

  function zeichne() {
    zeichneKnopf();
    panel.classList.toggle('an', z.offen);
    if (!z.offen) return;
    wurzel.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('aktiv', b.dataset.tab === z.tab));
    const nr = z.angezeigt;
    $('.titel').textContent = nr ? nr + '. Spieltag' + (nr === z.aktuellerSpieltag ? ' · nächster' : '') : 'Bundesliga';
    $('[data-a="zurueck"]').disabled = !nr || nr <= 1;
    $('[data-a="vor"]').disabled = !nr || nr >= 34;
    let html = z.fehler ? `<div class="fehler">${esc(z.fehler)}</div>` : '';
    if (z.tab === 'tabelle') html += tabelleHtml();
    else {
      const spiele = z.spiele[nr] || [];
      const st = tippsFuer(nr);
      if (st && st.hinweis) html += `<div class="hinweis">${esc(st.hinweis)}</div>`;
      if (!st && spiele.length) html += (z.aktuellerSpieltag && nr < z.aktuellerSpieltag)
        ? `<div class="ohne">Für den ${nr}. Spieltag wurden keine Tipps erstellt.</div>`
        : `<div class="ohne">Für den ${nr}. Spieltag gibt es noch keine Tipps.<br>Sie erscheinen hier automatisch, sobald Claude sie erstellt hat.</div>`;
      if (!spiele.length) html += `<div class="ohne">Keine Spieldaten geladen.</div>`;
      let tagAlt = '';
      spiele.forEach(m => {
        const d = anstoss(m), tk = tagSchluessel(d);
        if (tk !== tagAlt) { html += `<div class="tag">${tagText(d)}</div>`; tagAlt = tk; }
        html += spielHtml(m, st);
      });
      html += kombiHtml(st, spiele);
      html += bilanzHtml(st, spiele);
    }
    inhalt.innerHTML = html;
    $('.f1').textContent = z.tipps && z.tipps.standText ? 'Tipps: ' + z.tipps.standText + ' (' + z.tippsQuelle + ')' : 'Tipps: –';
    $('.f2').textContent = (z.letzteAktualisierung ? 'Daten ' + zeitText(z.letzteAktualisierung) + ' · ' : '') + 'v' + VERSION;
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
