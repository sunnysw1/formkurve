/* Plan nach Ziel: Laufen, Triathlon oder Feldsaison. Ein Rechenweg für alle Ziele und beide Pläne.
   Rechnet nur und ändert nichts. Läuft ohne Browser, damit die Regeln in Node geprüft werden können. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

F.ZIELE = {
  laufen: ['Schmerzfrei laufen', 'Erst regelmäßig und länger, dann schneller. Dazu Rennrad und Kraft.'],
  triathlon: ['Triathlon und Ausdauer', 'Schwimmen, Rad und Laufen, vom Renntag zurückgerechnet. Hockey zählt mit.'],
  feld: ['Feldsaison', 'In 8 Wochen bereit fürs große Feld: Ausdauer, Intervalle, Sprints. Danach geht es durch die Saison.']
};
F.zieleFuer = plan => plan === 'bein' ? ['laufen', 'triathlon', 'feld'] : ['triathlon', 'laufen', 'feld'];
F.ziel = S => ['laufen', 'triathlon'].includes(S.profil.ziel) ? S.profil.ziel : 'feld';
/* Laufen ist immer dabei, außer jemand schaltet es für sich aus */
F.laeuft = S => S.profil.lauf !== false;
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
F.termineAm = (S, d) => { const p = F.vollePause(S, d); if (p) return [{ id: 'pause', ...F.TERMINE.frei, art: 'frei', pause: p.art }]; const L = alleTermine(S, d), s = F.schlenzAm && F.schlenzAm(S, d); return s ? [...L, s].sort((a, b) => b.rpe * b.min - a.rpe * a.min) : L; };
const alleTermine = F.termineRoh = (S, d) => Object.entries(S.termine || {}).filter(([, t]) => !t.weg && F.TERMINE[t.art] && (Array.isArray(t.wt) && t.wt.length ? t.wt.includes(F.wt(d)) && !(t.von && d < t.von) && !(t.bis && d > t.bis) && !(t.ohne || []).includes(d) : t.d === d)).map(([id, t]) => ({ id, ...F.TERMINE[t.art], ...t, n: t.n || F.TERMINE[t.art].n })).sort((a, b) => b.rpe * b.min - a.rpe * a.min);

/* ---------- Phasen: welche Woche ist was ---------- */
const PH = {
  G: ['Grundlage', 'Viel locker, sauber schwimmen, lange Radfahrten. Das trägt alles Weitere.'],
  A: ['Aufbau', 'Längere Einheiten, dazu Intervalle, schnelle Bahnen und Laufen direkt nach dem Rad.'],
  F: ['Form', 'Üben wie im Rennen, insgesamt etwas weniger. So kommst du frisch an den Start.'],
  R: ['Rennwoche', 'Kurz und leicht. Die Form ist da, jetzt zählt frisch sein.'],
  E: ['Erholung', 'Locker bewegen, essen, schlafen. Danach suchst du dir ein neues Ziel.'],
  V: ['Ohne Laufen', 'Rennrad, Schwimmen und Kraft halten dich fit. Schaltest du Laufen wieder ein, kommt es in den Plan.'],
  L: ['Geh-Lauf', 'Laufen und gehen im Wechsel, Stufe für Stufe.'],
  D: ['Laufen aufbauen', 'Regelmäßig locker laufen, jede Woche ein Stück mehr. Am Ende kurze Steigerungen.'],
  T: ['Tempo dazu', 'Einmal pro Woche schneller: Fahrtspiel, Hügel oder längere Blöcke. Der Rest bleibt locker.'],
  S: ['Schnell und spielfähig', 'Läufe mit 15 Sekunden schnell und 15 Sekunden Pause, kurze Sprints und ein langer Lauf.'],
  FA: ['Grundlage', 'Ausdauer aufbauen, alles locker. Das ist das Fundament.'],
  FB: ['Tempo', 'Längere schnelle Blöcke, Hügel und die ersten Sprints.'],
  FC: ['Feld', 'Kurz und schnell wie im Spiel. Kraft nur noch zum Erhalten, in Woche 8 frisch werden.'],
  FS: ['Saison', 'Frisch bleiben zwischen den Spielen: ein schneller Reiz, Kraft erhalten, viel locker.']
};
const rennMo = S => F.gueltig(S.profil.zielD || '') ? F.montag(S.profil.zielD) : null;
/* Wochen bis zum Rennen; null ohne Termin */
const bis = (S, w) => { const R = rennMo(S); return R ? Math.round(F.abstand(F.plus(S.profil.start, (w - 1) * 7), R) / 7) : null; };
const LEICHTTEXT = 'Leichte Woche: rund ein Drittel weniger, damit der Körper aufholt.', FRISCH = 'Frische Woche: weniger Umfang, damit du mit frischen Beinen aufs Feld gehst.';
/* die wievielte Woche mit Laufen im Plan; zählt neu, wenn es ein- und ausgeschaltet war */
const laufWoche = (S, w) => { const a = S.profil.laufAb; return w - (F.gueltig(a || '') ? Math.max(1, F.planwoche(S, a)) : 1) + 1; };
F.wi = (S, w) => {
  const r = wiRoh(S, w), q = F.wochenstufe(S, F.plus(S.profil.start, (w - 1) * 7)); if (!q || ['rennen', 'ruhig'].includes(r.typ)) return r; const wer = q.tr ? 'Dein Trainer hat diese Woche ' : 'Du hast diese Woche ';
  if (q.s === 'leicht') return { ...r, typ: 'leicht', stufe: 'leicht', leicht: wer + 'leichter gemacht: rund ein Drittel weniger, nichts Schnelles.' }; if (q.s === 'schwer') return { ...r, typ: r.typ === 'leicht' ? 'auf' : r.typ, leicht: '', stufe: 'schwer', plus: 1.5, text: wer + 'schwerer gemacht: etwas länger und einen Schritt weiter.' };
  return r.typ === 'leicht' ? { ...r, typ: 'auf', leicht: '', stufe: 'normal' } : r;
};
const wiRoh = (S, w) => {
  const z = F.ziel(S), aus = (k, typ, o = {}) => ({ w, k, n: PH[k][0], ziel: PH[k][1], typ, leicht: typ === 'leicht' ? LEICHTTEXT : '', von: null, ...o }), vier = w > 1 && w % 4 === 0 ? 'leicht' : 'auf';
  if (z === 'feld') return aus(w <= 3 ? 'FA' : w <= 6 ? 'FB' : w <= 8 ? 'FC' : 'FS', vier, { von: 8, ...(w === 8 ? { leicht: FRISCH } : {}) });
  if (z === 'laufen') { const n = laufWoche(S, w); return aus(!F.laeuft(S) || n < 1 ? 'V' : n <= 4 ? 'D' : n <= 8 ? 'T' : 'S', vier, { lw: n }); }
  const r = bis(S, w); if (r === null) return aus(w <= 4 ? 'G' : 'A', w > 1 && w % 4 === 0 ? 'leicht' : 'auf', { ai: Math.max(0, w - 5) });
  const T = Math.max(0, bis(S, 1)), form = T >= 8 ? 3 : T >= 5 ? 2 : 1, rest = Math.max(0, T - form), auf = Math.min(8, Math.ceil(rest * .6)), o = { von: T + 1, r };
  if (r < 0) return aus('E', 'ruhig', o); if (r === 0) return aus('R', 'rennen', o); if (r <= form) return aus('F', 'spitze', { ...o, faktor: { 3: 1, 2: .9, 1: .75 }[r] });
  return aus(r <= form + auf ? 'A' : 'G', w > 2 && (r - form) % 4 === 1 ? 'leicht' : 'auf', { ...o, ai: form + auf - r });
};
/* so viele Wochen zeigt die Übersicht */
F.wochenzahl = S => { const w = Math.max(1, F.planwoche(S, F.heute())), r = F.ziel(S) === 'triathlon' ? bis(S, 1) : null; return r !== null && r >= 0 ? Math.max(r + 2, w) : Math.max(12, Math.ceil(w / 4) * 4 + 4); };

/* ---------- Umfang je Einheit: Ausgangswert mal Stufe, höchstens 8 % mehr je Woche ---------- */
const rund = (v, s) => Math.round(v / s) * s;
F.zielMin = (S, k, lv, wi) => {
  const b = F.basis0(S), tri = F.ziel(S) === 'triathlon', D = F.distanz(S), g = Math.pow(1.08, lv), l = wi.typ === 'leicht' ? .65 : wi.faktor || 1, m = (v, o, u) => F.klemm(Math.min(v * g, o) * l, u, 999), rad = tri ? D.rad : 90, lauf = tri ? D.lauf : 60;
  switch (k) {
    case 'rad_lang': return rund(m(b.rad, Math.max(rad, b.rad), 30), 5);
    case 'rad_grund': return rund(m(b.rad * .75, Math.max(rad, b.rad) * .75, 25), 5);
    case 'rad_locker': return rund(m(b.rad * .5, 45, 20), 5);
    case 'rad_tempo': return rund(m(b.rad * .75, 75, 40), 5);
    case 'lauf_lang': return Math.floor(m(b.lauf * 1.1, Math.max(lauf, b.lauf), 15));
    case 'lauf': return Math.floor(m(b.lauf * .85, Math.max(lauf * .75, b.lauf * .85), 12));
    case 'schwimm_lang': return rund(m(b.schwimm * 1.1, Math.max(D.schwimm, b.schwimm), 20), 5);
    case 'schwimm_technik': return rund(m(b.schwimm, 40, 20), 5);
    case 'schwimm_tempo': return rund(m(b.schwimm, 45, 25), 5);
    case 'schwimm': return rund(m(b.schwimm, 45, 20), 5);
    /* bei drei Einheiten pro Woche ist das der einzige Lauf, darum länger */
    case 'koppel': { const v = tri && (S.profil.tage || 6) < 4 ? 1.6 : 1, kl = (tri ? D.kl : 20) * v, r = rund(m(b.rad * .6, Math.max(rad, b.rad) * .6, 25), 5), la = Math.round(F.klemm(Math.min(b.lauf * .4 * v * g, kl) * (l < 1 ? .8 : 1), 8, kl)); return { m: r + la, lauf: la }; }
  }
  return { gehzug: 30, gehen: 40, haupt: 53, zusatz: 48, erhalt: 33, aktiv: 15, entlastet: 25, athletik: 28, ruhe: 0 }[k] ?? 30;
};
/* Schnelle Einheiten steigen in Stufen: ab welcher Stufe des Plans, wie viele Wochen je Schritt, dann die Schritte.
   15/15 nach Buchheit 2009 (12 bis 24 Läufe), vier Minuten nach Impellizzeri 2006, eine Minute auf dem Rad nach Jones 2015. */
F.REIHEN = {
  lauf_fahrt: { ab: 3, je: 1.5, s: [[5], [6], [7], [8], [9]] },
  lauf_huegel: { ab: 3, je: 1.5, s: [[6], [7], [8], [9], [10]] },
  lauf_lint: { ab: 3, je: 1.5, s: [[3, 3, 2], [4, 3, 2], [3, 4, 3], [4, 4, 3]] },
  lauf_int: { ab: 4, je: 1.5, s: [[2, 6], [2, 8], [2, 10], [2, 12], [3, 10]] },
  sprint: { ab: 4, je: 2, s: [[4, 4], [5, 4], [5, 5], [6, 5], [6, 6]] },
  kurz: { ab: 3, je: 1.5, s: [[8], [9], [10], [11], [12]] }, lang: { ab: 3, je: 2, s: [[3], [4], [5]] }
};
/* eine Einheit, passend zum Stand im Plan: [Kennung, Minuten, Zusatz] */
F.zielEinheit = (S, k, lv, wi, o = {}) => {
  if (k === 'testtag') return [k, 45, {}];
  const form = k === 'rad_int' ? o.form || (wi.w % 2 ? 'kurz' : 'lang') : '', R = F.REIHEN[form || k];
  if (R) { const i = F.klemm(Math.floor(F.klemm((lv - R.ab) / R.je, 0, R.s.length - 1) * (wi.faktor || 1)) - (wi.typ === 'leicht' || wi.r === 1 ? 1 : 0), 0, R.s.length - 1), x = { r: R.s[i], ...(form ? { form } : {}) }; return [k, F.minuten(k, 0, x), x]; }
  const m = F.zielMin(S, k, lv, wi); if (k === 'koppel') return [k, m.m, { lauf: m.lauf, ...(o.tempo ? { tempo: o.tempo } : {}) }];
  if (k === 'rad_tempo') return [k, m, { tempo: F.klemm(10 + 5 * Math.floor(Math.max(0, lv) / 3), 10, 25) }];
  if (k === 'lauf_tempo') { const t = Math.round(F.klemm(8 + 2 * Math.floor(Math.max(0, lv) / 2), 8, 20) * (wi.faktor || 1)); return [k, t + 14, { tempo: t }]; }
  if (k === 'rad_grund' && o.test) return [k, Math.max(45, m), { test: 1 }];
  if (k === 'lauf' && o.steig && m >= 18) return [k, m, { steig: 4 }];
  if (k === 'laufstufe') { const x = { stufe: 0 }; return [k, F.minuten(k, 0, x), x]; }
  return [k, m, {}];
};

/* ---------- Welche Einheiten die Woche braucht, wichtigste zuerst ---------- */
const FLOTT = ['lauf_fahrt', 'lauf_tempo', 'lauf_lint', 'lauf_int', 'lauf_huegel', 'sprint'], DAUER = ['lauf', 'lauf_lang', 'laufstufe'];
/* Leichte Wochen: nichts Schnelles, dafür der Formtest auf dem Rad */
const LEICHTE = { tri: ['rad_grund', 'schwimm_technik', 'lauf', 'erhalt', 'schwimm_lang', 'koppel'], lauf: ['lauf_lang', 'erhalt', 'rad_grund', 'lauf', 'rad_locker'], V: ['rad_grund', 'erhalt', 'schwimm', 'gehzug', 'rad_locker'], FC: ['lauf_int', 'erhalt', 'lauf', 'rad_locker'], FS: ['erhalt', 'lauf', 'athletik', 'rad_locker'] };
const OHNELAUF = { lauf: 'rad_grund', lauf_lang: 'schwimm_lang', lauf_fahrt: 'rad_tempo', lauf_tempo: 'rad_tempo', lauf_huegel: 'rad_int', lauf_lint: 'rad_int', lauf_int: 'rad_int', sprint: 'athletik', koppel: 'rad_grund', laufstufe: 'gehzug' };
const bedarf = (S, w, lv, wi) => {
  const mo = F.plus(S.profil.start, (w - 1) * 7), leicht = wi.typ === 'leicht', h = Array.from({ length: 7 }, (_, i) => F.termineAm(S, F.plus(mo, i))).flat().filter(t => t.lauf).length, tri = F.ziel(S) === 'triathlon', q = (...l) => l[w % l.length], n0 = S.profil.tage || 6, bahn = q('schwimm_tempo', 'schwimm_lang'), renn = q('lauf_lang', 'lauf_lint', 'lauf_lang', 'lauf_int'); let L;
  if (leicht) L = tri && n0 < 4 ? ['koppel', 'schwimm_technik', 'erhalt'] : LEICHTE[wi.k] || LEICHTE[tri ? 'tri' : 'lauf'];
  else L = {
    G: n0 > 3 ? ['rad_lang', 'schwimm_technik', q('lauf_fahrt', 'lauf_lang'), 'haupt', bahn, 'koppel', 'zusatz'] : ['koppel', 'schwimm_technik', 'haupt', 'rad_lang'],
    /* mit weniger Einheiten wechseln Radfahrt, zweites Schwimmen und Rad mit Lauf ab, damit alle drei Sportarten in jeder Woche vorkommen */
    A: n0 > 5 ? ['rad_lang', 'koppel', bahn, 'haupt', renn, 'schwimm_technik', 'zusatz'] : n0 === 5 && h >= 3 ? ['rad_lang', 'koppel', bahn, 'haupt', 'schwimm_technik']
      : n0 === 5 ? w % 2 ? ['rad_lang', 'koppel', renn, 'haupt', bahn, 'schwimm_technik'] : ['koppel', bahn, renn, 'haupt', 'schwimm_technik', 'rad_lang']
        : n0 === 4 ? [q('rad_lang', 'koppel'), ...(h >= 3 ? [] : [renn]), bahn, 'haupt', 'schwimm_technik'] : ['koppel', bahn, 'haupt', 'rad_lang'],
    F: ['koppel', 'schwimm_tempo', ...(n0 > 4 ? ['lauf_tempo', 'rad_int', 'erhalt', 'schwimm_technik'] : n0 === 4 ? ['lauf_tempo', 'erhalt', 'rad_int'] : ['erhalt', 'lauf_tempo'])],
    V: ['rad_lang', 'haupt', q('rad_tempo', 'rad_int'), 'schwimm', 'zusatz', 'gehzug', 'rad_locker'],
    /* in den ersten zwei Wochen zwei Läufe, danach drei; wer schon lange läuft, startet gleich mit drei */
    D: wi.lw <= 2 && F.basis0(S).lauf < 35 ? ['lauf_lang', 'haupt', 'rad_lang', 'lauf', 'zusatz', 'rad_grund', 'schwimm'] : ['lauf_lang', 'haupt', 'rad_lang', 'lauf', 'zusatz', 'lauf', 'rad_grund'],
    T: [q('lauf_lint', 'lauf_fahrt', 'lauf_huegel'), 'haupt', 'lauf_lang', 'rad_lang', 'zusatz', 'lauf', 'rad_grund'],
    S: h === 2 ? [q('lauf_lint', 'lauf_int', 'sprint'), 'haupt', 'lauf_lang', 'rad_lang', 'zusatz', 'schwimm'] : [q('lauf_lint', 'lauf_int'), 'haupt', 'lauf_lang', ...(h >= 3 || (n0 < 6 && w % 2 === 0) ? ['rad_lang', 'zusatz', 'sprint'] : ['sprint', 'zusatz', 'rad_lang']), 'lauf'],
    FA: ['lauf_lang', 'haupt', 'rad_grund', 'lauf', 'zusatz', 'schwimm', 'rad_locker'],
    FB: [q('lauf_huegel', 'lauf_lint'), 'haupt', 'lauf_lang', 'zusatz', ...(n0 < 6 && w % 2 === 0 ? ['rad_grund', 'sprint'] : ['sprint', 'rad_grund']), 'rad_locker'],
    FC: ['lauf_int', 'erhalt', 'sprint', 'lauf', 'athletik', 'rad_locker'],
    FS: ['erhalt', q('sprint', 'lauf_int'), 'athletik', 'lauf', 'rad_locker']
  }[wi.k];
  /* Hockey ist selbst schnell und hart: mit zwei Terminen bleibt ein schneller Lauf, ab drei kommt der Reiz vom Rennrad */
  let f = 0, n = 0; const max = h >= 3 ? 1 : h === 2 ? 2 : 3;
  L = L.map(k => FLOTT.includes(k) ? (h >= 3 ? (f++ ? null : 'rad_int') : h === 2 && f++ ? null : k) : k).filter(Boolean).filter(k => !(DAUER.includes(k) || FLOTT.includes(k)) || n++ < max).filter((k, i, a) => k !== 'rad_int' || a.indexOf(k) === i);
  if (tri && h >= 2) L = L.filter(k => k !== 'zusatz');
  if (!F.laeuft(S)) L = [...new Set(L.map(k => OHNELAUF[k] || k))];
  const tempo = wi.k === 'A' && !leicht ? Math.min(25, 10 + 5 * Math.floor((wi.ai || 0) / 2)) : wi.k === 'F' ? wi.r === 1 ? 10 : 20 : 0; let st = 0;
  return L.map(k => F.zielEinheit(S, k, lv, wi, { tempo, test: leicht && k === 'rad_grund', steig: k === 'lauf' && !leicht && ['D', 'T', 'S', 'FA', 'FB'].includes(wi.k) && !st++ }));
};

/* ---------- Verteilen auf die Tage ---------- */
/* Lieblingstage je Einheit, Montag bis Sonntag: 0 passt am besten */
const TAG = {
  haupt: [1, 0, 1, 1.5, 2, 3, 4], zusatz: [2, 3, 2, 1, 0, 1.5, 3], erhalt: [1, 0, 1, 1, 1.5, 3, 4], rad_lang: [3, 3, 2.5, 3, 2, 0, .4], rad_grund: [1, 1, 0, .4, 1, 2, 2], rad_locker: [.6, .8, .6, 0, .6, 1, .8],
  koppel: [2, 2, 0, .4, 1, .8, 1.2], lauf_lang: [1.5, 1.5, 1, 0, .5, 1, .5], lauf: [1, 1, .5, 0, .4, 1, .8], laufstufe: [0, .6, 0, .6, 0, .6, .8], gehzug: [.6, .8, .6, .3, .6, .6, .2],
  lauf_fahrt: [1, 1.2, .2, 0, .6, .6, 1], lauf_tempo: [1.2, 1.5, 0, .4, 1, .8, 1.4], lauf_lint: [1.2, 1.6, 0, .4, 1.2, .8, 1.5], lauf_int: [1.2, 1.6, 0, .4, 1.2, .8, 1.5], lauf_huegel: [1.2, 1.6, .1, .4, 1.2, .6, 1.5], sprint: [.4, 1.5, .8, 0, .8, .6, 1.4],
  rad_tempo: [1.2, 1.2, 0, .4, 1, .6, 1], rad_int: [1, 1.5, 0, .4, 1.2, .8, 1.4], schwimm_tempo: [.2, .8, .6, .4, 0, 1, 1.2], athletik: [.6, 1, .6, .2, .6, .8, 1.4],
  schwimm_technik: [0, .6, .6, .6, .4, 1, 1.2], schwimm_lang: [.4, .8, .8, .6, 0, 1, 1.2], schwimm: [0, .6, .6, .6, .4, 1, 1.2]
};
const LAUF = F.LAUF = [...DAUER, ...FLOTT, 'koppel'], KRAFT = ['haupt', 'zusatz', 'erhalt'], SCHNELL = F.SCHNELL = [...FLOTT, 'rad_int', 'rad_tempo', 'schwimm_tempo'];
/* hart = braucht danach Erholung; schwer = nicht in den zwei Tagen vor einem Spiel */
const HART = F.HART = ['haupt', 'zusatz', 'koppel', 'rad_lang', 'lauf_lang', 'lauf_tempo', 'lauf_lint', 'lauf_int', 'lauf_huegel', 'sprint', 'rad_int', 'rad_tempo', 'testtag'], SCHWER = F.SCHWER = ['haupt', 'zusatz', 'lauf_lint', 'lauf_int', 'lauf_huegel', 'rad_int', 'athletik', 'testtag'];
const tagArt = (S, d) => { const T = F.termineAm(S, d); return { spiel: T.some(t => t.spiel), zu: T.some(t => t.zu), pause: (T.find(t => t.pause) || {}).pause || '', hockey: T.some(t => t.lauf && !t.spiel), sport: T.some(t => t.rpe >= 4), technik: T.some(t => t.schlenz) }; };
F.verteile = (S, mo, L, fest = [], hoechstens = S.profil.tage || 6) => {
  const D = Array.from({ length: 9 }, (_, i) => tagArt(S, F.plus(mo, i))), max0 = F.klemm(hoechstens, 2, 6), p = Array(7).fill(null);
  const ab = fest.length; let offen = L.slice(); for (let i = 0; i < ab; i++) { p[i] = fest[i]; const j = offen.findIndex(e => fest[i] && e[0] === fest[i][0]); if (j >= 0) offen.splice(j, 1); }
  const vor = i => D[i + 1].spiel, vor2 = i => D[i + 2].spiel, belegt = i => !!p[i] && !['ruhe', 'gehen'].includes(p[i][0]);
  const darf = (k, i) => {
    if (KRAFT.includes(k)) for (const j of [i - 1, i + 1]) if (p[j] && KRAFT.includes(p[j][0])) return false;
    return true;
  };
  /* fester Teil des Preises hängt nur vom Tag ab, der Rest von den Nachbarn */
  const fix = (k, i) => {
    if (i < ab || p[i] || D[i].spiel || D[i].zu || (vor(i) && (k === 'schwimm_tempo' || !/^schwimm|^rad_locker$|^aktiv$/.test(k))) || (vor2(i) && SCHWER.includes(k)) || (D[i].hockey && !(/^schwimm|^rad_locker$/.test(k) || KRAFT.includes(k)))) return null;
    let c = (TAG[k] || TAG.rad_grund)[i]; if (D[i].hockey) c += k === 'haupt' ? 1.6 : KRAFT.includes(k) ? 1 : .5; if (i && D[i - 1].spiel && HART.includes(k)) c += 2.5; if (D[i].sport && !D[i].hockey && HART.includes(k)) c += D[i].technik ? 1.3 : .8;
    for (const j of [i - 1, i + 1]) if (j >= 0 && j < 7 && (D[j].hockey || D[j].spiel)) c += (HART.includes(k) ? .8 : 0) + (LAUF.includes(k) ? 1.2 : 0); return c;
  };
  const nachbar = (k, i) => { let c = 0; for (const j of [i - 1, i + 1]) if (j >= 0 && j < 7 && p[j]) { const q = p[j][0]; if (q === k) c += 3; if (LAUF.includes(k) && LAUF.includes(q)) c += 2; if (/^schwimm/.test(k) && /^schwimm/.test(q)) c += 1.5; if (HART.includes(k) && HART.includes(q)) c += .7; if (SCHNELL.includes(k) && SCHNELL.includes(q)) c += 1; if ((k === 'athletik' && KRAFT.includes(q)) || (q === 'athletik' && KRAFT.includes(k))) c += .8; } return c; };
  /* für jede Einheit die Tage nach Preis, dazu eine Untergrenze: höchstens so viele Einheiten, wie noch Platz haben */
  const M = offen.length, weg = j => 14 - j + (j < max0 ? 2.5 : 0), tage = offen.map(e => Array.from({ length: 7 }, (_, i) => [i, fix(e[0], i)]).filter(x => x[1] !== null).sort((a, b) => a[1] - b[1]));
  const grenze = Array.from({ length: M + 1 }, (_, n) => { const sp = []; let alle = 0; for (let j = n; j < M; j++) { alle += weg(j); if (tage[j].length) sp.push(weg(j) - tage[j][0][1]); } sp.sort((a, b) => b - a); return Array.from({ length: 8 }, (_, r) => alle - sp.slice(0, r).reduce((a, b) => a + Math.max(0, b), 0)); });
  let best = 1e9, wahl = null; const voll0 = p.filter((_, i) => i < ab && belegt(i)).length, max = Math.min(max0, voll0 + Math.ceil((7 - ab) * max0 / 7));
  const leer = () => { let n = 0; for (let i = 0; i < 7; i++) if (!belegt(i) && !D[i].hockey && !D[i].spiel && !D[i].technik) n++; return n; };
  const suche = (n, c, z) => {
    if (c + grenze[n][Math.max(0, max - z)] - .3 >= best) return;
    if (n === M || z >= max) { let c2 = c; for (let j = n; j < M; j++) c2 += weg(j); if (leer() < 1) c2 += 30; else if (!belegt(6) && !D[6].hockey && !D[6].spiel && !D[6].technik) c2 -= .3; if (c2 < best) { best = c2; wahl = p.slice(); } return; }
    const k = offen[n][0]; for (const [i, f] of tage[n]) if (!p[i] && darf(k, i)) { const q = f + nachbar(k, i); p[i] = offen[n]; suche(n + 1, c + q, z + 1); p[i] = null; }
    suche(n + 1, c + weg(n), z);
  };
  suche(0, 0, voll0); const r = wahl || p, frei = []; for (let i = ab; i < 7; i++) if (!r[i]) { if (D[i].spiel) r[i] = ['ruhe', 0, { spiel: 1 }]; else if (D[i].hockey) r[i] = ['ruhe', 0, { hockey: 1 }]; else if (D[i].zu) r[i] = ['ruhe', 0, D[i].pause ? { pause: D[i].pause } : { zu: 1 }]; else frei.push(i); }
  const pause = r.some((x, i) => x && x[0] === 'ruhe' && !x[2].spiel && !x[2].hockey && !D[i].technik), letzter = frei.filter(i => !D[i].technik).pop() ?? frei[frei.length - 1]; frei.forEach(i => { r[i] = !pause && i === letzter ? ['ruhe', 0, {}] : ['gehen', 40, {}]; });
  return r;
};
/* Kein Lauf ist mehr als 10 % länger als der längste der letzten 30 Tage, soweit Läufe eingetragen sind */
const laufGrenze = (S, w, mo, wi) => { let n = 0, l = 0; F.alleEinheiten(S).forEach(e => { const a = F.abstand(e.d, mo); if (a < 1 || a > 30 || e.k === 'rennen' || (e.art !== 'laufen' && !(e.laufmin > 0))) return; n++; if (!FLOTT.includes(e.k)) l = Math.max(l, e.art === 'laufen' ? e.min || 0 : e.laufmin); }); if (n && !l) return Math.max(15, Math.floor(F.basis0(S).lauf)); return n >= 2 ? Math.max(15, Math.floor(l * 1.1)) : w > 4 && !n ? Math.floor(F.basis0(S).lauf) : 999; };
/* Laufminuten einer Planwoche, längster Lauf */
const laufVon = p => Math.max(0, ...p.map(([k, m, x]) => k === 'koppel' ? x.lauf || 0 : ['lauf', 'lauf_lang', 'lauf_tempo'].includes(k) ? m : 0));
/* schnelle Läufe werden kürzer, solange der längste Lauf noch kurz ist */
const passend = (e, gr) => { const [k, m, x] = e; if (['lauf', 'lauf_lang'].includes(k)) return m > gr ? [k, gr, gr < 18 ? {} : x] : e; if (!FLOTT.includes(k) || k === 'sprint' || !x.r) return e; let r = [...x.r], n = m; const i = k === 'lauf_int' ? 1 : 0; while (n > Math.max(26, gr * 1.4) && r[i] > (k === 'lauf_int' ? 6 : 3)) { r[i]--; n = F.minuten(k, 0, { r }); } return [k, n, { ...x, r }]; };
/* Spiele, Hockey und freie Tage gehen auch in festen Wochen vor */
const mitTerminen = (S, mo, p) => p.map((x, i) => { if (x[0] === 'rennen') return x; const D = tagArt(S, F.plus(mo, i)); return D.spiel ? ['ruhe', 0, { spiel: 1 }] : D.hockey ? ['ruhe', 0, { hockey: 1 }] : D.zu ? ['ruhe', 0, D.pause ? { pause: D.pause } : { zu: 1 }] : x; });
/* Rennwoche: fester Ablauf rückwärts vom Renntag */
const rennwoche = S => { const i = F.wt(S.profil.zielD), D = F.distanz(S), v = { 0: ['rennen', D.dauer, {}], 1: ['aktiv', 15, {}], 2: ['ruhe', 0, {}], 3: ['lauf', 15, {}], 4: ['rad_locker', 30, {}], 5: ['schwimm', 25, {}], 6: ['ruhe', 0, {}] }; return Array.from({ length: 7 }, (_, j) => j > i ? ['ruhe', 0, {}] : v[i - j]); };
const danach = [['ruhe', 0, {}], ['schwimm', 25, {}], ['gehen', 40, {}], ['rad_locker', 30, {}], ['schwimm', 30, {}], ['rad_locker', 40, {}], ['ruhe', 0, {}]];

/* ---------- Rückblick auf eine vergangene Woche: darf es mehr werden? ---------- */
F.wochenurteil = (S, mo, soll) => {
  let ist = 0, n = 0, weh = 0, gelb = 0, rot = 0, krank = false, daten = 0; const dr = [], lage = F.wocheLage(S, mo);
  for (let i = 0; i < 7; i++) { const d = F.plus(mo, i), t = S.tage[d]; if (t && t.check) { daten++; const a = F.ampel(S, d); if (a.f === 'gelb') gelb++; if (a.f === 'rot') rot++; if ((t.warn || []).includes('krank')) krank = true; weh = Math.max(weh, t.schmerz || 0); }
    F.einheitenAm(S, d).forEach(e => { daten++; weh = Math.max(weh, e.schmerz || 0); if (!F.zaehltE(e)) return; ist += e.min || 0; n++; if (e.rpe && F.TYP[e.k]) dr.push(e.rpe - F.TYP[e.k].rpe); }); }
  const q = soll.min ? ist / soll.min : 1, r = (s, t, f = '') => ({ s, t, f, n, ist: Math.round(ist), soll, q });
  if (lage.voll >= 3) return r(0, 'Letzte Woche war Pause. Der Umfang wächst erst wieder, wenn du ganz zurück bist.'); if (lage.stufe >= 3) return r(weh >= 3 ? -1 : 0, weh >= 3 ? 'Letzte Woche war der Schmerz einmal bei ' + weh + ' von 10. Darum etwas weniger.' : 'Du steigst nach der Pause in Stufen ein. Der Umfang bleibt gleich.', weh >= 3 ? 'rot' : ''); if (lage.schule >= 3 && weh < 3) return r(0, 'Letzte Woche waren Prüfungen. Der Umfang bleibt gleich.');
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
/* Was in der Woche wirklich vorgesehen war: gewählte Option und Tausch zählen, bewusst Ausgelassenes bleibt offen */
const sollGewaehlt = (S, v) => sollVon(v.p.map((x, i) => { const d = F.plus(v.mo, i), t = S.tausch[d]; if (F.vollePause(S, d)) return ['ruhe', 0, {}]; if (t && !t.weg && t.o !== 1) return t.o !== 0 && F.TYP[t.k] ? [t.k, t.m || (t.k === x[0] ? x[1] : 0), t.x] : x; const O = t && !t.weg ? null : F.optionen(S, d); return O && O.b && O.emp === 2 ? O.b : x; }));

/* ---------- Eine Woche des Plans, mit Gedächtnis ---------- */
const speicher = new WeakMap();
const zeichen = S => { let a = 0, b = 0, c = 0, n = 0; for (const i in S.einheiten) { const e = S.einheiten[i]; n++; a += e.z || 0; b += (e.min || 0) + (e.rpe || 0) * 7 + (e.schmerz || 0) * 31 + (e.weg ? 3 : 0); } for (const i in S.tage) { const t = S.tage[i]; n++; c += (t.z || 0) + (t.check ? 1 : 0) + (t.schmerz || 0) * 13 + (t.beine || 0) + (t.be || 0) * 5; } for (const i in S.tausch) { const t = S.tausch[i]; n++; b += (t.z || 0) + (t.weg ? 1 : 2) + (t.o || 0); } const P = S.profil; return [F.heute(), n, a, b, c, P.plan, P.fall, P.ziel, P.zielD, P.zielS, P.start, P.lauf, P.laufAb, P.tage, P.basisD, JSON.stringify(P.basis || 0), JSON.stringify(S.termine || 0), JSON.stringify(S.wochen || 0).length, JSON.stringify(S.steig && S.steig.lauf || 0), JSON.stringify(S.pausen || 0), JSON.stringify(S.stufen || 0), JSON.stringify(S.schlenz || 0)].join('|'); };
F.zw = (S, w) => {
  let M = speicher.get(S); const s = zeichen(S); if (!M || M.s !== s) { M = { s, w: new Map() }; speicher.set(S, M); } w = Math.max(1, w); if (M.w.has(w)) return M.w.get(w);
  const mo = F.plus(S.profil.start, (w - 1) * 7), wi = F.wi(S, w), heute = F.heute(), jetzt = F.montag(heute), alt = (S.wochen || {})[mo], lage = F.wocheLage(S, mo); let lv = 0, urteil = null;
  /* Wiedereinstieg und planmäßig leichte Woche nicht doppelt kürzen */
  if (lage.stufe + lage.voll >= 4 && wi.typ === 'leicht' && !wi.stufe) { wi.typ = 'auf'; wi.leicht = ''; }
  if (w > 1) { const v = F.zw(S, w - 1), vorbei = v.mo < jetzt; if (vorbei) { urteil = F.wochenurteil(S, v.mo, sollGewaehlt(S, v)); const zwei = w > 2 && !urteil.n && !F.zw(S, w - 2).istN; lv = v.lv + (v.wi.typ === 'auf' ? (zwei && urteil.s === 0 ? -1 : urteil.s) : Math.min(0, urteil.s)); } else lv = v.lv + (v.wi.typ === 'auf' && v.lage.voll < 3 && v.lage.stufe < 3 && v.lage.schule < 3 ? 1 : 0); }
  /* neue Ausgangslage eingetragen: ab dieser Woche wieder von dort aus */
  if (S.profil.basisD === mo) { lv = 0; urteil = null; }
  lv = F.klemm(lv - F.zurueck(S, mo), -3, 30); const P = S.profil, sig = ['w2', wi.k + wi.typ, F.ziel(S), P.zielD, P.zielS, F.laeuft(S) ? 1 : 0, P.laufAb || '', P.tage, JSON.stringify(P.basis || 0), JSON.stringify(Object.entries(S.termine || {}).filter(([, t]) => !t.weg)), lv, ...(lage.tage.length || F.wochenstufe(S, mo) ? [F.pausenSig(S, mo)] : [])].join('|'), da = alt && Array.isArray(alt.p) && alt.p.length === 7 && alt.p.every(x => Array.isArray(x) && F.TYP[x[0]] && x[1] >= 0), kopie = () => alt.p.map(x => [x[0], x[1], { ...(x[2] || {}) }]); let p;
  if (da && alt.k && mo < jetzt && PH[alt.k]) { wi.k = alt.k; wi.n = PH[alt.k][0]; wi.ziel = PH[alt.k][1]; }
  /* vergangene Wochen bleiben, wie sie waren; die laufende ändert sich nur, wenn sich Einstellungen oder Termine ändern, und dann erst ab heute */
  let vor = 0; for (let i = 1; i <= 4 && w - i > 0; i++) vor = Math.max(vor, F.zw(S, w - i).lauf);
  const gr = Math.min(mo <= F.plus(jetzt, 7) ? laufGrenze(S, w, mo, wi) : 999, Math.max(15, Math.floor((P.basisD === mo ? Math.max(vor, F.basis0(S).lauf) : vor || F.basis0(S).lauf) * 1.1)));
  if (da && (mo < jetzt || (mo === jetzt && alt.sig === sig))) p = kopie();
  else {
    const fest = da && mo === jetzt ? kopie().slice(0, F.wt(heute)) : [];
    if (wi.typ === 'rennen' || wi.typ === 'ruhig') p = mitTerminen(S, mo, wi.typ === 'rennen' ? rennwoche(S) : danach.map(x => [...x])).map((x, i) => fest[i] || x);
    else {
      /* bei wenigen Einheiten pro Woche wird die leichte Woche erst mit einer weniger wirklich leichter */
      const n0 = P.tage || 6, n = lage.schule >= 4 ? Math.min(n0, 4) : lage.voll ? Math.max(2, Math.min(n0, Math.ceil(n0 * (7 - lage.voll) / 7))) : n0; p = F.einstieg(S, mo, F.verteile(S, mo, bedarf(S, w, lv + (wi.plus || 0), wi).map(e => passend(e, gr)), fest, wi.typ === 'leicht' && n < 6 && F.ziel(S) !== 'triathlon' ? n - 1 : n), fest.length);
    }
  }
  let istN = 0; if (mo < jetzt) for (let i = 0; i < 7; i++) istN += F.einheitenAm(S, F.plus(mo, i)).length;
  const r = { w, mo, wi, lv, urteil, p, sig, soll: sollVon(p), lauf: laufVon(p), istN, gr, lage }; M.w.set(w, r); return r;
};
/* hält den Plan der laufenden Woche fest, damit spätere Änderungen nicht die Vergangenheit umschreiben. Gibt an, ob etwas zu speichern ist. */
F.planMerken = S => {
  const w = F.planwoche(S, F.heute()); if (w < 1) return false; const z = F.zw(S, w), W = S.wochen = S.wochen || {}, p = JSON.stringify(z.p), a = W[z.mo]; if (a && a.sig === z.sig && a.k === z.wi.k && JSON.stringify(a.p) === p) return false;
  W[z.mo] = { p: JSON.parse(p), lv: z.lv, k: z.wi.k, sig: z.sig, z: F.jetzt() }; Object.keys(W).forEach(k => { if (F.abstand(k, F.heute()) > 200) delete W[k]; }); return true;
};
/* Was die Steigerung diese Woche entschieden hat, in einem Satz */
F.steigerungText = S => {
  const w = F.planwoche(S, F.heute()); if (w < 1) return null; const z = F.zw(S, w), v = w > 1 ? F.zw(S, w - 1) : null;
  const heute = F.heute(), pa = F.pauseAm(S, heute), rk = F.rueckkehr(S, heute), st = rk && rk.stufen.find(x => x.von <= heute && heute <= x.bis);
  if (pa) return { t: pa.voll ? 'Pause: ' + F.PAUSEN[pa.art].t : 'Prüfungszeit: weniger Einheiten, höchstens 45 Minuten. Danach geht es normal weiter.', f: '' }; if (st) return { t: 'Zurück nach der Pause, Schritt ' + (st.i + 1) + ' von ' + st.alle + ': ' + st.t, f: '' };
  if (z.wi.stufe === 'schwer') return { t: z.wi.text, f: '' }; if (z.wi.stufe === 'leicht') return { t: z.wi.leicht, f: '' };
  if (z.wi.typ === 'leicht') return { t: 'Leichte Woche: rund ein Drittel weniger. Danach geht es weiter.', f: '' }; if (z.wi.typ === 'rennen') return { t: 'Rennwoche: kurz und leicht, damit du frisch bist.', f: 'gruen' }; if (z.wi.typ === 'ruhig') return { t: 'Nach dem Rennen zählt Erholung.', f: '' };
  if (!z.urteil) return { t: 'Du startest mit dem, was du jetzt schon schaffst. Mehr wird es nur, wenn eine Woche gut war.', f: '' };
  if (v && v.wi.typ === 'leicht' && z.urteil.s >= 0) return { t: 'Nach der leichten Woche geht es auf dem alten Stand weiter.', f: '' }; return z.urteil;
};

F.passend = passend;
})();
