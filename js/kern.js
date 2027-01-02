/* Kern: Datum, Zahlen, Kennwerte, Ampel, Belastung.
   Läuft ohne Browser, damit die Rechnungen in Node geprüft werden können. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* ---------- Datum: immer Ortszeit, Schlüssel JJJJ-MM-TT ---------- */
const p2 = n => String(n).padStart(2, '0');
F.jetzt = () => Date.now();
F.iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
F.datum = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d, 12); };
F.heute = () => F.iso(new Date(F.jetzt()));
F.plus = (s, n) => { const d = F.datum(s); d.setDate(d.getDate() + n); return F.iso(d); };
F.wt = s => (F.datum(s).getDay() + 6) % 7; // 0 = Montag
F.montag = s => F.plus(s, -F.wt(s));
F.abstand = (a, b) => Math.round((F.datum(b) - F.datum(a)) / 864e5);
F.WT = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
F.WK = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
F.MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
F.dlang = s => { const d = F.datum(s); return F.WT[F.wt(s)] + ', ' + d.getDate() + '. ' + F.MO[d.getMonth()]; };
F.dkurz = s => { const d = F.datum(s); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
const MK = ['Jan.', 'Feb.', 'März', 'April', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
F.dmittel = s => { const d = F.datum(s); return d.getDate() + '. ' + MK[d.getMonth()]; };
F.dtag = s => { const d = F.datum(s); return d.getDate() + '. ' + F.MO[d.getMonth()]; };
F.kw = s => { const d = F.datum(F.plus(F.montag(s), 3)), j = new Date(d.getFullYear(), 0, 4, 12); return 1 + Math.round((d - F.datum(F.plus(F.montag(F.iso(j)), 3))) / 6048e5); };
F.gueltig = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && F.iso(F.datum(s)) === s;

/* ---------- Zahlen, deutsch geschrieben ---------- */
F.z = (n, st = 0) => {
  if (n === null || n === undefined || n === '' || isNaN(n)) return '–';
  const a = Math.abs(n).toFixed(st); let [g, r] = a.split('.');
  if (g.length > 3) g = g.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return (n < 0 && +a ? '−' : '') + g + (r ? ',' + r : '');
};
F.vz = (n, st = 0) => { const a = +Math.abs(n).toFixed(st); return !a ? '±0' : (n > 0 ? '+' : '−') + F.z(Math.abs(n), st); };
F.zahl = t => { if (t === null || t === undefined) return null; const s = String(t).trim().replace(/[\s\u202f\u00a0]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null; return +s; };
F.dauer = m => { if (m === null || m === undefined || isNaN(m)) return '–'; m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };
F.uhr = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + p2(m) : m) + ':' + p2(s % 60); };
F.hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
F.esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
F.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
F.klemm = (n, a, b) => Math.min(b, Math.max(a, n));

/* ---------- Leerer Stand und Reparatur alter oder beschädigter Daten ---------- */
F.FASSUNG = 1;
F.leer = () => ({
  v: F.FASSUNG,
  profil: { name: '', jahr: null, groesse: null, gewicht: null, maxpuls: null, plan: 'bein', fall: 'A', lauf: true, laufAb: '', v: 2, start: F.montag(F.heute()), seit: '', ziel: '', zielD: '', zielS: 'sprint', basis: {}, tage: 6, z: 0 },
  einst: { farbe: 'rosa', modus: 'hell', figur: '', ton: true, stimme: true, laut: false, erin: {}, kacheln: ['rp', 'hfv', 'bb', 'schritte'], supp: [...F.SUPP], gew: [...F.GEW], gewab: {}, gewv: F.GEWV, bedarf: 480, atem: 5, z: 0 },
  tage: {}, einheiten: {}, tausch: {}, tests: {}, kurven: {}, termine: {}, steig: {}, wochen: {}, komm: {}, pausen: {}, stufen: {}, schlenz: {}, zyklus: {}, live: null
});
const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
F.heil = roh => {
  const L = F.leer(), S = obj(roh), r = { ...L, ...S };
  r.profil = { ...L.profil, ...obj(S.profil) }; r.einst = { ...L.einst, ...obj(S.einst) };
  /* ältere Profile: Laufen gehört jetzt immer zum Plan. War es bisher aus, beginnt der Laufaufbau in dieser Woche. */
  if (S.profil && obj(S.profil).v !== 2) { if (obj(S.profil).lauf === false) r.profil.laufAb = F.montag(F.heute()); r.profil.lauf = true; r.profil.v = 2; }
  if (!F.gueltig(r.profil.laufAb || '')) r.profil.laufAb = ''; r.profil.lauf = r.profil.lauf !== false;
  if (!F.gueltig(r.profil.start)) r.profil.start = L.profil.start;
  r.profil.start = F.montag(r.profil.start);
  if (!['bein', 'schulter'].includes(r.profil.plan)) r.profil.plan = 'bein';
  if (!['A', 'B', 'C'].includes(r.profil.fall)) r.profil.fall = 'A';
  if (!['', 'feld', 'laufen', 'triathlon'].includes(r.profil.ziel)) r.profil.ziel = ''; if (!F.gueltig(r.profil.zielD || '')) r.profil.zielD = ''; if (!F.gueltig(r.profil.seit || '')) r.profil.seit = ''; r.profil.basis = obj(r.profil.basis); r.profil.tage = F.klemm(+r.profil.tage || 6, 3, 6); r.zyklus = obj(S.zyklus);
  ['kacheln', 'supp', 'gew'].forEach(k => { if (!Array.isArray(r.einst[k])) r.einst[k] = L.einst[k]; });
  F.auswahlHeilen(r.einst, S.einst && typeof S.einst === 'object' ? S.einst.gewv : F.GEWV);
  ['tage', 'einheiten', 'tausch', 'tests', 'kurven', 'termine', 'steig', 'wochen', 'komm', 'pausen', 'stufen', 'schlenz'].forEach(k => {
    r[k] = obj(S[k]); Object.keys(r[k]).forEach(i => { if (!r[k][i] || typeof r[k][i] !== 'object') delete r[k][i]; });
  });
  ['tage', 'kurven'].forEach(k => Object.keys(r[k]).forEach(d => { if (!F.gueltig(d)) delete r[k][d]; })); Object.keys(r.schlenz).forEach(k => { if (!F.gueltig(k) && !['an', 'tage', 'woche'].includes(k)) delete r.schlenz[k]; });
  if (!['', 'dunkel', 'blond'].includes(r.einst.figur)) r.einst.figur = ''; r.einst.erin = obj(r.einst.erin); if (!(r.einst.bedarf >= 420 && r.einst.bedarf <= 600)) r.einst.bedarf = 480; if (![5, 10, 15].includes(r.einst.atem)) r.einst.atem = 5;
  Object.keys(r.einheiten).forEach(i => { const e = r.einheiten[i]; if (!e.weg && !F.gueltig(e.d)) delete r.einheiten[i]; else e.id = i; });
  /* ältere Profile kennen ihren ersten Tag nicht: ab dem ersten Eintrag zählen, davor konnte nichts ausfallen */
  if (!r.profil.seit) { const e = [...Object.keys(r.tage), ...Object.keys(r.tausch), ...Object.values(r.einheiten).filter(x => !x.weg).map(x => x.d)].filter(F.gueltig).sort()[0]; if (e && F.gueltig(r.profil.start || '') && e > r.profil.start) r.profil.seit = e; }
  r.v = F.FASSUNG; r.live = S.live && typeof S.live === 'object' ? S.live : null;
  return r;
};

/* ---------- Kennwerte ---------- */
F.WERTE = {
  sp: { n: 'Schlaf', e: 'Punkte', lang: 'Schlafpunkte', von: 0, bis: 100, t: 'Schlafpunkte von 0 bis 100, wie sie deine Uhr am Morgen zeigt.' },
  schlaf: { n: 'Schlafdauer', e: 'h', dauer: 1, von: 0, bis: 960, t: 'Wie lange du geschlafen hast. In deinem Alter sind 8 bis 10 Stunden ideal.' },
  rp: { n: 'Ruhepuls', e: 'bpm', von: 25, bis: 130, t: 'Herzschläge pro Minute in Ruhe. Steigt oft bei Müdigkeit, Stress oder einem Infekt.' },
  hfv: { n: 'HFV', e: 'ms', von: 5, bis: 250, t: 'Herzfrequenzvariabilität: wie stark die Abstände zwischen den Herzschlägen schwanken. Es zählt dein eigener Bereich, nicht der Vergleich mit anderen.' },
  bb: { n: 'Body Battery', e: 'von 100', von: 0, bis: 100, t: 'Schätzung der Uhr, wie viel Energie du gerade hast.' },
  stress: { n: 'Stress', e: 'von 100', von: 0, bis: 100, t: 'Schätzung der Uhr aus deinem Puls über den Tag.' },
  schritte: { n: 'Schritte', e: '', von: 0, bis: 80000, t: 'Deine Alltagsbewegung. Die Schritte ändern die Ampel nicht.' },
  schmerz: { n: 'Schmerz', e: 'von 10', von: 0, bis: 10, t: 'Deine eigene Angabe. Sie zählt mehr als jeder Uhrwert.' },
  kater: { n: 'Muskelkater', e: 'von 10', von: 0, bis: 10, t: 'Deine eigene Angabe nach dem Aufstehen.' },
  last: { n: 'Belastung', e: 'Punkte', rechen: 1, t: 'Anstrengung (0 bis 10) mal Minuten. 45 Minuten mit Anstrengung 4 ergeben 180 Punkte. Fehlt deine Angabe, schätzt die App sie aus dem Puls.' }
};
F.ARTEN = {
  kraft: { n: 'Kraft', c: 'kraft', plan: 1 }, rad: { n: 'Rennrad', c: 'rad', plan: 1 }, laufen: { n: 'Laufen', c: 'laufen', plan: 1 }, schwimmen: { n: 'Schwimmen', c: 'schwimmen', plan: 1 },
  gehen: { n: 'Spaziergang', c: 'ruhe' }, ruhe: { n: 'Ruhe', c: 'ruhe' }, hockey: { n: 'Hockey', c: 'sonst' }, mobil: { n: 'Beweglichkeit', c: 'ruhe' }, sonst: { n: 'Anderes', c: 'sonst' }, ball: { n: 'Balltechnik', c: 'sonst' }
};
F.GEFUEHL = [null, 'Schwer', 'Müde', 'Neutral', 'Gut', 'Sehr gut'];
F.RPE = ['Ruhe', 'Sehr leicht', 'Leicht', 'Mäßig', 'Etwas anstrengend', 'Anstrengend', 'Deutlich anstrengend', 'Sehr anstrengend', 'Sehr hart', 'Extrem hart', 'Alles gegeben'];
F.ORTE = { bein: ['Schienbein', 'Fuß', 'Leiste', 'Knie', 'Rücken', 'Anderswo'], schulter: ['Rechte Schulter', 'Rücken', 'Knie', 'Bein', 'Anderswo'] };

F.einheitenAm = (S, d) => Object.values(S.einheiten).filter(e => !e.weg && e.d === d).sort((a, b) => (a.start || 0) - (b.start || 0));
F.alleEinheiten = S => Object.values(S.einheiten).filter(e => !e.weg).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.start || 0) - (a.start || 0));
/* Anstrengung mal Minuten. Fehlt die Angabe, zählt die Schätzung aus dem Puls. */
F.last = e => e && e.rpe > 0 && e.min > 0 ? Math.round(e.rpe * e.min) : e && e.plast > 0 ? e.plast : null;
F.tagLast = (S, d) => { const l = F.einheitenAm(S, d).map(F.last).filter(x => x !== null); return l.length ? l.reduce((a, b) => a + b, 0) : null; };
F.wert = (S, k, d) => { if (k === 'last') return F.tagLast(S, d); const t = S.tage[d], v = t && t[k]; return typeof v === 'number' && !isNaN(v) ? v : null; };
F.reihe = (S, k, bis, n) => Array.from({ length: n }, (_, i) => { const d = F.plus(bis, i - n + 1); return { d, v: F.wert(S, k, d) }; });
F.mittel = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
F.streu = a => { if (a.length < 2) return null; const m = F.mittel(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const werte = (S, k, bis, n) => F.reihe(S, k, bis, n).map(x => x.v).filter(v => v !== null);
/* Dein Bereich: Mittel der 28 Tage davor, plus/minus eine Standardabweichung. Ab 7 Werten. */
F.basis = (S, k, d) => { const a = werte(S, k, F.plus(d, -1), 28); if (a.length < 7) return null; const m = F.mittel(a), s = F.streu(a); return { m, s, u: m - s, o: m + s, n: a.length }; };
/* ganze Zahlen, die wirklich im Bereich liegen: So passen Balken, Text und Ampel immer zusammen */
F.grenzen = b => { const u = Math.ceil(b.u - 1e-9), o = Math.floor(b.o + 1e-9); return u <= o ? [u, o] : [Math.round(b.m), Math.round(b.m)]; };
/* Mittel der 7 Tage davor. Ab 3 Werten. */
F.m7 = (S, k, d) => { const a = werte(S, k, F.plus(d, -1), 7); return a.length >= 3 ? F.mittel(a) : null; };
F.schnitt = (S, k, von, bis) => { const a = werte(S, k, bis, F.abstand(von, bis) + 1); return { m: F.mittel(a), n: a.length, sum: a.reduce((x, y) => x + y, 0) }; };
F.fw = (k, v, st) => { if (v === null || v === undefined || isNaN(v)) return '–'; const W = F.WERTE[k]; return W.dauer ? F.dauer(v) : F.z(v, st || 0); };
F.fdelta = (k, d) => { const W = F.WERTE[k]; if (W.dauer) { const a = Math.round(Math.abs(d)); return !a ? '±0' : (d > 0 ? '+' : '−') + F.dauer(a); } return F.vz(d); };
F.prozent = (neu, alt) => alt ? (neu - alt) / Math.abs(alt) * 100 : null;

/* ---------- Ampel: Kriterien des Trainers, es zählt die schlechteste Farbe ---------- */
F.FARBE = { gruen: 'Grün', gelb: 'Gelb', rot: 'Rot' };
F.ampel = (S, d) => {
  const t = S.tage[d], g = [], h = []; if (!t || !t.check) return { f: null, g, h };
  const g1 = F.plus(d, -1), vor = S.tage[g1] || {}, ort = t.ort ? ', ' + t.ort : '';
  const W = { stechend: 'Stechender oder zunehmender Schmerz' + ort, hinken: 'Du hinkst', krank: 'Infekt oder Fieber', schwindel: 'Schwindel' };
  (t.warn || []).forEach(w => W[w] && g.push({ f: 'rot', t: W[w] }));
  if (t.schmerz >= 3) g.push({ f: 'rot', t: 'Schmerz ' + t.schmerz + ' von 10' + ort });
  else if (t.schmerz > 0 && typeof vor.schmerz === 'number' && t.schmerz > vor.schmerz) g.push({ f: 'gelb', t: 'Schmerz stärker als gestern (' + vor.schmerz + ' auf ' + t.schmerz + ')' + ort });
  if (typeof t.schlaf === 'number' && t.schlaf < 390) g.push({ f: 'gelb', t: 'Nur ' + F.dauer(t.schlaf) + ' geschlafen' });
  if (t.beine === 3) g.push({ f: 'gelb', t: 'Schwere Beine' });
  if (t.kater > 4) g.push({ f: 'gelb', t: 'Muskelkater ' + t.kater + ' von 10' });
  if (t.muede) g.push({ f: 'gelb', t: 'Sehr müde oder gestresst' });
  /* Beschwerden (Zyklus): p = privat, der Trainer sieht den Grund nicht */
  const be = Math.max(t.be || 0, t.pg || 0); let stark = false; if ((t.bw || []).includes('s') && be >= 2) g.push({ f: 'rot', t: 'Schwindel' });
  if (t.wie !== 'plan') { if (be >= 3 || t.wie === 'locker') { stark = true; g.push({ f: 'gelb', t: t.pg ? 'Persönlicher Grund' : be >= 3 ? 'Starke Beschwerden' : 'Heute nur locker', p: 1 }); } else if (be === 2) g.push({ f: 'gelb', t: t.pg ? 'Persönlicher Grund' : 'Beschwerden mittel', p: 1 }); }
  /* Uhrwerte zählen nur als Trend über zwei Tage. In der Woche vor der Periode lösen sie allein kein Gelb aus. */
  const nurUhr = !g.length && (t.uv || (F.zyklus && F.zyklus.vor(S, d))); let uv = false;
  const uhr = (grund, sanft) => { if (!nurUhr) return g.push({ f: 'gelb', t: grund }); uv = true; h.push(sanft + (t.uv ? ' Das ändert den Plan heute nicht.' : ' Das ist in dieser Woche normal und ändert deinen Plan nicht.')); };
  const unter = x => { const v = F.wert(S, 'hfv', x), b = F.basis(S, 'hfv', d); return v !== null && b ? v < b.u : null; };
  const hoch = x => { const v = F.wert(S, 'rp', x), m = F.m7(S, 'rp', x); return v !== null && m !== null ? v >= m + 5 : null; };
  if (unter(d)) { const b = F.basis(S, 'hfv', d); if (unter(g1)) uhr('HFV seit 2 Tagen unter deinem Bereich (' + F.grenzen(b).map(x => F.z(x)).join(' bis ') + ' ms)', 'HFV etwas niedriger.'); else h.push('HFV heute unter deinem Bereich. Morgen noch einmal schauen.'); }
  if (hoch(d)) { if (hoch(g1)) uhr('Ruhepuls seit 2 Tagen mindestens 5 über deinem Schnitt', 'Ruhepuls etwas höher.'); else h.push('Ruhepuls heute erhöht. Morgen noch einmal schauen.'); }
  if (typeof t.schlaf === 'number' && t.schlaf >= 390 && t.schlaf < 420) { if (g.length) g.push({ f: 'gelb', t: 'Schlaf knapp (' + F.dauer(t.schlaf) + ')' }); else h.push('Schlaf etwas knapp. Passt, solange du dich gut fühlst.'); }
  const f = g.some(x => x.f === 'rot') ? 'rot' : g.length ? 'gelb' : 'gruen';
  return { f, g, h, stark, uv, privat: g.length > 0 && g.every(x => x.p) };
};

/* ---------- Puls ---------- */
F.alter = S => S.profil.jahr ? new Date(F.jetzt()).getFullYear() - S.profil.jahr : null;
F.maxpuls = S => { if (S.profil.maxpuls) return { w: S.profil.maxpuls, art: 'gemessen' }; const a = F.alter(S); return a ? { w: Math.round(208 - .7 * a), art: 'geschätzt' } : null; };
/* Fünf Zonen wie in der Standardeinstellung der Garmin-Uhr, in Prozent vom Maximalpuls */
F.ZONEN = [null, [50, 60, 'Sehr locker', 'Du könntest singen.'], [60, 70, 'Locker', 'Du kannst in ganzen Sätzen reden.'], [70, 80, 'Zügig', 'Nur noch kurze Sätze.'], [80, 90, 'Hart', 'Nur noch einzelne Wörter.'], [90, 100, 'Sehr hart', 'Reden geht nicht mehr.']];
F.zpuls = (S, z) => { const m = F.maxpuls(S); return m && F.ZONEN[z] ? [Math.round(m.w * F.ZONEN[z][0] / 100), Math.round(m.w * F.ZONEN[z][1] / 100)] : null; };
F.zoneVon = (S, p) => { const m = F.maxpuls(S); if (!m || !p) return null; const x = p / m.w * 100; return x < 50 ? 0 : x < 60 ? 1 : x < 70 ? 2 : x < 80 ? 3 : x < 90 ? 4 : 5; };
/* Meter pro Herzschlag: steigt, wenn die Ausdauer besser wird */
F.effizienz = e => e.km > 0 && e.puls > 0 && e.min > 0 && e.k !== 'koppel' ? e.km * 1000 / (e.min * e.puls) : null;
F.pace = e => e.km > 0 && e.min > 0 ? e.min * 60 / e.km : null;

/* Zählt eine eingetragene Aktivität als Einheit des Plans? extra = zusätzlich zum Plan gemacht */
F.zaehltE = e => !e.extra && (!!(F.ARTEN[e.art] && F.ARTEN[e.art].plan) || ['gehzug', 'rennen', 'testtag'].includes(e.k));

/* ---------- Woche ---------- */
F.woche = (S, mo) => {
  const tage = Array.from({ length: 7 }, (_, i) => { const d = F.plus(mo, i); return { d, u: F.einheit ? F.einheit(S, d) : null, e: F.einheitenAm(S, d), last: F.tagLast(S, d) }; });
  const ist = { n: 0, min: 0, last: 0, art: {}, extra: 0, ohneRpe: 0 }, soll = { n: 0, min: 0, last: 0 };
  tage.forEach(t => {
    t.e.forEach(e => {
      ist.last += F.last(e) || 0; ist.art[e.art] = (ist.art[e.art] || 0) + (e.min || 0);
      if (F.zaehltE(e)) { ist.n++; ist.min += e.min || 0; } else if (e.art !== 'gehen') ist.extra++;
      if (F.last(e) === null && e.art !== 'gehen') ist.ohneRpe++;
    });
    if (t.u && t.u.zaehlt) { soll.n++; soll.min += t.u.min; soll.last += t.u.min * t.u.rpe; }
  });
  const l = tage.map(t => t.last || 0), m = F.mittel(l), s = F.streu(l);
  return { mo, tage, ist, soll, monotonie: s && m ? m / s : null };
};
})();
