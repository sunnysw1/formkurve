/* Wochenbericht für den Trainer: Was lief, was ausfiel, wie es dem Körper ging, was zu entscheiden ist.
   Rechnet nur, läuft ohne Browser. Jede Sportlerin wird nur mit ihrem eigenen Normalwert verglichen. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
/* ab wann ein Unterschied zählt; darunter heißt es „wie sonst“ */
const GRENZE = { schlaf: () => 25, sp: () => 6, rp: () => 3, hfv: v => Math.max(4, v * .08) };
/* Sonntag ab Mittag die laufende Woche, sonst die letzte volle */
F.berichtswoche = () => { const h = F.heute(), mo = F.montag(h); return F.wt(h) === 6 && new Date(F.jetzt()).getHours() >= 12 ? mo : F.plus(mo, -7); };
F.wochenbericht = (S, mo) => {
  const heute = F.heute(), so = F.plus(mo, 6), T = Array.from({ length: 7 }, (_, i) => F.plus(mo, i)), W = F.woche(S, mo), gemacht = [], extra = [], fehlt = [], offen = [], ampel = { gruen: 0, gelb: 0, rot: 0 }, KV = F.koerperVerlauf(S, mo, so < heute ? so : heute), weh = Math.max(0, ...KV.tage.map(t => t.s)), wehTage = KV.tage.length; let kater = 0; const warn = [];
  T.forEach((d, i) => {
    const u = W.tage[i].u, E = W.tage[i].e, da = E.filter(F.zaehltE), t = S.tage[d] || {}, w = (S.tausch || {})[d], tr = w && !w.weg && w.tr; E.forEach(e => (F.zaehltE(e) ? gemacht : e.art === 'gehen' ? [] : extra).push({ d, id: e.id, n: e.n, art: e.art, min: e.min || 0, km: e.km, rpe: e.rpe }));
    if (!da.length && u && !F.vollePause(S, d)) { if (u.frei === 'nicht' && !tr) { const O = F.optionen(S, d), k = O.a[0]; if (d <= heute && k !== 'ruhe' && k !== 'gehen') fehlt.push({ d, n: F.TYP[k].n, art: F.TYP[k].art, wahl: 1 }); } else if (u.zaehlt) (d < heute ? fehlt : offen).push({ d, n: u.n, art: u.art, min: u.min }); }
    if (d > heute) return; const f = F.ampel(S, d).f; if (f) ampel[f]++; kater = Math.max(kater, t.kater || 0); warn.push(...(t.warn || []));
  });
  const geplant = gemacht.length + fehlt.length + offen.length, laeuft = heute <= so;
  /* Erholung: Schnitt der Woche gegen den eigenen Schnitt der vier Wochen davor */
  const erholung = ['schlaf', 'sp', 'rp', 'hfv'].map(k => { const w = d => F.wert(S, k, d), a = T.filter(d => d <= heute).map(w).filter(v => v !== null), b = Array.from({ length: 28 }, (_, i) => w(F.plus(mo, -1 - i))).filter(v => v !== null); if (a.length < 3) return null; const v = F.mittel(a), n = b.length >= 7 ? F.mittel(b) : null, df = n === null ? null : v - n, anders = df !== null && Math.abs(df) >= GRENZE[k](n); return { k, v, n, df, anders, schlecht: anders && (k === 'rp' ? df > 0 : df < 0), tage: a.length }; }).filter(Boolean);
  const tests = Object.values(S.tests || {}).filter(t => !t.weg && F.TEST && F.TEST[t.art] && t.d >= mo && t.d <= so).map(t => ({ ...t, ...F.testVergleich(S, t.art, t.v, t.d) }));
  const gef = T.map(d => (S.tage[d] || {}).gef).filter(Boolean), daten = T.filter(d => d <= heute && (S.tage[d] || {}).check).length;
  const nm = F.plus(mo, 7), w2 = F.planwoche(S, nm), N = w2 >= 1 ? F.woche(S, nm) : null, term = N ? Array.from({ length: 7 }, (_, i) => F.plus(nm, i)).flatMap(d => F.termineAm(S, d).filter(t => t.a).map(t => ({ d, n: t.n, spiel: !!t.spiel, uhr: t.uhr || '', a: t.a }))) : [], lage = F.wocheLage(S, nm), pause = lage.voll ? (lage.tage.find(t => t.p) || {}).p : null;
  const naechste = N ? { mo: nm, n: N.soll.n, min: N.soll.min, wi: F.wi(S, w2), spiele: term.filter(t => t.spiel), hockey: term.filter(t => t.a === 'hockey' && !t.spiel).length, pause: pause ? { art: pause.art, tage: lage.voll } : null, stufe: lage.stufe, schule: lage.schule } : null;
  const urteil = w2 >= 1 && geplant ? F.wochenurteil(S, mo, W.soll) : null, B = { mo, so, laeuft, geplant, gemacht, extra, fehlt, offen, min: gemacht.reduce((a, e) => a + e.min, 0), sollMin: W.soll.min, extraMin: extra.reduce((a, e) => a + e.min, 0), last: W.ist.last, ampel, weh, wehTage, kater, warn: [...new Set(warn)], orte: [...KV.stellen, ...KV.ohne].map(x => ({ ort: x.n, tage: x.tage, max: x.max, letzte: x.letzte })).sort((a, b) => b.tage * b.max - a.tage * a.max), erholung, gef: gef.length >= 3 ? F.mittel(gef) : null, daten, naechste, urteil, pause: F.wocheLage(S, mo).voll, tests, schlenz: F.schlenzBilanz ? F.schlenzBilanz(S, mo) : null };
  return { ...B, ...rat(B) };
};
/* Vorschläge in einem Satz, das Wichtigste zuerst. Entscheiden tut der Trainer. */
const WARN = { krank: 'Infekt oder Fieber', stechend: 'Stechender oder stärker werdender Schmerz', hinken: 'Hinken', schwindel: 'Schwindel' };
const rat = B => {
  const L = [], n = B.gemacht.length, sag = (f, t) => L.push({ f, t }), tage = k => k + (k === 1 ? ' Tag' : ' Tagen'); let stufe = 'normal';
  const ernst = B.warn.filter(w => w !== 'krank'); if (ernst.length) { sag('rot', ernst.map(w => WARN[w]).join(' und ') + ' eingetragen. Frag nach. Bleibt es, gehört es ärztlich abgeklärt.'); stufe = 'leicht'; }
  if (B.weh >= 3) { sag('rot', `Schmerz bis ${B.weh} von 10${B.orte[0] && B.orte[0].ort !== 'Ohne Ort' && B.orte[0].ort !== 'Anderswo' ? ' (' + B.orte[0].ort + ')' : ''}, an ${tage(B.wehTage)}. Sprich mit ihr und nimm Stoß heraus.`); stufe = 'leicht'; }
  else if (B.wehTage >= 3) { sag('gelb', `An ${tage(B.wehTage)} leichter Schmerz${B.orte[0] && B.orte[0].ort !== 'Ohne Ort' ? ' (' + B.orte[0].ort + ')' : ''}. Behalte es im Blick.`); stufe = 'leicht'; }
  if (B.warn.includes('krank')) sag('gelb', 'Sie war krank oder angeschlagen. Trag eine Pause ein, dann geht es in Schritten zurück.');
  const nicht = B.ampel.gelb + B.ampel.rot; if (nicht >= 3) { sag('gelb', `Die Ampel war an ${tage(nicht)} nicht grün. Eine leichtere Woche hilft.`); stufe = 'leicht'; }
  const sch = B.erholung.filter(e => e.schlecht); if (sch.length >= 2) { sag('gelb', 'Schlaf und Puls liegen schlechter als bei ihr üblich. Frag, was gerade los ist.'); if (stufe === 'normal' && nicht >= 2) stufe = 'leicht'; }
  if (B.tests.length) sag(B.tests.some(t => t.stand === 'besser') && !B.tests.some(t => t.stand === 'schlechter') ? 'gruen' : '', 'Testtag: ' + B.tests.map(t => F.TEST[t.art].kurz + ' ' + F.testWert(t.art, t.v) + ({ besser: ', besser', gleich: ', wie zuletzt', schlechter: ', schwächer', erst: '' })[t.stand]).join('; ') + '.');
  if (B.schlenz) { const s = B.schlenz, zu = s.e.filter(e => e.schmerz >= 3)[0]; if (zu) sag('gelb', `Beim Schlenzen Schmerz bis ${zu.schmerz} von 10. Lass sie erst wieder ohne Ball üben.`); if (s.n > 2) sag('gelb', `${s.n}× Schlenztechnik in einer Woche. Zweimal genügt, das schont Hüfte und Rücken.`); }
  if (B.pause >= 3) sag('', 'Es war Pause. Danach geht es in Schritten zurück.');
  else if (!B.gemacht.length && !B.daten && !B.extra.length) sag('gelb', 'Kaum Einträge. Frag kurz nach, wie die Woche war.');
  else if (B.fehlt.length >= 3 || (B.geplant && !B.laeuft && n / B.geplant < .5)) sag('gelb', `${n} von ${B.geplant} Einheiten. Frag, ob der Plan gerade zu viel ist. Nachholen muss sie nichts.`);
  if (!L.some(x => x.f && x.f !== 'gruen') && B.geplant && !B.offen.length && !B.fehlt.length) sag('gruen', 'Alles geschafft, ohne Schmerzen und gut erholt. So weitermachen.');
  return { rat: L, stufe };
};
/* der ganze Bericht als Text, zum Weitergeben. Enthält nur diese eine Sportlerin. */
F.berichtText = (S, B) => {
  const L = [], d = x => F.WK[F.wt(x)], z = F.z; L.push(`Woche vom ${F.dmittel(B.mo)} bis ${F.dmittel(B.so)}${S.profil.name ? ', ' + S.profil.name : ''}`, '');
  L.push(`Training: ${B.gemacht.length} von ${B.geplant} Einheiten, ${F.dauer(B.min)}${B.extraMin ? ', dazu ' + F.dauer(B.extraMin) + ' Hockey und anderes' : ''}`); B.gemacht.forEach(e => L.push(`${d(e.d)}: ${e.n}, ${F.dauer(e.min)}${e.rpe ? ', Anstrengung ' + e.rpe : ''}`)); if (B.fehlt.length) L.push('Ausgefallen: ' + B.fehlt.map(e => d(e.d) + ' ' + e.n).join(', '));
  if (B.schlenz && (B.schlenz.n || B.schlenz.soll)) L.push(F.schlenzSatz(S, B.schlenz));
  L.push('', B.weh ? `Schmerz: bis ${B.weh} von 10${B.orte.length ? ' (' + B.orte.map(o => o.ort).join(', ') + ')' : ''}` : 'Schmerz: keiner eingetragen'); const E = { schlaf: 'Schlaf', sp: 'Schlafpunkte', rp: 'Ruhepuls', hfv: 'HFV' }; B.erholung.forEach(e => L.push(`${E[e.k]}: ${e.k === 'schlaf' ? F.dauer(Math.round(e.v)) : z(e.v)}${e.n === null ? '' : e.anders ? (e.df > 0 ? ', höher als sonst' : ', niedriger als sonst') : ', wie sonst'}`));
  if (B.naechste) L.push('', `Nächste Woche: ${B.naechste.n} Einheiten, ${F.dauer(B.naechste.min)}${B.naechste.spiele.length ? ', Spiel am ' + B.naechste.spiele.map(s => d(s.d)).join(' und ') : ''}`); return L.join('\n');
};
})();
