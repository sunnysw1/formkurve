/* Beispieldaten zum Ausprobieren: erfunden, deutlich gekennzeichnet, jeden Tag passend zum heutigen Datum neu erzeugt */
(() => {
'use strict';
const F = globalThis.F;
F.beispiel = (plan, einst, ziel) => {
  let q = plan === 'bein' ? 90210 : 41233; const zuf = () => { q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, norm = () => (zuf() + zuf() + zuf() + zuf() - 2) * 1.73, um = (m, s, a, b) => Math.round(F.klemm(m + norm() * s, a, b)), nimm = a => a[Math.floor(zuf() * a.length)];
  const S = F.leer(), heute = F.heute(), mo = F.montag(heute), bein = plan === 'bein', T = 100; S.demo = heute;
  Object.assign(S.profil, { name: 'Kim', jahr: new Date(F.jetzt()).getFullYear() - 17, groesse: 170, gewicht: 60, plan, start: F.plus(mo, -14), z: 1 });
  /* ohne Angabe zeigt das Beispiel den Plan nach Ziel, mit Hockey und Zyklus */
  Object.assign(S.profil, { ziel: ziel || (bein ? 'laufen' : 'triathlon'), basis: bein ? { rad: 75, lauf: 25 } : { rad: 70, lauf: 30, schwimm: 35 } }); if (S.profil.ziel === 'triathlon') S.profil.zielD = F.plus(mo, 19 * 7 + 5);
  if (!ziel) { if (!bein) S.termine = { hockey: { art: 'hockey', wt: [1, 3], min: 90, rpe: 6, uhr: '18:00', von: F.plus(mo, -14), z: 1 } }; S.zyklus = { an: 1, voraus: true, z: 1 }; }
  Object.assign(S.einst, { farbe: bein ? 'rosa' : 'blau' }, einst || {}, { z: 1 });
  const ts = (d, h, m = 0) => { const x = F.datum(d); x.setHours(h, m, 0, 0); return x.getTime(); };

  /* Einheiten zuerst: die Tageswerte reagieren darauf */
  const neu = (d, e) => { const id = 'b' + Object.keys(S.einheiten).length.toString(36); S.einheiten[id] = { id, d, z: ts(d, 20), quelle: 'hand', schmerz: 0, ...e }; return S.einheiten[id]; };
  const kurve = (min, p, z) => { const k = []; let v = p * .72; for (let i = 0; i <= min; i++) { const ziel = i < 8 ? p * (.78 + i * .024) : i > min - 5 ? p * .84 : p * (z && i > min * .5 && i < min * .82 ? 1.1 : 1.015); v += (ziel - v) * .4 + norm() * 1.6; k.push([i, Math.round(v)]); } return k; };
  const zonen = k => { const o = [0, 0, 0, 0, 0, 0]; k.forEach(([, p]) => { o[F.zoneVon(S, p)] += 60; }); return o; };
  const ausdauer = (d, u, form, uhr) => { const a = u.art, min = Math.max(12, um(u.min, 2, 10, 200)), e = { art: a, k: u.k, n: u.n, min, soll: u.min, rpe: F.klemm(u.rpe + nimm([0, 0, 0, 1, -1]), 1, 9), start: ts(d, a === 'schwimmen' ? 17 : 16, um(20, 12, 0, 50)), ampel: u.ampel || 'gruen' };
    if (a === 'rad') { const p = um(u.zone === 1 ? 112 : u.zone === 3 ? 143 : 129, 3, 95, 165); Object.assign(e, { km: Math.round(min / 60 * (u.zone === 1 ? 19.5 : u.zone === 3 ? 25 : 22.4) * (1 + form) * (1 + norm() * .012) * 10) / 10, puls: p, pmax: p + um(14, 3, 8, 22) }); }
    if (a === 'laufen') { const p = um(146, 3, 130, 170); Object.assign(e, { km: Math.round(min / (6.35 - form * 4) * 100) / 100, puls: p, pmax: p + um(15, 3, 8, 24) }); }
    if (a === 'schwimmen') e.km = Math.round(min * 31 / 50) * 50 / 1000;
    if (a === 'gehen') { const p = um(112, 3, 98, 126); Object.assign(e, { km: Math.round(min / 60 * 5.9 * 10) / 10, puls: p, pmax: p + 11, schmerz: 0 }); }
    if (u.k === 'koppel') { e.laufmin = u.x.lauf || 10; e.km = Math.round((min - e.laufmin) / 60 * 22.6 * 10) / 10; }
    if (uhr && e.puls) { const k = kurve(min, e.puls, u.zone === 3); Object.assign(e, { kurve: k, zonen: zonen(k), pmax: Math.max(...k.map(x => x[1])), quelle: 'datei' }); }
    if (u.test) e.test = Math.round((7.4 + form * 5) * 10) / 10; return e; };
  const kraft = (d, u, w) => ({ art: 'kraft', k: u.k, n: u.n, min: um(u.min, 4, 15, 80), soll: u.min, rpe: um(5, .7, 4, 7), start: ts(d, 17, 5), ampel: u.ampel || 'gruen', kraft: u.ueb.map(e => { const kg = e.kg ? Math.max(0, F.planKg(e) - (w < 2 && F.planKg(e) >= 20 ? 5 : 0)) : null; return { k: e.k, plan: F.planKenn(e), s: Array.from({ length: e.s }, () => ({ ...(kg === null ? {} : { kg }), w: e.w, ...(kg === null ? {} : { r: nimm(bein ? [3, 4, 4, 4] : [3, 3, 3, 4]) }) })) }; }) });
  for (let i = 49 + F.wt(heute); i > 14 + F.wt(heute); i--) { const d = F.plus(heute, -i), w = F.wt(d), form = -.05 + (55 - i) * .0008, um2 = { min: 45, rpe: 3, zone: 2, art: 'rad', k: 'rad_grund', n: 'Rennrad Grundlage' };
    if ([1, 3].includes(w)) neu(d, { art: 'hockey', n: 'Hockeytraining', min: um(80, 6, 60, 95), rpe: nimm([5, 6, 6]) }); if (w === 5 && zuf() > .25) neu(d, { art: 'hockey', n: 'Hallenspiel', min: 50, rpe: nimm([7, 8]) });
    if (w === 0 && zuf() > .35) neu(d, ausdauer(d, { ...um2, art: 'schwimmen', k: 'schwimm', n: 'Schwimmen locker', min: 30 }, form)); if (w === 2) neu(d, ausdauer(d, { ...um2, test: F.abstand(d, S.profil.start) < 21 && F.abstand(d, S.profil.start) > 13 }, form, zuf() > .5)); }

  /* Tagebuch: wie oft etwas vorkommt [Schultag, frei] und was es im Beispiel am nächsten Morgen oder am selben Tag bewirkt. Eigener Zufall, damit der Rest gleich bleibt. */
  let q2 = plan === 'bein' ? 10590 : 1822; const zu2 = () => { q2 = q2 + 0x6D2B79F5 | 0; let t = Math.imul(q2 ^ q2 >>> 15, 1 | q2); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const OFT = { 'Genug getrunken': [.7, .7], 'Frühstück gegessen': [.8, .9], 'Rund ums Training gegessen': [.5, .5], 'Viel Obst und Gemüse': [.45, .5], 'Kurz vor dem Schlafen gegessen': [.15, .25], 'Koffein am Nachmittag': [.25, .2], 'Spaziergang': [.2, .45], 'Viel Zeit draußen': [.25, .55], 'Gedehnt oder mobilisiert': [.45, .3], 'Massage oder Faszienrolle': [.25, .25], 'Sauna': [.03, .15], 'Mittagsschlaf': [.12, .2], 'Lange gesessen': [.6, .15], 'Nach 20 Uhr trainiert': [.12, .03], 'Lange am Handy vor dem Schlafen': [.38, .45], 'Gleiche Schlafenszeit': [.6, .3], 'Abends warm geduscht oder gebadet': [.4, .4], 'Vor dem Schlafen gelesen': [.25, .3], 'Atemübung oder Entspannung': [.25, .2], 'Woanders geschlafen': [.01, .1], 'Stressiger Tag in Schule oder Verein': [.42, .06], 'Prüfung oder Test': [.14, 0], 'Streit oder Ärger': [.1, .1], 'Zeit mit Freunden oder Familie': [.35, .7], 'Auszeit ohne Handy': [.18, .25], 'Krank oder angeschlagen': [0, 0], 'Alkohol getrunken': [0, 0], 'Vitamin D': [.62, .62], 'Magnesium': [.45, .45], 'Omega-3': [.3, .3] };
  const FOLGE = { 'Lange am Handy vor dem Schlafen': { sp: -8 }, 'Koffein am Nachmittag': { sp: -4 }, 'Abends warm geduscht oder gebadet': { sp: 3.5 }, 'Woanders geschlafen': { sp: -6 }, 'Nach 20 Uhr trainiert': { hfv: -6, rp: 2, bb: -6 }, 'Atemübung oder Entspannung': { hfv: 3, bb: 3 }, 'Stressiger Tag in Schule oder Verein': { st: 9 } };
  const tat = (L, w) => L.filter(n => zu2() < (OFT[n] || [.2, .2])[+(w > 4)]), folge = (L, k) => (L || []).reduce((s, n) => s + ((FOLGE[n] || {})[k] || 0), 0);

  /* Zyklus: Beschwerden an den ersten zwei Tagen */
  const zy = {}; if (!ziel) [-108, -80, -52, -24].forEach(v => { for (let j = 0; j < 5; j++) zy[F.plus(heute, v + j)] = { pe: j < 2 ? 2 : 1, ...(j < 2 ? { be: 2, bw: j ? ['k'] : ['k', 'm'] } : {}) }; }); Object.keys(zy).filter(d => F.abstand(d, heute) > T).forEach(d => { S.tage[d] = { ...zy[d], z: 1 }; });
  for (let i = T; i >= 0; i--) {
    const d = F.plus(heute, -i), g = F.plus(d, -1), vor = S.tage[g] || {}, w = F.wt(d), f = 1 - i / T, last = F.tagLast(S, g) || 0, V = vor.gew, buch = zu2() > .2 && i > 0, gew = tat(S.einst.gew, w), supp = tat(S.einst.supp, w);
    const sp = um(78 + folge(V, 'sp') + (w >= 5 ? 4 : 0), 6, 45, 95), schlaf = um(452 + (sp - 76) * 3.4 + (w >= 5 ? 25 : 0), 17, 340, 585), t = { z: ts(d, 7) };
    if (zuf() > .06 || i < 9) { const tief = um(schlaf * .18, 8, 30, 130), rem = um(schlaf * .23, 10, 40, 150); Object.assign(t, { check: ts(d, 7, 10), sp, schlaf, tief, rem, leicht: schlaf - tief - rem, wach: um(17, 7, 2, 50), wachx: um(1.6, 1, 0, 5), rp: um(57.5 - f * 3 + (last > 380 ? 1.5 : 0) + folge(V, 'rp'), 1.1, 48, 66), hfv: um(47.5 + f * 4 - (last > 380 ? 3 : 0) + folge(V, 'hfv'), 4, 28, 78), bb: um(66 + (sp - 76) * .8 - last * .02 + folge(V, 'bb'), 8, 18, 98), stress: um(31 + folge(buch ? gew : [], 'st'), 6.5, 14, 64), schritte: Math.round(um(7600, 2300, 2100, 16500) / 10) * 10, beine: last > 420 ? nimm([2, 2, 3]) : nimm([1, 2, 2]), kater: um(last > 250 ? 2.4 : .8, .9, 0, 5), schmerz: bein ? nimm([0, 0, 0, 0, 0, 1]) : nimm([0, 0, 0, 0, 0, 0, 1]) }); const frueh = i > 34 && i < 76 && i % 6 === 2; if (frueh) t.schmerz = i > 60 ? 3 : i > 46 ? 2 : 1; if (t.schmerz) Object.assign(t, F.kkTag(bein ? { schienbein_r: { s: t.schmerz, g: ['innen', 'unten'], a: ['dumpf'], w: [frueh ? 'beim Laufen' : 'morgens'] } } : { schulter_r: { s: t.schmerz, g: ['vorn'], a: ['ziehend'], w: ['nach dem Training'] } })); }
    if (t.check && i === 26) Object.assign(t, { schlaf: 348, sp: 52, beine: 3, tief: 50, rem: 76, leicht: 222 }); if (t.check && i === 47) Object.assign(t, { warn: ['krank'], rp: 64, hfv: 34, bb: 21 });
    if (buch) { Object.assign(t, { buch: ts(d, 20, 40), frag: ts(d, 20, 40), gef: nimm([3, 4, 4, 4, 5, 5, 2]), gew: i === 48 ? [...gew, 'Krank oder angeschlagen'] : gew, supp }); if (zuf() > .82) t.notiz = nimm(['Beine heute richtig frisch.', 'Viel Schule, danach gut abgeschaltet.', 'Kalt draußen, aber es lief locker.', 'Früh ins Bett, das hat gutgetan.']); }
    if (zy[d]) Object.assign(t, zy[d]); S.tage[d] = t;
    if (i > 0 && d >= S.profil.start && !(i === 47)) { const u = F.einheit(S, d), wo = F.planwoche(S, d); if (u && u.zaehlt && !(wo === 1 && w === 4)) neu(d, u.art === 'kraft' ? kraft(d, u, wo) : ausdauer(d, u, .01 + wo * .008, u.art !== 'schwimmen')); else if (u && u.k === 'gehen' && zuf() > .4) neu(d, { art: 'gehen', k: 'gehen', n: 'Spaziergang', min: um(u.min, 6, 20, 70), km: 3.1, rpe: 1 }); F.termineAm(S, d).filter(q => q.a).forEach(q => neu(d, { art: q.a, t: q.id, k: q.art, n: q.n, extra: 1, min: um(q.min, 5, 60, 110), rpe: nimm([5, 6, 6]) })); if (ziel && wo === 1 && w === 3) neu(d, { art: 'hockey', n: 'Hockeytraining', min: 75, rpe: 5 }); }
  }
  Object.assign(S.tage[heute], { sp: 78, schlaf: 432, tief: 79, rem: 98, leicht: 255, wach: 14, wachx: 2, rp: 54, hfv: 52, bb: 64, stress: 31, schritte: 6420, beine: 2, kater: 1, schmerz: 0, check: ts(heute, 7, 10), z: ts(heute, 7, 10) }); ['ort', 'kk', 'warn', 'muede', 'buch', 'frag', 'gef', 'gew', 'supp', 'notiz'].forEach(k => delete S.tage[heute][k]);
  /* Puls über den Tag für die letzten zwei Wochen, bis zur jetzigen Uhrzeit */
  for (let i = 14; i >= 0; i--) { const d = F.plus(heute, -i), t = S.tage[d]; if (!t.schlaf) continue; t.auf = um(405 + (F.wt(d) > 4 ? 65 : 0), 12, 350, 520); t.ein = t.auf - t.schlaf - (t.wach || 0); }
  for (let i = 13; i >= 0; i--) {
    const d = F.plus(heute, -i), t = S.tage[d], m = S.tage[F.plus(d, 1)] || {}, rp = t.rp || 56, E = F.einheitenAm(S, d).filter(e => e.start).map(e => { const x = new Date(e.start), a = x.getHours() * 60 + x.getMinutes(); return { ...e, a, b: a + e.min }; }), g = []; let v = rp + 5;
    for (let j = 0; j < 288; j++) { const mi = j * 5 + 2; if (!i && ts(d, 0) + mi * 6e4 > F.jetzt()) break;
      const ruht = mi < (t.auf || 400) || (typeof m.ein === 'number' && m.ein < 0 ? mi > 1440 + m.ein : mi > 1365), e = E.find(x => mi >= x.a && mi < x.b), nach = E.filter(x => mi >= x.b).reduce((s, x) => s + 24 * Math.exp(-(mi - x.b) / 28), 0);
      v += ((e ? { kraft: 116 + 9 * Math.sin(mi), schwimmen: 131, hockey: 147, gehen: 96 }[e.art] || 128 : ruht ? rp + 2 + 3 * Math.sin(mi / 57) + (mi < 90 ? 5 : 0) : rp + 22 + 7 * Math.sin((mi - 400) / 93) + 5 * Math.sin(mi / 31) + nach) - v) * .5 + norm() * (ruht ? 1.1 : 3); g[j] = e && e.kurve ? 0 : F.klemm(v, rp - 2, 190); }
    S.kurven[d] = { g: F.kurveZu(g), z: 1 };
  }
  (bein ? [['plank', 42, 74], ['plank', 9, 90], ['hipthrust', 40, 60], ['hipthrust', 8, 70], ['sprung', 86, 168], ['sprung', 44, 173], ['rad20', 86, 8.2], ['rad20', 44, 8.7]] : [['sprint20', 86, 3.62], ['sprint20', 44, 3.49], ['sprung', 86, 181], ['sprung', 44, 185], ['yoyo', 86, 1120], ['yoyo', 44, 1280]]).forEach(([art, i, v], j) => { S.tests['t' + j] = { art, v, d: F.plus(heute, -i), z: 1 }; });
  return S;
};
})();
