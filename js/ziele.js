/* Plan nach Ziel: Triathlon, schmerzfrei laufen oder Feldsaison (feste Tabelle in plan.js).
   Rechnet nur und ändert nichts. Läuft ohne Browser, damit die Regeln in Node geprüft werden können. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

F.ZIELE = {
  feld: ['Feldsaison', '8 Wochen Ausdauer und Kraft bis zum ersten Feldspiel.'],
  laufen: ['Schmerzfrei laufen', 'Viel ruhiges Rennrad, Kraft und zügiges Gehen. Nach der Freigabe kurze Geh-Läufe, Stufe für Stufe.'],
  triathlon: ['Triathlon und Ausdauer', 'Schwimmen, Rad und Laufen, vom Renntag zurückgerechnet. Hockey zählt mit, Sprints gibt es keine.']
};
F.zieleFuer = plan => plan === 'bein' ? ['laufen', 'feld'] : ['triathlon', 'feld'];
F.ziel = S => { const z = S.profil.ziel; return z && z !== 'feld' && F.zieleFuer(S.profil.plan).includes(z) ? z : 'feld'; };
/* Strecken: Schwimmen in Metern, Rad und Lauf in Kilometern; dazu die Obergrenzen für die langen Einheiten in Minuten */
F.DISTANZ = {
  super: { n: 'Supersprint', s: 400, r: 10, l: 2.5, rad: 75, lauf: 35, schwimm: 35, kl: 12, dauer: 50 },
  sprint: { n: 'Sprint', s: 750, r: 20, l: 5, rad: 100, lauf: 50, schwimm: 45, kl: 20, dauer: 95 },
  olymp: { n: 'Olympisch', s: 1500, r: 40, l: 10, rad: 150, lauf: 75, schwimm: 60, kl: 30, dauer: 180 }
};
F.distanz = S => F.DISTANZ[S.profil.zielS] || F.DISTANZ.sprint;
F.distanzText = D => `${F.z(D.s)} m Schwimmen, ${D.r} km Rad, ${F.z(D.l, D.l % 1 ? 1 : 0)} km Laufen`;
F.basis0 = S => { const b = S.profil.basis || {}, bein = S.profil.plan === 'bein', g = (v, a, u, o) => F.klemm(typeof v === 'number' && v > 0 ? v : a, u, o); return { rad: g(b.rad, 60, 30, 150), lauf: g(b.lauf, bein ? 20 : 30, 10, 90), schwimm: g(b.schwimm, 30, 20, 60) }; };

/* ---------- Termine: Hockey, Spiele, Schulsport, freie Tage ---------- */
F.TERMINE = {
  hockey: { n: 'Hockeytraining', a: 'hockey', min: 90, rpe: 6, lauf: 1 }, spiel: { n: 'Hockeyspiel', a: 'hockey', min: 70, rpe: 8, lauf: 1, spiel: 1 }, halle: { n: 'Hallenhockey', a: 'hockey', min: 75, rpe: 7, lauf: 1 }, turnier: { n: 'Turnier', a: 'hockey', min: 120, rpe: 8, lauf: 1, spiel: 1 },
  schulsport: { n: 'Schulsport', a: 'sonst', min: 60, rpe: 4 }, physio: { n: 'Physio', a: 'mobil', min: 30, rpe: 1 }, eigen: { n: 'Eigener Termin', a: 'sonst', min: 60, rpe: 4 }, frei: { n: 'Tag frei halten', min: 0, rpe: 0, zu: 1 }
};
F.termineAm = (S, d) => Object.entries(S.termine || {}).filter(([, t]) => !t.weg && F.TERMINE[t.art] && (Array.isArray(t.wt) && t.wt.length ? t.wt.includes(F.wt(d)) && !(t.von && d < t.von) && !(t.bis && d > t.bis) && !(t.ohne || []).includes(d) : t.d === d)).map(([id, t]) => ({ id, ...F.TERMINE[t.art], ...t, n: t.n || F.TERMINE[t.art].n })).sort((a, b) => b.rpe * b.min - a.rpe * a.min);

/* ---------- Phasen: welche Woche ist was ---------- */
const PH = {
  G: ['Grundlage', 'Viel locker, sauber schwimmen, lange Radfahrten. Das trägt alles Weitere.'],
  A: ['Aufbau', 'Längere Einheiten, dazu Tempo am Stück und Laufen direkt nach dem Rad. Keine Sprints.'],
  F: ['Form', 'Üben wie im Rennen, insgesamt etwas weniger. So kommst du frisch an den Start.'],
  R: ['Rennwoche', 'Kurz und leicht. Die Form ist da, jetzt zählt frisch sein.'],
  E: ['Erholung', 'Locker bewegen, essen, schlafen. Danach suchst du dir ein neues Ziel.'],
  V: ['Vorbereiten', 'Ausdauer auf dem Rennrad, Kraft und zügiges Gehen. So werden die Beine bereit fürs Laufen.'],
  L: ['Geh-Lauf', 'Dreimal pro Woche kurz: laufen und gehen im Wechsel. Weiter geht es erst nach zwei ruhigen Läufen.'],
  D: ['Laufen aufbauen', 'Am Stück laufen, immer locker. Erst länger, viel später schneller.']
};
const rennMo = S => F.gueltig(S.profil.zielD || '') ? F.montag(S.profil.zielD) : null;
/* Wochen bis zum Rennen; null ohne Termin */
const bis = (S, w) => { const R = rennMo(S); return R ? Math.round(F.abstand(F.plus(S.profil.start, (w - 1) * 7), R) / 7) : null; };
const LEICHTTEXT = 'Leichte Woche: rund ein Drittel weniger, damit der Körper aufholt.';
F.wi = (S, w) => {
  const z = F.ziel(S), aus = (k, typ, o = {}) => ({ w, k, n: PH[k][0], ziel: PH[k][1], typ, leicht: typ === 'leicht' ? LEICHTTEXT : '', von: null, ...o });
  if (z === 'feld') { const P = F.phase(w), l = F.LEICHT[w] || ''; return { w, k: P ? P.k : '', n: P ? P.n : '', ziel: P ? P.ziel : '', leicht: l, typ: l ? 'leicht' : 'auf', von: F.WOCHEN }; }
  if (z === 'laufen') { const k = !S.profil.lauf || S.profil.fall === 'B' ? 'V' : F.laufstufe(S, F.heute()).fertig ? 'D' : 'L'; return aus(k, w > 1 && w % 4 === 0 ? 'leicht' : 'auf'); }
  const r = bis(S, w); if (r === null) return aus(w <= 4 ? 'G' : 'A', w > 1 && w % 4 === 0 ? 'leicht' : 'auf', { ai: Math.max(0, w - 5) });
  const T = Math.max(0, bis(S, 1)), form = T >= 8 ? 3 : T >= 5 ? 2 : 1, rest = Math.max(0, T - form), auf = Math.min(8, Math.ceil(rest * .6)), o = { von: T + 1, r };
  if (r < 0) return aus('E', 'ruhig', o); if (r === 0) return aus('R', 'rennen', o); if (r <= form) return aus('F', 'spitze', { ...o, faktor: { 3: 1, 2: .9, 1: .75 }[r] });
  return aus(r <= form + auf ? 'A' : 'G', w > 2 && (r - form) % 4 === 1 ? 'leicht' : 'auf', { ...o, ai: form + auf - r });
};
/* so viele Wochen zeigt die Übersicht */
F.wochenzahl = S => { if (F.ziel(S) === 'feld') return F.WOCHEN; const w = Math.max(1, F.planwoche(S, F.heute())), r = F.ziel(S) === 'triathlon' ? bis(S, 1) : null; return r !== null && r >= 0 ? Math.max(r + 2, w) : Math.max(12, Math.ceil(w / 4) * 4 + 4); };

/* ---------- Umfang je Einheit: Ausgangswert mal Stufe, höchstens 8 % mehr je Woche ---------- */
const rund = (v, s) => Math.round(v / s) * s;
F.zielMin = (S, k, lv, wi) => {
  const b = F.basis0(S), tri = F.ziel(S) === 'triathlon', D = F.distanz(S), g = Math.pow(1.08, lv), l = wi.typ === 'leicht' ? .65 : wi.faktor || 1, m = (v, o, u) => F.klemm(Math.min(v * g, o) * l, u, 999);
  const rad = tri ? D.rad : 120;
  switch (k) {
    case 'rad_lang': return rund(m(b.rad, Math.max(rad, b.rad), 30), 5);
    case 'rad_grund': return rund(m(b.rad * .75, Math.max(rad, b.rad) * .75, 25), 5);
    case 'rad_locker': return rund(m(b.rad * .5, 45, 20), 5);
    case 'lauf_lang': return Math.floor(m(b.lauf * 1.1, Math.max(tri ? D.lauf : 45, b.lauf), 15));
    case 'lauf': return Math.floor(m(b.lauf * .85, Math.max((tri ? D.lauf : 45) * .75, b.lauf * .85), 12));
    case 'schwimm_lang': return rund(m(b.schwimm * 1.1, Math.max(D.schwimm, b.schwimm), 20), 5);
    case 'schwimm_technik': return rund(m(b.schwimm, 40, 20), 5);
    case 'schwimm': return rund(m(b.schwimm, 45, 20), 5);
    case 'gehzug': return 30;
    case 'koppel': { const r = rund(m(b.rad * .6, Math.max(rad, b.rad) * .6, 25), 5), la = Math.round(F.klemm(Math.min(b.lauf * .4 * g, D.kl) * (l < 1 ? .8 : 1), 8, D.kl)); return { m: r + la, lauf: la }; }
    case 'haupt': return 53; case 'zusatz': return 48; case 'erhalt': return 33; case 'aktiv': return 15;
  }
  return 30;
};

/* ---------- Welche Einheiten die Woche braucht, wichtigste zuerst ---------- */
const bedarf = (S, w, lv, wi) => {
  const e = (k, x = {}) => { const m = F.zielMin(S, k, lv, wi); return k === 'koppel' ? [k, m.m, { lauf: m.lauf, ...x }] : [k, m, x]; }, mo = F.plus(S.profil.start, (w - 1) * 7), leicht = wi.typ === 'leicht';
  const T = Array.from({ length: 7 }, (_, i) => F.termineAm(S, F.plus(mo, i))).flat(), h = T.filter(t => t.lauf).length; let L = [];
  if (F.ziel(S) === 'triathlon') {
    const tempo = wi.k === 'A' && !leicht ? { tempo: Math.min(25, 10 + 5 * Math.floor((wi.ai || 0) / 2)) } : wi.k === 'F' ? { tempo: wi.r === 1 ? 10 : 20 } : {}, kr = leicht || wi.k === 'F' ? 'erhalt' : 'haupt';
    L = wi.k === 'G' ? ['rad_lang', 'schwimm_technik', 'lauf_lang', kr, 'koppel', 'schwimm_lang', 'zusatz'] : wi.k === 'A' ? ['rad_lang', 'koppel', 'schwimm_lang', kr, 'lauf_lang', 'schwimm_technik', 'zusatz'] : ['koppel', 'schwimm_lang', 'lauf_lang', 'rad_lang', kr, 'schwimm_technik'];
    if (h >= 2) L = L.map(k => k === 'lauf_lang' ? 'lauf' : k); if (h >= 3) L = [...L.filter(k => k !== 'lauf'), 'lauf']; if (leicht || h >= 2) L = L.filter(k => k !== 'zusatz');
    return L.map(k => e(k, k === 'koppel' ? tempo : {}));
  }
  if (wi.k === 'V') L = ['rad_lang', 'haupt', 'rad_grund', 'gehzug', 'zusatz', 'rad_locker', 'schwimm'];
  else { const n = Math.max(1, (leicht ? 2 : 3) - h), l = wi.k === 'L' ? Array(n).fill('laufstufe') : ['lauf_lang', 'lauf', 'lauf'].slice(0, n); L = [l[0], 'rad_lang', 'haupt', ...l.slice(1), 'rad_grund', 'zusatz']; }
  if (leicht) L = L.filter(k => k !== 'zusatz').map(k => k === 'haupt' ? 'erhalt' : k);
  return L.map(k => e(k));
};

/* ---------- Verteilen auf die Tage ---------- */
/* Lieblingstage je Einheit, Montag bis Sonntag: 0 passt am besten */
const TAG = {
  haupt: [1, 0, 1, 1.5, 2, 3, 4], zusatz: [2, 3, 2, 1, 0, 1.5, 3], erhalt: [1, 0, 1, 1, 1.5, 3, 4], rad_lang: [3, 3, 2.5, 3, 2, 0, .4], rad_grund: [1, 1, 0, .4, 1, 2, 2], rad_locker: [.6, .8, .6, 0, .6, 1, .8],
  koppel: [2, 2, 0, .4, 1, .8, 1.2], lauf_lang: [1.5, 1.5, 1, 0, .5, 1, .5], lauf: [1, 1, .5, 0, .4, 1, .8], laufstufe: [0, .6, 0, .6, 0, .6, .8], gehzug: [.6, .8, .6, .3, .6, .6, .2],
  schwimm_technik: [0, .6, .6, .6, .4, 1, 1.2], schwimm_lang: [.4, .8, .8, .6, 0, 1, 1.2], schwimm: [0, .6, .6, .6, .4, 1, 1.2]
};
const LAUF = ['lauf', 'lauf_lang', 'laufstufe', 'koppel'], HART = ['haupt', 'zusatz', 'koppel', 'rad_lang', 'lauf_lang'], KRAFT = ['haupt', 'zusatz', 'erhalt'];
const tagArt = (S, d) => { const T = F.termineAm(S, d); return { spiel: T.some(t => t.spiel), zu: T.some(t => t.zu), hockey: T.some(t => t.lauf && !t.spiel), sport: T.some(t => t.rpe >= 4) }; };
F.verteile = (S, mo, L, fest = [], weniger = 0) => {
  const D = Array.from({ length: 9 }, (_, i) => tagArt(S, F.plus(mo, i))), bein = S.profil.plan === 'bein', max0 = Math.max(3, F.klemm(S.profil.tage || 6, 3, 6) - weniger), p = Array(7).fill(null);
  const ab = fest.length; let offen = L.slice(); for (let i = 0; i < ab; i++) { p[i] = fest[i]; const j = offen.findIndex(e => fest[i] && e[0] === fest[i][0]); if (j >= 0) offen.splice(j, 1); }
  const vor = i => D[i + 1].spiel, vor2 = i => D[i + 2].spiel, belegt = i => !!p[i] && !['ruhe', 'gehen'].includes(p[i][0]);
  const darf = (k, i) => {
    for (let j = 0; j < 7; j++) { const a = Math.abs(j - i); if (!a || a > 1) continue; if (p[j] && KRAFT.includes(k) && KRAFT.includes(p[j][0])) return false; if (bein && LAUF.includes(k) && (D[j].hockey || D[j].spiel || (p[j] && LAUF.includes(p[j][0])))) return false; }
    return true;
  };
  /* fester Teil des Preises hängt nur vom Tag ab, der Rest von den Nachbarn */
  const fix = (k, i) => {
    if (i < ab || p[i] || D[i].spiel || D[i].zu || (vor(i) && !/^schwimm|^rad_locker$|^aktiv$/.test(k)) || (vor2(i) && (k === 'haupt' || k === 'zusatz')) || (D[i].hockey && !(/^schwimm|^rad_locker$/.test(k) || KRAFT.includes(k)))) return null;
    let c = (TAG[k] || TAG.rad_grund)[i]; if (D[i].hockey) c += k === 'haupt' ? 1.6 : KRAFT.includes(k) ? 1 : .5; if (i && D[i - 1].spiel && HART.includes(k)) c += 2.5; if (D[i].sport && !D[i].hockey && HART.includes(k)) c += .8;
    if (HART.includes(k)) for (const j of [i - 1, i + 1]) if (j >= 0 && j < 7 && (D[j].hockey || D[j].spiel)) c += .8; return c;
  };
  const nachbar = (k, i) => { let c = 0; for (const j of [i - 1, i + 1]) if (j >= 0 && j < 7 && p[j]) { const q = p[j][0]; if (q === k) c += 3; if (LAUF.includes(k) && LAUF.includes(q)) c += 2; if (/^schwimm/.test(k) && /^schwimm/.test(q)) c += 1.5; if (HART.includes(k) && HART.includes(q)) c += .7; } return c; };
  /* für jede Einheit die Tage nach Preis, dazu eine Untergrenze: höchstens so viele Einheiten, wie noch Platz haben */
  const M = offen.length, weg = j => 14 - j, tage = offen.map(e => Array.from({ length: 7 }, (_, i) => [i, fix(e[0], i)]).filter(x => x[1] !== null).sort((a, b) => a[1] - b[1]));
  const grenze = Array.from({ length: M + 1 }, (_, n) => { const sp = []; let alle = 0; for (let j = n; j < M; j++) { alle += weg(j); if (tage[j].length) sp.push(weg(j) - tage[j][0][1]); } sp.sort((a, b) => b - a); return Array.from({ length: 8 }, (_, r) => alle - sp.slice(0, r).reduce((a, b) => a + Math.max(0, b), 0)); });
  let best = 1e9, wahl = null; const voll0 = p.filter((_, i) => i < ab && belegt(i)).length, max = Math.min(max0, voll0 + Math.ceil((7 - ab) * max0 / 7));
  const leer = () => { let n = 0; for (let i = 0; i < 7; i++) if (!belegt(i) && !D[i].hockey && !D[i].spiel) n++; return n; };
  const suche = (n, c, z) => {
    if (c + grenze[n][Math.max(0, max - z)] - .3 >= best) return;
    if (n === M || z >= max) { let c2 = c; for (let j = n; j < M; j++) c2 += weg(j); if (leer() < 1) c2 += 30; else if (!belegt(6) && !D[6].hockey && !D[6].spiel) c2 -= .3; if (c2 < best) { best = c2; wahl = p.slice(); } return; }
    const k = offen[n][0]; for (const [i, f] of tage[n]) if (!p[i] && darf(k, i)) { const q = f + nachbar(k, i); p[i] = offen[n]; suche(n + 1, c + q, z + 1); p[i] = null; }
    suche(n + 1, c + weg(n), z);
  };
  suche(0, 0, voll0); const r = wahl || p, frei = []; for (let i = ab; i < 7; i++) if (!r[i]) { if (D[i].spiel) r[i] = ['ruhe', 0, { spiel: 1 }]; else if (D[i].hockey) r[i] = ['ruhe', 0, { hockey: 1 }]; else if (D[i].zu) r[i] = ['ruhe', 0, { zu: 1 }]; else frei.push(i); }
  const pause = r.some(x => x && x[0] === 'ruhe' && !x[2].spiel && !x[2].hockey), letzter = frei[frei.length - 1]; frei.forEach(i => { r[i] = !pause && i === letzter ? ['ruhe', 0, {}] : ['gehen', 40, {}]; });
  return r;
};
/* Kein Lauf ist mehr als 10 % länger als der längste der letzten 30 Tage, soweit Läufe eingetragen sind */
const laufGrenze = (S, w, mo, wi) => { let n = 0, l = 0; F.alleEinheiten(S).forEach(e => { const a = F.abstand(e.d, mo); if (a < 1 || a > 30 || e.k === 'rennen' || (e.art !== 'laufen' && !(e.laufmin > 0))) return; n++; l = Math.max(l, e.art === 'laufen' ? e.min || 0 : e.laufmin); }); return n >= 2 ? Math.max(15, Math.floor(l * 1.1)) : w > 4 && !n ? Math.floor(F.basis0(S).lauf) : 999; };
/* Laufminuten einer Planwoche, längster Lauf */
const laufVon = p => Math.max(0, ...p.map(([k, m, x]) => k === 'koppel' ? x.lauf || 0 : k === 'laufstufe' || k === 'rennen' || !F.TYP[k] || F.TYP[k].art !== 'laufen' ? 0 : m));
/* Spiele, Hockey und freie Tage gehen auch in festen Wochen vor */
const mitTerminen = (S, mo, p) => p.map((x, i) => { if (x[0] === 'rennen') return x; const D = tagArt(S, F.plus(mo, i)); return D.spiel ? ['ruhe', 0, { spiel: 1 }] : D.hockey ? ['ruhe', 0, { hockey: 1 }] : D.zu ? ['ruhe', 0, { zu: 1 }] : x; });
/* Rennwoche: fester Ablauf rückwärts vom Renntag */
const rennwoche = S => { const i = F.wt(S.profil.zielD), D = F.distanz(S), v = { 0: ['rennen', D.dauer, {}], 1: ['aktiv', 15, {}], 2: ['ruhe', 0, {}], 3: ['lauf', 15, {}], 4: ['rad_locker', 30, {}], 5: ['schwimm', 25, {}], 6: ['ruhe', 0, {}] }; return Array.from({ length: 7 }, (_, j) => j > i ? ['ruhe', 0, {}] : v[i - j]); };
const danach = [['ruhe', 0, {}], ['schwimm', 25, {}], ['gehen', 40, {}], ['rad_locker', 30, {}], ['schwimm', 30, {}], ['rad_locker', 40, {}], ['ruhe', 0, {}]];

/* ---------- Rückblick auf eine vergangene Woche: darf es mehr werden? ---------- */
F.wochenurteil = (S, mo, soll) => {
  let ist = 0, n = 0, weh = 0, gelb = 0, rot = 0, krank = false, daten = 0; const dr = [];
  for (let i = 0; i < 7; i++) { const d = F.plus(mo, i), t = S.tage[d]; if (t && t.check) { daten++; const a = F.ampel(S, d); if (a.f === 'gelb') gelb++; if (a.f === 'rot') rot++; if ((t.warn || []).includes('krank')) krank = true; weh = Math.max(weh, t.schmerz || 0); }
    F.einheitenAm(S, d).forEach(e => { daten++; weh = Math.max(weh, e.schmerz || 0); if (!F.zaehltE(e)) return; ist += e.min || 0; n++; if (e.rpe && F.TYP[e.k]) dr.push(e.rpe - F.TYP[e.k].rpe); }); }
  const q = soll.min ? ist / soll.min : 1, r = (s, t, f = '') => ({ s, t, f, n, ist: Math.round(ist), soll, q });
  if (!daten) return r(0, 'Für letzte Woche ist nichts eingetragen. Der Umfang bleibt gleich.');
  if (weh >= 3) return r(-1, 'Letzte Woche war der Schmerz einmal bei ' + weh + ' von 10. Darum etwas weniger.', 'rot');
  if (krank) return r(-1, 'Letzte Woche warst du krank. Darum fängst du etwas kleiner wieder an.', 'gelb');
  if (q < .5) return r(-1, 'Letzte Woche waren es ' + n + ' von ' + soll.n + ' Einheiten. Darum etwas weniger, nichts nachholen.', 'gelb');
  if (q < .8) return r(0, 'Letzte Woche waren es ' + n + ' von ' + soll.n + ' Einheiten. Der Umfang bleibt gleich.');
  if (gelb + rot >= 3 || rot) return r(0, 'Letzte Woche war die Ampel an ' + (gelb + rot) + (gelb + rot === 1 ? ' Tag' : ' Tagen') + ' nicht grün. Der Umfang bleibt gleich.', 'gelb');
  if (dr.length > 1 && F.mittel(dr) >= 1.5) return r(0, 'Letzte Woche hat sich schwerer angefühlt als geplant. Der Umfang bleibt gleich.', 'gelb');
  return r(1, 'Letzte Woche hat gut geklappt: ' + (n >= soll.n ? 'alle geplanten' : n + ' von ' + soll.n) + ' Einheiten. Darum geht es etwas weiter.', 'gruen');
};
const sollVon = p => p.reduce((s, [k, m]) => { const T = F.TYP[k]; if (!T || k === 'rennen') return s; const z = F.ARTEN[T.art].plan || T.zaehlt; if (z) { s.alle++; s.amin += m; if (!T.opt) { s.n++; s.min += m; } } return s; }, { n: 0, min: 0, alle: 0, amin: 0 });

/* ---------- Eine Woche des Plans, mit Gedächtnis ---------- */
const speicher = new WeakMap();
const zeichen = S => { let a = 0, b = 0, c = 0, n = 0; for (const i in S.einheiten) { const e = S.einheiten[i]; n++; a += e.z || 0; b += (e.min || 0) + (e.rpe || 0) * 7 + (e.schmerz || 0) * 31 + (e.weg ? 3 : 0); } for (const i in S.tage) { const t = S.tage[i]; n++; c += (t.z || 0) + (t.check ? 1 : 0) + (t.schmerz || 0) * 13 + (t.beine || 0) + (t.be || 0) * 5; } const P = S.profil; return [F.heute(), n, a, b, c, P.plan, P.ziel, P.zielD, P.zielS, P.start, P.fall, P.lauf, P.tage, P.basisD, JSON.stringify(P.basis || 0), JSON.stringify(S.termine || 0), JSON.stringify(S.wochen || 0).length, JSON.stringify(S.steig && S.steig.lauf || 0)].join('|'); };
F.zw = (S, w) => {
  let M = speicher.get(S); const s = zeichen(S); if (!M || M.s !== s) { M = { s, w: new Map() }; speicher.set(S, M); } w = Math.max(1, w); if (M.w.has(w)) return M.w.get(w);
  const mo = F.plus(S.profil.start, (w - 1) * 7), wi = F.wi(S, w), heute = F.heute(), jetzt = F.montag(heute), alt = (S.wochen || {})[mo]; let lv = 0, urteil = null;
  if (w > 1) { const v = F.zw(S, w - 1), vorbei = v.mo < jetzt; if (vorbei) { urteil = F.wochenurteil(S, v.mo, v.soll); const zwei = w > 2 && !urteil.n && !F.zw(S, w - 2).istN; lv = v.lv + (v.wi.typ === 'auf' ? (zwei && urteil.s === 0 ? -1 : urteil.s) : Math.min(0, urteil.s)); } else lv = v.lv + (v.wi.typ === 'auf' ? 1 : 0); }
  /* neue Ausgangslage eingetragen: ab dieser Woche wieder von dort aus */
  if (S.profil.basisD === mo) { lv = 0; urteil = null; }
  lv = F.klemm(lv, -3, 30); const P = S.profil, sig = [P.ziel, P.zielD, P.zielS, P.fall, P.lauf ? 1 : 0, P.tage, JSON.stringify(P.basis || 0), JSON.stringify(Object.entries(S.termine || {}).filter(([, t]) => !t.weg)), lv].join('|'), da = alt && Array.isArray(alt.p) && alt.p.length === 7 && alt.p.every(x => Array.isArray(x) && F.TYP[x[0]] && x[1] >= 0), kopie = () => alt.p.map(x => [x[0], x[1], { ...(x[2] || {}) }]); let p;
  if (da && alt.k && mo < jetzt && PH[alt.k]) { wi.k = alt.k; wi.n = PH[alt.k][0]; wi.ziel = PH[alt.k][1]; }
  /* vergangene Wochen bleiben, wie sie waren; die laufende ändert sich nur, wenn sich Einstellungen oder Termine ändern, und dann erst ab heute */
  if (da && (mo < jetzt || (mo === jetzt && alt.sig === sig))) p = kopie();
  else {
    const fest = da && mo === jetzt ? kopie().slice(0, F.wt(heute)) : [];
    if (wi.typ === 'rennen' || wi.typ === 'ruhig') p = mitTerminen(S, mo, wi.typ === 'rennen' ? rennwoche(S) : danach.map(x => [...x])).map((x, i) => fest[i] || x);
    else { let vor = 0; for (let i = 1; i <= 4 && w - i > 0; i++) vor = Math.max(vor, F.zw(S, w - i).lauf); const gr = Math.min(mo <= F.plus(jetzt, 7) ? laufGrenze(S, w, mo, wi) : 999, Math.max(15, Math.floor((P.basisD === mo ? Math.max(vor, F.basis0(S).lauf) : vor || F.basis0(S).lauf) * 1.1))), L = bedarf(S, w, lv, wi).map(e => ['lauf', 'lauf_lang'].includes(e[0]) && e[1] > gr ? [e[0], gr, e[2]] : e); p = F.verteile(S, mo, L, fest, P.plan === 'bein' && wi.typ === 'leicht' ? 1 : 0); }
  }
  let istN = 0; if (mo < jetzt) for (let i = 0; i < 7; i++) istN += F.einheitenAm(S, F.plus(mo, i)).length;
  const r = { w, mo, wi, lv, urteil, p, sig, soll: sollVon(p), lauf: laufVon(p), istN }; M.w.set(w, r); return r;
};
/* hält den Plan der laufenden Woche fest, damit spätere Änderungen nicht die Vergangenheit umschreiben. Gibt an, ob etwas zu speichern ist. */
F.planMerken = S => {
  if (F.ziel(S) === 'feld') return false; const w = F.planwoche(S, F.heute()); if (w < 1) return false; const z = F.zw(S, w), W = S.wochen = S.wochen || {}, p = JSON.stringify(z.p), a = W[z.mo]; if (a && a.sig === z.sig && a.k === z.wi.k && JSON.stringify(a.p) === p) return false;
  W[z.mo] = { p: JSON.parse(p), lv: z.lv, k: z.wi.k, sig: z.sig, z: F.jetzt() }; Object.keys(W).forEach(k => { if (F.abstand(k, F.heute()) > 200) delete W[k]; }); return true;
};
/* Was die Steigerung diese Woche entschieden hat, in einem Satz */
F.steigerungText = S => {
  if (F.ziel(S) === 'feld') return null; const w = F.planwoche(S, F.heute()); if (w < 1) return null; const z = F.zw(S, w), v = w > 1 ? F.zw(S, w - 1) : null;
  if (z.wi.typ === 'leicht') return { t: 'Leichte Woche: rund ein Drittel weniger. Danach geht es weiter.', f: '' }; if (z.wi.typ === 'rennen') return { t: 'Rennwoche: kurz und leicht, damit du frisch bist.', f: 'gruen' }; if (z.wi.typ === 'ruhig') return { t: 'Nach dem Rennen zählt Erholung.', f: '' };
  if (!z.urteil) return { t: 'Du startest mit dem, was du jetzt schon schaffst. Mehr wird es nur, wenn eine Woche gut war.', f: '' };
  if (v && v.wi.typ === 'leicht' && z.urteil.s >= 0) return { t: 'Nach der leichten Woche geht es auf dem alten Stand weiter.', f: '' }; return z.urteil;
};

/* ---------- Bereit fürs Laufen? ---------- */
F.bereitschaft = (S, d) => {
  let frei = 0, tage = 0; for (let i = 0; i < 14; i++) { const t = S.tage[F.plus(d, -i)]; if (t && typeof t.schmerz === 'number' && t.check) { tage++; if (t.schmerz === 0) frei++; } }
  const geh = F.alleEinheiten(S).filter(e => e.art === 'gehen' && e.min >= 25 && F.abstand(e.d, d) <= 28 && F.abstand(e.d, d) >= 0 && !(e.schmerz > 0)).length;
  return { frei, tage, geh, ok: frei >= 10 && geh >= 3 };
};
})();
