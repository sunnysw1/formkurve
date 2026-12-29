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
F.STUFEN = [[8, .5, 1.5], [8, .75, 1.25], [8, 1, 1], [7, 1.5, 1], [6, 2, 1], [5, 3, 1], [4, 4, 1], [3, 6, 1], [2, 9, 1], [1, 12, 0], [1, 15, 0], [1, 18, 0], [1, 20, 0], [1, 25, 0], [1, 30, 0]];

/* ---------- Einheiten: Name, Art, Zone, geplante Anstrengung, erlaubte Ampelfarben, Phasen ---------- */
F.TYP = {
  schwimm: { art: 'schwimmen', n: 'Schwimmen locker', zone: 1, rpe: 3, amp: 'gruen gelb', ph: 'A B C', zweck: 'Ausdauer ohne Stoß auf Beine und Gelenke.' },
  schwimm_technik: { art: 'schwimmen', n: 'Schwimmen Technik', zone: 1, rpe: 3, amp: 'gruen gelb', ph: 'A B C', zweck: 'Ein sauberer Zug spart Kraft. Das bringt dir im Wasser am meisten.' },
  schwimm_lang: { art: 'schwimmen', n: 'Schwimmen Ausdauer', zone: 2, rpe: 4, amp: 'gruen', ph: 'A B C', zweck: 'Gleichmäßig länger schwimmen, ohne außer Atem zu kommen.' },
  rad_locker: { art: 'rad', n: 'Rennrad locker', zone: 1, rpe: 2, amp: 'gruen gelb', ph: 'A B C', zweck: 'Durchblutung und Erholung. Du steigst frischer ab, als du aufgestiegen bist.' },
  rad_grund: { art: 'rad', n: 'Rennrad Grundlage', zone: 2, rpe: 3, amp: 'gruen gelb', ph: 'A B C', zweck: 'Die wichtigste Einheit für deine Grundlagenausdauer.' },
  rad_tempo: { art: 'rad', n: 'Rennrad Tempo', zone: 3, rpe: 5, amp: 'gruen', ph: 'B C', zweck: 'Zügig am Stück, damit du im Spiel länger ein hohes Tempo hältst. Kein Intervall.' },
  rad_lang: { art: 'rad', n: 'Rennrad lang', zone: 2, rpe: 4, amp: 'gruen gelb', ph: 'B C', zweck: 'Lange locker unterwegs sein. Das macht dich ausdauernd fürs große Feld.' },
  lauf: { art: 'laufen', n: 'Lockerer Lauf', zone: 2, rpe: 4, amp: 'gruen gelb', ph: 'A B C', zweck: 'Laufen ist die Bewegung auf dem Feld. Locker gelaufen baut sie dich auf.' },
  lauf_lang: { art: 'laufen', n: 'Langer Lauf', zone: 2, rpe: 4, amp: 'gruen', ph: 'B C', zweck: 'Dein längster Lauf der Woche, immer noch locker.' },
  lauf_tempo: { art: 'laufen', n: 'Lauf mit Tempo', zone: 3, rpe: 5, amp: 'gruen', ph: 'C', zweck: 'Zügig am Stück laufen, kontrolliert und ohne Sprint. Kein Intervall.' },
  laufstufe: { art: 'laufen', n: 'Geh-Lauf-Stufe', zone: 2, rpe: 3, amp: 'gruen', ph: 'A B C', zweck: 'Die Beine langsam wieder ans Laufen gewöhnen. Die Gehpausen entlasten die Schienbeine.' },
  koppel: { art: 'rad', n: 'Rad und Lauf', zone: 2, rpe: 5, amp: 'gruen', ph: 'A B C', zweck: 'Erst Rennrad, dann sofort loslaufen. So gewöhnen sich deine Beine an den Wechsel.' },
  gehzug: { art: 'gehen', n: 'Zügiges Gehen', zone: 1, rpe: 3, amp: 'gruen gelb', ph: 'A B C', zaehlt: 1, zweck: 'Zügig gehen bereitet Schienbein und Fuß aufs Laufen vor. Es zählt nur, wenn es schmerzfrei ist.' },
  rennen: { art: 'laufen', n: 'Renntag', rpe: 8, amp: 'gruen gelb', ph: 'C', zaehlt: 1, zweck: 'Heute zeigst du, was du kannst. Ruhig anfangen, stark aufhören.' },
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
  koppel: { alle: ['Laufschuhe und Getränk vorher bereitlegen.', 'Nur draußen, immer mit Helm und Licht. Glatt, nass oder dunkel? Dann nur laufen oder schwimmen.', 'Der erste Kilometer nach dem Rad fühlt sich komisch an. Lauf ihn bewusst langsam.'], bein: ['Flache Pedale, Mittelfuß drauf, Ferse tief.'], schulter: ['Oben am Lenker greifen, Ellbogen locker. Nicht auf den rechten Arm stützen.'] },
  gehzug: { alle: ['Schmerzfrei zählt. Schmerz im Schienbein oder Fuß? Dann langsamer werden und heimgehen.', 'Dreimal 30 Minuten zügig und ohne Schmerz sind die Eintrittskarte fürs Laufen.'], bein: ['Bequeme Schuhe, flacher, weicher Weg.'], schulter: [] },
  rennen: { alle: ['Nichts Neues am Renntag: gleiche Schuhe, gleiches Frühstück wie im Training.', 'Zwei bis drei Stunden vorher essen, vor allem Kohlenhydrate.', 'Beim Wechsel ruhig bleiben: Helm auf und zu, erst dann das Rad nehmen.'], bein: [], schulter: ['Zieht die rechte Schulter, wechsle auf Brust und schwimm ruhig weiter.'] },
  gehen: { alle: ['Gemütlich, gern mit Freundinnen oder Musik.'], bein: ['Bequeme Schuhe, flacher Weg.'], schulter: [] },
  ruhe: { alle: ['Genug essen und trinken.', 'Früh ins Bett. 8 bis 10 Stunden Schlaf sind ideal.'], bein: [], schulter: [] }
};
F.stufeText = i => { const [r, l, g] = F.STUFEN[i]; return r > 1 ? r + ' × ' + F.z(l, l % 1 ? 1 : 0) + ' min laufen, ' + F.z(g, g % 1 ? 1 : 0) + ' min gehen' : l + ' min am Stück laufen'; };
F.bloecke = (k, m, x = {}, plan = 'bein') => {
  switch (k) {
    case 'schwimm': { const q = F.schwimmsatz(k, m, x, plan); return [B('Einschwimmen', q.ein, 1, q.t1), B('Hauptteil', q.haupt, m > 32 ? 2 : 1, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'schwimm_technik': { const q = F.schwimmsatz(k, m, x, plan); return [B('Einschwimmen', q.ein, 1, q.t1), B('Technik', q.mitte, 1, q.t2), B('Locker', q.haupt, 1, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'schwimm_lang': { const q = F.schwimmsatz(k, m, x, plan); return [B('Einschwimmen', q.ein, 1, q.t1), B('Hauptteil', q.haupt, 2, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'koppel': { const la = x.lauf || 10, r = m - la, t = x.tempo && r >= x.tempo + 15 ? x.tempo : 0, vorn = Math.max(5, Math.min(10, Math.round((r - t) * .3))), o = [B('Einrollen', vorn, 1, 'Leichter Gang.')]; if (t) o.push(B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert, 85 bis 95 Umdrehungen. Kein Sprint.')); o.push(B('Gleichmäßig fahren', r - vorn - t, 2, '80 bis 90 Umdrehungen. Am Ende einen Gang leichter.')); o.push({ ...B('Laufen', la, 2, 'Schuhe wechseln und gleich los, bewusst langsam. Die Beine fühlen sich am Anfang schwer an, das ist normal.'), sp: 'laufen' }); return o; }
    case 'gehzug': return [B('Locker losgehen', 5, 1), B('Zügig gehen', Math.max(10, m - 10), 1, 'So schnell, dass du noch gut reden kannst. Ganzer Fuß am Boden.'), B('Ausgehen', 5, 1)];
    case 'rennen': { const D = x.D || F.DISTANZ.sprint, a = m / D.dauer, sw = Math.round(D.dauer * .19 * a), l = Math.round(D.dauer * .33 * a); return [{ ...B('Schwimmen', sw, 3, F.z(D.s) + ' m. Ruhig losschwimmen, seitlich einsortieren.'), sp: 'schwimmen' }, { ...B('Rennrad', m - sw - l, 3, D.r + ' km. Gleichmäßig, die letzten Minuten leichter treten.'), sp: 'rad' }, { ...B('Laufen', l, 3, F.z(D.l, D.l % 1 ? 1 : 0) + ' km. Den ersten Kilometer bewusst langsam.'), sp: 'laufen' }]; }
    case 'rad_locker': return [B('Einrollen', 5, 1), B('Locker fahren', m - 10, 1, 'Leichter Gang, die Beine drehen fast von allein.'), B('Ausrollen', 5, 1)];
    case 'rad_grund': if (x.test && m >= 40) return [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Formtest', 20, 2, 'Immer dieselbe Strecke, immer derselbe Puls in Zone 2. Merk dir die Kilometer.'), B('Locker weiter', m - 35, 2, 'Gleichmäßig treten.'), B('Ausrollen', 5, 1)];
      return m < 25 ? [B('Einrollen', 5, 1), B('Gleichmäßig fahren', m - 10, 2, 'Leichter Gang, 80 bis 90 Umdrehungen. Du kannst in ganzen Sätzen reden.'), B('Ausrollen', 5, 1)] : [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Gleichmäßig fahren', m - 15, 2, 'Leichter Gang, 80 bis 90 Umdrehungen. Du kannst in ganzen Sätzen reden.'), B('Ausrollen', 5, 1)];
    case 'rad_lang': return [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Gleichmäßig fahren', m - 15, 2, m >= 75 ? '80 bis 90 Umdrehungen. Alle 15 Minuten trinken, ab einer Stunde auch etwas essen.' : '80 bis 90 Umdrehungen. Trinken nicht vergessen.'), B('Ausrollen', 5, 1)];
    case 'rad_tempo': { const t = x.tempo || 15, r = m - t - 10, e = Math.round(r * .55); return [B('Einrollen', e, 1, 'Leichter Gang.'), B('Locker fahren', r - e, 2), B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert, 85 bis 95 Umdrehungen. Nur noch kurze Sätze möglich.'), B('Ausrollen', 10, 1, 'Beine locker drehen.')]; }
    case 'lauf': case 'lauf_lang': return [B('Loslaufen', 5, 1, 'Extra langsam.'), B('Locker laufen', m - 10, 2, 'Du kannst in ganzen Sätzen reden.'), B('Auslaufen', 5, 1, 'Noch langsamer, am Ende gehen.')];
    case 'lauf_tempo': { const t = x.tempo || 15, a = Math.ceil((m - t) / 2); return [B('Einlaufen', a, 1, 'Locker werden.'), B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert. Kein Sprint.'), B('Auslaufen', m - t - a, 1, 'Langsam ausklingen lassen.')]; }
    case 'laufstufe': { const [r, l, g] = F.STUFEN[x.stufe || 0], o = [B('Zügig gehen', 5, 1, 'Aufwärmen.')]; for (let i = 0; i < r; i++) { o.push(B('Laufen', l, 2, r > 1 ? 'Runde ' + (i + 1) + ' von ' + r : 'Locker am Stück.')); if (g && i < r - 1) o.push(B('Gehen', g, 1, 'Kurz entlasten.')); } o.push(B('Ausgehen', 5, 1)); return o; }
    case 'gehen': return [B('Spazieren', m, 1, 'Tempo nach Lust und Laune.')];
  }
  return [];
};
/* Schwimmen in Serien: aus Minuten werden Meter. tempo = Sekunden je 100 m, aus den eigenen Schwimmeinheiten oder geschätzt */
F.schwimmsatz = (k, m, x = {}, plan = 'bein') => {
  const v = F.klemm(x.v || 165, 90, 260), ein = 5, aus = 5, meter = (min, st) => Math.max(st, Math.floor(min * 60 / v * 100 / st) * st), art = plan === 'bein' ? 'Kraul mit Pull Buoy, die Beine bleiben ruhig.' : 'Kraul, dazwischen gern Brust.';
  const serie = (min, st, pause) => { const n = Math.max(2, Math.floor(min * 60 / (st / 100 * v + pause))); return { n, st, pause, m: n * st }; }, e = meter(ein, 50), a = meter(aus, 50), o = { ein, aus, t1: F.z(e) + ' m ganz ruhig, lang werden.', t4: F.z(a) + ' m locker ausklingen lassen.' };
  if (k === 'schwimm_technik') { const mitte = Math.round((m - 10) * .45), h = m - 10 - mitte, s1 = serie(mitte, 25, 20), s2 = serie(h, 50, 20); return { ...o, mitte, haupt: h, t2: `${s1.n} × 25 m, 20 s Pause. ${plan === 'bein' ? 'Nur Arme mit Pull Buoy: langer Zug, ruhiger Kopf.' : 'Langer Zug, ruhiger Kopf, rechter Arm locker nach vorn.'}`, t3: `${s2.n} × 50 m, 20 s Pause. ${art}`, kurz: `${s1.n} × 25 m, ${s2.n} × 50 m`, gesamt: e + a + s1.m + s2.m }; }
  const h = m - 10, st = k === 'schwimm_lang' ? (h >= 32 ? 200 : 100) : 50, s = serie(h, st, st > 50 ? 25 : 20); return { ...o, haupt: h, t3: `${s.n} × ${st} m, ${s.pause} s Pause. ${art}`, kurz: `${s.n} × ${st} m, ${s.pause} s Pause`, gesamt: e + a + s.m };
};
/* eigenes Tempo im Wasser, Pausen eingerechnet */
F.schwimmtempo = S => { const l = F.alleEinheiten(S).filter(e => e.art === 'schwimmen' && e.km > .1 && e.min > 5).slice(0, 5); return l.length ? Math.round(F.klemm(F.mittel(l.map(e => e.min * 60 / (e.km * 10))) * .85, 90, 260)) : null; };
F.minuten = (k, m, x) => k === 'laufstufe' ? Math.round(F.bloecke(k, 0, x).reduce((s, b) => s + b.s, 0) / 60) : m;

/* ---------- Lauf-Stufe aus den bisherigen Läufen ableiten ---------- */
F.laufstufe = (S, d) => {
  const l = Object.values(S.einheiten).filter(e => !e.weg && e.k === 'laufstufe' && typeof e.stufe === 'number' && e.d < d).sort((a, b) => a.d < b.d ? -1 : 1), N = F.STUFEN.length - 1;
  const letzte = l[l.length - 1]; if (!letzte) return { i: 0, ruhig: 0, grund: 'Du startest mit der ersten Stufe: ' + F.stufeText(0) + '.' };
  const st = Math.min(N, letzte.stufe), leise = e => { const m = S.tage[F.plus(e.d, 1)]; return (e.schmerz || 0) <= 2 && (!m || typeof m.schmerz !== 'number' || m.schmerz <= Math.min(2, e.schmerz || 0)); }, pause = F.abstand(letzte.d, d);
  if (pause > 14) { const n = Math.max(0, st - (pause > 28 ? 2 : 1)); return { i: n, ruhig: 0, grund: 'Dein letzter Lauf ist ' + pause + ' Tage her, darum fängst du etwas kleiner an.' }; }
  if ((letzte.schmerz || 0) > 2) return { i: Math.max(0, st - 1), ruhig: 0, grund: 'Beim letzten Lauf war der Schmerz über 2 von 10, darum eine Stufe zurück.' };
  if (!leise(letzte)) return { i: st, ruhig: 0, grund: 'Am Morgen danach hat es mehr gezwickt, darum bleibst du auf dieser Stufe.' };
  let r = 0, erst = letzte.d; for (let i = l.length - 1; i >= 0 && l[i].stufe === st && leise(l[i]); i--) { r++; erst = l[i].d; }
  const halt = S.steig && S.steig.lauf, zy = S.profil.stopp || (F.zyklus && F.zyklus.ausgeblieben(S, d));
  if (r >= 2 && F.abstand(erst, d) >= 6) {
    if (st >= N) return { i: N, ruhig: r, fertig: true, grund: 'Du läufst 30 Minuten am Stück. Ab jetzt geht es mit lockeren Läufen weiter.' };
    if (zy) return { i: st, ruhig: r, halt: 1, grund: S.profil.stopp ? 'Bleibt vorerst auf dieser Stufe.' : 'Deine Periode ist seit drei Monaten ausgeblieben. Lass das bitte abklären, bis dahin bleibst du auf dieser Stufe.' };
    if (halt && halt.halt === st && !halt.weg) return { i: st, ruhig: r, halt: 1, grund: 'Dein Trainer möchte, dass du noch auf dieser Stufe bleibst.' };
    return { i: st + 1, ruhig: 0, neu: 1, grund: 'Zwei ruhige Läufe hintereinander, darum geht es eine Stufe weiter.' };
  }
  return { i: st, ruhig: r, grund: r >= 2 ? 'Zwei ruhige Läufe. Die nächste Stufe kommt frühestens nach 6 Tagen auf dieser Stufe.' : 'Noch ein ruhiger Lauf auf dieser Stufe, dann geht es weiter.' };
};

/* ---------- Woche und Tag im Plan ---------- */
F.planwoche = (S, d) => Math.floor(F.abstand(S.profil.start, F.montag(d)) / 7) + 1;
/* Tage der ersten Woche, bevor es das Profil gab: Da konnte nichts ausfallen */
F.vorStart = (S, d) => !!S.profil.seit && d < S.profil.seit;
/* geplante Einheit ohne Ampel, aber mit Tausch und Status */
F.roh = (S, d) => {
  const w = F.planwoche(S, d); if (w < 1) return null; if (F.vorStart(S, d)) return { k: 'ruhe', m: 0, x: {}, w, von: null, ersatz: '', getauscht: false };
  const t = S.tausch[d], i = F.wt(d), zi = F.ziel(S) !== 'feld', P = zi ? F.zw(S, w).p : F.MUSTER[S.profil.plan][Math.min(w, F.WOCHEN) - 1]; let [k, m, x] = P[i]; x = { ...(x || {}) };
  if (t && !t.weg && F.TYP[t.k]) { k = t.k; m = t.m || m; x = { ...(t.x || {}) }; }
  const von = t && !t.weg ? P[i] : null, bein = S.profil.plan === 'bein';
  let ersatz = '';
  if (!zi && bein && !t && k === 'rad_locker' && i === 3 && S.profil.lauf && S.profil.fall === 'A') { k = 'laufstufe'; }
  if (bein && F.TYP[k].art === 'laufen' && !S.profil.lauf) { k = 'rad_locker'; m = Math.max(20, m || 25); x = {}; ersatz = 'Laufen ist noch nicht freigegeben.'; }
  if (k === 'rennen') x.D = F.distanz(S); if (F.TYP[k].art === 'schwimmen') { const v = F.schwimmtempo(S); if (v) x.v = v; }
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
  const t = S.tage[d] || {}, eigen = !ohneAmpel && a.privat && a.f === 'gelb';
  if (!ohneAmpel && k === 'laufstufe' && a.f === 'gruen' && t.schmerz > 0 && ['Schienbein', 'Fuß'].includes(t.ort)) { k = 'rad_locker'; m = 30; x = {}; geaendert = t.ort + ' heute spürbar: Rennrad statt Laufen.'; }
  else if (a.f === 'rot' && k !== 'ruhe') { geaendert = 'Ampel Rot: ' + T0.n + ' fällt aus. Nichts nachholen.'; k = 'ruhe'; m = 0; x = {}; }
  else if (a.stark && k !== 'ruhe' && k !== 'gehen') { const rad = T0.art === 'rad' && k !== 'koppel'; k = rad ? 'rad_locker' : 'gehen'; m = 25; x = {}; geaendert = 'Heute nur locker oder frei. Nichts davon musst du nachholen.'; }
  else if (a.f === 'gelb' && T0.art !== 'kraft' && k !== 'ruhe' && k !== 'gehen') {
    const alt = m, zug = x.tempo;
    if (k === 'laufstufe') { k = 'rad_locker'; m = 20; x = {}; geaendert = 'Ampel Gelb: heute locker Rad statt Laufen.'; }
    else {
      if (k === 'rad_tempo' || k === 'koppel') { k = 'rad_grund'; x = {}; } if (k === 'lauf_tempo' || k === 'lauf_lang') { k = 'lauf'; x = {}; } if (k === 'schwimm_lang') k = 'schwimm'; if (k === 'rad_grund') x = {};
      m = Math.max(T0.art === 'laufen' ? 15 : 20, rund(alt * .75)); geaendert = (eigen ? 'Heute kürzer: ' : 'Ampel Gelb: ') + m + ' statt ' + alt + ' Minuten' + (T0.zone === 3 || zug ? ', ohne Tempo' : '') + '.' + (eigen ? ' Zählt nicht für die Steigerung.' : '');
    }
  } else if (a.f === 'gelb' && T0.art === 'kraft') { const kl = F.KRAFT[S.profil.plan][k === 'erhalt' ? 'haupt' : k], kh = eigen && F.krampf(t) && kl && kl.ueb.some(e => HEBEN.includes(e.k)); if (kh) x = { ...x, ohneHeben: 1 }; geaendert = k === 'aktiv' ? 'Ampel Gelb: 10 statt 20 Wiederholungen, oder du lässt sie weg.' : eigen ? 'Beinübungen nur 1 Satz, alles 10 bis 15 % leichter' + (kh ? ', Kreuzheben getauscht' : '') + '. Zählt heute nicht für die Steigerung.' : 'Ampel Gelb: Beinübungen nur 1 Satz, alles 10 bis 15 % leichter.'; }
  return F.bau(S, k, m, x, { w: r.w, d, geaendert, ersatz: r.ersatz, getauscht: r.getauscht, ampel: a.f });
};
/* bei Krämpfen oder Rückenschmerz kein Heben aus der Hüfte */
const HEBEN = ['rdl', 'slrdl'];
F.krampf = t => (t.bw || []).some(b => b === 'k' || b === 'r');
const FREI = { spiel: ['Spieltag', 'Heute zählt nur das Spiel. Vorher gut essen, danach locker auslaufen oder gehen.'], hockey: ['Hockeytag', 'Das Hockeytraining ist heute deine Einheit. Mehr brauchst du nicht.'], zu: ['Freier Tag', 'Den Tag hast du dir frei gehalten.'] };
F.bau = (S, k, m, x = {}, mehr = {}) => {
  if (k === 'laufstufe') m = F.minuten(k, 0, x);
  const T = F.TYP[k], p = S.profil.plan, u = { k, art: T.art, n: T.n, zone: T.zone || null, rpe: T.rpe, opt: !!T.opt, zweck: T.zweck, m, x, zaehlt: !!(F.ARTEN[T.art].plan || T.zaehlt), ...mehr };
  if (k === 'ruhe') for (const f in FREI) if (x[f]) { [u.n, u.zweck] = FREI[f]; u.frei = f; }
  if (k === 'schwimm' && m > 32) u.zone = 2;
  if (k === 'laufstufe') u.n = 'Geh-Lauf-Stufe ' + ((x.stufe || 0) + 1);
  if (x.test) u.test = true;
  if (T.art === 'kraft') {
    const K = F.KRAFT[p][k === 'erhalt' ? 'haupt' : k] || F.KRAFT[p].haupt; u.kraft = K; u.reserve = K.reserve;
    u.minT = k === 'haupt' ? K.min : k === 'zusatz' ? K.min : k === 'erhalt' ? '30–35' : k === 'aktiv' ? '15' : '20–25';
    u.min = { haupt: 53, zusatz: 48, erhalt: 33, aktiv: 15, entlastet: 25 }[k]; u.ueb = F.uebungen(S, u, mehr.ampel);
    if (mehr.ampel === 'gelb' && k !== 'aktiv') { u.min = Math.round(u.min * .8); u.minT = String(u.min); }
  } else { u.bl = F.bloecke(k, m, x, p); u.min = m; u.minT = String(m); }
  if (k === 'koppel') u.minT = (m - (x.lauf || 10)) + ' + ' + (x.lauf || 10); if (k === 'rennen') { u.n = x.D ? 'Renntag: ' + x.D.n : 'Renntag'; u.rennen = true; }
  const tt = TIPPS[k] || TIPPS[T.art]; u.tipps = tt ? [...tt[p], ...tt.alle] : [...(F.KRAFT[p].achtung || [])];
  if (p === 'bein' && S.profil.fall === 'C' && ['kraft', 'rad', 'laufen'].includes(T.art)) u.tipps.unshift('Hüftbeuger gereizt: Lass weg, was in der Leiste zwickt, oder tausche es.');
  return u;
};
/* Kraftübungen mit Sätzen je nach Ampel und Einheit */
F.uebungen = (S, u, ampel) => u.kraft.ueb.map(e => {
  if (u.x && u.x.ohneHeben && HEBEN.includes(e.k)) return { ...e, k: 'bridge', s: 1, w: '20', seite: false, kg: false, einheit: '', last: 'ohne Last', tempo: '1-1-2-0', pause: 60, tipp: 'Rücken bleibt lang, oben kurz anspannen.', vorsicht: '', bein: true };
  let s = u.k === 'erhalt' ? 1 : e.s, w = e.w; if (ampel === 'gelb') { if (u.k === 'aktiv') w = '10'; else if (e.bein) s = 1; }
  return { ...e, s, w };
});
F.umfang = e => e.s + ' × ' + e.w + (e.ges ? ' gesamt' : e.seite ? ' je Seite' : '');

/* ---------- Gewichte: letztes Mal, Vorschlag, nächste Stufe ---------- */
const ohne = t => String(t || '').replace(/\s/g, '');
F.kraftLog = (S, k) => Object.values(S.einheiten).filter(e => !e.weg && Array.isArray(e.kraft)).flatMap(e => e.kraft.filter(x => x.k === k && x.s && x.s.length).map(x => ({ d: e.d, id: e.id, ampel: e.ampel, schmerz: e.schmerz, plan: x.plan, s: x.s }))).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
F.planKg = e => { if (/^0 bis/.test(e.last)) return 0; const m = String(e.last).replace(/\s/g, ' ').match(/(\d+(?:,\d+)?)(?:–\d+(?:,\d+)?)? kg/); return m ? +m[1].replace(',', '.') : null; };
F.letztesKg = (S, e) => { const l = F.kraftLog(S, e.k).filter(x => x.ampel !== 'gelb' && x.plan === ohne(e.last) && x.s.some(s => typeof s.kg === 'number')); const z = l[l.length - 1]; return z ? z.s.filter(s => typeof s.kg === 'number').pop().kg : null; };
F.vorschlagKg = (S, e, ampel) => { if (!e.kg) return null; let v = F.letztesKg(S, e) ?? F.planKg(e); if (v === null) return null; const f = F.freigegeben(S, e, v); if (f !== null) v = f; if (ampel !== 'gelb') return v; const s = v >= 20 ? 2.5 : .5; return Math.max(0, Math.round(v * .875 / s) * s); };
F.planKenn = e => ohne(e.last);
/* Hinweis auf die nächste Stufe nur, wenn zwei Einheiten nacheinander leicht und schmerzfrei waren. Entscheiden tut der Trainer. */
F.stufeHoch = (S, e) => {
  const hi = S.profil.plan === 'bein' ? 4 : 3, l = F.kraftLog(S, e.k).slice(-2);
  return l.length === 2 && l.every(x => x.ampel !== 'gelb' && !(x.schmerz > 0) && x.s.some(s => s.r) && x.s.every(s => !s.r || s.r > hi)) && typeof l[0].s[0].kg === 'number' && l[0].s[0].kg === l[1].s[0].kg;
};
/* nächster Schritt: höchstens 10 % mehr, in Schritten, die es im Gym gibt */
F.naechstesKg = v => { if (!(v > 0)) return 2; for (const s of v >= 50 ? [5, 2.5] : v >= 20 ? [2.5] : v >= 8 ? [1, .5] : [.5]) if (s / v <= .1001) return Math.round((v + s) * 10) / 10; return Math.round((v + .5) * 10) / 10; };
/* Der Trainer hat ein neues Gewicht freigegeben, und es wurde seither noch nicht benutzt */
F.freigegeben = (S, e, v) => { const s = (S.steig || {})[e.k]; if (s && s.ja && s.auf > v && !F.kraftLog(S, e.k).some(x => x.d > s.d && x.ampel !== 'gelb')) return s.auf; return null; };
/* Offene Entscheidungen: zweimal leicht und schmerzfrei, noch keine Antwort seit der letzten dieser beiden Einheiten */
F.steigerungen = S => { const K = F.KRAFT[S.profil.plan], o = {}; [K.haupt, K.zusatz].filter(Boolean).flatMap(x => x.ueb).forEach(e => { if (!e.kg || o[e.k] || !F.stufeHoch(S, e)) return; const l = F.kraftLog(S, e.k).pop(), v = F.letztesKg(S, e), s = (S.steig || {})[e.k]; if (v === null || (s && s.d >= l.d)) return; o[e.k] = { k: e.k, e, von: v, auf: F.naechstesKg(v), d: l.d }; }); return Object.values(o); };
F.entscheiden = (S, k, x) => { S.steig = S.steig || {}; S.steig[k] = { ...x, z: F.jetzt() }; };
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
  if (F.ziel(S) !== 'feld') {
    const Z = F.zw(S, Math.max(1, F.planwoche(S, d))), tri = F.ziel(S) === 'triathlon', e = (k, x) => { const m = F.zielMin(S, k, Z.lv, Z.wi); if (k === 'koppel') dazu(k, m.m, { lauf: m.lauf }); else dazu(k, m, x); };
    e('schwimm'); if (p === 'bein' && S.profil.fall === 'B') { dazu('entlastet', 25); dazu('ruhe', 0); return L; } if (tri) { e('schwimm_technik'); e('schwimm_lang'); }
    e('rad_locker'); e('rad_grund'); e('rad_lang'); if (tri && Z.wi.k !== 'G') dazu('rad_tempo', 45, { tempo: 15 }); if (tri) e('koppel');
    if (p === 'schulter') { e('lauf'); e('lauf_lang'); } else { e('gehzug'); if (S.profil.lauf) { if (Z.wi.k === 'D') { e('lauf'); e('lauf_lang'); } else dazu('laufstufe', 0); } }
    dazu(Z.wi.k === 'F' || Z.wi.typ === 'leicht' ? 'erhalt' : 'haupt', 53); dazu('zusatz', 48); dazu('aktiv', 15); if (p === 'bein') dazu('entlastet', 25); dazu('gehen', 40); dazu('ruhe', 0); return L;
  }
  dazu('schwimm', [30, 35, 40, 30, 35, 35, 35, 30][i]);
  if (p === 'bein' && S.profil.fall === 'B') { dazu('entlastet', 25); dazu('ruhe', 0); return L; }
  dazu('rad_locker', 30); dazu('rad_grund', [50, 55, 60, 45, 45, 50, 55, 45][i]);
  if (w >= 5) { dazu('rad_tempo', 45, { tempo: 15 }); dazu('rad_lang', [0, 0, 0, 0, 45, 50, 60, 40][i]); }
  if (p === 'schulter') { dazu('lauf', [30, 33, 36, 30, 25, 25, 30, 25][i]); if (w >= 5 && w < 8) dazu('lauf_lang', [0, 0, 0, 0, 38, 41, 45][i]); } else if (S.profil.lauf) dazu('laufstufe', 0);
  dazu(w >= 7 ? 'erhalt' : 'haupt', 53); if (w < 7) dazu('zusatz', 48); dazu('aktiv', 15); if (p === 'bein') dazu('entlastet', 25);
  dazu('gehen', 40); dazu('ruhe', 0); return L;
};

/* ---------- Bibliothek: was bei welcher Ampelfarbe, in welcher Phase ---------- */
F.bibliothek = (S, ampel, art) => Object.entries(F.TYP).filter(([k, T]) => (!ampel || T.amp.split(' ').includes(ampel)) && (!art || T.art === art || (art === 'erholung' && ['gehen', 'ruhe'].includes(T.art))) && !(k === 'entlastet' && S.profil.plan !== 'bein') && k !== 'rennen' && !(['koppel', 'schwimm_lang', 'schwimm_technik'].includes(k) && F.ziel(S) !== 'triathlon') && !(k === 'gehzug' && F.ziel(S) !== 'laufen') && !(k === 'lauf_tempo' && F.ziel(S) !== 'feld') && !(['laufstufe'].includes(k) && S.profil.plan !== 'bein') && !(['lauf', 'lauf_lang', 'lauf_tempo'].includes(k) && S.profil.plan === 'bein')).map(([k, T]) => ({ k, ...T }));
F.spanne = (S, k) => { const v = (F.ziel(S) === 'feld' ? F.MUSTER[S.profil.plan].flat() : Array.from({ length: Math.min(16, F.wochenzahl(S)) }, (_, i) => F.zw(S, i + 1).p).flat()).filter(x => x[0] === k).map(x => x[1]); return v.length ? [Math.min(...v), Math.max(...v)] : null; };

/* ---------- Übersicht über alle 8 Wochen ---------- */
F.uebersicht = (S, von = 1, bis = F.wochenzahl(S)) => Array.from({ length: Math.max(0, bis - von + 1) }, (_, j) => {
  const i = von - 1 + j, mo = F.plus(S.profil.start, i * 7), W = F.woche(S, mo), wi = F.wi(S, i + 1), art = {}, zu = (a, m) => { art[a] = (art[a] || 0) + m; }; let aus = 0, lauf = 0;
  W.tage.forEach(t => { const u = F.einheit(S, t.d, true); if (!u || !u.zaehlt || u.rennen) return; const la = u.k === 'koppel' ? u.x.lauf || 0 : 0; zu(u.art, u.min - la); if (la) zu('laufen', la); if (u.art !== 'kraft') aus += u.min; if (u.art === 'laufen') lauf = Math.max(lauf, u.min); });
  return { w: i + 1, mo, wi, phase: { n: wi.n, ziel: wi.ziel }, art, ausdauer: aus, lauf, soll: W.soll, ist: W.ist, leicht: !!wi.leicht };
});
})();
