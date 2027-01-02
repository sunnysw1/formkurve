/* Zwei Optionen für jeden Tag, „Heute nicht“ und die Hinweise auf mögliche Probleme.
   Hier wird nichts gesperrt: Die App empfiehlt, sie entscheidet. Läuft ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
const LAUF = F.LAUF, STOSS = [...LAUF, 'athletik', 'testtag'], art = k => F.TYP[k].art;

/* ---------- Was eine Einheit belastet ---------- */
const REGION = {
  Schienbein: k => STOSS.includes(k) || k === 'gehzug', 'Fuß': k => STOSS.includes(k) || k === 'gehzug', Bein: k => STOSS.includes(k) || k === 'rad_int',
  Knie: k => STOSS.includes(k) || k === 'rad_int' || k === 'rad_tempo', Leiste: k => STOSS.includes(k) || art(k) === 'rad',
  Vorfuß: k => STOSS.includes(k) || ['rad', 'gehen'].includes(art(k)) || (art(k) === 'kraft' && k !== 'entlastet'), 'Rechte Schulter': k => art(k) === 'schwimmen'
};
F.belastet = (k, ort) => !!(REGION[ort] && F.TYP[k] && REGION[ort](k));
/* Was heute empfindlich ist: der eingestellte Zustand und der Schmerz aus dem Check-in */
F.empfindlich = (S, d) => { const L = [], f = S.profil.plan === 'bein' ? S.profil.fall : 'A', t = S.tage[d] || {}; if (f === 'B') L.push({ ort: 'Vorfuß', fall: 1 }); if (f === 'C') L.push({ ort: 'Leiste', fall: 1 }); if (t.check && t.kk && Object.keys(t.kk).length) { const M = {}; Object.entries(t.kk).forEach(([k, v]) => { const o = F.koerperOrt(k); if (REGION[o] && v && v.s > 0) M[o] = Math.max(M[o] || 0, v.s); }); Object.entries(M).sort((a, b) => b[1] - a[1]).forEach(([ort, s]) => L.push({ ort, s })); } else if (t.check && t.schmerz > 0 && REGION[t.ort]) L.push({ ort: t.ort, s: t.schmerz }); return L; };

/* ---------- Die zweite Option: gleiches Ziel, anderer Weg ---------- */
const spielIn = (S, d, n) => F.termineAm(S, F.plus(d, n)).some(t => t.spiel);
const LEICHT = ['schwimm', 'schwimm_technik', 'rad_locker', 'aktiv', 'gehen', 'ruhe'];
/* so lange kann sie am Stück laufen, soweit der Plan es weiß */
const laufKann = (S, Z) => F.basis0(S).lauf * Math.pow(1.08, Math.max(0, Z.lv));
const partner = (S, Z, i, k) => {
  const p = Z.p, stoss = j => { const x = p[j]; return !!x && (STOSS.includes(x[0]) || !!(x[2] || {}).hockey || !!(x[2] || {}).spiel); }, laufen = F.laeuft(S) && !stoss(i - 1) && !stoss(i + 1);
  return {
    lauf: laufKann(S, Z) < 27 ? 'laufstufe' : 'rad_grund', lauf_lang: 'rad_lang', lauf_fahrt: 'rad_tempo', lauf_tempo: 'rad_tempo', lauf_int: 'rad_int:kurz', lauf_lint: 'rad_int:lang', lauf_huegel: 'rad_int:lang', sprint: Z.w % 2 ? 'rad_int:kurz' : 'athletik', laufstufe: 'rad_grund',
    rad_locker: 'schwimm', rad_grund: laufen ? 'lauf' : 'schwimm', rad_lang: laufen ? 'lauf_lang' : 'schwimm_lang', rad_tempo: laufen ? 'lauf_tempo' : 'schwimm_tempo', rad_int: laufen ? 'lauf_int' : 'schwimm_tempo', koppel: laufen ? 'lauf_lang' : 'rad_lang',
    schwimm: 'rad_locker', schwimm_technik: 'rad_grund', schwimm_lang: 'rad_grund', schwimm_tempo: 'rad_tempo',
    haupt: 'athletik', zusatz: 'athletik', erhalt: 'athletik', athletik: 'erhalt', entlastet: 'schwimm', aktiv: 'gehen', gehzug: F.laeuft(S) ? 'laufstufe' : 'schwimm', gehen: 'rad_locker', ruhe: 'gehen'
  }[k] || 'rad_locker';
};
const mach = (S, Z, k) => { const [q, form] = k.split(':'), [n, m, x] = F.passend(F.zielEinheit(S, q, Z.lv, Z.wi, { form }), Z.gr); return [n, n === 'gehen' ? 30 : m, x || {}]; };
const zweite = (S, Z, i, d, a) => {
  const M = Z.zwei || (Z.zwei = {}); if (M[i]) return M[i]; let k = partner(S, Z, i, a[0]);
  /* Rennwoche und die Woche danach: kurz und locker */
  if (['rennen', 'ruhig'].includes(Z.wi.typ)) { k = a[0] === 'ruhe' || a[0] === 'aktiv' ? 'gehen' : a[0] === 'rad_locker' ? 'schwimm' : 'rad_locker'; return M[i] = [k, F.klemm(a[1], 20, 30), {}]; }
  /* am Tag vor einem Spiel ist die zweite Option die kurze Aktivierung, zwei Tage davor nichts Schweres */
  if (spielIn(S, d, 1)) k = a[0] === 'aktiv' ? 'gehen' : 'aktiv'; else if (spielIn(S, d, 2) && F.SCHWER.includes(k.split(':')[0])) k = art(a[0]) === 'kraft' ? 'aktiv' : 'rad_grund';
  /* nach einer Pause: zur Probe kurz und locker, danach kürzer wie Option 1 */
  const st = F.stufeAm(S, d); if (st && st.probe) return M[i] = F.laeuft(S) && laufKann(S, Z) >= 15 ? ['lauf', 15, { probe: 1 }] : ['schwimm', 20, { probe: 1 }];
  return M[i] = F.passendZurStufe(mach(S, Z, k), st);
};
/* sanfte Alternative, wenn beide Optionen das treffen würden, was gerade empfindlich ist */
const sanft = (S, Z, a, frei) => { const L = art(a[0]) === 'kraft' ? ['entlastet', 'schwimm', 'gehen'] : art(a[0]) === 'schwimmen' ? ['rad_grund', 'gehen'] : ['schwimm', 'rad_locker', 'gehen']; const k = L.find(x => x !== a[0] && (x !== 'entlastet' || F.KRAFT[S.profil.plan].entlastet) && frei(x)); return k ? mach(S, Z, k) : null; };

/* a = Option 1, b = Option 2, emp = was die App empfiehlt, fest = Spiel, Hockey, Renntag oder frei gehaltener Tag */
F.optionen = (S, d) => {
  const pa = F.vollePause(S, d); if (pa) return { a: ['ruhe', 0, { pause: pa.art }], b: null, emp: 1, fest: true };
  const Z = F.zw(S, F.planwoche(S, d)), i = F.wt(d), a = Z.p[i], x = a[2] || {}; if (a[0] === 'rennen' || x.spiel || x.hockey || x.zu || x.pause || x.nach) return { a, b: null, emp: 1, fest: true };
  let b = zweite(S, Z, i, d, a), emp = 1; const L = F.empfindlich(S, d), trifft = k => L.some(l => F.belastet(k, l.ort));
  if (L.length && trifft(a[0])) { if (trifft(b[0])) b = sanft(S, Z, a, k => !trifft(k)) || b; if (!trifft(b[0])) emp = 2; }
  else if (b[0] === 'laufstufe' && laufKann(S, Z) < 15) emp = 2;
  return { a, b, emp };
};
/* Wahl festhalten: 1, 2, 0 = heute nicht, null = wieder die Empfehlung. Gibt zurück, was vorher galt. */
F.waehle = (S, d, o) => {
  const O = F.optionen(S, d), alt = S.tausch[d], z = F.jetzt(); S.tausch[d] = o === 0 ? { o: 0, k: 'ruhe', m: 0, x: { nicht: 1 }, z } : o === 1 ? { o: 1, z } : o === 2 && O.b ? { o: 2, k: O.b[0], m: O.b[1], x: O.b[2] || {}, z } : { weg: 1, z }; return alt;
};
/* Was trainiert wurde, steht fest: Ändert sich später die Empfehlung, bleibt der Tag, wie er war */
F.festhalten = (S, d) => { const t = S.tausch[d], r = F.roh(S, d); if (r && (r.o === 1 || r.o === 2) && !(t && !t.weg)) F.waehle(S, d, r.o); };
F.waehleZurueck = (S, d, alt) => { S.tausch[d] = alt ? { ...alt, z: F.jetzt() } : { weg: 1, z: F.jetzt() }; };

/* ---------- Hinweise auf mögliche Probleme: das Wichtigste zuerst ---------- */
const ROT = {
  krank: 'Infekt oder Fieber: Trainier am besten erst wieder, wenn du dich gesund fühlst und kein Fieber mehr hast.', schwindel: 'Schwindel: Heute besser Pause. Kommt er wieder, lass ihn ärztlich abklären.',
  stechend: 'Stechender oder stärker werdender Schmerz: Lass es heute und sag deinem Trainer Bescheid. Bleibt er, gehört er ärztlich abgeklärt.', hinken: 'Du hinkst: Heute besser Pause. Ist es morgen nicht weg, lass es abklären.'
};
const PROBLEM = {
  bein: {
    laufen: w => `Schienbein: Bis 2 von 10 ist in Ordnung. Wird es mehr, hör auf und nimm beim nächsten Mal ${w || 'etwas ohne Laufen'}.`, schnell: w => `Schnelles Laufen und Springen belasten die Schienbeine am meisten. Mehr als 2 von 10? Dann hör auf und nimm beim nächsten Mal ${w || 'etwas ohne Laufen'}.`,
    rad: () => 'Zwickt es in der Leiste, fahr locker heim. Drückt es vorn am Fuß, schieb den Mittelfuß aufs Pedal.', schwimmen: () => 'Zwickt es am Schienbein oder in der Leiste, nimm den Pull Buoy zwischen die Beine.', gehen: () => 'Zwickt es beim Gehen, werde langsamer oder kürz ab.', kraft: () => 'Zwickt etwas, tippe im Training auf „Zwickt?“ und nimm eine andere Übung.'
  },
  schulter: {
    schwimmen: w => `Zwickt die rechte Schulter, wechsle auf Brust oder mach eine Pause. Wird es nicht besser, nimm beim nächsten Mal ${w || 'etwas anderes'}.`, rad: () => 'Zieht die rechte Schulter, greif oben am Lenker, Ellbogen locker, und richte dich auf.',
    schnell: () => '', athletik: () => 'Drückt der rechte Unterarm beim Stützen, beende den Satz. Arme ruhig nach oben führen, nicht ruckartig.', kraft: () => 'Zwickt die rechte Schulter, tippe im Training auf „Zwickt?“ und nimm eine andere Übung.'
  }
};
/* der stehende Hinweis zu einer Einheit, auch in der Bibliothek */
F.problem = (S, k, andere) => { const P = PROBLEM[S.profil.plan], T = F.TYP[k]; if (!T || k === 'ruhe') return ''; const f = P[k] || (STOSS.includes(k) && k !== 'koppel' && (F.SCHNELL.includes(k) || k === 'athletik' || k === 'testtag') && k !== 'lauf_fahrt' && k !== 'lauf_tempo' ? P.schnell : k === 'koppel' && S.profil.plan === 'bein' ? P.laufen : P[T.art]); return f ? f(andere) : ''; };
/* längster Lauf der letzten 30 Tage, ab zwei eingetragenen Läufen */
const laengster = (S, d) => { let l = 0, n = 0; F.alleEinheiten(S).forEach(e => { const a = F.abstand(e.d, d); if (a < 1 || a > 30 || (e.art !== 'laufen' && !(e.laufmin > 0)) || e.k === 'rennen') return; n++; l = Math.max(l, e.laufmin || e.min || 0); }); return n > 1 ? l : 0; };
const gemacht = (S, d) => F.einheitenAm(S, d), stossTag = (S, d) => { const E = gemacht(S, d); if (E.some(e => e.art === 'laufen' || e.art === 'hockey' || e.k === 'koppel' || e.k === 'athletik')) return true; if (d < F.heute() || E.length) return false; const u = F.einheit(S, d); return !!u && (STOSS.includes(u.k) || u.frei === 'hockey' || u.frei === 'spiel'); };
F.hinweise = (S, d, u = F.einheit(S, d)) => {
  if (!u) return []; const H = [], heute = F.heute(), t = S.tage[d] || {}, a = F.ampel(S, d), k = u.k, dazu = (f, x) => { if (x) H.push({ f, t: x }); }, O = u.o === 1 || u.o === 2 ? F.optionen(S, d) : null, andere = ort => { const x = O && O.b && (u.o === 1 ? O.b : O.a); return x && !F.belastet(x[0], ort) ? 'Option ' + (u.o === 1 ? 2 : 1) : ''; };
  if (d <= heute && a.f === 'rot') { (t.warn || []).forEach(w => dazu('rot', ROT[w])); if (t.schmerz >= 3) dazu('rot', `Schmerz ${t.schmerz} von 10${t.ort && t.ort !== 'Anderswo' ? ', ' + t.ort : ''}: Heute besser Pause oder etwas, das die Stelle nicht belastet. Sag deinem Trainer Bescheid.`); if (!H.length) dazu('rot', a.g[0].t + ': Heute besser Pause.'); }
  if (d >= heute && F.termineAm(S, d).some(x => x.lauf)) { const s = F.stufeAm(S, d); if (s && !s.schule) dazu('gelb', s.frei ? 'Hockey: Lass es heute noch aus oder schau nur zu.' : s.probe ? 'Nimm das Hockey als Probe: höchstens 20 Minuten locker mitmachen, dann aufhören.' : s.ruhig ? `Du steigst gerade wieder ein: Mach heute nur ${s.f <= .55 ? 'die Hälfte' : s.f <= .7 ? 'zwei Drittel' : 'drei Viertel'} mit und lass Sprints weg.` : 'Du steigst gerade wieder ein: Mach heute etwas weniger als sonst.'); }
  if (k === 'ruhe') return H; const stoss = STOSS.includes(k), hart = F.HART.includes(k), alter = F.alter(S);
  F.empfindlich(S, d).forEach(l => { const auch = F.belastet(k, l.ort), x = andere(l.ort); if (l.fall) dazu('gelb', (l.ort === 'Vorfuß' ? 'Vorfuß empfindlich: ' : 'Hüftbeuger gereizt: ') + (auch ? (x ? x + ' geht ohne Druck darauf.' : 'Lass weg, was dort zwickt, oder tausche die Einheit.') : 'Diese Einheit entlastet ihn.')); else if (l.s < 3) dazu('gelb', `${l.ort} heute bei ${l.s} von 10. ` + (auch ? (x ? x + ' entlastet die Stelle.' : 'Mach langsam und hör auf, wenn es mehr wird.') : 'Diese Einheit belastet die Stelle nicht.')); });
  if (spielIn(S, d, 1) && !LEICHT.includes(k)) dazu('gelb', 'Morgen ist Spiel. Etwas Leichtes lässt dich frischer aufs Feld gehen.'); else if (spielIn(S, d, 2) && F.SCHWER.includes(k)) dazu('gelb', 'Übermorgen ist Spiel. Schwere Beine von heute spürst du dann vielleicht noch.');
  if (['lauf', 'lauf_lang', 'lauf_tempo'].includes(k)) { const l = laengster(S, d); if (l && u.min > l * 1.1 + 1) dazu('gelb', `Das wäre dein längster Lauf seit 30 Tagen. Lauf ihn bewusst locker oder hör nach ${Math.floor(l * 1.1)} Minuten auf.`); }
  const g = F.plus(d, -1); if (stoss && stossTag(S, g)) dazu('', `${d === heute ? 'Gestern' : 'Am Tag davor'} ist schon Laufen oder Hockey dran. Fühlen sich Schienbeine oder Füße müde an, nimm ${andere('Schienbein') || 'etwas ohne Stoß'}.`.replace('Gestern ist schon Laufen oder Hockey dran', 'Gestern war schon Laufen oder Hockey'));
  if (hart && gemacht(S, g).some(e => e.rpe >= 7)) dazu('', 'Gestern war schon hart. Sind die Beine schwer, nimm es heute locker.');
  if (art(k) === 'rad' && [10, 11, 0, 1, 2].includes(F.datum(d).getMonth())) { const x = O && O.b && (u.o === 1 ? O.b : O.a), n = x && art(x[0]) !== 'rad' ? 'Option ' + (u.o === 1 ? 2 : 1) : 'einen Tausch'; dazu('', `Nur bei trockener Straße und Tageslicht. Glatt, nass oder dunkel? Dann nimm ${n}.`); }
  if (k === 'laufstufe' && u.x.grund) dazu('', u.x.grund);
  if (art(k) === 'kraft' && d >= heute && F.termineAm(S, d).some(t => t.schlenz && !F.einheitenAm(S, d).some(e => e.k === 'schlenz'))) dazu('', (d === heute ? 'Heute' : 'An dem Tag') + ' ist auch Schlenztechnik dran. Mach sie vor der Kraft, dann bist du frisch.');
  dazu('', F.problem(S, k, andere(S.profil.plan === 'bein' ? 'Schienbein' : 'Rechte Schulter')));
  if (d === heute && alter) { let m = 0; for (let j = 1; j <= 7; j++) gemacht(S, F.plus(d, -j)).forEach(e => { if (e.art !== 'gehen') m += e.min || 0; }); if (m / 60 > alter) dazu('', `In den letzten 7 Tagen waren es ${Math.round(m / 60)} Stunden Sport. Ein freier Tag tut jetzt gut.`); }
  return H;
};
})();
