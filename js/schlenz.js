/* Schlenztechnik: zwölf Wochen, zweimal pro Woche, für jeden Plan eigene Übungen.
   Rechnet nur und läuft ohne Browser. Die Tage sucht die App, jede Vorgabe lässt sich ändern: Hier wird nichts gesperrt. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
F.SCHLENZAB = '2027-01-04';

/* ---------- Übungen: t = ganz erklärt, k = kurz für das Training, gut = woran sie merkt, dass es sitzt, brauch = was mit muss,
   roh = ohne Ball: [Serien, Wiederholungen, Sekunden je Mal, Kommandos mit Sekunde] ---------- */
const LANDEN = [[0, 'Los'], [4, 'Halten'], [6.5, 'Locker']];
F.SCHLENZUEB = {
  fuss: { n: 'Fuß landen', wie: '2 × 7 Schritte ohne Ball, dann mit Ball', t: 'Klebeband auf den Boden: eine Linie zum Tor, eine im Winkel von 45°. Drei Schritte, der linke Schuh landet zwischen den Linien. Zwei Sekunden einfrieren.', k: 'Drei Schritte, der linke Schuh landet zwischen den Linien.', gut: '8 von 10 landen zwischen den Linien.', brauch: 'Klebeband', roh: [2, 7, 15, LANDEN], ohne: 'Drei Schritte, der linke Schuh landet zwischen den Linien. Zwei Sekunden einfrieren.' },
  stand: { n: 'Breiter Stand', wie: '2 × 7 Bälle, halbes Tempo', t: 'Setz eine zweite Marke: 80 % deiner Körpergröße vom hinteren Fuß entfernt. Dort landet der vordere Fuß.', k: 'Lande breit, bis zur zweiten Marke. Das Knie bleibt über dem Fuß.', gut: 'Der Stand hält, das Knie bleibt über dem Fuß.', brauch: 'Klebeband', roh: [2, 7, 15, LANDEN], ohne: 'Drei Schritte, breit landen. Zwei Sekunden einfrieren, das Knie bleibt über dem Fuß.' },
  schalter: { n: 'Hüftschalter', wie: '3 × 8 ohne Ball', t: 'Bleib in der Landeposition. Nur die Gürtelschnalle dreht zum Tor, Brust und Schläger bleiben rechts. Dann erst folgen die Schultern. Ist jemand dabei, hält er den Schläger hinten leicht fest.', k: 'Nur die Gürtelschnalle dreht zum Tor. Dann erst folgen die Schultern.', gut: 'Im Video dreht die Hüfte sichtbar vor den Schultern.', roh: [3, 8, 10, [[0, 'Hüfte'], [2, 'Schultern'], [4.5, 'Zurück']]], ohne: 'Bleib in der Landeposition. Nur die Gürtelschnalle dreht zum Tor, dann erst folgen die Schultern.' },
  pause: { n: 'Schlenzen mit Pause', wie: '2 × 7 Bälle', t: 'Zieh den Ball bis zur Landung und stopp kurz. Sag dir „Hüfte“, dann erst zieh ab. Die Pause wird jede Woche kürzer.', k: 'Bis zur Landung ziehen, kurz stoppen. „Hüfte“, dann erst abziehen.', gut: 'Beim Abwurf sieht die Kamera von hinten die Rückseite deiner Hose, nicht mehr den Seitenstreifen.' },
  roll: { n: 'Rollender Ball', wie: '2 × 7 Bälle, Tempo steigern', t: 'Der Ball startet hinter dem hinteren Fuß. Hände früh nach vorn, der Schläger zeigt nach hinten. Der Ball wandert eine Handbreit den Schaft hoch und rollt beim Abziehen zum Haken.', k: 'Hände früh nach vorn. Beim Abziehen rollt der Ball zum Haken.', gut: 'Du hörst und spürst das Rollen bis zum Haken.', roh: [2, 7, 14, LANDEN], ohne: 'Ohne Ball landen und einfrieren. Hände früh nach vorn, der Schläger zeigt nach hinten.' },
  hand: { n: 'Linke Hand am Knie', wie: '2 × 7 Bälle, auch mit vollem Tempo', t: 'Die linke Hand bleibt beim Abziehen neben dem vorderen Knie, die rechte drückt durch. Danach tief bleiben und weiterdrehen. Der Ellbogen darf sich am Knie abstützen, muss aber nicht.', k: 'Die linke Hand bleibt neben dem vorderen Knie, die rechte drückt durch.', gut: '5 von 10 gehen links ins Tor.', roh: [2, 7, 14, LANDEN], ohne: 'Ohne Ball abziehen und tief bleiben. Die linke Hand bleibt neben dem vorderen Knie.' },
  gasse: { n: 'Enge Gasse', wie: '2 × 7 Bälle, Tempo steigern', t: 'Stell ein Hütchen 95 cm rechts neben die Stelle, an der dein vorderer Fuß landet. Der Ball läuft links am Hütchen vorbei. So bleibt er nah am Fuß und zieht nicht nach rechts weg.', k: 'Der Ball läuft links am Hütchen vorbei, nah am Fuß.', gut: 'Höchstens 1 von 10 geht rechts am Tor vorbei.', brauch: 'ein Hütchen' },
  band: { n: 'Ball am Klebeband', wie: '2 × 7 Bälle, erst langsam', t: 'Kleb einen Streifen Klebeband 15 cm von der Spitze um den Schläger. Der Ball startet am Streifen und bleibt dort bis zur Landung. Erst beim Abziehen rollt er zum Haken.', k: 'Der Ball bleibt bis zur Landung am Streifen. Erst dann rollt er zum Haken.', gut: 'In der Zeitlupe liegt der Ball bei der Landung noch am Streifen.', brauch: 'Klebeband', roh: [2, 7, 14, LANDEN], ohne: 'Ohne Ball ziehen, landen, einfrieren. Stell dir vor, der Ball liegt noch am Streifen.' },
  hinten: { n: 'Schläger bleibt hinten', wie: '3 × 8 ohne Ball, dann 2 × 7 Bälle', t: 'Landen und einfrieren. Die Schlägerspitze bleibt 10 cm weiter hinten als gewohnt. Die Hüfte dreht zuerst, dann kommen Schultern und Hände. Ist jemand dabei, hält er die Spitze leicht fest.', k: 'Die Spitze bleibt hinten. Erst dreht die Hüfte, dann Schultern und Hände.', gut: 'Im Video dreht die Hüfte schon, während der Schläger noch hinten liegt.', roh: [3, 8, 12, [[0, 'Landen'], [3.5, 'Hüfte'], [5.5, 'Durch'], [8, 'Zurück']]], ohne: 'Landen, einfrieren. Die Hüfte dreht zuerst, der Schläger bleibt hinten. Dann durchziehen.' },
  ziele: { n: 'Vollgas auf zwei Ziele', wie: 'Serien zu 6 Bällen, volles Tempo', t: 'Drei Bälle auf Ziel 1 links, drei auf Ziel 2 innen rechts. Geht einer rechts vorbei, folgt sofort einer auf Ziel 1. Zähl die Treffer.', k: 'Drei Bälle auf Ziel 1 links, drei auf Ziel 2 innen rechts.', gut: '7 von 10 gehen bei vollem Tempo aufs Tor.', brauch: 'zwei Leibchen als Ziele im Netz' },
  flach: { n: 'Flach durchziehen', wie: '2 × 7 Bälle, volles Tempo', t: 'Der Rumpf bleibt bis nach dem Abwurf flach über dem Rasen. Spann eine Schnur in 1 Meter Höhe durchs Tor, der Ball soll darüber. Die Arme bleiben lang.', k: 'Der Rumpf bleibt flach, die Arme lang. Der Ball fliegt über die Schnur.', gut: '5 von 10 fliegen über die Schnur ins Tor.', brauch: 'eine Schnur für das Tor', roh: [2, 7, 14, LANDEN], ohne: 'Ohne Ball durchziehen und einfrieren. Der Rumpf bleibt flach über dem Rasen.' },
  frei: { n: 'Frei schlenzen', k: 'Nicht an die Übung denken, nur aufs Tor zielen.' }
};

/* ---------- Der Plan: Thema, Tempo, Haltung ohne Ball, Serien mit Ball. „fuss7“ = 7 Bälle, „!“ = volles Tempo ---------- */
const H = 'halbes Tempo', D = 'zwei Drittel Tempo', V = 'drei Viertel Tempo', Z = 'volles Tempo';
const W = (t, tempo, rpe, roh, serien, test) => { const s = serien.split(' ').map(x => { const m = /^([a-z]+)(\d+)(!?)$/.exec(x); return [m[1], +m[2], !!m[3]]; }); return { t, tempo, rpe, roh, s, test: !!test, n: s.reduce((a, x) => a + x[1], 0) + (test ? 10 : 0), voll: s.reduce((a, x) => a + (x[2] ? x[1] : 0), 0), ue: [...new Set([roh, ...s.map(x => x[0])])].filter(k => k !== 'frei') }; };
F.SCHLENZPLAN = {
  bein: { bloecke: [['Platz machen', 'Der Fuß landet offen, der Stand ist breit. So ist Platz für die Hüfte.'], ['Hüfte zuerst', 'Erst dreht die Hüfte, dann folgen Schultern und Schläger.'], ['Peitsche', 'Der Ball rollt den Schläger entlang, die Hände führen.']], wochen: [
    W('Fuß landen, breiter Stand', H, 4, 'fuss', 'fuss7 fuss7 frei12 stand7 stand7'),
    W('Fuß landen, breiter Stand', H, 4, 'fuss', 'fuss7 fuss7 frei10 stand7 stand7 frei6'),
    W('Landung unter Tempo', D, 5, 'fuss', 'fuss7 fuss7 frei10 stand7 stand7 frei10'),
    W('Erholen und testen', H, 4, 'fuss', 'stand7 stand7 frei6', 1),
    W('Hüftschalter, Schlenzen mit Pause', D, 5, 'schalter', 'pause7 pause7 frei11 pause7 pause7 frei11'),
    W('Hüftschalter, kürzere Pause', V, 5, 'schalter', 'pause7 pause7 frei10 pause7 pause7 frei10 pause7'),
    W('Hüfte zuerst, ohne Pause', V, 5, 'schalter', 'pause7 pause7 frei10 pause7 pause7 frei10 pause7 frei5'),
    W('Erholen und testen', H, 4, 'schalter', 'pause7 pause7 frei11', 1),
    W('Rollender Ball', V, 5, 'roll', 'roll7 roll7 frei10 roll7 roll7 frei10 roll7 frei5'),
    W('Rollender Ball, linke Hand am Knie', V, 6, 'hand', 'roll7 roll7 frei10! hand7 hand7 frei10! hand7 frei10'),
    W('Volles Tempo auf beide Ecken', V, 6, 'hand', 'roll7 roll7 frei10! hand7 hand7 frei10! hand7 hand5! frei10'),
    W('Erholen und Abschlusstest', H, 5, 'schalter', 'roll7 frei8 hand7 frei8', 1)] },
  schulter: { bloecke: [['Fuß auf, Ball nah', 'Der Fuß landet offen, der Ball bleibt nah am Fuß. So stimmt die Richtung.'], ['Schleuder', 'Der Ball liegt höher am Schläger, die Spitze bleibt länger hinten.'], ['Vollgas aufs Tor', 'Mit vollem Tempo auf zwei Ziele, der Rumpf bleibt flach.']], wochen: [
    W('Fuß landen, enge Gasse', H, 4, 'fuss', 'fuss7 fuss7 frei10 gasse7 gasse7 frei7'),
    W('Fuß landen, enge Gasse', D, 5, 'fuss', 'fuss7 fuss7 frei10 gasse7 gasse7 frei12'),
    W('Enge Gasse, Tempo steigern', V, 5, 'fuss', 'fuss7 fuss7 frei10 gasse7 gasse7 frei10 gasse7'),
    W('Erholen und testen', H, 4, 'fuss', 'gasse7 gasse7 frei6', 1),
    W('Ball am Klebeband', D, 5, 'band', 'band7 band7 frei10 band7 band7 frei10 band7'),
    W('Klebeband, Schläger bleibt hinten', V, 5, 'hinten', 'band7 band7 frei10 hinten7 hinten7 frei10 hinten7 frei5'),
    W('Beides in einem Zug', V, 5, 'hinten', 'band7 band7 frei10 hinten7 hinten7 frei10 hinten7 frei11'),
    W('Erholen und testen', H, 4, 'hinten', 'hinten7 hinten7 frei11', 1),
    W('Vollgas auf zwei Ziele', V, 6, 'hinten', 'hinten7 hinten7 frei10 ziele6! ziele6! ziele6! ziele6! ziele6! frei12'),
    W('Vollgas, flach durchziehen', V, 7, 'flach', 'hinten7 hinten7 frei10 ziele6! ziele6! flach7! flach7! frei10! frei12'),
    W('Vollgas unter Druck', V, 7, 'flach', 'hinten7 hinten7 frei10 ziele6! ziele6! ziele6! flach7! flach7! frei8! frei14'),
    W('Erholen und Abschlusstest', H, 5, 'hinten', 'hinten7 hinten7 frei10 ziele6', 1)] }
};
F.schlenzBlock = w => Math.min(2, Math.floor((w - 1) / 4));

/* ---------- Test: zehn Schlenzer mit vollem Tempo, gefilmt von hinten ---------- */
F.SCHLENZTEST = { bein: ['Der Fuß landet unter 45° neben der Torrichtung', 'Die Hüfte dreht vor den Schultern', 'Links triffst du genauso oft wie rechts'], schulter: ['Der Fuß landet höchstens 45° neben der Torrichtung', 'Höchstens 2 von 10 gehen rechts vorbei', 'Der Ball liegt bei der Landung noch am Klebeband'] };
/* Bilder bei 60 je Sekunde vom Abwurf bis zur Torlinie: [Bilder, km/h]. Dazwischen gerade gerechnet, außerhalb gilt derselbe Weg. */
const TEMPO = { bein: [[46, 60], [43, 65], [40, 70], [37, 75], [35, 80], [33, 85]], schulter: [[47, 60], [42, 65], [39, 70], [37, 75], [34, 80], [33, 85]] };
F.schlenzKmh = (plan, n) => { if (!(n >= 20 && n <= 90)) return null; const T = TEMPO[plan] || TEMPO.bein, l = T.length - 1; if (n >= T[0][0]) return Math.round(T[0][1] * T[0][0] / n); if (n <= T[l][0]) return Math.round(T[l][1] * T[l][0] / n); for (let i = 0; i < l; i++) { const [a, u] = T[i], [b, v] = T[i + 1]; if (n <= a && n >= b) return Math.round(u + (v - u) * (a - n) / (a - b)); } return null; };
F.schlenzTests = S => F.alleEinheiten(S).filter(e => e.k === 'schlenz' && e.st).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.z || 0) - (b.z || 0));
/* Vergleich nur mit dem eigenen letzten Test. Unter 3 Bällen und unter 4 km/h kann es Zufall sein. */
F.schlenzVergleich = (S, e) => {
  const L = F.schlenzTests(S).filter(x => x.d < e.d), v = L[L.length - 1], a = e.st, p = S.profil.plan; if (!v) return 'Dein Ausgangswert. Beim nächsten Test siehst du, was sich getan hat.'; const b = v.st, o = [], am = 'am ' + F.dtag(v.d);
  if (typeof a.tor === 'number' && typeof b.tor === 'number') { const d = a.tor - b.tor; o.push(Math.abs(d) < 3 ? `Aufs Tor etwa wie ${am} (${b.tor} von 10).` : `${Math.abs(d)} ${d > 0 ? 'mehr' : 'weniger'} aufs Tor als ${am}.`); }
  const x = F.schlenzKmh(p, a.b), y = F.schlenzKmh(p, b.b); if (x && y) o.push(Math.abs(x - y) < 4 ? `Das Tempo ist etwa gleich (${y} km/h).` : `${Math.abs(x - y)} km/h ${x > y ? 'schneller' : 'langsamer'}.`);
  return o.length ? o.join(' ') : 'Beim letzten Mal wurde etwas anderes gemessen.';
};

/* ---------- Stand: an oder aus, ab wann, welche Woche ---------- */
const teil = (S, k) => { const x = (S.schlenz || {})[k]; return x && !x.weg ? x : null; };
F.schlenzAn = S => !!F.SCHLENZPLAN[S.profil.plan] && !(teil(S, 'an') && teil(S, 'an').ja === false);
F.schlenzAb = S => { const s = F.montag(S.profil.start); return s > F.SCHLENZAB ? s : F.SCHLENZAB; };
/* nur Einheiten mit Ball bringen das Programm weiter */
const mitBall = S => F.alleEinheiten(S).filter(e => e.k === 'schlenz' && e.w >= 1 && e.w <= 12 && e.baelle > 0);
const merk = new WeakMap(), zeichen = S => { let n = 0, a = 0; for (const i in S.einheiten) { const e = S.einheiten[i]; if (e.k === 'schlenz') { n++; a += (e.z || 0) % 1e9 + (e.w || 0) * 31 + (e.baelle || 0) + (e.schmerz || 0) * 1009 + (e.weg ? 7 : 0) + +String(e.d).slice(8) * 5003; } } const P = S.profil; return [F.heute(), n, a, P.plan, P.start, P.seit, P.ziel, P.zielD, JSON.stringify(S.schlenz || 0), JSON.stringify(S.termine || 0), JSON.stringify(S.pausen || 0)].join('|'); };
const gemerkt = (S, art, mo, f) => { const s = zeichen(S); let M = merk.get(S); if (!M || M.s !== s) { M = { s, wo: new Map(), ta: new Map() }; merk.set(S, M); } if (!M[art].has(mo)) M[art].set(mo, f()); return M[art].get(mo); };
/* Programmwoche in der Woche ab Montag mo. Weiter geht es erst, wenn geschlenzt wurde: Eine ausgefallene Woche springt nicht über. */
F.schlenzWoche = (S, mo) => mo < F.SCHLENZAB || !F.schlenzAn(S) || mo < F.schlenzAb(S) ? null : gemerkt(S, 'wo', mo, () => welche(S, mo));
const welche = (S, mo) => {
  const jetzt = F.montag(F.heute()), aus = (w, grund = '') => ({ w: Math.min(w, 13), fertig: w > 12, grund }), M = teil(S, 'woche'), L = mitBall(S), hoch = l => Math.max(...l.map(e => e.w)), hier = L.filter(e => F.montag(e.d) === mo);
  if (M && M.mo === mo) return aus(F.klemm(M.w, 1, 13)); if (hier.length) return aus(hoch(hier));
  if (mo > jetzt && mo > F.schlenzAb(S)) { const v = F.schlenzWoche(S, F.plus(mo, -7)); return aus(v.w + (F.schlenzSoll(S, F.plus(mo, -7)) ? 1 : 0)); }
  const vor = [...L.map(e => F.montag(e.d)), ...(M ? [M.mo] : [])].filter(x => x < mo).sort().pop(); if (!vor) return aus(1);
  const dort = L.filter(e => F.montag(e.d) === vor), w = M && M.mo === vor ? M.w : hoch(dort), g = Math.round(F.abstand(vor, mo) / 7), weh = Math.max(0, ...dort.map(e => e.schmerz || 0));
  if (!dort.length || w > 12) return aus(w); if (weh >= 3) return aus(w, `Beim letzten Mal war der Schmerz bei ${weh} von 10. Darum bleibt es bei Woche ${w}.`);
  if (g >= 5) return aus(Math.max(1, w - 2), `Dein letztes Schlenzen ist ${g} Wochen her. Darum geht es etwas kleiner weiter.`); if (g >= 3) return aus(w, `Dein letztes Schlenzen ist ${g} Wochen her. Darum kommt Woche ${w} noch einmal.`); return aus(w + 1);
};

/* ---------- Die Tage: zweimal pro Woche, nie zwei hintereinander, nicht am Tag vor einem Spiel ---------- */
const GERN = [.4, 0, .3, .1, 0, .15, null];
/* so oft in dieser Woche: an zwei Spieltagen oder in Prüfungen einmal, in einer langen Pause gar nicht */
F.schlenzSoll = (S, mo) => { if (!F.schlenzAn(S) || mo < F.schlenzAb(S)) return 0; const l = F.wocheLage(S, mo); if (l.voll >= 5) return 0; let sp = 0; for (let i = 0; i < 7; i++) if (F.termineRoh(S, F.plus(mo, i)).some(t => t.spiel)) sp++; return sp >= 2 || l.voll >= 3 || l.schule >= 3 || (S.profil.seit || '') > F.plus(mo, 3) ? 1 : 2; };
/* Preis eines Tages, null = passt nicht */
const preis = (S, d) => {
  const T = F.termineRoh(S, d), st = F.stufeAm(S, d), g = GERN[F.wt(d)]; if (g === null || F.vollePause(S, d) || T.some(t => t.spiel || t.zu) || F.termineRoh(S, F.plus(d, 1)).some(t => t.spiel) || (st && (st.frei || st.probe || (st.ruhig && st.f < .7)))) return null;
  if (F.ziel(S) === 'triathlon' && F.gueltig(S.profil.zielD || '')) { const a = F.abstand(d, S.profil.zielD); if (a >= -1 && a <= 2) return null; }
  return g + (T.some(t => t.lauf) ? .9 : 0) + (T.some(t => !t.lauf && t.rpe >= 4) ? .3 : 0) + (st ? .3 : 0);
};
const ABSTAND = { 2: .6, 3: 0, 4: 0, 5: .3 }, luft = (a, b) => ABSTAND[Math.abs(F.abstand(a, b))] ?? .5;
const suche = (S, mo, n, ab, gesetzt, raus) => {
  const K = []; if (n > 0) for (let i = 0; i < 7; i++) { const d = F.plus(mo, i); if (d < ab || raus.includes(d) || gesetzt.some(x => Math.abs(F.abstand(x, d)) < 2)) continue; const c = preis(S, d); if (c !== null) K.push([d, c + gesetzt.reduce((s, x) => s + luft(x, d), 0)]); }
  if (!K.length) return []; let b = null; if (n > 1) K.forEach(([x, a], i) => K.slice(i + 1).forEach(([y, c]) => { if (F.abstand(x, y) < 2) return; const s = a + c + luft(x, y); if (!b || s < b.s - 1e-9) b = { s, t: [x, y] }; })); return b ? b.t : [K.reduce((p, q) => q[1] < p[1] - 1e-9 ? q : p)[0]];
};
/* Tage einer Woche: [{ d, da }]. da = schon gemacht. Feste Wochentage und Verschobenes gehen vor. */
F.schlenzTage = (S, mo) => mo < F.SCHLENZAB || !F.schlenzAn(S) || mo < F.schlenzAb(S) ? [] : gemerkt(S, 'ta', mo, () => {
  const w = F.schlenzWoche(S, mo); if (!w) return []; const heute = F.heute(), so = F.plus(mo, 6), seit = S.profil.seit || '', drin = d => d >= mo && d <= so, da = [...new Set(F.alleEinheiten(S).filter(e => e.k === 'schlenz' && drin(e.d)).map(e => e.d))]; if (w.fertig) return da.sort().map(d => ({ d, da: true }));
  const raus = [], ziel = []; let weg = 0; Object.entries(S.schlenz || {}).forEach(([d, x]) => { if (!F.gueltig(d) || !drin(d) || !x || x.weg) return; raus.push(d); if (x.aus) weg++; else if (F.gueltig(x.nach || '') && drin(x.nach)) ziel.push(x.nach); }); const hin = ziel.filter(d => !raus.includes(d)), fest = teil(S, 'tage'); let L;
  if (fest && Array.isArray(fest.wt) && fest.wt.length) L = [...fest.wt.map(i => F.plus(mo, i)).filter(d => !raus.includes(d) && d >= seit && !F.vollePause(S, d)), ...hin];
  else { const laeuft = mo === F.montag(heute), gesetzt = [...new Set([...da, ...hin.filter(d => !laeuft || d >= heute)])]; L = [...gesetzt, ...suche(S, mo, F.schlenzSoll(S, mo) - gesetzt.length - weg, laeuft && heute > seit ? heute : seit > mo ? seit : mo, gesetzt, raus)]; }
  return [...new Set(L)].sort().map(d => ({ d, da: da.includes(d) }));
});
F.schlenzFest = S => { const t = teil(S, 'tage'); return t && Array.isArray(t.wt) && t.wt.length ? t.wt : null; };
/* Als Termin für den Rest der App: So plant sie darum herum */
F.schlenzAm = (S, d) => { if (d < F.SCHLENZAB) return null; const mo = F.montag(d); if (!F.schlenzTage(S, mo).some(t => t.d === d)) return null; const w = F.schlenzWoche(S, mo); if (w.fertig) return null; return { id: 'schlenz', art: 'schlenz', a: 'ball', n: 'Schlenztechnik', min: dauer(S.profil.plan, w.w), rpe: F.SCHLENZPLAN[S.profil.plan].wochen[w.w - 1].rpe, schlenz: 1, w: w.w }; };

/* ---------- Was heute gut ist: an gelben Tagen und auf dem Weg zurück weniger ---------- */
F.schlenzHeute = (S, d) => {
  const mo = F.montag(d), W = F.schlenzWoche(S, mo); if (!W || W.fertig) return null; const P = F.SCHLENZPLAN[S.profil.plan].wochen[W.w - 1], st = F.stufeAm(S, d), a = d === F.heute() ? F.ampel(S, d) : { f: null }, wie = (S.tage[d] || {}).wie; let f = 1, grund = '';
  if (st) { f = st.schule ? .75 : st.ruhig ? Math.min(.6, st.f || .6) : st.f || .6; grund = st.schule ? 'Prüfungen: etwas weniger Bälle.' : 'Du steigst gerade wieder ein: weniger Bälle, kein volles Tempo.'; } if (a.f === 'gelb' && wie !== 'plan' && f > .6) { f = .6; grund = a.privat ? 'Heute etwas weniger Bälle, kein volles Tempo.' : 'Ampel Gelb: weniger Bälle, kein volles Tempo.'; }
  const getestet = F.schlenzTests(S).some(e => F.montag(e.d) === mo), letzte = !F.schlenzTage(S, mo).some(t => t.d > d && !t.da);
  return { w: W.w, P, f, grund, n: f < 1 ? Math.max(14, Math.round(P.n * f)) : P.n, test: P.test && f === 1 && !getestet && letzte };
};
/* Serien auf eine kleinere Zahl kürzen, ohne volles Tempo */
const kuerzer = (s, n) => { const o = []; let r = n; for (const [k, m] of s) { if (r <= 0) break; const x = r - m > 0 && r - m < 4 ? r : Math.min(m, r); o.push([k, x, false]); r -= x; } return o; };

/* ---------- Der Ablauf: Aufwärmen, Haltung ohne Ball, Serien mit Ball, dehnen ---------- */
const VOR = 8, LANG = 14, NACH = 10; F.SCHLENZVOR = VOR;
const DEHNEN = [['Hüftbeuger dehnen', 'Großer Schritt, linkes Bein hinten. Po fest, Becken nach vorn schieben.', 45], ['Andere Seite', 'Jetzt ist das rechte Bein hinten.', 45], ['Gesäß dehnen', 'Halt dich am Tor fest. Linken Knöchel aufs rechte Knie, langsam tiefer.', 45], ['Andere Seite', 'Rechten Knöchel aufs linke Knie.', 45], ['Beine innen', 'Breiter Stand, Gewicht langsam nach links und rechts.', 60]];
const zahlwort = n => ['', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'][n] || String(n);
F.schlenzProgramm = (S, d, o = {}) => {
  const p = S.profil.plan, PL = F.SCHLENZPLAN[p], w = F.klemm(o.w || (F.schlenzWoche(S, F.montag(d)) || {}).w || 1, 1, 12), P = PL.wochen[w - 1], U = F.SCHLENZUEB, X = F.WARM || {}, bl = [], drin = !!o.drinnen, test = !drin && (o.test ?? P.test), f = o.f || 1, mitDehnen = p === 'bein' && S.profil.fall === 'C' ? DEHNEN.slice(2) : DEHNEN;
  const G = { 1: 'Aufwärmen', 2: 'Haltung ohne Ball', 3: 'Mit Ball', 4: 'Test', 5: 'Hüfte dehnen' }, dazu = (g, b) => bl.push({ z: 1, w: G[g], g: { i: g, n: G[g], t: G[g] }, ...b, sag: b.sag || b.n + '. ' + (b.t || '') }), warm = (k, s, t) => { const x = X[k]; if (x) dazu(1, { n: x[0], t: t || x[1], f: x[2], s }); };
  if (drin) { dazu(1, { n: 'Auf der Stelle laufen', t: 'Ruhig anfangen, die Arme mitnehmen.', f: 'laufen', s: 120 }); warm('huefte', 60); warm('hinge', 45); }
  else { warm('los', 240); warm('huefte', 60); warm('hinge', 45); warm(p === 'bein' ? 'boxsquat' : 'lunge', 45); }
  dazu(1, { n: 'Oberkörper drehen', t: 'Schläger quer vor der Brust, breiter Stand. Langsam nach links und rechts.', f: '', s: 45 });
  if (!drin) { warm('pass', 300); dazu(1, { n: 'Fünf lockere Schlenzer', t: 'Ganz ruhig, nur zum Reinkommen.', f: 's:frei', s: VOR + 4 * 25 + NACH, takt: 25, anz: 5, locker: 1 }); }
  /* Haltung ohne Ball, langsam und mit Einfrieren */
  const roh = k => { const [n, m, s, R] = U[k].roh; for (let i = 0; i < n; i++) { if (i) dazu(2, { n: 'Kurz lockern', t: 'Gleich noch einmal.', f: '', s: 25, p: 1 }); const vor = i ? VOR : LANG; dazu(2, { n: U[k].n, t: U[k].ohne, f: 'o:' + k, s: vor + m * s, vor, rufe: R, je: s, anz: m, sag: i ? U[k].n + ', ' + (i + 1) + '. Serie.' : 'Ohne Ball: ' + U[k].n + '. ' + U[k].ohne }); } };
  roh(P.roh); if (drin) { const z = P.ue.find(k => k !== P.roh && U[k].roh) || P.roh; dazu(2, { n: 'Kurz lockern', t: 'Gleich: ' + U[z].n, f: '', s: 40, p: 1 }); roh(z); }
  let baelle = 0; if (!drin) {
    const ziel = P.n - (P.test ? 10 : 0), serien = f < 1 ? kuerzer(P.s, Math.max(14, Math.round(P.n * f))) : P.test && !test ? [...P.s, ['frei', 10, false]] : P.s, tempo = f < 1 ? H : P.tempo, takt = ziel >= 60 ? 20 : 25, war = {}; dazu(3, { n: 'Bälle bereitlegen', t: 'Zehn Bälle, das Handy an den Rand.', f: '', s: 45, p: 1, sag: 'Leg die Bälle bereit. Zuerst: ' + U[serien[0][0]].n + '. ' + U[serien[0][0]].k });
    serien.forEach(([k, n, voll], i) => {
      const u = U[k], T = voll ? Z : tempo, vor = serien[i - 1]; if (i) { const hart = vor[2], s = hart ? (vor[0] === 'ziele' ? 160 : 100) : 45; dazu(3, { n: 'Bälle holen', t: 'Gleich: ' + u.n + ', ' + n + (n === 1 ? ' Ball' : ' Bälle') + (hart ? '. Trinken, locker gehen.' : ''), f: '', s, p: 1, w: 'Pause', sag: 'Bälle holen.' + (hart ? ' Lange Pause, trink etwas.' : '') + (war[k] ? '' : ' Gleich: ' + u.n + '. ' + u.k) }); }
      dazu(3, { n: u.n, t: u.k, f: 's:' + k, s: VOR + (n - 1) * takt + NACH, takt, anz: n, voll: voll ? 1 : 0, tempo: T, w: `Serie ${i + 1} von ${serien.length}`, sag: `${u.n}. ${zahlwort(n)} Bälle, ${T}.` }); war[k] = 1; baelle += n;
    });
    if (test) { dazu(4, { n: 'Handy aufstellen', t: 'Von hinten, 1,5 m hoch, 60 Bilder pro Sekunde, das ganze Tor im Bild.', f: '', s: 90, p: 1, sag: 'Gleich kommt der Test. Stell das Handy auf.' }); dazu(4, { n: 'Test: 10 Schlenzer', t: 'Volles Tempo, Ball an der Kreislinie. Film mit der Kamera, tippe danach auf Weiter.', f: 's:frei', s: 330, test: 1, sag: 'Test. Zehn Schlenzer mit vollem Tempo.' }); baelle += 10; }
  }
  mitDehnen.forEach(([n, t, s]) => dazu(5, { n, t, f: '', s })); const s = bl.reduce((a, b) => a + b.s, 0);
  return { k: 'schlenz', art: 'ball', n: drin ? 'Schlenztechnik ohne Ball' : 'Schlenztechnik', min: Math.round(s / 60), bl, baelle, x: { w, test: !!test, drin, f } };
};
const lang = {}, dauer = (p, w) => lang[p + w] || (lang[p + w] = F.schlenzProgramm({ profil: { plan: p, fall: 'A' } }, F.SCHLENZAB, { w }).min);
/* der wievielte Ball gerade dran ist: 0 = gleich geht es los */
F.schlenzBall = (b, um) => { const v = b.vor || VOR; return um < v ? 0 : Math.min(b.anz, Math.floor((um - v) / b.takt + 1e-6) + 1); };
/* das Kommando ohne Ball: [Nummer, Wort] */
F.schlenzRuf = (b, um) => { const t = um - (b.vor || VOR); if (t < 0) return null; const r = Math.floor(t / b.je + 1e-6), x = t - r * b.je; if (r >= b.anz) return null; let i = 0; while (i < b.rufe.length - 1 && x >= b.rufe[i + 1][0] - 1e-6) i++; return { nr: r * b.rufe.length + i, wort: b.rufe[i][1], mal: r + 1 }; };
/* Was gerade zu sehen ist: Sekunden bis zum nächsten Signal, Anteil davon, Zeile darüber, großes Wort */
F.schlenzStand = (b, um) => {
  const v = b.vor || VOR; if (b.takt) { const n = F.schlenzBall(b, um), ab = n ? v + (n - 1) * b.takt : 0, bis = n < b.anz ? v + n * b.takt : b.s; return { rest: bis - um, p: (um - ab) / (bis - ab), zeile: n ? `Ball ${n} von ${b.anz}` : 'gleich', gross: n ? String(n) : '' }; }
  if (b.rufe) { const r = F.schlenzRuf(b, um); if (!r) { const vorher = um < v; return { rest: vorher ? v - um : b.s - um, p: vorher ? um / v : 1, zeile: vorher ? 'gleich' : 'geschafft', gross: '' }; } const i = r.nr % b.rufe.length, a = v + (r.mal - 1) * b.je, ab = a + b.rufe[i][0], bis = i + 1 < b.rufe.length ? a + b.rufe[i + 1][0] : a + b.je; return { rest: bis - um, p: (um - ab) / (bis - ab), zeile: `${r.mal} von ${b.anz}`, gross: r.wort }; }
  return null;
};
/* was die Stimme zum Signal sagt: [Merker, Text], nur kurz nach dem Signal */
F.schlenzSagt = (b, um) => {
  const v = b.vor || VOR; if (b.takt) { const n = F.schlenzBall(b, um); return n && um - v - (n - 1) * b.takt < 1.4 ? ['b' + n, n === b.anz && n > 1 ? 'Letzter Ball' : 'Ball ' + n] : null; }
  if (b.rufe) { const r = F.schlenzRuf(b, um); if (!r) return null; const i = r.nr % b.rufe.length; return um - v - (r.mal - 1) * b.je - b.rufe[i][0] < 1.2 ? ['r' + r.nr, r.wort] : null; } return null;
};
/* Signaltöne eines Abschnitts: [Sekunde, Tonfolge]. Vor dem ersten Ball zählt es herunter. */
F.schlenzToene = b => {
  const v = b.vor || VOR, L = []; if (b.takt) for (let i = 0; i < b.anz; i++) L.push([v + i * b.takt, i ? [[0, 988, .26]] : [[-3, 740, .12], [-2, 740, .12], [-1, 740, .12], [0, 988, .34]]]);
  if (b.rufe) for (let m = 0; m < b.anz; m++) b.rufe.forEach(([s], i) => L.push([v + m * b.je + s, i === 0 ? [[0, 988, .22]] : i === b.rufe.length - 1 ? [[0, 587, .14], [.2, 587, .14]] : [[0, 740, .3]]])); return L;
};
/* Bälle bis zu einer Stelle im Ablauf, ohne die lockeren vom Aufwärmen */
F.schlenzGespielt = (bl, pos) => { let a = 0, n = 0; bl.forEach(b => { const um = pos - a; a += b.s; if (um <= 0) return; if (b.takt && !b.locker) n += um >= b.s ? b.anz : F.schlenzBall(b, um); else if (b.test && um >= b.s * .5) n += 10; }); return n; };

/* ---------- Hinweise zu einem Schlenztag: das Wichtigste zuerst ---------- */
const TABU = ['Leiste', 'Knie', 'Rücken', 'Rechte Schulter'];
F.schlenzHinweise = (S, d) => {
  const L = [], sag = (f, t) => L.push({ f, t }), heute = F.heute(), t = S.tage[d] || {}, a = F.ampel(S, d), mo = F.montag(d), spiel = n => F.termineRoh(S, F.plus(d, n)).some(x => x.spiel), war = x => F.einheitenAm(S, x).some(e => e.k === 'schlenz'), M = {};
  if (t.check && d <= heute) { Object.entries(t.kk || {}).forEach(([k, v]) => { const o = F.koerperOrt(k); if (v && v.s > 0) M[o] = Math.max(M[o] || 0, v.s); }); if (!Object.keys(M).length && t.schmerz > 0 && t.ort) M[t.ort] = t.schmerz; }
  const O = Object.entries(M).sort((x, y) => y[1] - x[1]), b = O.find(([o]) => TABU.includes(o)); if (b) sag('rot', `${b[0]} heute bei ${b[1]} von 10: Lass das Schlenzen heute besser weg. Ist es nach zwei Tagen noch da, lass es ärztlich abklären.`);
  if (!b && a.f === 'rot' && d <= heute) sag('rot', 'Ampel Rot: Heute besser kein Schlenzen. Verschieb es oder lass es weg.'); if (!b) O.forEach(([o, s]) => sag('gelb', `${o} heute bei ${s} von 10. Mach nur die Haltung ohne Ball und hör auf, wenn es mehr wird.`));
  if (S.profil.plan === 'bein' && S.profil.fall === 'C') sag('gelb', 'Hüftbeuger gereizt: Beim Schlenzen arbeitet er mit. Üb nur ohne Ball, bis er wieder ruhig ist.'); if (S.profil.plan === 'bein' && S.profil.fall === 'B') sag('gelb', 'Vorfuß empfindlich: Lande weich, mach weniger Schritte und hör auf, wenn es drückt.');
  if (spiel(0)) sag('gelb', 'An dem Tag ist Spiel. Schlenzen passt besser an einen anderen Tag.'); else if (spiel(1)) sag('gelb', (d === heute ? 'Morgen' : 'Am Tag danach') + ' ist Spiel. Verschieb das Schlenzen lieber.');
  if (war(F.plus(d, -1)) && !war(d)) sag('gelb', (d === heute ? 'Gestern' : 'Am Tag davor') + ' war schon Schlenzen. Dazwischen gehört ein Tag Pause.'); const n = F.einheitenAm ? [0, 1, 2, 3, 4, 5, 6].filter(i => F.plus(mo, i) !== d && war(F.plus(mo, i))).length : 0; if (n >= 2 && !war(d)) sag('gelb', 'Zweimal hast du diese Woche schon geschlenzt. Mehr bringt nicht mehr: Viele Schlenzer belasten Hüfte und Rücken.');
  if (F.schlenzSoll(S, mo) === 1 && F.schlenzTage(S, mo).length > 1 && F.wocheLage(S, mo).voll < 3) sag('', F.wocheLage(S, mo).schule >= 3 ? 'Prüfungszeit: Einmal Schlenzen genügt diese Woche.' : 'Diese Woche sind zwei Spieltage. Einmal Schlenzen genügt.');
  const h = F.schlenzHeute(S, d); if (h && h.grund) sag('gelb', h.grund); const W = F.schlenzWoche(S, mo); if (W && W.grund) sag('', W.grund);
  const offen = F.schlenzOffen(S, d); if (offen.length && h) { const x = offen.filter(k => h.P.ue.includes(k)); if (x.length) sag('', `Letztes Mal noch nicht: ${x.map(k => F.SCHLENZUEB[k].n).join(' und ')}. Nimm dir dafür heute Zeit.`); }
  if ([11, 0, 1].includes(F.datum(d).getMonth())) sag('', 'Frost oder Eis auf dem Platz? Dann üb drinnen ohne Ball.'); return L;
};
/* Übungen, die beim letzten Mal noch nicht geklappt haben */
F.schlenzOffen = (S, vor) => { const e = F.alleEinheiten(S).find(x => x.k === 'schlenz' && x.ok && x.d < vor); return e ? Object.keys(e.ok).filter(k => e.ok[k] === 0 && F.SCHLENZUEB[k]) : []; };
/* „Di und Fr“ */
F.schlenzTageText = (S, mo) => F.schlenzTage(S, mo).map(t => F.WK[F.wt(t.d)]).join(', ').replace(/, (\w+)$/, ' und $1');
/* ein Satz für den Bericht: „2 von 2, 80 Bälle, Woche 3. Klappt noch nicht: Breiter Stand. Test: 6 von 10 aufs Tor, 62 km/h.“ */
F.schlenzSatz = (S, B) => { if (B.fertig && !B.n) return 'Schlenztechnik: Programm geschafft'; const L = [`Schlenztechnik: ${B.n}${B.soll ? ' von ' + B.soll : '×'}${B.baelle ? ', ' + B.baelle + ' Bälle' : ''}${B.fertig ? '' : ', Woche ' + B.w + ' von 12'}`], nicht = [...new Set(B.e.flatMap(e => Object.keys(e.ok || {}).filter(k => e.ok[k] === 0)))].filter(k => F.SCHLENZUEB[k]), t = B.test && B.test.st, v = t && F.schlenzKmh(S.profil.plan, t.b); if (nicht.length) L.push('Klappt noch nicht: ' + nicht.map(k => F.SCHLENZUEB[k].n).join(', ')); if (t) L.push('Test: ' + [typeof t.tor === 'number' ? t.tor + ' von 10 aufs Tor' : '', typeof t.vorbei === 'number' ? t.vorbei + ' rechts vorbei' : '', v ? v + ' km/h' : ''].filter(Boolean).join(', ')); return L.join('. '); };
/* alles auf einen Blick, auch für den Bericht an den Trainer */
F.schlenzBilanz = (S, mo) => { const W = F.schlenzWoche(S, mo); if (!W) return null; const E = F.alleEinheiten(S).filter(e => e.k === 'schlenz' && e.d >= mo && e.d <= F.plus(mo, 6)).reverse(), soll = W.fertig ? 0 : F.schlenzSoll(S, mo); return { w: W.w, fertig: W.fertig, soll, n: E.length, baelle: E.reduce((s, e) => s + (e.baelle || 0), 0), e: E, test: E.find(e => e.st) || null }; };
})();
