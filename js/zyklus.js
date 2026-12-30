/* Zyklus: freiwillig, bleibt privat. Es zählen Beschwerden und das eigene Muster, nicht die Phase.
   Keine Vorhersage von Eisprung oder Fruchtbarkeit. Läuft ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
const Z = F.zyklus = {};
Z.WAS = [['k', 'Krämpfe'], ['r', 'Rücken'], ['m', 'Müde'], ['kw', 'Kopfweh'], ['u', 'Übelkeit'], ['st', 'Stimmung'], ['s', 'Schwindel']];
Z.BLUTUNG = ['', 'Leicht', 'Mittel', 'Stark'];
Z.STUFE = ['Keine', 'Leicht', 'Mittel', 'Stark'];
Z.an = S => !!(S.zyklus && S.zyklus.an);

/* ---------- Zyklen aus den eingetragenen Tagen. Ein neuer beginnt frühestens nach 12 Tagen. ---------- */
const merk = new WeakMap();
Z.liste = S => {
  let a = 0, n = 0; for (const d in S.tage) { const t = S.tage[d]; if (t.pe || t.be) { n++; a += (t.z || 0) + (t.pe || 0) * 3 + (t.be || 0) * 7; } } const s = n + '|' + a, M = merk.get(S); if (M && M.s === s) return M.l;
  const L = []; Object.keys(S.tage).filter(d => S.tage[d].pe > 0).sort().forEach(d => { const l = L[L.length - 1]; if (l && F.abstand(l.von, d) < 12) { l.blut = F.abstand(l.von, d) + 1; return; } if (l) l.laenge = F.abstand(l.von, d); L.push({ von: d, blut: 1, laenge: null }); });
  merk.set(S, { s, l: L }); return L;
};
Z.info = (S, d) => {
  const L = Z.liste(S).filter(x => x.von <= d); if (!L.length) return null; const l = L[L.length - 1], lg = L.filter(x => x.laenge).map(x => x.laenge).filter(x => x >= 15 && x <= 90).slice(-6), t = F.abstand(l.von, d) + 1, r = { tag: t, von: l.von, blut: l.blut, zahl: L.length, laengen: lg, naechste: null, mitte: null };
  if (lg.length) { const so = [...lg].sort((a, b) => a - b), rand = lg.length === 1 ? 4 : lg.length === 2 ? 2 : 1; r.mitte = so[Math.floor(so.length / 2)]; r.naechste = { von: F.plus(l.von, so[0] - rand), bis: F.plus(l.von, so[so.length - 1] + rand) }; } return r;
};
/* Liegt der Tag in der Woche vor der Periode? Dann sind ein etwas höherer Ruhepuls und eine etwas niedrigere HFV normal. */
Z.vor = (S, d) => { if (!Z.an(S) || S.zyklus.hormon) return false; const n = Z.liste(S).find(x => x.von > d); if (n) return F.abstand(d, n.von) <= 7; const i = Z.info(S, d); return !!(i && i.naechste && i.laengen.length >= 2 && d >= F.plus(i.naechste.von, -7) && d <= i.naechste.bis); };
Z.ausgeblieben = (S, d) => { if (!Z.an(S) || S.zyklus.hormon) return false; const i = Z.info(S, d); return !!i && i.tag > 91; };

/* ---------- Eigenes Muster: dieselben Tage in mindestens drei Zyklen mit mittleren oder starken Beschwerden ---------- */
Z.muster = (S, d) => {
  const L = Z.liste(S).filter(x => x.von <= d).slice(-4), be = x => (S.tage[x] || {}).be >= 2, tage = [], vor = []; if (L.length < 3 || (S.zyklus && S.zyklus.hormon)) return { tage, vor, n: L.length };
  for (let t = 1; t <= 10; t++) if (L.filter(l => be(F.plus(l.von, t - 1))).length >= 3) tage.push(t);
  const V = Z.liste(S).filter(x => x.laenge && x.von <= d).slice(-4); if (V.length >= 3) for (let t = 1; t <= 7; t++) if (V.filter(l => be(F.plus(l.von, l.laenge - t))).length >= 3) vor.push(t);
  return { tage, vor, n: L.length };
};
Z.musterText = m => {
  const reihe = (l, w) => l.length === 1 ? w + ' ' + l[0] : w + ' ' + l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1], v = [...m.vor].sort((a, b) => b - a);
  return [m.tage.length ? 'an ' + reihe(m.tage, 'Tag') : '', v.length ? (v.length === 1 && v[0] === 1 ? 'am Tag davor' : 'in den ' + Math.max(...v) + ' Tagen davor') : ''].filter(Boolean).join(' und ');
};
/* voraussichtlich schwierige Tage in den nächsten n Tagen */
Z.schwierig = (S, d, n = 12) => { const m = Z.muster(S, d), i = Z.info(S, d); if (!i || !i.mitte || (!m.tage.length && !m.vor.length)) return []; const start = F.plus(i.von, i.mitte), L = [...m.vor.map(t => F.plus(start, -t)), ...m.tage.map(t => F.plus(start, t - 1)), ...m.tage.map(t => F.plus(i.von, t - 1))]; return [...new Set(L)].filter(x => x > d && x <= F.plus(d, n)).sort(); };
/* Vorschlag: lange und harte Einheiten von diesen Tagen auf einen anderen Tag derselben Woche legen */
const schwer = k => F.HART.includes(k) || ['lauf_fahrt', 'schwimm_tempo', 'schwimm_lang'].includes(k), LEICHT = ['rad_locker', 'schwimm', 'schwimm_technik', 'gehen', 'gehzug', 'ruhe', 'lauf', 'rad_grund'];
Z.vorschlag = (S, d) => {
  if (!Z.an(S) || S.zyklus.voraus === false) return []; const ruht = q => !!F.pauseAm && !!(F.pauseAm(S, q) || F.stufeAm(S, q)), X = Z.schwierig(S, d).filter(x => !ruht(x)), aus = [], weg = new Set();
  for (const x of X) { if ((S.zyklus.nein || {})[x] || (S.tausch[x] && !S.tausch[x].weg)) continue; const a = F.roh(S, x); if (!a || !schwer(a.k)) continue; const mo = F.montag(x); let best = null;
    for (let i = 0; i < 7; i++) { const y = F.plus(mo, i); if (y <= d || y === x || X.includes(y) || weg.has(y) || ruht(y) || (S.tausch[y] && !S.tausch[y].weg)) continue; const b = F.roh(S, y); if (!b || !LEICHT.includes(b.k) || b.x.spiel || b.x.hockey || b.x.zu) continue; const kraft = ['haupt', 'zusatz', 'erhalt']; if (kraft.includes(a.k) && [-1, 1].some(q => { const n = F.roh(S, F.plus(y, q)); return n && F.plus(y, q) !== x && kraft.includes(n.k); })) continue; const p = Math.abs(F.abstand(x, y)) + (b.k === 'ruhe' ? 1.5 : 0); if (!best || p < best.p) best = { p, y, b }; }
    if (best) { weg.add(best.y); aus.push({ d: x, k: a.k, m: a.m, auf: best.y, k2: best.b.k }); } }
  return aus;
};

/* ---------- Wann es ärztlich abgeklärt gehört ---------- */
Z.hinweise = (S, d) => {
  if (!Z.an(S)) return []; const h = [], i = Z.info(S, d), L = Z.liste(S).filter(x => x.von <= d), z3 = L.filter(x => x.laenge).slice(-3), aus = z3.filter(x => x.laenge < 21 || x.laenge > 45);
  if (Z.ausgeblieben(S, d)) h.push('Deine letzte Periode ist ' + (i.tag - 1) + ' Tage her. Nach drei Monaten gehört das ärztlich abgeklärt, auch wenn du dich gut fühlst.');
  if (!S.zyklus.hormon && aus.length >= 2) h.push('Deine letzten Abstände waren ' + z3.map(x => x.laenge).join(', ') + ' Tage. Unter 21 oder über 45 Tage sprichst du am besten mit deiner Ärztin darüber.');
  const l = L[L.length - 1]; if (l && l.blut > 7) h.push('Die letzte Blutung ging über ' + l.blut + ' Tage. Länger als 7 Tage solltest du abklären lassen.');
  if (l) { let st = 0; for (let j = 0; j < 9; j++) if ((S.tage[F.plus(l.von, j)] || {}).pe === 3) st++; if (st >= 2) h.push('Starke Blutung an ' + st + ' Tagen. Musst du alle ein bis zwei Stunden wechseln, geh damit zur Ärztin. Frag auch nach deinem Eisenwert.'); }
  const sb = L.slice(-3).filter(x => Array.from({ length: 10 }, (_, j) => S.tage[F.plus(x.von, j)] || {}).some(t => t.be === 3)).length; if (sb >= 2) h.push('Starke Beschwerden musst du nicht einfach aushalten. Es gibt gute Hilfe, sprich mit deiner Ärztin.');
  return h;
};
/* Für den Trainer: nur „heute leichter“, nie warum */
Z.neutral = (S, d, t) => { const { pe, be, bw, ...r } = t; if (S.zyklus && S.zyklus.teilen) return t; if (be >= 2) r.pg = be; if (F.ampel(S, d).uv) r.uv = 1; return r; };
})();
