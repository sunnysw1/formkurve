/* Pause von bis (krank, verletzt, Urlaub, Skikurs, Prüfungen), der Weg zurück in Stufen
   und die Wochenstufe, die der Trainer vorgibt. Rechnet nur, läuft ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* voll = der Plan setzt aus, sonst wird er nur kleiner. offen = das Ende darf fehlen. */
F.PAUSEN = {
  krank: { n: 'Krank', voll: 1, offen: 1, t: 'Schlaf, trink und werd gesund. Training läuft dir nicht weg.' },
  verletzt: { n: 'Verletzt', voll: 1, offen: 1, t: 'Wann es weitergeht, sagt dir dein Physiotherapeut oder dein Arzt.' },
  urlaub: { n: 'Urlaub', voll: 1, t: 'Genieß die freie Zeit. Wer Lust hat, bewegt sich.' },
  ski: { n: 'Skikurs', voll: 1, t: 'Skifahren ist dein Training. Der Plan wartet.' },
  schule: { n: 'Prüfungen', voll: 0, t: 'Der Plan wird kleiner: weniger Einheiten, höchstens 45 Minuten.' }
};
const LANG = 1000;
F.pausenListe = S => Object.entries(S.pausen || {}).filter(([, p]) => !p.weg && F.PAUSEN[p.art] && F.gueltig(p.von || '') && (!p.bis || (F.gueltig(p.bis) && p.bis >= p.von))).map(([id, p]) => ({ id, ...p, voll: !!F.PAUSEN[p.art].voll })).sort((a, b) => a.von < b.von ? -1 : a.von > b.von ? 1 : 0);
/* Ohne Ende gilt die Pause bis heute und wächst jeden Tag mit, bis sie „Wieder fit“ tippt */
const ende = p => p.bis || (p.von > F.heute() ? p.von : F.heute());
F.pausenEnde = ende;
F.pauseAm = (S, d) => { const L = F.pausenListe(S).filter(p => p.von <= d && d <= ende(p)); return L.find(p => p.voll) || L[0] || null; };
F.vollePause = (S, d) => { const p = F.pauseAm(S, d); return p && p.voll ? p : null; };
F.pausenTage = p => F.abstand(p.von, ende(p)) + 1;

/* ---------- Der Weg zurück ----------
   Krank: erst 10 bis 20 Minuten zur Probe, dann ein Tag nachspüren (IOC, Schwellnus 2022).
   Ab zwei Wochen: die erste Woche rund halb so viel, die zweite rund ein Drittel weniger;
   nach mehr als vier Wochen in vier Schritten (CSCCa und NSCA, Caterisano 2019). */
F.stufenplan = (art, L, trainiert) => {
  const s = (n, f, t, o = {}) => ({ n, f, t, ...o }), PROBE = [s(1, 0, 'Zur Probe 10 bis 20 Minuten ganz locker.', { probe: 1, kurz: 'Probe' }), s(1, 0, 'Heute kein Training. Geht es dir weiter gut, geht es morgen los.', { frei: 1, kurz: 'Nachspüren' })];
  const HALB = s(7, .5, 'Alles locker, rund halb so lang wie vorher.', { ruhig: 1, kurz: 'Halb so viel' }), DRITTEL = s(7, .7, 'Rund ein Drittel kürzer, noch ohne Tempo.', { ruhig: 1, kurz: 'Zwei Drittel' }), WEITER = [s(7, .8, 'Ein Fünftel kürzer, noch ohne Tempo.', { ruhig: 1, kurz: 'Vier Fünftel' }), s(7, .9, 'Fast wie vorher, Tempo kommt dazu.', { kurz: 'Fast alles' })];
  if (art === 'schule') return []; if (art === 'ski') return L >= 3 ? [s(2, .6, 'Zwei Tage locker, höchstens 30 Minuten. Die Beine sind vom Skifahren müde.', { ruhig: 1, max: 30, kurz: 'Locker' })] : [];
  const lang = L >= 28 ? [HALB, DRITTEL, ...WEITER] : [HALB, DRITTEL];
  if (art === 'krank') return L < 2 ? [] : [...PROBE, ...(L < 7 ? [s(3, .7, 'Drei Tage locker und etwas kürzer.', { ruhig: 1, kurz: 'Locker' })] : L < 14 ? [s(5, .6, 'Fünf Tage locker, deutlich kürzer.', { ruhig: 1, kurz: 'Kürzer' }), s(7, .8, 'Noch etwas kürzer, ohne Tempo.', { ruhig: 1, kurz: 'Fast alles' })] : lang)];
  if (trainiert) return L < 14 ? [] : [s(4, .75, 'Vier Tage locker und etwas kürzer.', { ruhig: 1, kurz: 'Locker' })];
  const vorn = art === 'verletzt' && L >= 5 ? PROBE : []; return L < 5 ? [] : L < 14 ? [...vorn, s(4, .75, 'Vier Tage locker und etwas kürzer.', { ruhig: 1, kurz: 'Locker' })] : [...vorn, ...lang];
};
/* zwei Pausen kurz hintereinander zählen als eine */
const zusammen = (L, p) => { let von = p.von, art = p.art; for (let n = 0; n < 9; n++) { const q = L.find(x => x.voll && x.id !== p.id && x.von < von && F.abstand(ende(x), von) <= 3); if (!q) break; von = q.von; if (q.art === 'krank' || q.art === 'verletzt') art = art === 'ski' || art === 'urlaub' ? q.art : art; } return { von, art }; };
/* Rückkehr nach der letzten vollen Pause vor dem Tag d: Stufen mit Datum, oder null, wenn alles wieder läuft */
F.rueckkehr = (S, d) => {
  const L = F.pausenListe(S), p = L.filter(x => x.voll && ende(x) < d).pop(); if (!p || F.abstand(ende(p), d) > 40) return null;
  const z = zusammen(L, p), bis = ende(p), n = F.abstand(z.von, bis) + 1; let da = 0; F.alleEinheiten(S).forEach(e => { if (e.d >= z.von && e.d <= bis && F.zaehltE(e)) da++; });
  const trainiert = z.art !== 'krank' && z.art !== 'ski' && da >= n / 7 * (S.profil.tage || 6) * .5; let ab = F.plus(bis, 1); const st = F.stufenplan(z.art, n, trainiert).map((s, i, a) => { const r = { ...s, i, von: ab, bis: F.plus(ab, s.n - 1), alle: a.length }; ab = F.plus(r.bis, 1); return r; });
  return st.length ? { art: z.art, tage: n, start: F.plus(bis, 1), stufen: st, normal: ab, offen: !p.bis } : null;
};
/* Stufe an einem Tag; in Prüfungszeiten eine eigene, kleinere */
F.stufeAm = (S, d) => { if (F.vollePause(S, d)) return null; const p = F.pauseAm(S, d); const r = F.rueckkehr(S, d), s = r && r.stufen.find(x => x.von <= d && d <= x.bis); if (s) return s; return p ? { f: .7, max: 45, schule: 1 } : null; };
/* so viele Stufen des Plans geht es nach einer langen Pause zurück */
F.zurueck = (S, mo) => { let m = 0; F.pausenListe(S).forEach(p => { const t = F.plus(ende(p), 1); if (!p.voll || p.art === 'ski' || F.montag(t) !== mo) return; const r = F.rueckkehr(S, t); if (r) m = Math.max(m, r.tage >= 28 ? 2 : r.tage >= 14 ? 1 : 0); }); return m; };
/* was in einer Woche los ist: volle Pausentage, Tage in Stufen, Prüfungstage */
F.wocheLage = (S, mo) => { if (!S.pausen || !Object.keys(S.pausen).length) return { voll: 0, stufe: 0, schule: 0, tage: [] }; const T = Array.from({ length: 7 }, (_, i) => { const d = F.plus(mo, i), v = F.vollePause(S, d); return { d, p: v, s: v ? null : F.stufeAm(S, d) }; }); return { voll: T.filter(t => t.p).length, stufe: T.filter(t => t.s && !t.s.schule).length, schule: T.filter(t => t.s && t.s.schule).length, tage: T }; };
/* Kennzeichen für den gespeicherten Wochenplan: ändert sich etwas davon, wird ab heute neu geplant */
F.pausenSig = (S, mo) => { const L = F.wocheLage(S, mo), q = (S.stufen || {})[mo]; return L.tage.map(t => t.p ? 'p' + t.p.art[0] : t.s ? 's' + (t.s.schule ? 'x' : t.s.i) + t.s.f : '-').join('') + F.zurueck(S, mo) + (q && !q.weg ? q.s : ''); };

/* ---------- Eine Einheit passend zur Stufe ---------- */
const SANFT = { lauf_lang: 'lauf', lauf_fahrt: 'lauf', lauf_tempo: 'lauf', lauf_lint: 'lauf', lauf_int: 'lauf', lauf_huegel: 'lauf', sprint: 'lauf', rad_tempo: 'rad_grund', rad_int: 'rad_grund', koppel: 'rad_grund', rad_lang: 'rad_grund', schwimm_tempo: 'schwimm', schwimm_lang: 'schwimm', haupt: 'erhalt', zusatz: 'erhalt', athletik: 'aktiv' }, KURZ = { rad_lang: 'rad_grund', schwimm_lang: 'schwimm' };
F.passendZurStufe = (e, s) => {
  let [k, m, x] = e; if (!s || ['ruhe', 'gehen', 'gehzug', 'laufstufe', 'rennen', 'aktiv', 'entlastet'].includes(k)) return e;
  if (s.ruhig && SANFT[k]) { k = SANFT[k]; if (k === 'erhalt' || k === 'aktiv') return [k, k === 'aktiv' ? 15 : 33, {}]; }
  if (F.TYP[k].art === 'kraft') return s.schule && k !== 'erhalt' ? ['erhalt', 33, {}] : [k, m, x || {}];
  if (F.REIHEN[k] || k === 'rad_int') return [k, m, x]; const lauf = F.TYP[k].art === 'laufen', v = Math.min(m * s.f, s.max || LANG, s.ruhig ? 60 : LANG); if (s.schule && KURZ[k]) k = KURZ[k]; if (s.ruhig && k === 'rad_grund' && v < 32) k = 'rad_locker'; return [k, Math.max(lauf ? 12 : 20, lauf ? Math.floor(v) : Math.round(v / 5) * 5), s.ruhig ? {} : k === 'koppel' && x.lauf ? { ...x, lauf: Math.max(8, Math.round(x.lauf * s.f)) } : x || {}];
};
/* Wochenplan nach der Pause: Probe, Nachspüren, dann kürzer */
F.einstieg = (S, mo, p, ab = 0) => p.map((e, i) => {
  if (i < ab) return e; const d = F.plus(mo, i), s = F.stufeAm(S, d), x = e[2] || {}; if (!s || e[0] === 'rennen' || x.spiel || x.hockey || x.zu || x.pause) return e;
  /* Hockey am selben Tag: Dann ist das Hockey die Probe, und am Anfang kommt nichts dazu */
  const hockey = F.termineAm(S, d).some(t => t.lauf); if (s.frei) return ['ruhe', 0, { nach: 1 }]; if (hockey && (s.probe || (s.ruhig && s.f < .75))) return ['ruhe', 0, { hockey: 1 }];
  if (s.probe) return ['rad_locker', 20, { probe: 1 }]; return F.passendZurStufe(e, s);
});

/* ---------- Eintragen ---------- */
F.pauseSetzen = (S, id, p) => { S.pausen = S.pausen || {}; S.pausen[id] = { art: p.art, von: p.von, bis: p.bis || '', z: F.jetzt(), ...(p.tr ? { tr: 1 } : {}) }; return S.pausen[id]; };
/* Pause endet: heute ist der erste Tag danach. War sie erst ab heute, fällt sie ganz weg. */
F.pauseBeenden = (S, id) => { const p = (S.pausen || {})[id], g = F.plus(F.heute(), -1); if (!p) return; S.pausen[id] = p.von > g ? { weg: 1, z: F.jetzt() } : { ...p, bis: g, z: F.jetzt() }; };
F.PAUSENTEXT = (art, bis) => F.PAUSEN[art].n + (bis ? ' bis ' + F.dkurz(bis) : '');
/* Der Weg zurück in Worten: für die Vorschau beim Eintragen, die Zeitleiste und den Trainer.
   Ohne Ende wird ab dem Tag gezählt, an dem es weitergeht: tag 1 ist der erste Tag danach.
   Gerechnet wird dann mit mindestens vier Tagen, bei einer Verletzung mit einer Woche. */
F.wegZurueck = (S, p) => {
  const P = F.PAUSEN[p.art], heute = F.heute(), offen = !p.bis, mind = F.plus(p.von, p.art === 'verletzt' ? 6 : 3), bis = p.bis || (mind > heute ? mind : heute), start = F.plus(bis, 1);
  if (!P.voll) return [{ von: p.von, bis, t: 'Kleiner Plan', x: 'Höchstens 4 Einheiten in der Woche, keine länger als 45 Minuten.' }, { von: start, t: 'Wie gewohnt', x: '' }];
  const T = { ...S, pausen: { ...Object.fromEntries(Object.entries(S.pausen || {}).filter(([id]) => id !== p.id)), neu: { art: p.art, von: p.von, bis, z: 1 } } }, r = F.rueckkehr(T, start), zahl = d => F.abstand(start, d) + 1;
  return [{ von: p.von, bis: offen ? '' : bis, t: P.n, x: 'Der Plan setzt aus.', pause: 1 }, ...(r ? r.stufen.map(s => ({ von: s.von, bis: s.bis, t: s.kurz, x: s.t, tag: zahl(s.von), tagBis: zahl(s.bis) })) : []), { von: r ? r.normal : start, t: 'Wie gewohnt', x: r && r.tage >= 14 ? 'Ab hier wächst der Umfang wieder Woche für Woche.' : '', tag: zahl(r ? r.normal : start) }];
};
F.vonBis = (a, b) => !b ? 'Ab ' + F.dmittel(a) : a === b ? F.WK[F.wt(a)] + ', ' + F.dmittel(a) : (a.slice(0, 7) === b.slice(0, 7) ? F.datum(a).getDate() + '.' : F.dmittel(a)) + ' bis ' + F.dmittel(b);
/* letzte volle Pause, die schon vorbei ist */
F.letztePause = S => F.pausenListe(S).filter(p => p.voll && ende(p) < F.heute()).pop() || null;
/* doch noch nicht fit: Die Pause geht weiter, ohne Ende. Nach Urlaub oder Skikurs beginnt eine neue. */
F.pauseWeiter = S => { const p = F.letztePause(S), h = F.heute(); if (p && F.PAUSEN[p.art].offen && F.abstand(ende(p), h) <= 40) { const { ok, ...q } = S.pausen[p.id]; S.pausen[p.id] = { ...q, bis: '', z: F.jetzt() }; return p.id; } const id = F.id(); F.pauseSetzen(S, id, { art: 'krank', von: h, bis: '' }); return id; };
/* Wochenstufe vom Trainer: leichter, wie geplant oder schwerer */
F.WSTUFE = { leicht: 'Leichter', normal: 'Wie geplant', schwer: 'Schwerer' };
F.wochenstufe = (S, mo) => { const q = (S.stufen || {})[mo]; return q && !q.weg && F.WSTUFE[q.s] ? q : null; };
})();
