/* Trainingsplan: 8 Wochen Vorbereitung auf die Feldsaison, Anpassung nach Ampel und Status */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* ---------- Phasen ---------- */
F.WOCHEN = 8;
F.PHASEN = [
  { k: 'A', n: 'Grundlage', von: 1, bis: 3, ziel: 'Ausdauer aufbauen, alles locker. Das ist das Fundament.' },
  { k: 'B', n: 'Ausdauer', von: 4, bis: 6, ziel: 'Längere Einheiten. Einmal pro Woche zügig am Stück, ohne Intervalle.' },
  { k: 'C', n: 'Feld', von: 7, bis: 8, ziel: 'Ausdauer fürs große Feld. Kraft nur noch zum Erhalten, in Woche 8 frisch werden.' }
];
F.phase = w => F.PHASEN.find(p => w >= p.von && w <= p.bis) || (w < 1 ? null : F.PHASEN[2]);
F.LEICHT = { 4: 'Leichte Woche: weniger Umfang, damit der Körper aufholt.', 8: 'Frische Woche: weniger Umfang, damit du mit frischen Beinen aufs Feld gehst.' };

/* Wochenmuster je Plan: [Einheit, Minuten, Zusatz]. Ausdauer steigt pro Woche höchstens um rund 10 %,
   kein Lauf ist mehr als 10 % länger als der bisher längste. Woche 4 und 8 sind leichter. */
const S30 = ['schwimm', 30], G = m => ['gehen', m], R = ['ruhe', 0], H = ['haupt', 53], Z = ['zusatz', 48], E = ['erhalt', 33];
const test = { test: 1 };
F.MUSTER = {
  bein: [
    [S30, H, ['rad_grund', 50, test], ['rad_locker', 30], Z, G(40), R],
    [['schwimm', 35], H, ['rad_grund', 55], ['rad_locker', 30], Z, G(40), R],
    [['schwimm', 40], H, ['rad_grund', 60], ['rad_locker', 30], Z, G(45), R],
    [S30, H, ['rad_grund', 45, test], ['rad_locker', 25], R, G(40), R],
    [S30, H, ['rad_tempo', 45, { tempo: 15 }], ['rad_locker', 20], Z, ['rad_lang', 45], R],
    [S30, H, ['rad_tempo', 50, { tempo: 20 }], ['rad_locker', 20], Z, ['rad_lang', 50], R],
    [['schwimm', 35], E, ['rad_tempo', 50, { tempo: 20 }], ['rad_locker', 20], R, ['rad_lang', 60], R],
    [S30, E, ['rad_grund', 45, test], ['rad_locker', 20], R, ['rad_locker', 30], R]
  ],
  schulter: [
    [S30, H, ['rad_grund', 50, test], ['lauf', 30], Z, G(40), R],
    [['schwimm', 35], H, ['rad_grund', 50], ['lauf', 33], Z, G(40), R],
    [['schwimm', 35], H, ['rad_grund', 55], ['lauf', 36], Z, G(45), R],
    [S30, H, ['rad_grund', 45, test], ['lauf', 30], R, G(40), R],
    [['schwimm', 35], H, ['rad_tempo', 45, { tempo: 15 }], ['lauf', 20], Z, ['lauf_lang', 38], R],
    [['schwimm', 35], H, ['rad_tempo', 50, { tempo: 20 }], ['lauf', 25], Z, ['lauf_lang', 41], R],
    [['schwimm', 35], E, ['lauf_tempo', 32, { tempo: 16 }], ['rad_lang', 55], R, ['lauf_lang', 45], R],
    [S30, E, ['lauf_tempo', 27, { tempo: 12 }], ['rad_grund', 45, test], R, ['lauf', 25], R]
  ]
};
/* Geh-Lauf-Stufen nach der Lauffreigabe: [Runden, Laufen min, Gehen min] */
F.STUFEN = [[8, 1, 2], [8, 1.5, 1.5], [7, 2, 1], [6, 3, 1], [5, 4, 1], [4, 6, 1], [3, 8, 1], [2, 12, 1], [1, 20, 0]];

/* ---------- Einheiten: Name, Art, Zone, geplante Anstrengung, erlaubte Ampelfarben, Phasen ---------- */
F.TYP = {
  schwimm: { art: 'schwimmen', n: 'Schwimmen locker', zone: 1, rpe: 3, amp: 'gruen gelb', ph: 'A B C', zweck: 'Ausdauer ohne Stoß auf Beine und Gelenke.' },
  rad_locker: { art: 'rad', n: 'Rennrad locker', zone: 1, rpe: 2, amp: 'gruen gelb', ph: 'A B C', zweck: 'Durchblutung und Erholung. Du steigst frischer ab, als du aufgestiegen bist.' },
  rad_grund: { art: 'rad', n: 'Rennrad Grundlage', zone: 2, rpe: 3, amp: 'gruen gelb', ph: 'A B C', zweck: 'Die wichtigste Einheit für deine Grundlagenausdauer.' },
  rad_tempo: { art: 'rad', n: 'Rennrad Tempo', zone: 3, rpe: 5, amp: 'gruen', ph: 'B C', zweck: 'Zügig am Stück, damit du im Spiel länger ein hohes Tempo hältst. Kein Intervall.' },
  rad_lang: { art: 'rad', n: 'Rennrad lang', zone: 2, rpe: 4, amp: 'gruen gelb', ph: 'B C', zweck: 'Lange locker unterwegs sein. Das macht dich ausdauernd fürs große Feld.' },
  lauf: { art: 'laufen', n: 'Lockerer Lauf', zone: 2, rpe: 4, amp: 'gruen gelb', ph: 'A B C', zweck: 'Laufen ist die Bewegung auf dem Feld. Locker gelaufen baut sie dich auf.' },
  lauf_lang: { art: 'laufen', n: 'Langer Lauf', zone: 2, rpe: 4, amp: 'gruen', ph: 'B C', zweck: 'Dein längster Lauf der Woche, immer noch locker.' },
  lauf_tempo: { art: 'laufen', n: 'Lauf mit Tempo', zone: 3, rpe: 5, amp: 'gruen', ph: 'C', zweck: 'Zügig am Stück laufen, kontrolliert und ohne Sprint. Kein Intervall.' },
  laufstufe: { art: 'laufen', n: 'Geh-Lauf-Stufe', zone: 2, rpe: 3, amp: 'gruen', ph: 'A B C', zweck: 'Die Beine langsam wieder ans Laufen gewöhnen. Die Gehpausen entlasten die Schienbeine.' },
  haupt: { art: 'kraft', n: 'Kraft Hauptteil', rpe: 5, amp: 'gruen gelb', ph: 'A B', zweck: 'Beine, Rücken und Rumpf stabil machen.' },
  zusatz: { art: 'kraft', n: 'Kraft Zusatz', rpe: 5, amp: 'gruen gelb', ph: 'A B', opt: 1, zweck: 'Zweiter Kraftreiz der Woche, freiwillig.' },
  erhalt: { art: 'kraft', n: 'Kraft Erhalt', rpe: 5, amp: 'gruen gelb', ph: 'C', zweck: 'Ein Satz je Übung reicht, um deine Kraft zu halten.' },
  aktiv: { art: 'kraft', n: 'Aktivierung', rpe: 2, amp: 'gruen gelb', ph: 'A B C', zweck: 'Kurz und leicht vor einem Spiel. Nichts darf schwer werden.' },
  entlastet: { art: 'kraft', n: 'Kraft entlastet', rpe: 4, amp: 'gruen gelb', ph: 'A B C', zweck: 'Training ohne Druck auf Vorfuß und Schienbein.' },
  gehen: { art: 'gehen', n: 'Spaziergang', zone: 1, rpe: 1, amp: 'gruen gelb', ph: 'A B C', zweck: 'Lockere Bewegung zur Erholung. Zählt nicht als Einheit.' },
  ruhe: { art: 'ruhe', n: 'Ruhetag', rpe: 0, amp: 'gruen gelb rot', ph: 'A B C', zweck: 'Heute wird dein Körper stärker. Schlaf und Essen gehen vor.' }
};
const B = (n, min, z, t) => ({ n, s: Math.round(min * 60), z, t: t || '' });
const RADTIPP = {
  alle: ['Nur draußen, immer mit Helm und Licht. Flache, ruhige Strecke.', 'Glatt, nass oder dunkel? Dann tausche gegen Schwimmen oder einen Spaziergang.'],
  bein: ['Flache Pedale, Mittelfuß drauf, Ferse tief. Klickpedale drücken auf den Vorfuß.', 'Im Sattel bleiben, kein Wiegetritt. Leichter Gang.', 'Zwickt es in der Leiste, fährst du locker heim.'],
  schulter: ['Oben am Lenker greifen, Ellbogen locker. Nicht auf den rechten Arm stützen.', 'Zieht die rechte Schulter, richte dich auf und fahr locker heim.']
};
const TIPPS = {
  schwimmen: {
    alle: ['Im Wasser ist der Puls niedriger als an Land. Richte dich nach dem Gefühl.'],
    bein: ['Pull Buoy zwischen die Beine, kein Beinschlag. Keine Paddles, keine Flossen.', 'Sanft wenden, nicht mit dem Vorfuß abstoßen.'],
    schulter: ['Ruhiger, langer Armzug. Nichts ruckartig über den Kopf.', 'Keine Paddles, kein Delfin. Kraul und Brust dürfen sich abwechseln.', 'Zwickt die rechte Schulter, hörst du auf.']
  },
  rad: RADTIPP,
  laufen: {
    alle: ['Flache, weiche Strecke: Park oder Waldweg statt Asphalt.', 'Schmerz ab 3 von 10? Sofort gehen und aufhören.'],
    bein: ['Zwischen zwei Läufen liegen mindestens 48 Stunden.', 'Die nächste Stufe kommt erst, wenn der Lauf und der Morgen danach ruhig waren.'],
    schulter: ['Schultern locker, Arme schwingen seitlich mit.']
  },
  gehen: { alle: ['Gemütlich, gern mit Freundinnen oder Musik.'], bein: ['Bequeme Schuhe, flacher Weg.'], schulter: [] },
  ruhe: { alle: ['Genug essen und trinken.', 'Früh ins Bett. 8 bis 10 Stunden Schlaf sind ideal.'], bein: [], schulter: [] }
};
F.stufeText = i => { const [r, l, g] = F.STUFEN[i]; return r > 1 ? r + ' × ' + F.z(l, l % 1 ? 1 : 0) + ' min laufen, ' + F.z(g, g % 1 ? 1 : 0) + ' min gehen' : l + ' min am Stück laufen'; };
F.bloecke = (k, m, x = {}, plan = 'bein') => {
  switch (k) {
    case 'schwimm': return [B('Einschwimmen', 5, 1, 'Ganz ruhig, lang werden.'), B('Hauptteil', m - 10, m > 32 ? 2 : 1, plan === 'bein' ? 'Kraul mit Pull Buoy, die Beine bleiben ruhig. Pausen am Beckenrand sind erlaubt.' : 'Kraul und Brust im Wechsel, gleichmäßig. Pausen am Beckenrand sind erlaubt.'), B('Ausschwimmen', 5, 1, 'Locker ausklingen lassen.')];
    case 'rad_locker': return [B('Einrollen', 5, 1), B('Locker fahren', m - 10, 1, 'Leichter Gang, die Beine drehen fast von allein.'), B('Ausrollen', 5, 1)];
    case 'rad_grund': if (x.test && m >= 40) return [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Formtest', 20, 2, 'Immer dieselbe Strecke, immer derselbe Puls in Zone 2. Merk dir die Kilometer.'), B('Locker weiter', m - 35, 2, 'Gleichmäßig treten.'), B('Ausrollen', 5, 1)];
      return m < 25 ? [B('Einrollen', 5, 1), B('Gleichmäßig fahren', m - 10, 2, 'Du kannst in ganzen Sätzen reden.'), B('Ausrollen', 5, 1)] : [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Gleichmäßig fahren', m - 15, 2, 'Du kannst in ganzen Sätzen reden.'), B('Ausrollen', 5, 1)];
    case 'rad_lang': return [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Gleichmäßig fahren', m - 15, 2, 'Trinken nicht vergessen.'), B('Ausrollen', 5, 1)];
    case 'rad_tempo': { const t = x.tempo || 15, r = m - t - 10, e = Math.round(r * .55); return [B('Einrollen', e, 1, 'Leichter Gang.'), B('Locker fahren', r - e, 2), B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert. Nur noch kurze Sätze möglich.'), B('Ausrollen', 10, 1, 'Beine locker drehen.')]; }
    case 'lauf': case 'lauf_lang': return [B('Loslaufen', 5, 1, 'Extra langsam.'), B('Locker laufen', m - 10, 2, 'Du kannst in ganzen Sätzen reden.'), B('Auslaufen', 5, 1, 'Noch langsamer, am Ende gehen.')];
    case 'lauf_tempo': { const t = x.tempo || 15, a = Math.ceil((m - t) / 2); return [B('Einlaufen', a, 1, 'Locker werden.'), B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert. Kein Sprint.'), B('Auslaufen', m - t - a, 1, 'Langsam ausklingen lassen.')]; }
    case 'laufstufe': { const [r, l, g] = F.STUFEN[x.stufe || 0], o = [B('Zügig gehen', 5, 1, 'Aufwärmen.')]; for (let i = 0; i < r; i++) { o.push(B('Laufen', l, 2, r > 1 ? 'Runde ' + (i + 1) + ' von ' + r : 'Locker am Stück.')); if (g && i < r - 1) o.push(B('Gehen', g, 1, 'Kurz entlasten.')); } o.push(B('Ausgehen', 5, 1)); return o; }
    case 'gehen': return [B('Spazieren', m, 1, 'Tempo nach Lust und Laune.')];
  }
  return [];
};
F.minuten = (k, m, x) => k === 'laufstufe' ? Math.round(F.bloecke(k, 0, x).reduce((s, b) => s + b.s, 0) / 60) : m;

/* ---------- Lauf-Stufe aus den bisherigen Läufen ableiten ---------- */
F.laufstufe = (S, d) => {
  let st = 0; const l = Object.values(S.einheiten).filter(e => !e.weg && e.k === 'laufstufe' && typeof e.stufe === 'number' && e.d < d).sort((a, b) => a.d < b.d ? -1 : 1);
  const letzte = l[l.length - 1]; if (!letzte) return { i: 0, grund: 'Du startest mit der ersten Stufe.' };
  st = letzte.stufe; const morgen = S.tage[F.plus(letzte.d, 1)], ruhig = (letzte.schmerz || 0) <= 2, amMorgen = !morgen || typeof morgen.schmerz !== 'number' || morgen.schmerz <= Math.min(2, letzte.schmerz || 0);
  if (ruhig && amMorgen) { const n = Math.min(F.STUFEN.length - 1, st + 1); return { i: n, grund: n > st ? 'Der letzte Lauf war ruhig, darum geht es eine Stufe weiter.' : 'Du bist auf der letzten Stufe.' }; }
  if (!ruhig) return { i: Math.max(0, st - 1), grund: 'Beim letzten Lauf war der Schmerz über 2 von 10, darum eine Stufe zurück.' };
  return { i: st, grund: 'Am Morgen danach hat es mehr gezwickt, darum bleibst du auf dieser Stufe.' };
};

/* ---------- Woche und Tag im Plan ---------- */
F.planwoche = (S, d) => Math.floor(F.abstand(S.profil.start, F.montag(d)) / 7) + 1;
/* geplante Einheit ohne Ampel, aber mit Tausch und Status */
F.roh = (S, d) => {
  const w = F.planwoche(S, d); if (w < 1) return null;
  const t = S.tausch[d], i = F.wt(d), P = F.MUSTER[S.profil.plan][Math.min(w, F.WOCHEN) - 1]; let [k, m, x] = P[i]; x = { ...(x || {}) };
  if (t && !t.weg && F.TYP[t.k]) { k = t.k; m = t.m || m; x = { ...(t.x || {}) }; }
  const von = t && !t.weg ? P[i] : null, bein = S.profil.plan === 'bein';
  let ersatz = '';
  if (bein && !t && k === 'rad_locker' && i === 3 && S.profil.lauf && S.profil.fall === 'A') { k = 'laufstufe'; }
  if (bein && F.TYP[k].art === 'laufen' && !S.profil.lauf) { k = 'rad_locker'; m = Math.max(20, m || 25); x = {}; ersatz = 'Laufen ist noch nicht freigegeben.'; }
  if (bein && S.profil.fall === 'B') { const a = F.TYP[k].art;
    if (a === 'kraft') { k = 'entlastet'; m = 25; ersatz = 'Ohne Druck auf Vorfuß und Schienbein.'; }
    else if (a === 'rad' || a === 'laufen') { k = 'schwimm'; m = Math.min(35, m); x = {}; ersatz = 'Kein Druck auf den Vorfuß, darum Schwimmen mit Pull Buoy.'; }
    else if (a === 'gehen') { k = 'ruhe'; m = 0; ersatz = 'Kein Druck auf den Vorfuß, darum Pause.'; } }
  if (k === 'laufstufe') { const s = F.laufstufe(S, d); x = { stufe: s.i, grund: s.grund }; m = F.minuten(k, 0, x); }
  return { k, m, x, w, von, ersatz, getauscht: !!von };
};
/* fertige Einheit für den Tag, angepasst an die Ampel */
F.einheit = (S, d, ohneAmpel) => {
  const r = F.roh(S, d); if (!r) return null;
  const a = ohneAmpel ? { f: null } : F.ampel(S, d); let { k, m, x } = r, geaendert = '';
  const T0 = F.TYP[k], rund = v => T0.art === 'laufen' || v < 35 ? Math.round(v) : Math.round(v / 5) * 5;
  if (a.f === 'rot' && k !== 'ruhe') { geaendert = 'Ampel Rot: ' + T0.n + ' fällt aus. Nichts nachholen.'; k = 'ruhe'; m = 0; x = {}; }
  else if (a.f === 'gelb' && T0.art !== 'kraft' && k !== 'ruhe' && k !== 'gehen') {
    const alt = m;
    if (k === 'laufstufe') { k = 'rad_locker'; m = 20; x = {}; geaendert = 'Ampel Gelb: heute locker Rad statt Laufen.'; }
    else {
      if (k === 'rad_tempo') { k = 'rad_grund'; x = {}; } if (k === 'lauf_tempo' || k === 'lauf_lang') { k = 'lauf'; x = {}; } if (k === 'rad_grund') x = {};
      m = Math.max(T0.art === 'laufen' ? 15 : 20, rund(alt * .75)); geaendert = 'Ampel Gelb: ' + m + ' statt ' + alt + ' Minuten' + (T0.zone === 3 ? ', ohne Tempo' : '') + '.';
    }
  } else if (a.f === 'gelb' && T0.art === 'kraft') geaendert = k === 'aktiv' ? 'Ampel Gelb: 10 statt 20 Wiederholungen, oder du lässt sie weg.' : 'Ampel Gelb: Beinübungen nur 1 Satz, alles 10 bis 15 % leichter.';
  return F.bau(S, k, m, x, { w: r.w, d, geaendert, ersatz: r.ersatz, getauscht: r.getauscht, ampel: a.f });
};
F.bau = (S, k, m, x = {}, mehr = {}) => {
  if (k === 'laufstufe') m = F.minuten(k, 0, x);
  const T = F.TYP[k], p = S.profil.plan, u = { k, art: T.art, n: T.n, zone: T.zone || null, rpe: T.rpe, opt: !!T.opt, zweck: T.zweck, m, x, zaehlt: !!F.ARTEN[T.art].plan, ...mehr };
  if (k === 'schwimm' && m > 32) u.zone = 2;
  if (k === 'laufstufe') u.n = 'Geh-Lauf-Stufe ' + ((x.stufe || 0) + 1);
  if (x.test) u.test = true;
  if (T.art === 'kraft') {
    const K = F.KRAFT[p][k === 'erhalt' ? 'haupt' : k] || F.KRAFT[p].haupt; u.kraft = K; u.reserve = K.reserve;
    u.minT = k === 'haupt' ? K.min : k === 'zusatz' ? K.min : k === 'erhalt' ? '30–35' : k === 'aktiv' ? '15' : '20–25';
    u.min = { haupt: 53, zusatz: 48, erhalt: 33, aktiv: 15, entlastet: 25 }[k]; u.ueb = F.uebungen(S, u, mehr.ampel);
    if (mehr.ampel === 'gelb' && k !== 'aktiv') { u.min = Math.round(u.min * .8); u.minT = String(u.min); }
  } else { u.bl = F.bloecke(k, m, x, p); u.min = m; u.minT = String(m); }
  const tt = TIPPS[T.art]; u.tipps = tt ? [...tt[p], ...tt.alle] : [...(F.KRAFT[p].achtung || [])];
  if (p === 'bein' && S.profil.fall === 'C' && ['kraft', 'rad', 'laufen'].includes(T.art)) u.tipps.unshift('Hüftbeuger gereizt: Lass weg, was in der Leiste zwickt, oder tausche es.');
  return u;
};
/* Kraftübungen mit Sätzen je nach Ampel und Einheit */
F.uebungen = (S, u, ampel) => u.kraft.ueb.map(e => {
  let s = u.k === 'erhalt' ? 1 : e.s, w = e.w; if (ampel === 'gelb') { if (u.k === 'aktiv') w = '10'; else if (e.bein) s = 1; }
  return { ...e, s, w };
});
F.umfang = e => e.s + ' × ' + e.w + (e.ges ? ' gesamt' : e.seite ? ' je Seite' : '');

/* ---------- Gewichte: letztes Mal, Vorschlag, nächste Stufe ---------- */
const ohne = t => String(t || '').replace(/\s/g, '');
F.kraftLog = (S, k) => Object.values(S.einheiten).filter(e => !e.weg && Array.isArray(e.kraft)).flatMap(e => e.kraft.filter(x => x.k === k && x.s && x.s.length).map(x => ({ d: e.d, id: e.id, ampel: e.ampel, schmerz: e.schmerz, plan: x.plan, s: x.s }))).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
F.planKg = e => { if (/^0 bis/.test(e.last)) return 0; const m = String(e.last).replace(/\s/g, ' ').match(/(\d+(?:,\d+)?)(?:–\d+(?:,\d+)?)? kg/); return m ? +m[1].replace(',', '.') : null; };
F.letztesKg = (S, e) => { const l = F.kraftLog(S, e.k).filter(x => x.ampel !== 'gelb' && x.plan === ohne(e.last) && x.s.some(s => typeof s.kg === 'number')); const z = l[l.length - 1]; return z ? z.s.filter(s => typeof s.kg === 'number').pop().kg : null; };
F.vorschlagKg = (S, e, ampel) => { if (!e.kg) return null; const v = F.letztesKg(S, e) ?? F.planKg(e); if (v === null) return null; if (ampel !== 'gelb') return v; const s = v >= 20 ? 2.5 : .5; return Math.max(0, Math.round(v * .875 / s) * s); };
F.planKenn = e => ohne(e.last);
/* Hinweis auf die nächste Stufe nur, wenn zwei Einheiten nacheinander leicht und schmerzfrei waren. Entscheiden tut der Trainer. */
F.stufeHoch = (S, e) => {
  const hi = S.profil.plan === 'bein' ? 4 : 3, l = F.kraftLog(S, e.k).slice(-2);
  return l.length === 2 && l.every(x => x.ampel !== 'gelb' && !(x.schmerz > 0) && x.s.every(s => s.r > hi)) && typeof l[0].s[0].kg === 'number' && l[0].s[0].kg === l[1].s[0].kg;
};
F.zuSchwer = (S, e) => { const l = F.kraftLog(S, e.k), z = l[l.length - 1]; return !!z && z.s.some(s => s.r && s.r < 3); };
/* Ausweichübungen, wenn etwas zwickt */
F.TAUSCH = {
  bein: { bein: ['bridge', 'clam', 'wall', 'pillow', 'open'], rumpf: ['pallof', 'bug', 'open'] },
  schulter: { bein: ['bridge', 'hinge', 'boxsquat'], rumpf: ['bug', 'open', 'revcrunch'] }
};

/* ---------- Tauschen und Verschieben ---------- */
F.wahl = (S, d) => {
  const w = Math.min(F.WOCHEN, Math.max(1, F.planwoche(S, d))), i = w - 1, p = S.profil.plan, a = F.ampel(S, d).f || 'gruen', L = [];
  const dazu = (k, m, x) => { const T = F.TYP[k]; if (T.amp.split(' ').includes(a)) L.push({ k, m, x }); };
  dazu('schwimm', [30, 35, 40, 30, 35, 35, 35, 30][i]);
  if (p === 'bein' && S.profil.fall === 'B') { dazu('entlastet', 25); dazu('ruhe', 0); return L; }
  dazu('rad_locker', 30); dazu('rad_grund', [50, 55, 60, 45, 45, 50, 55, 45][i]);
  if (w >= 5) { dazu('rad_tempo', 45, { tempo: 15 }); dazu('rad_lang', [0, 0, 0, 0, 45, 50, 60, 40][i]); }
  if (p === 'schulter') { dazu('lauf', [30, 33, 36, 30, 25, 25, 30, 25][i]); if (w >= 5 && w < 8) dazu('lauf_lang', [0, 0, 0, 0, 38, 41, 45][i]); } else if (S.profil.lauf) dazu('laufstufe', 0);
  dazu(w >= 7 ? 'erhalt' : 'haupt', 53); if (w < 7) dazu('zusatz', 48); dazu('aktiv', 15); if (p === 'bein') dazu('entlastet', 25);
  dazu('gehen', 40); dazu('ruhe', 0); return L;
};

/* ---------- Bibliothek: was bei welcher Ampelfarbe, in welcher Phase ---------- */
F.bibliothek = (S, ampel, art) => Object.entries(F.TYP).filter(([k, T]) => (!ampel || T.amp.split(' ').includes(ampel)) && (!art || T.art === art || (art === 'erholung' && ['gehen', 'ruhe'].includes(T.art))) && !(k === 'entlastet' && S.profil.plan !== 'bein') && !(['laufstufe'].includes(k) && S.profil.plan !== 'bein') && !(['lauf', 'lauf_lang', 'lauf_tempo'].includes(k) && S.profil.plan === 'bein')).map(([k, T]) => ({ k, ...T }));
F.spanne = (S, k) => { const v = F.MUSTER[S.profil.plan].flat().filter(x => x[0] === k).map(x => x[1]); return v.length ? [Math.min(...v), Math.max(...v)] : null; };

/* ---------- Übersicht über alle 8 Wochen ---------- */
F.uebersicht = S => F.MUSTER[S.profil.plan].map((_, i) => {
  const mo = F.plus(S.profil.start, i * 7), W = F.woche(S, mo), art = {}; let aus = 0, lauf = 0;
  W.tage.forEach(t => { const u = F.einheit(S, t.d, true); if (!u || !u.zaehlt) return; art[u.art] = (art[u.art] || 0) + u.min; if (u.art !== 'kraft') aus += u.min; if (u.art === 'laufen') lauf = Math.max(lauf, u.min); });
  return { w: i + 1, mo, phase: F.phase(i + 1), art, ausdauer: aus, lauf, soll: W.soll, ist: W.ist, leicht: !!F.LEICHT[i + 1] };
});
})();
