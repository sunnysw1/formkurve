/* Einheiten und Tagesplan: was es gibt, wie es abläuft und was heute dran ist. Welche Einheit an welchem Tag steht, rechnet ziele.js,
   die Wahl zwischen zwei Optionen und die Hinweise auswahl.js. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* Geh-Lauf-Stufen: [Runden, Laufen min, Gehen min] */
F.STUFEN = [[8, .5, 1.5], [8, .75, 1.25], [8, 1, 1], [7, 1.5, 1], [6, 2, 1], [5, 3, 1], [4, 4, 1], [3, 6, 1], [2, 9, 1], [1, 12, 0], [1, 15, 0], [1, 18, 0], [1, 20, 0], [1, 25, 0], [1, 30, 0]];

/* ---------- Einheiten: Name, Art, Zone, geplante Anstrengung, passende Ampelfarben ---------- */
F.TYP = {
  lauf: { art: 'laufen', n: 'Lockerer Lauf', zone: 2, rpe: 4, amp: 'gruen gelb', zweck: 'Laufen ist die Bewegung auf dem Feld. Locker gelaufen baut sie dich auf.' },
  lauf_lang: { art: 'laufen', n: 'Langer Lauf', zone: 2, rpe: 4, amp: 'gruen', zweck: 'Dein längster Lauf der Woche, immer noch locker.' },
  lauf_fahrt: { art: 'laufen', n: 'Fahrtspiel', zone: 2, rpe: 5, amp: 'gruen', zweck: 'Mal zügig, mal locker, so wie es das Gelände hergibt. Der sanfte Einstieg ins Tempo.' },
  lauf_tempo: { art: 'laufen', n: 'Lauf mit Tempo', zone: 3, rpe: 6, amp: 'gruen', zweck: 'Zügig am Stück laufen, kontrolliert und gleichmäßig.' },
  lauf_lint: { art: 'laufen', n: 'Lange Intervalle', zone: 4, rpe: 7, amp: 'gruen', zweck: 'Flotte Blöcke mit lockeren Pausen. So hältst du ein hohes Tempo länger durch.' },
  lauf_int: { art: 'laufen', n: 'Intervalle 15/15', zone: 4, rpe: 7, amp: 'gruen', zweck: '15 Sekunden schnell, 15 Sekunden Pause. Wie im Spiel: immer wieder antreten und sich schnell erholen.' },
  lauf_huegel: { art: 'laufen', n: 'Hügelläufe', zone: 4, rpe: 7, amp: 'gruen', zweck: 'Kurz und kräftig bergauf, gehend zurück. Das macht den Antritt stark.' },
  sprint: { art: 'laufen', n: 'Sprint und Antritt', zone: null, rpe: 6, amp: 'gruen', zweck: '10 und 20 Meter, dazwischen volle Erholung. Auf dem Feld zählen die ersten Schritte.' },
  laufstufe: { art: 'laufen', n: 'Geh-Lauf-Stufe', zone: 2, rpe: 3, amp: 'gruen', zweck: 'Laufen und gehen im Wechsel. Die Gehpausen entlasten Schienbeine und Füße.' },
  rad_locker: { art: 'rad', n: 'Rennrad locker', zone: 1, rpe: 2, amp: 'gruen gelb', zweck: 'Durchblutung und Erholung. Du steigst frischer ab, als du aufgestiegen bist.' },
  rad_grund: { art: 'rad', n: 'Rennrad Grundlage', zone: 2, rpe: 3, amp: 'gruen gelb', zweck: 'Ruhig und gleichmäßig treten. Das ist das Fundament deiner Ausdauer.' },
  rad_lang: { art: 'rad', n: 'Rennrad lang', zone: 2, rpe: 4, amp: 'gruen gelb', zweck: 'Lange locker unterwegs sein. Das macht dich ausdauernd fürs große Feld.' },
  rad_tempo: { art: 'rad', n: 'Rennrad Tempo', zone: 3, rpe: 6, amp: 'gruen', zweck: 'Zügig am Stück, damit du im Spiel länger ein hohes Tempo hältst.' },
  rad_int: { art: 'rad', n: 'Rennrad Intervalle', zone: 4, rpe: 7, amp: 'gruen', zweck: 'Hart treten, locker weiterrollen. Viel Reiz für die Ausdauer, wenig Stoß für die Beine.' },
  schwimm: { art: 'schwimmen', n: 'Schwimmen locker', zone: 1, rpe: 3, amp: 'gruen gelb', zweck: 'Ausdauer ohne Stoß auf Beine und Gelenke.' },
  schwimm_technik: { art: 'schwimmen', n: 'Schwimmen Technik', zone: 1, rpe: 3, amp: 'gruen gelb', zweck: 'Ein sauberer Zug spart Kraft. Das bringt dir im Wasser am meisten.' },
  schwimm_lang: { art: 'schwimmen', n: 'Schwimmen Ausdauer', zone: 2, rpe: 4, amp: 'gruen', zweck: 'Gleichmäßig länger schwimmen, ohne außer Atem zu kommen.' },
  schwimm_tempo: { art: 'schwimmen', n: 'Schwimmen Tempo', zone: 3, rpe: 6, amp: 'gruen', zweck: 'Kurze, zügige Bahnen mit Pausen. So wirst du schneller, ohne dass der Zug unsauber wird.' },
  koppel: { art: 'rad', n: 'Rad und Lauf', zone: 2, rpe: 5, amp: 'gruen', zweck: 'Erst Rennrad, dann sofort loslaufen. So gewöhnen sich deine Beine an den Wechsel.' },
  haupt: { art: 'kraft', n: 'Kraft Hauptteil', rpe: 5, amp: 'gruen gelb', zweck: 'Beine, Rücken und Rumpf stabil machen.' },
  zusatz: { art: 'kraft', n: 'Kraft Zusatz', rpe: 5, amp: 'gruen gelb', opt: 1, zweck: 'Zweiter Kraftreiz der Woche, freiwillig.' },
  erhalt: { art: 'kraft', n: 'Kraft Erhalt', rpe: 5, amp: 'gruen gelb', zweck: 'Ein Satz je Übung reicht, um deine Kraft zu halten.' },
  athletik: { art: 'kraft', n: 'Athletik ohne Geräte', rpe: 5, amp: 'gruen gelb', zweck: 'Springen, sauber landen, Rumpf. Geht zu Hause, im Garten oder auf dem Platz.' },
  aktiv: { art: 'kraft', n: 'Aktivierung', rpe: 2, amp: 'gruen gelb', zweck: 'Kurz und leicht vor einem Spiel. Nichts darf schwer werden.' },
  entlastet: { art: 'kraft', n: 'Kraft entlastet', rpe: 4, amp: 'gruen gelb', zweck: 'Training ohne Druck auf Vorfuß und Schienbein.' },
  gehzug: { art: 'gehen', n: 'Zügiges Gehen', zone: 1, rpe: 3, amp: 'gruen gelb', zaehlt: 1, zweck: 'Zügig gehen bringt den Kreislauf in Schwung und bereitet die Beine aufs Laufen vor.' },
  gehen: { art: 'gehen', n: 'Spaziergang', zone: 1, rpe: 1, amp: 'gruen gelb', zweck: 'Lockere Bewegung zur Erholung. Zählt nicht als Einheit.' },
  ruhe: { art: 'ruhe', n: 'Ruhetag', rpe: 0, amp: 'gruen gelb rot', zweck: 'Heute wird dein Körper stärker. Schlaf und Essen gehen vor.' },
  testtag: { art: 'sonst', n: 'Testtag', rpe: 7, amp: 'gruen', zaehlt: 1, zweck: 'Sprint, Sprung und Ausdauer, immer gleich gemessen. So siehst du, was dein Training bringt.' },
  rennen: { art: 'laufen', n: 'Renntag', rpe: 8, amp: 'gruen gelb', zaehlt: 1, zweck: 'Heute zeigst du, was du kannst. Ruhig anfangen, stark aufhören.' }
};
const B = (n, min, z, t) => ({ n, s: Math.round(min * 60), z, t: t || '' });
/* So geht es: Tipps zur Einheit, für beide Pläne gleich. Mögliche Probleme je Plan stehen in auswahl.js. */
const DRAUSSEN = 'Nur draußen, immer mit Helm und Licht. Glatt, nass oder dunkel? Dann nimm die andere Option.';
const TIPPS = {
  testtag: ['Am Tag davor nichts Hartes, gut schlafen und essen.', 'Nimm ein Maßband, Kreide oder zwei Hütchen und jemanden zum Stoppen mit.', 'Immer gleich: gleicher Boden, gleiche Schuhe, etwa gleiche Uhrzeit.'],
  schwimmen: ['Im Wasser ist der Puls niedriger als an Land. Richte dich nach dem Gefühl.', 'Ruhiger, langer Armzug. Kraul und Brust dürfen sich abwechseln.'],
  schwimm_tempo: ['Zügig heißt sauber und schnell, nicht wild. Alle Bahnen gleich schnell.', 'Im Wasser ist der Puls niedriger als an Land. Richte dich nach dem Gefühl.'],
  rad: [DRAUSSEN, 'Flache, ruhige Strecke und ein leichter Gang.'],
  rad_int: [DRAUSSEN, 'Such dir eine ruhige Straße ohne Kreuzungen. Ein sanfter Anstieg ist ideal.', 'Hart treten heißt: hohe Trittfrequenz, Oberkörper ruhig.'],
  laufen: ['Weiche, flache Strecke: Park oder Waldweg statt Asphalt.', 'Locker heißt: Du kannst in ganzen Sätzen reden.'],
  lauf_fahrt: ['Such dir Ziele: bis zum Baum, zur Laterne, zur Kurve. Dazwischen läufst du locker weiter.', 'Zügig heißt nicht Sprint.'],
  lauf_tempo: ['Fang ruhig an. Die letzten Minuten dürfen die schnellsten sein.', 'Du schaffst nur noch kurze Sätze, bist aber nicht am Limit.'],
  lauf_lint: ['Lauf den ersten Block bewusst zu langsam.', 'In den Pausen trabst oder gehst du weiter, nicht stehen bleiben.'],
  lauf_int: ['Flache Strecke oder Platz, auf dem du hin und her laufen kannst.', 'Die letzte Wiederholung ist so schnell wie die erste. Wirst du deutlich langsamer, reicht es für heute.', 'Lauf nach jedem Mal ein paar Schritte aus, nicht hart abstoppen.'],
  lauf_huegel: ['Ein sanfter Hügel genügt, etwa so steil wie eine Rampe.', 'Bergab gehst du. Das schont Schienbeine und Knie.'],
  sprint: ['Nur ausgeruht und gut aufgewärmt. Die langen Pausen gehören dazu.', 'Rasen oder Kunstrasen, mit passenden Schuhen.', 'Zieht es hinten im Oberschenkel, hör sofort auf.'],
  laufstufe: ['Weiche, flache Strecke: Park oder Waldweg statt Asphalt.', 'Weiter geht es nach zwei ruhigen Läufen auf derselben Stufe.'],
  koppel: ['Laufschuhe und Getränk vorher bereitlegen.', DRAUSSEN, 'Der erste Kilometer nach dem Rad fühlt sich komisch an. Lauf ihn bewusst langsam.'],
  gehzug: ['Bequeme Schuhe, flacher Weg, ganzer Fuß am Boden.', 'So schnell, dass du noch gut reden kannst.'],
  rennen: ['Nichts Neues am Renntag: gleiche Schuhe, gleiches Frühstück wie im Training.', 'Zwei bis drei Stunden vorher essen, vor allem Kohlenhydrate.', 'Beim Wechsel ruhig bleiben: Helm auf und zu, erst dann das Rad nehmen.'],
  gehen: ['Gemütlich, gern mit Freundinnen oder Musik.'],
  ruhe: ['Genug essen und trinken.', 'Früh ins Bett. 8 bis 10 Stunden Schlaf sind ideal.'],
  athletik: ['Leise landen, Knie zeigen in Richtung Fußspitzen.', 'Zwei Sekunden ruhig stehen, dann erst weiter.', 'Lieber drei saubere Sprünge als zehn wacklige.']
};
F.stufeText = i => { const [r, l, g] = F.STUFEN[i]; return r > 1 ? r + ' × ' + F.z(l, l % 1 ? 1 : 0) + ' min laufen, ' + F.z(g, g % 1 ? 1 : 0) + ' min gehen' : l + ' min am Stück laufen'; };
/* Wiederholungen: jeder Abschnitt einzeln, damit im Live-Training jeder Wechsel ein Signal bekommt.
   w = Wort statt Pulszone (kurze Abschnitte und Pausen), g = Gruppe für Ablauf und Balken */
const W = (n, sek, z, w, t = '') => ({ n, s: sek, z, w, t });
let gruppe = 0;
const reihe = (n, anzahl, an, aus, text, letzte = true) => { const g = { i: ++gruppe, n, t: text }, o = []; for (let i = 0; i < anzahl; i++) { o.push({ ...an, t: (i + 1) + ' von ' + anzahl + (an.t ? '. ' + an.t : ''), g }); if (aus && (letzte || i < anzahl - 1)) o.push({ ...aus, g }); } return o; };
F.bloecke = (k, m, x = {}) => {
  gruppe = 0; const r = x.r || (F.REIHEN[x.form || k] || { s: [[]] }).s[0];
  switch (k) {
    case 'schwimm': { const q = F.schwimmsatz(k, m, x); return [B('Einschwimmen', q.ein, 1, q.t1), B('Hauptteil', q.haupt, m > 32 ? 2 : 1, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'schwimm_technik': { const q = F.schwimmsatz(k, m, x); return [B('Einschwimmen', q.ein, 1, q.t1), B('Technik', q.mitte, 1, q.t2), B('Locker', q.haupt, 1, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'schwimm_lang': { const q = F.schwimmsatz(k, m, x); return [B('Einschwimmen', q.ein, 1, q.t1), B('Hauptteil', q.haupt, 2, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'schwimm_tempo': { const q = F.schwimmsatz(k, m, x); return [B('Einschwimmen', q.ein, 1, q.t1), B('Zügige Bahnen', q.haupt, 3, q.t3), B('Ausschwimmen', q.aus, 1, q.t4)]; }
    case 'koppel': { const la = x.lauf || 10, r = m - la, t = x.tempo && r >= x.tempo + 15 ? x.tempo : 0, vorn = Math.max(5, Math.min(10, Math.round((r - t) * .3))), o = [B('Einrollen', vorn, 1, 'Leichter Gang.')]; if (t) o.push(B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert, 85 bis 95 Umdrehungen.')); o.push(B('Gleichmäßig fahren', r - vorn - t, 2, '80 bis 90 Umdrehungen. Am Ende einen Gang leichter.')); o.push({ ...B('Laufen', la, 2, 'Schuhe wechseln und gleich los, bewusst langsam. Die Beine fühlen sich am Anfang schwer an, das ist normal.'), sp: 'laufen' }); return o; }
    case 'gehzug': return [B('Locker losgehen', 5, 1), B('Zügig gehen', Math.max(10, m - 10), 1, 'So schnell, dass du noch gut reden kannst. Ganzer Fuß am Boden.'), B('Ausgehen', 5, 1)];
    case 'rennen': { const D = x.D || F.DISTANZ.sprint, a = m / D.dauer, sw = Math.round(D.dauer * .19 * a), l = Math.round(D.dauer * .33 * a); return [{ ...B('Schwimmen', sw, 3, F.z(D.s) + ' m. Ruhig losschwimmen, seitlich einsortieren.'), sp: 'schwimmen' }, { ...B('Rennrad', m - sw - l, 3, D.r + ' km. Gleichmäßig, die letzten Minuten leichter treten.'), sp: 'rad' }, { ...B('Laufen', l, 3, F.z(D.l, D.l % 1 ? 1 : 0) + ' km. Den ersten Kilometer bewusst langsam.'), sp: 'laufen' }]; }
    case 'rad_locker': return [B('Einrollen', 5, 1), B('Locker fahren', m - 10, 1, 'Leichter Gang, die Beine drehen fast von allein.'), B('Ausrollen', 5, 1)];
    case 'rad_grund': if (x.test && m >= 40) return [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Formtest', 20, 2, 'Immer dieselbe Strecke, immer derselbe Puls in Zone 2. Merk dir die Kilometer.'), B('Locker weiter', m - 35, 2, 'Gleichmäßig treten.'), B('Ausrollen', 5, 1)];
      return m < 25 ? [B('Einrollen', 5, 1), B('Gleichmäßig fahren', m - 10, 2, 'Leichter Gang, 80 bis 90 Umdrehungen. Du kannst in ganzen Sätzen reden.'), B('Ausrollen', 5, 1)] : [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Gleichmäßig fahren', m - 15, 2, 'Leichter Gang, 80 bis 90 Umdrehungen. Du kannst in ganzen Sätzen reden.'), B('Ausrollen', 5, 1)];
    case 'rad_lang': return [B('Einrollen', 10, 1, 'Leichter Gang.'), B('Gleichmäßig fahren', m - 15, 2, m >= 75 ? '80 bis 90 Umdrehungen. Alle 15 Minuten trinken, ab einer Stunde auch etwas essen.' : '80 bis 90 Umdrehungen. Trinken nicht vergessen.'), B('Ausrollen', 5, 1)];
    case 'rad_tempo': { const t = x.tempo || 15, r = m - t - 10, e = Math.round(r * .55); return [B('Einrollen', e, 1, 'Leichter Gang.'), B('Locker fahren', r - e, 2), B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert, 85 bis 95 Umdrehungen. Nur noch kurze Sätze möglich.'), B('Ausrollen', 10, 1, 'Beine locker drehen.')]; }
    case 'rad_int': return x.form === 'lang'
      ? [B('Einrollen', 10, 1, 'Leichter Gang, am Ende etwas zügiger.'), ...reihe('Blöcke', r[0], { ...B('Flott fahren', 4, 4, 'Gleichmäßig stark, alle Blöcke gleich.') }, W('Locker rollen', 180, 1, 'Locker', 'Leichter Gang, durchatmen.'), `${r[0]} × 4 min flott, 3 min locker`, false), B('Ausrollen', 7, 1, 'Beine locker drehen.')]
      : [B('Einrollen', 10, 1, 'Leichter Gang, am Ende etwas zügiger.'), ...reihe('Eine Minute hart', r[0], W('Hart treten', 60, 5, 'Hart', 'So, dass du alle gleich schaffst.'), W('Locker rollen', 75, 1, 'Locker', 'Leichter Gang.'), `${r[0]} × 1 min hart, 75 s locker`), B('Ausrollen', 7, 1, 'Beine locker drehen.')];
    case 'lauf': case 'lauf_lang': return x.steig && m >= 18 ? [B('Loslaufen', 5, 1, 'Extra langsam.'), B('Locker laufen', m - 13, 2, 'Du kannst in ganzen Sätzen reden.'), ...reihe('Steigerungen', x.steig, W('Steigerung', 15, 4, 'Schneller', 'Locker schneller werden, kein Sprint.'), W('Gehen', 45, 1, 'Gehen', 'Kurz durchatmen.'), `${x.steig} × 15 s schneller werden, dazwischen gehen`), B('Auslaufen', 4, 1, 'Ganz langsam, am Ende gehen.')]
      : [B('Loslaufen', 5, 1, 'Extra langsam.'), B('Locker laufen', m - 10, 2, 'Du kannst in ganzen Sätzen reden.'), B('Auslaufen', 5, 1, 'Noch langsamer, am Ende gehen.')];
    case 'lauf_tempo': { const t = x.tempo || 15, a = Math.ceil((m - t) / 2); return [B('Einlaufen', a, 1, 'Locker werden.'), B('Tempo am Stück', t, 3, 'Zügig, aber kontrolliert.'), B('Auslaufen', m - t - a, 1, 'Langsam ausklingen lassen.')]; }
    case 'lauf_fahrt': return [B('Loslaufen', 8, 1, 'Extra langsam.'), ...reihe('Fahrtspiel', r[0], W('Zügig', 60, 3, 'Zügig', 'Bis zum nächsten Baum oder zur nächsten Kurve.'), W('Locker', 120, 2, 'Locker', 'Weiterlaufen und durchatmen.'), `${r[0]} × 1 min zügig, 2 min locker`), B('Auslaufen', 4, 1, 'Ganz langsam, am Ende gehen.')];
    case 'lauf_lint': return [B('Einlaufen', 8, 1, 'Locker werden, am Ende etwas zügiger.'), ...reihe('Blöcke', r[0], B('Flott laufen', r[1], 4, 'Schnell, aber so, dass alle Blöcke gleich bleiben.'), W('Locker traben', r[2] * 60, 1, 'Locker', 'Traben oder gehen.'), `${r[0]} × ${r[1]} min flott, ${r[2]} min locker`, false), B('Auslaufen', 5, 1, 'Ganz langsam, am Ende gehen.')];
    case 'lauf_int': { const o = [B('Einlaufen', 8, 1, 'Locker werden, am Ende zwei kurze Steigerungen.')]; for (let i = 0; i < r[0]; i++) { o.push(...reihe('Serie ' + (i + 1), r[1], W('Schnell', 15, 4, 'Schnell', 'Zügig und rund, kein Sprint.'), W('Pause', 15, 1, 'Pause', 'Stehen oder langsam gehen.'), `${r[1]} × 15 s schnell, 15 s Pause`)); if (i < r[0] - 1) o.push(W('Serienpause', 180, 1, 'Gehen', 'Gehen und trinken.')); } o.push(B('Auslaufen', 5, 1, 'Ganz langsam, am Ende gehen.')); return o; }
    case 'lauf_huegel': return [B('Einlaufen', 10, 1, 'Locker werden, am Ende zwei kurze Steigerungen.'), ...reihe('Hügel', r[0], W('Bergauf', 25, 4, 'Kräftig', 'Knie hoch, Arme mitnehmen.'), W('Zurückgehen', 95, 1, 'Gehen', 'In Ruhe bergab gehen.'), `${r[0]} × 25 s bergauf, zurück gehen`), B('Auslaufen', 5, 1, 'Ganz langsam, am Ende gehen.')];
    case 'sprint': return [B('Einlaufen', 8, 1, 'Locker werden.'), W('Lauf-ABC', 240, 2, 'Locker', 'Knie hoch, Fersen ans Gesäß, Hopserlauf. Je zweimal 15 Meter.'), ...reihe('Steigerungen', 3, W('Steigerung', 15, 3, 'Schneller', 'Jede etwas schneller.'), W('Gehen', 45, 1, 'Gehen'), '3 × 40 m schneller werden'), ...reihe('10 Meter', r[0], W('Sprint 10 m', 10, 5, 'Sprint', 'Tief starten, kurze schnelle Schritte.'), W('Zurückgehen', 50, 1, 'Pause'), `${r[0]} × 10 m, Start jede Minute`), W('Pause', 120, 1, 'Pause', 'Trinken, locker gehen.'), ...reihe('20 Meter', r[1], W('Sprint 20 m', 10, 5, 'Sprint', 'Antreten und durchziehen.'), W('Zurückgehen', 80, 1, 'Pause'), `${r[1]} × 20 m, Start alle 90 Sekunden`), B('Auslaufen', 4, 1, 'Locker ausklingen lassen.')];
    case 'laufstufe': { const [r, l, g] = F.STUFEN[x.stufe || 0], G = r > 1 ? { g: { i: ++gruppe, n: F.stufeText(x.stufe || 0), t: 'Alles locker. Beim Gehen durchatmen.' } } : {}, o = [B('Zügig gehen', 5, 1, 'Aufwärmen.')]; for (let i = 0; i < r; i++) { o.push({ ...B('Laufen', l, 2, r > 1 ? 'Runde ' + (i + 1) + ' von ' + r : 'Locker am Stück.'), ...G }); if (g && i < r - 1) o.push({ ...B('Gehen', g, 1, 'Kurz entlasten.'), ...G }); } o.push(B('Ausgehen', 5, 1)); return o; }
    case 'gehen': return [B('Spazieren', m, 1, 'Tempo nach Lust und Laune.')];
  }
  return [];
};
/* Wiederholungen in Kurzform */
const KURZ = { lauf_int: r => `${r[0]} × ${r[1]} Läufe, 15 s schnell`, lauf_lint: r => `${r[0]} × ${r[1]} min flott`, lauf_fahrt: r => `${r[0]} × 1 min zügig`, lauf_huegel: r => `${r[0]} × 25 s bergauf`, sprint: r => `${r[0]} × 10 m, ${r[1]} × 20 m`, kurz: r => `${r[0]} × 1 min hart`, lang: r => `${r[0]} × 4 min flott` };
F.reiheText = u => KURZ[u.x.form || u.k](u.x.r);
/* Ablauf in Zeilen: Wiederholungen werden zu einer Zeile zusammengefasst */
F.ablauf = bl => { const o = []; bl.forEach(b => { const l = o[o.length - 1]; if (b.g && l && l.g === b.g.i) { l.s += b.s; l.z = Math.max(l.z, b.z); l.teile++; } else o.push(b.g ? { n: b.g.n, t: b.g.t, s: b.s, z: b.z, g: b.g.i, w: b.w, teile: 1 } : { ...b, g: null }); }); return o; };
/* Schwimmen in Serien: aus Minuten werden Meter. tempo = Sekunden je 100 m, aus den eigenen Schwimmeinheiten oder geschätzt */
F.schwimmsatz = (k, m, x = {}) => {
  const v = F.klemm(x.v || 165, 90, 260), ein = 5, aus = 5, meter = (min, st) => Math.max(st, Math.floor(min * 60 / v * 100 / st) * st), art = 'Kraul, dazwischen gern Brust.';
  const serie = (min, st, pause) => { const n = Math.max(2, Math.floor(min * 60 / (st / 100 * v + pause))); return { n, st, pause, m: n * st }; }, e = meter(ein, 50), a = meter(aus, 50), o = { ein, aus, t1: F.z(e) + ' m ganz ruhig, lang werden.', t4: F.z(a) + ' m locker ausklingen lassen.' };
  if (k === 'schwimm_technik') { const mitte = Math.round((m - 10) * .45), h = m - 10 - mitte, s1 = serie(mitte, 25, 20), s2 = serie(h, 50, 20); return { ...o, mitte, haupt: h, t2: `${s1.n} × 25 m, 20 s Pause. Langer Zug, ruhiger Kopf, Arme locker nach vorn.`, t3: `${s2.n} × 50 m, 20 s Pause. ${art}`, kurz: `${s1.n} × 25 m, ${s2.n} × 50 m`, gesamt: e + a + s1.m + s2.m }; }
  const h = m - 10, zug = k === 'schwimm_tempo', st = zug ? 50 : k === 'schwimm_lang' ? (h >= 32 ? 200 : 100) : 50, s = serie(h, st, zug ? 35 : st > 50 ? 25 : 20); return { ...o, haupt: h, t3: `${s.n} × ${st} m${zug ? ' zügig' : ''}, ${s.pause} s Pause. ${zug ? 'Alle gleich schnell, sauber bis zum Schluss.' : art}`, kurz: `${s.n} × ${st} m${zug ? ' zügig' : ''}, ${s.pause} s Pause`, gesamt: e + a + s.m };
};
/* eigenes Tempo im Wasser, Pausen eingerechnet */
F.schwimmtempo = S => { const l = F.alleEinheiten(S).filter(e => e.art === 'schwimmen' && e.km > .1 && e.min > 5).slice(0, 5); return l.length ? Math.round(F.klemm(F.mittel(l.map(e => e.min * 60 / (e.km * 10))) * .85, 90, 260)) : null; };
F.minuten = (k, m, x) => k === 'laufstufe' || k === 'rad_int' || F.REIHEN[k] ? Math.round(F.bloecke(k, 0, x).reduce((s, b) => s + b.s, 0) / 60) : m;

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
/* Was für den Tag gilt, noch ohne Ampel: gewählte Option, Tausch, ausgelassen oder die Empfehlung.
   o: 1 oder 2 = Option, 3 = getauscht, 0 = heute nicht. nimm = so tun, als wäre diese Option gewählt. */
F.roh = (S, d, nimm) => {
  const w = F.planwoche(S, d); if (w < 1) return null; if (F.vorStart(S, d)) return { k: 'ruhe', m: 0, x: {}, w, von: null, getauscht: false, o: 1 };
  const t0 = S.tausch[d], t = t0 && !t0.weg ? t0 : null, pa = F.vollePause(S, d); /* in der Pause gilt die Pause, außer sie hat danach selbst etwas gewählt */
  if (pa && !nimm && !(t && t.o !== 0 && (t.z || 0) > (pa.z || 0))) return { k: 'ruhe', m: 0, x: { pause: pa.art }, w, von: null, getauscht: false, o: 1 };
  const O = F.optionen(S, d); let o, q;
  if (nimm) { o = nimm === 2 && O.b ? 2 : 1; q = o === 2 ? O.b : O.a; }
  else if (t && F.TYP[t.k]) { o = t.o === 2 || t.o === 0 ? t.o : 3; q = [t.k, t.m || 0, t.x]; }
  else { o = t && t.o === 1 ? 1 : O.emp; q = o === 2 ? O.b : O.a; }
  let [k, m, x] = q; x = { ...(x || {}) };
  if (k === 'rennen') x.D = F.distanz(S); if (F.TYP[k].art === 'schwimmen') { const v = F.schwimmtempo(S); if (v) x.v = v; }
  if (k === 'laufstufe') { const s = F.laufstufe(S, d); x = { stufe: s.i, grund: s.grund }; m = F.minuten(k, 0, x); }
  return { k, m, x, w, von: o === 3 || o === 0 ? O.a : null, getauscht: o === 3, o };
};
/* leichtere Schwester jeder Einheit, für gelbe Tage */
const SANFT = { lauf_lang: 'lauf', lauf_fahrt: 'lauf', lauf_tempo: 'lauf', lauf_lint: 'lauf', lauf_int: 'lauf', lauf_huegel: 'lauf', sprint: 'lauf', rad_tempo: 'rad_grund', rad_int: 'rad_grund', koppel: 'rad_grund', schwimm_lang: 'schwimm', schwimm_tempo: 'schwimm' };
/* fertige Einheit für den Tag. Die Ampel empfiehlt: bei Gelb leichter, bei Rot Pause. Mit einem Tipp gilt trotzdem der Plan (wie = plan)
   oder, bei Rot, eine der beiden Optionen in leichter Form. */
F.einheit = (S, d, ohneAmpel, nimm) => {
  const r = F.roh(S, d, nimm); if (!r) return null;
  const t = S.tage[d] || {}, voll = t.wie === 'plan', a = ohneAmpel ? { f: null } : F.ampel(S, d), T0 = F.TYP[r.k]; let { k, m, x } = r, geaendert = '', pause = false;
  const selbst = !!nimm || !!(S.tausch[d] && !S.tausch[d].weg && (S.tausch[d].z || 0) > (t.check || 0)), rund = v => T0.art === 'laufen' || v < 35 ? Math.round(v) : Math.round(v / 5) * 5, eigen = !ohneAmpel && a.privat && a.f === 'gelb', wer = eigen ? '' : 'Empfehlung: ';
  if (voll || !a.f || a.f === 'gruen' || k === 'ruhe') { /* wie geplant */ }
  else if (a.f === 'rot' && !selbst) { geaendert = 'Empfehlung: heute Pause. ' + T0.n + ' musst du nicht nachholen.'; k = 'ruhe'; m = 0; x = {}; pause = true; }
  else if (a.stark && k !== 'gehen' && (!selbst || t.wie === 'locker')) { const rad = T0.art === 'rad' && k !== 'koppel'; k = rad ? 'rad_locker' : 'gehen'; m = 25; x = {}; geaendert = 'Heute nur locker oder frei. Nichts davon musst du nachholen.'; }
  else if (k === 'testtag') geaendert = 'Empfehlung: Verschieb den Testtag. Müde gemessen sagt der Wert wenig.';
  else if (T0.art !== 'kraft' && k !== 'gehen') {
    const alt = m, flott = !!SANFT[k] || !!x.tempo || !!x.steig; k = SANFT[k] || k; if (k !== 'laufstufe') { x = x.v ? { v: x.v } : {}; m = Math.max(T0.art === 'laufen' ? 15 : 20, rund(Math.min(alt, 60) * .75)); }
    geaendert = k === 'laufstufe' ? wer + 'heute nur, wenn es sich gut anfühlt. Kürzer geht immer.' : (eigen ? 'Heute kürzer: ' : wer) + m + ' statt ' + alt + ' Minuten' + (flott ? ', ohne Tempo' : '') + '.' + (eigen ? ' Zählt nicht für die Steigerung.' : '');
  } else if (T0.art === 'kraft') { const kl = F.KRAFT[S.profil.plan][k === 'erhalt' ? 'haupt' : k], kh = eigen && F.krampf(t) && kl && kl.ueb.some(e => HEBEN.includes(e.k)); if (kh) x = { ...x, ohneHeben: 1 }; geaendert = k === 'aktiv' ? wer + '10 statt 20 Wiederholungen, oder du lässt sie weg.' : k === 'athletik' ? wer + 'heute ohne Sprünge, jede Übung ein Satz.' : eigen ? 'Beinübungen nur 1 Satz, alles 10 bis 15 % leichter' + (kh ? ', Kreuzheben getauscht' : '') + '. Zählt heute nicht für die Steigerung.' : wer + 'Beinübungen nur 1 Satz, alles 10 bis 15 % leichter.'; }
  return F.bau(S, k, m, x, { w: r.w, d, geaendert, getauscht: r.getauscht, o: pause ? null : r.o, pause, ampel: a.f, leichter: !!geaendert && !pause, voll: voll && !!a.f && a.f !== 'gruen' });
};
/* bei Krämpfen oder Rückenschmerz kein Heben aus der Hüfte */
const HEBEN = ['rdl', 'slrdl'];
F.krampf = t => (t.bw || []).some(b => b === 'k' || b === 'r');
const FREI = { spiel: ['Spieltag', 'Heute zählt nur das Spiel. Vorher gut essen, danach locker auslaufen oder gehen.'], hockey: ['Hockeytag', 'Das Hockeytraining ist heute deine Einheit. Mehr brauchst du nicht.'], zu: ['Freier Tag', 'Den Tag hast du dir frei gehalten.'], nicht: ['Heute nicht', 'Ausgelassen ist völlig in Ordnung. Du musst nichts nachholen.'], nach: ['Nachspüren', 'Wie geht es dir nach der Probe?'], pause: ['Pause', ''] };
F.bau = (S, k, m, x = {}, mehr = {}) => {
  if (k === 'laufstufe' || k === 'rad_int' || F.REIHEN[k]) m = F.minuten(k, 0, x);
  const T = F.TYP[k], p = S.profil.plan, u = { k, art: T.art, n: T.n, zone: T.zone || null, rpe: T.rpe, opt: !!T.opt, zweck: T.zweck, m, x, zaehlt: !!(F.ARTEN[T.art].plan || T.zaehlt), ...mehr };
  if (k === 'ruhe') for (const f in FREI) if (x[f]) { [u.n, u.zweck] = FREI[f]; u.frei = f; if (f === 'nicht') { const t = mehr.d && (S.tausch || {})[mehr.d]; if (t && t.tr && !t.weg) { u.n = 'Frei'; u.zweck = 'Dein Trainer gibt dir frei. Erhol dich gut.'; } else if (mehr.d && mehr.d !== F.heute()) u.n = 'Ausgelassen'; } if (f === 'pause') { u.n = F.PAUSEN[x.pause].n; u.zweck = F.PAUSEN[x.pause].t; } }
  if (k === 'schwimm' && m > 32) u.zone = 2; if (x.probe) { u.n = { rad: 'Rennrad', laufen: 'Laufen', schwimmen: 'Schwimmen' }[u.art] + ' zur Probe'; u.zone = 1; u.zweck = '10 bis 20 Minuten locker. Fühlst du dich dabei und morgen gut, geht es weiter.'; }
  if (k === 'laufstufe') u.n = 'Geh-Lauf-Stufe ' + ((x.stufe || 0) + 1);
  if (x.test) u.test = true;
  if (T.art === 'kraft') {
    const K = F.KRAFT[p][k === 'erhalt' ? 'haupt' : k] || F.KRAFT[p].haupt; u.kraft = K; u.reserve = K.reserve;
    u.minT = k === 'haupt' || k === 'zusatz' ? K.min : { erhalt: '30–35', aktiv: '15', athletik: '25–30' }[k] || '20–25';
    u.min = { haupt: 53, zusatz: 48, erhalt: 33, aktiv: 15, entlastet: 25, athletik: 28 }[k]; u.ueb = F.uebungen(S, u);
    if (u.leichter && k !== 'aktiv') { u.min = Math.round(u.min * .8); u.minT = String(u.min); }
  } else { u.bl = F.bloecke(k, m, x); u.min = m; u.minT = String(m); }
  if (k === 'koppel') u.minT = (m - (x.lauf || 10)) + ' + ' + (x.lauf || 10); if (k === 'rennen') { u.n = x.D ? 'Renntag: ' + x.D.n : 'Renntag'; u.rennen = true; }
  u.tipps = [...(TIPPS[k] || TIPPS[T.art] || (F.KRAFT[p].achtung || []))]; return u;
};
/* Kraftübungen mit Sätzen je nach Einheit; an leichteren Tagen weniger */
const SPRUNG = ['snap', 'stop', 'bound'];
F.uebungen = (S, u) => u.kraft.ueb.filter(e => !(u.k === 'athletik' && u.leichter && SPRUNG.includes(e.k))).map(e => {
  if (u.x && u.x.ohneHeben && HEBEN.includes(e.k)) return { ...e, k: 'bridge', s: 1, w: '20', seite: false, kg: false, einheit: '', last: 'ohne Last', tempo: '1-1-2-0', pause: 60, tipp: 'Rücken bleibt lang, oben kurz anspannen.', vorsicht: '', bein: true };
  let s = u.k === 'erhalt' ? 1 : e.s, w = e.w; if (u.leichter) { if (u.k === 'aktiv') w = '10'; else if (e.bein || u.k === 'athletik') s = 1; }
  return { ...e, s, w };
});
F.umfang = e => e.s + ' × ' + e.w + (e.ges ? ' gesamt' : e.seite ? ' je Seite' : '');

/* ---------- Gewichte: letztes Mal, Vorschlag, nächste Stufe ---------- */
const ohne = t => String(t || '').replace(/\s/g, '');
F.kraftLog = (S, k) => Object.values(S.einheiten).filter(e => !e.weg && Array.isArray(e.kraft)).flatMap(e => e.kraft.filter(x => x.k === k && x.s && x.s.length).map(x => ({ d: e.d, id: e.id, ampel: e.ampel, schmerz: e.schmerz, plan: x.plan, s: x.s }))).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
F.planKg = e => { if (/^0 bis/.test(e.last)) return 0; const m = String(e.last).replace(/\s/g, ' ').match(/(\d+(?:,\d+)?)(?:–\d+(?:,\d+)?)? kg/); return m ? +m[1].replace(',', '.') : null; };
/* Tage mit gelber oder roter Ampel zählen nicht für die Steigerung */
const normal = x => x.ampel !== 'gelb' && x.ampel !== 'rot';
F.letztesKg = (S, e) => { const l = F.kraftLog(S, e.k).filter(x => normal(x) && x.plan === ohne(e.last) && x.s.some(s => typeof s.kg === 'number')); const z = l[l.length - 1]; return z ? z.s.filter(s => typeof s.kg === 'number').pop().kg : null; };
F.vorschlagKg = (S, e, leichter) => { if (!e.kg) return null; let v = F.letztesKg(S, e) ?? F.planKg(e); if (v === null) return null; const f = F.freigegeben(S, e, v); if (f !== null) v = f; if (!leichter) return v; const s = v >= 20 ? 2.5 : .5; return Math.max(0, Math.round(v * .875 / s) * s); };
F.planKenn = e => ohne(e.last);
/* Hinweis auf die nächste Stufe nur, wenn zwei Einheiten nacheinander leicht und schmerzfrei waren. Entscheiden tut der Trainer. */
F.stufeHoch = (S, e) => {
  const hi = S.profil.plan === 'bein' ? 4 : 3, l = F.kraftLog(S, e.k).slice(-2);
  return l.length === 2 && l.every(x => normal(x) && !(x.schmerz > 0) && x.s.some(s => s.r) && x.s.every(s => !s.r || s.r > hi)) && typeof l[0].s[0].kg === 'number' && l[0].s[0].kg === l[1].s[0].kg;
};
/* nächster Schritt: höchstens 10 % mehr, in Schritten, die es im Gym gibt */
F.naechstesKg = v => { if (!(v > 0)) return 2; for (const s of v >= 50 ? [5, 2.5] : v >= 20 ? [2.5] : v >= 8 ? [1, .5] : [.5]) if (s / v <= .1001) return Math.round((v + s) * 10) / 10; return Math.round((v + .5) * 10) / 10; };
/* Der Trainer hat ein neues Gewicht freigegeben, und es wurde seither noch nicht benutzt */
F.freigegeben = (S, e, v) => { const s = (S.steig || {})[e.k]; if (s && s.ja && s.auf > v && !F.kraftLog(S, e.k).some(x => x.d > s.d && normal(x))) return s.auf; return null; };
/* Offene Entscheidungen: zweimal leicht und schmerzfrei, noch keine Antwort seit der letzten dieser beiden Einheiten */
F.steigerungen = S => { const K = F.KRAFT[S.profil.plan], o = {}; [K.haupt, K.zusatz].filter(Boolean).flatMap(x => x.ueb).forEach(e => { if (!e.kg || o[e.k] || !F.stufeHoch(S, e)) return; const l = F.kraftLog(S, e.k).pop(), v = F.letztesKg(S, e), s = (S.steig || {})[e.k]; if (v === null || (s && s.d >= l.d)) return; o[e.k] = { k: e.k, e, von: v, auf: F.naechstesKg(v), d: l.d }; }); return Object.values(o); };
F.entscheiden = (S, k, x) => { S.steig = S.steig || {}; S.steig[k] = { ...x, z: F.jetzt() }; };
F.zuSchwer = (S, e) => { const l = F.kraftLog(S, e.k), z = l[l.length - 1]; return !!z && z.s.some(s => s.r && s.r < 3); };
/* Ausweichübungen, wenn etwas zwickt */
F.TAUSCH = {
  bein: { bein: ['bridge', 'clam', 'wall', 'pillow', 'open'], rumpf: ['pallof', 'bug', 'open'] },
  schulter: { bein: ['bridge', 'hinge', 'boxsquat'], rumpf: ['bug', 'open', 'revcrunch'] }
};

/* ---------- Tauschen: alles steht zur Wahl, in der Länge, die zum Stand im Plan passt ---------- */
F.wahl = (S, d) => {
  const Z = F.zw(S, Math.max(1, F.planwoche(S, d))), e = (k, o) => { const [q, m, x] = F.passend(F.zielEinheit(S, k, Z.lv, Z.wi, o), Z.gr); return { k: q, m, x: x || {} }; };
  return Object.keys(F.TYP).filter(k => k !== 'rennen' && (k !== 'entlastet' || F.KRAFT[S.profil.plan].entlastet)).map(k => e(k));
};

/* ---------- Bibliothek: alle Einheiten, auf Wunsch nach Ampelfarbe oder Sportart ---------- */
F.bibliothek = (S, ampel, art) => Object.entries(F.TYP).filter(([k, T]) => (!ampel || T.amp.split(' ').includes(ampel)) && (!art || T.art === art || (art === 'erholung' && ['gehen', 'ruhe'].includes(T.art))) && k !== 'rennen' && (k !== 'entlastet' || F.KRAFT[S.profil.plan].entlastet)).map(([k, T]) => ({ k, ...T }));
F.spanne = (S, k) => { const v = Array.from({ length: Math.min(16, F.wochenzahl(S)) }, (_, i) => F.zw(S, i + 1).p).flat().filter(x => x[0] === k).map(x => x[1]); if (v.length) return [Math.min(...v), Math.max(...v)]; const w = F.wahl(S, F.heute()).find(x => x.k === k); return w && w.m ? [w.m, w.m] : null; };

/* ---------- Übersicht über die Wochen ---------- */
F.uebersicht = (S, von = 1, bis = F.wochenzahl(S)) => Array.from({ length: Math.max(0, bis - von + 1) }, (_, j) => {
  const i = von - 1 + j, mo = F.plus(S.profil.start, i * 7), W = F.woche(S, mo), wi = F.wi(S, i + 1), art = {}, zu = (a, m) => { art[a] = (art[a] || 0) + m; }; let aus = 0, lauf = 0;
  W.tage.forEach(t => { const u = F.einheit(S, t.d, true); if (!u || !u.zaehlt || u.rennen) return; const la = u.k === 'koppel' ? u.x.lauf || 0 : 0; zu(u.art, u.min - la); if (la) zu('laufen', la); if (u.art !== 'kraft') aus += u.min; if (['lauf', 'lauf_lang', 'lauf_tempo', 'lauf_fahrt'].includes(u.k)) lauf = Math.max(lauf, u.min); if (la) lauf = Math.max(lauf, la); });
  return { w: i + 1, mo, wi, phase: { n: wi.n, ziel: wi.ziel }, art, ausdauer: aus, lauf, soll: W.soll, ist: W.ist, leicht: !!wi.leicht };
});
})();
