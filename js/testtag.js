/* Testtag alle sechs Wochen: Sprint, Sprung und Ausdauer, Schritt für Schritt mit Ansage.
   Verglichen wird nur mit den eigenen Werten. Der obere Teil rechnet nur und läuft auch ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
/* r = Richtung: -1 heißt weniger ist besser. rausch = so viel schwankt ein Wert auch ohne echte Veränderung. */
F.TEST = {
  sprint20: { n: 'Sprint 20 m', kurz: 'Sprint', e: 's', st: 2, r: -1, rausch: () => .1, von: 2.2, bis: 9, mehr: ['schneller', 'langsamer'] },
  sprung: { n: 'Standweitsprung', kurz: 'Sprung', e: 'cm', st: 0, r: 1, rausch: () => 8, von: 50, bis: 330, mehr: ['weiter', 'kürzer'] },
  yoyo: { n: 'Yo-Yo-Test', kurz: 'Yo-Yo-Test', e: 'm', st: 0, r: 1, rausch: v => Math.max(80, v * .1), von: 40, bis: 3640, mehr: ['mehr', 'weniger'], a: 1 },
  lauf12: { n: '12 Minuten Laufen', kurz: '12 Minuten Laufen', e: 'm', st: 0, r: 1, rausch: v => v * .04, von: 500, bis: 5000, min: 12, mehr: ['mehr', 'weniger'], a: 1 },
  rad20: { n: 'Rennrad 20 Minuten', kurz: '20 Minuten Rennrad', e: 'km', st: 1, r: 1, rausch: v => v * .04, von: 3, bis: 20, min: 20, mehr: ['mehr', 'weniger'], a: 1 }
};
const ALLE = Object.keys(F.TEST); F.TESTABSTAND = 42;
const zahl = (T, v) => F.z(v, T.st) + ' ' + T.e;
F.testWert = (art, v) => zahl(F.TEST[art], v);
F.testReihe = (S, art) => Object.values(S.tests || {}).filter(t => !t.weg && t.art === art && typeof t.v === 'number' && F.gueltig(t.d || '')).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.z || 0) - (b.z || 0));
/* Vergleich mit dem letzten Mal: Erst über dem Rauschen zählt es als Veränderung */
F.testVergleich = (S, art, v, d) => {
  const T = F.TEST[art], L = F.testReihe(S, art).filter(t => t.d < d), vor = L[L.length - 1]; if (!vor) return { stand: 'erst', t: 'Dein Ausgangswert. Beim nächsten Mal siehst du, was sich getan hat.' };
  const df = (v - vor.v) * T.r, g = T.rausch(vor.v), wann = 'am ' + F.dtag(vor.d), diff = zahl(T, Math.abs(v - vor.v)); if (Math.abs(df) < g - 1e-9) return { stand: 'gleich', df, vor, t: `Etwa wie ${wann} (${zahl(T, vor.v)}). Unterschiede unter ${zahl(T, art === 'yoyo' ? Math.round(g / 40) * 40 : g)} kommen auch zufällig vor.` };
  return df > 0 ? { stand: 'besser', df, vor, t: `${diff} ${T.mehr[0]} als ${wann}.` } : { stand: 'schlechter', df, vor, t: `${diff} ${T.mehr[1]} als ${wann}. Ein einzelner Tag sagt wenig: Schlaf, Wetter und Boden zählen mit.` };
};
/* Wann war der letzte, ist einer fällig, ist schon einer geplant? */
F.testStand = S => { const h = F.heute(), l = ALLE.flatMap(a => F.testReihe(S, a)).filter(t => t.d <= h).map(t => t.d).sort().pop() || '', alter = l ? F.abstand(l, h) : null, geplant = Object.entries(S.tausch || {}).filter(([d, t]) => d >= h && !t.weg && t.k === 'testtag').map(([d]) => d).sort()[0] || ''; return { letzter: l, alter, geplant, naechster: l ? F.plus(l, F.TESTABSTAND) : '', faellig: !geplant && (alter === null ? F.planwoche(S, h) >= 2 : alter >= F.TESTABSTAND) }; };
/* Gute Tage: ausgeruht, kein Hockey, kein Spiel an den zwei Tagen danach, keine Pause */
F.testTage = (S, n = 3, weit = 14) => {
  const h = F.heute(), L = []; for (let i = 0; i < weit; i++) {
    const d = F.plus(h, i), w = F.planwoche(S, d), T = F.termineAm(S, d), u = F.einheit(S, d, true); if (w < 1 || !u || u.rennen || F.erledigt0(S, d) || F.vollePause(S, d) || F.stufeAm(S, d) || T.some(t => t.lauf || t.zu) || [1, 2].some(j => F.termineAm(S, F.plus(d, j)).some(t => t.spiel))) continue;
    const g = F.einheit(S, F.plus(d, -1), true), gT = F.termineAm(S, F.plus(d, -1)), wi = F.wi(S, w); if (['rennen', 'ruhig'].includes(wi.typ)) continue; let c = i * .12; if (g && F.HART.includes(g.k)) c += 1.5; if (gT.some(t => t.spiel)) c += 2.5; else if (gT.some(t => t.lauf)) c += 1.5; if (g && g.k === 'ruhe' && !gT.length) c -= .6; c += F.HART.includes(u.k) && u.art !== 'kraft' ? -.8 : u.k === 'ruhe' ? 1 : 0; if (T.some(t => t.schlenz)) c += 1.2; if (gT.some(t => t.schlenz)) c += .5; if (F.wt(d) > 4) c -= .3; if (wi.typ === 'leicht') c -= .8; L.push({ d, c, statt: u.k === 'ruhe' ? '' : u.n });
  } return L.sort((a, b) => a.c - b.c).slice(0, n).sort((a, b) => a.d < b.d ? -1 : 1);
};
F.erledigt0 = (S, d) => F.einheitenAm(S, d).some(F.zaehltE);
/* Yo-Yo Intermittent Recovery Test, Stufe 1: 2 mal 20 Meter, dann 10 Sekunden Pause (Bangsbo 2008, Tempotabelle der FIH) */
F.yoyoPlan = () => { let t = 0, m = 0; return [[10, 1], [11.5, 1], [13, 2], [13.5, 3], [14, 4], ...[14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19].map(v => [v, 8])].flatMap(([v, n]) => Array.from({ length: n }, () => { const s = 72 / v, r = { v, ab: t, wende: t + s, ziel: t + 2 * s, m: m += 40 }; t += 2 * s + 10; return r; })); };
/* höchster Puls im Test: nur ein höherer Wert als bisher ist eine Nachricht */
F.testPuls = (S, p) => { const m = F.maxpuls(S); return p >= 150 && p <= 230 && (!m || p > m.w) ? { neu: Math.round(p), alt: m ? m.w : null, art: m ? m.art : '' } : null; };
/* gestoppte Zeit in Hundertsteln */
F.stoppzeit = ms => Math.round(ms / 10) / 100;

if (!F.form) return;
/* ================= ANZEIGE ================= */
const A = F.A, { ic, esc, z } = F, { $, $$, feld, zahlfeld, wahl, gew, schalter } = F.form, { titel } = F.teile, { kopf, oben } = F.kopfzeilen, H = F.geraeusch;
const HINWEIS = 'Immer gleich messen: gleicher Boden, gleiche Schuhe, ausgeruht, etwa gleiche Uhrzeit.';
let T = null, uhr = 0, fenster = null;
const merke = () => F.geraet.leg('form.testtag', JSON.stringify({ pid: A.pid, ...T, lauf: null })), vergiss = () => F.geraet.weg('form.testtag');
const jetzt = () => performance.now(), stopp = () => { clearInterval(uhr); uhr = 0; H.ruhig(); H.bildschirm(false); };
const kannLaufen = S => F.laeuft(S), ausdauer = S => kannLaufen(S) ? 'yoyo' : 'rad20';
const schritte = () => ['wahl', ...(T.wahl.length ? ['warm'] : []), ...T.wahl, 'fertig'], nr = () => schritte().indexOf(T.s);
const fort = () => { const L = schritte(); return `<div class="testfort" role="img" aria-label="Schritt ${nr() + 1} von ${L.length}">${L.map((_, i) => `<i class="${i <= nr() ? 'an' : ''}"></i>`).join('')}</div>`; };
const seite = () => { const S = A.S, h = { wahl: wahlHTML, warm: warmHTML, sprint20: sprintHTML, sprung: sprungHTML, yoyo: yoyoHTML, lauf12: dauerHTML, rad20: dauerHTML, fertig: fertigHTML }[T.s](S); fenster = F.ebene(`${oben('Testtag', H.taste())}${fort()}${h}`, { name: 'testtag', wieder: () => seite(), beimZu: () => { stopp(); fenster = null; if (T && T.lauf) T.lauf = null; } }); binden(); };
const gehe = s => { if (fenster) fenster.classList.remove('misst'); stopp(); T.lauf = null; T.s = s; merke(); F.neu(); const l = F.oben('testtag'); if (l) l.rolle.scrollTop = 0; };
F.akt.testWeiter = () => { const L = schritte(); gehe(L[Math.min(L.length - 1, nr() + 1)]); }; F.akt.testZurueck = () => gehe(schritte()[Math.max(0, nr() - 1)]);
F.akt.testStart = (el, d) => {
  const S = A.S; if (S.live) return F.akt.live(); const alt = F.geraet.js('form.testtag', null), h = F.heute(); H.wecken(); if (F.stapel.length) F.zu(true);
  T = alt && alt.pid === A.pid && alt.d === h ? alt : { d: h, s: 'wahl', wahl: ['sprint20', 'sprung', ausdauer(S)], erg: {}, start: F.jetzt() }; T.lauf = null; if (!Array.isArray(T.wahl) || !schritte().includes(T.s)) T.s = 'wahl'; seite();
};
const weiter = (t = 'Weiter', aus = '') => `<div class="fuss2"><button type="button" class="taste" data-a="testWeiter" ${aus}>${t}</button></div>`;
const liste = L => `<ul class="stapel eng">${L.map(t => `<li class="reihe" style="align-items:flex-start;gap:10px"><span style="color:var(--at)">${ic('ok', 'k')}</span><span class="waechst">${t}</span></li>`).join('')}</ul>`;

/* ---------- 1. Was heute? ---------- */
const wahlHTML = S => {
  const t = S.tage[F.heute()] || {}, a = F.ampel(S, F.heute()).f, ausd = T.wahl.find(k => F.TEST[k].a) || '', st = F.testStand(S);
  return `${a === 'rot' || a === 'gelb' || t.schmerz > 0 ? `<p class="hinweis ${a === 'rot' || t.schmerz >= 3 ? 'rot' : 'gelb'}">${ic(a === 'rot' ? 'achtung' : 'info')}<span>${t.schmerz > 0 ? 'Schmerz ' + t.schmerz + ' von 10. ' : ''}Heute wären die Werte nicht vergleichbar. Verschieb den Testtag besser um ein paar Tage.</span></p>` : ''}
<section class="karte stapel"><h2 style="margin:0">Was testest du heute?</h2>${[['sprint20', '20 Meter Sprint', 'Drei Versuche, der beste zählt. Jemand stoppt mit dem Handy.'], ['sprung', 'Weitsprung aus dem Stand', 'Drei Versuche. Du brauchst ein Maßband.']].map(([k, n, x]) => schalter('testUm', n, x, T.wahl.includes(k), k)).join('')}
<div class="stapel eng"><p class="feldname">Ausdauer</p>${wahl('taus', [['yoyo', 'Yo-Yo-Test'], ['lauf12', '12 min Laufen'], ['rad20', '20 min Rennrad'], ['', 'Heute nicht']], ausd, { n: 'Ausdauer' })}<p class="klein leise">${{ yoyo: 'Hin und her über 20 Meter, das Tempo steigt. Am nächsten am Hockey.', lauf12: 'So weit du in 12 Minuten kommst, am besten auf der Bahn.', rad20: 'So weit du in 20 Minuten kommst. Immer dieselbe trockene Strecke.' }[ausd] || 'Du kannst die Ausdauer an einem anderen Tag testen.'}</p></div></section>
<p class="klein leise" style="padding:0 4px">${HINWEIS}${st.letzter ? ' Zuletzt getestet hast du am ' + F.dtag(st.letzter) + '.' : ''}</p>${weiter('Los', T.wahl.length ? '' : 'disabled')}`;
};
F.akt.testUm = (el, k) => { T.wahl = T.wahl.includes(k) ? T.wahl.filter(x => x !== k) : ALLE.filter(x => x === k || T.wahl.includes(x)); merke(); F.neu(); };

/* ---------- 2. Aufwärmen ---------- */
const warmHTML = S => `<section class="karte stapel"><h2 style="margin:0">Erst warm werden</h2>${liste(['5 Minuten locker laufen oder radeln', 'Hüfte, Knie und Füße bewegen, ein paar Kniebeugen', ...(T.wahl.includes('sprint20') ? ['3 Steigerungen über 20 Meter, jede etwas schneller'] : []), ...(T.wahl.includes('sprung') ? ['3 lockere Sprünge zur Probe'] : [])])}<p class="klein leise">Oder nimm das geführte Aufwärmen mit Ansage. Danach öffnest du den Testtag wieder, er wartet hier.</p><button type="button" class="taste zweit" data-a="testWarm">${ic('start')}Geführt aufwärmen</button></section>${weiter('Ich bin warm')}`;
F.akt.testWarm = () => { T.s = T.wahl[0]; merke(); F.zu(true); F.akt.warmStart({ dataset: { fest: 1 } }, 'kurz'); };

/* ---------- 3. Sprint: Startsignal aus dem Handy, gestoppt mit einem Tipp ---------- */
const versuche = (k, L) => L.length ? `<div class="liste">${L.map((v, i) => `<div class="zeile"><span class="haupt"><b>${i + 1}. Versuch</b></span><b class="nb">${zahl(F.TEST[k], v)}</b>${v === best(k, L) && L.length > 1 ? '<span class="chip gruen">Bester</span>' : ''}<button type="button" class="rund" data-a="testVersuchWeg" data-x="${i}" aria-label="${i + 1}. Versuch löschen">${ic('weg', 'k')}</button></div>`).join('')}</div>` : '', best = (k, L) => F.TEST[k].r < 0 ? Math.min(...L) : Math.max(...L);
const sprintHTML = S => {
  const L = T.erg.sprint20 || [], stumm = F.klang(S) === 'stumm';
  return `<section class="karte stapel"><h2 style="margin:0">20 Meter Sprint</h2>${L.length ? '' : liste(['Miss 20 Meter ab. Auf dem Hockeyplatz ist das von der Grundlinie bis 3 Meter vor der 23-Meter-Linie.', 'Deine Hilfe steht mit dem Handy im Ziel und tippt auf Start.', 'Beim Signal läufst du los, voll durch bis hinter die Linie. Deine Hilfe tippt, wenn deine Brust die Linie erreicht.'])}${stumm ? `<p class="hinweis gelb">${ic('stumm')}<span>Der Ton ist aus. Ohne Ton hörst du das Startsignal nicht. Tippe oben auf den Lautsprecher.</span></p>` : ''}
<button type="button" class="stoppfeld" id="t-feld" aria-live="assertive"><b id="t-gross">${L.length >= 3 ? 'Noch einmal' : L.length ? 'Nächster Versuch' : 'Start'}</b><small id="t-klein">Tippen, dann kommt das Signal</small></button><p class="klein leise mitte" id="t-pause" ${T.pause ? '' : 'hidden'}></p>${versuche('sprint20', L)}<details><summary class="textknopf">Zeit selbst eintragen</summary><div class="reihe" style="gap:8px;margin-top:8px;align-items:flex-end"><div class="waechst">${feld('t-hand', 'Zeit', '', { dez: 1, e: 's' })}</div><button type="button" class="taste zweit schmal" data-a="testHand" data-x="sprint20">Hinzufügen</button></div></details></section>${weiter(L.length ? 'Weiter' : 'Auslassen')}`;
};
const dazu = (k, v) => { T.erg[k] = [...(T.erg[k] || []), v].slice(-6); if (k === 'sprint20') T.pause = F.jetzt() + 120000; merke(); F.neu(); };
F.akt.testVersuchWeg = (el, i) => { const k = T.s; T.erg[k] = T.erg[k].filter((_, j) => j !== +i); if (!T.erg[k].length) delete T.erg[k]; merke(); F.neu(); };
F.akt.testHand = (el, k) => { const X = F.TEST[k], v = zahlfeld(el.closest('.innen'), 't-hand', X.von, X.bis, 'Der Wert'); if (v === null) { F.meldung('Trag zuerst einen Wert ein'); return; } if (Number.isNaN(v)) return; dazu(k, X.st ? Math.round(v * 10 ** X.st) / 10 ** X.st : Math.round(v)); };
/* Ablauf: tippen, „Auf die Plätze“, nach 2 bis 4 Sekunden das Signal, tippen stoppt. Schläft der Ton gerade, wird er erst geweckt: Ohne Signal läuft auch die Zeit nicht. */
const sprintTipp = e => {
  const g = $('#t-gross', fenster), k = $('#t-klein', fenster), f = $('#t-feld', fenster); if (!g) return;
  if (!T.lauf) { H.wecken(); H.ruhig(); H.bildschirm(true); T.pause = 0; const p = $('#t-pause', fenster); p.hidden = true; const wart = 2000 + Math.random() * 2000, M = T.lauf = { art: 'warte' }; f.className = 'stoppfeld warte'; fenster.classList.add('misst'); g.textContent = 'Auf die Plätze'; k.textContent = 'Gleich kommt das Signal'; F.sag('Auf die Plätze'); M.z = setTimeout(function los() { if (T.lauf !== M) return; if (!H.bereit() && (M.n = (M.n || 0) + 1) < 8) { H.wecken(); M.z = setTimeout(los, 120); return; } const v = H.signal(); M.art = 'lauf'; M.ab = jetzt() + v; f.className = 'stoppfeld lauf'; k.textContent = 'Tippen im Ziel'; clearInterval(uhr); uhr = setInterval(() => { if (T.lauf === M && $('#t-gross', fenster)) $('#t-gross', fenster).textContent = z(Math.max(0, (jetzt() - M.ab) / 1000), 1) + ' s'; }, 50); }, wart); return; }
  if (T.lauf.art === 'warte') { clearTimeout(T.lauf.z); T.lauf = null; H.bildschirm(false); fenster.classList.remove('misst'); f.className = 'stoppfeld'; g.textContent = 'Zu früh'; k.textContent = 'Tippen für einen neuen Start'; return; }
  const ms = (e.timeStamp && Math.abs(e.timeStamp - jetzt()) < 1000 ? e.timeStamp : jetzt()) - T.lauf.ab; if (ms < 300) return; clearInterval(uhr); uhr = 0; T.lauf = null; fenster.classList.remove('misst'); H.bildschirm(false); const v = F.stoppzeit(ms), X = F.TEST.sprint20;
  if (v < X.von || v > X.bis) { f.className = 'stoppfeld'; g.textContent = z(v, 2) + ' s'; k.textContent = 'Das kann nicht stimmen. Tippen für einen neuen Start.'; return; } F.sag(z(v, 2) + ' Sekunden'); dazu('sprint20', v);
};

/* ---------- 4. Sprung ---------- */
const sprungHTML = () => { const L = T.erg.sprung || []; return `<section class="karte stapel"><h2 style="margin:0">Weitsprung aus dem Stand</h2>${liste(['Füße hüftbreit an die Linie. Arme schwingen mit.', 'Mit beiden Beinen abspringen, weich auf beiden landen und stehen bleiben.', 'Gemessen wird von der Linie bis zur hinteren Ferse.'])}<div class="reihe" style="gap:8px;align-items:flex-end"><div class="waechst">${feld('t-hand', L.length + 1 + '. Versuch', '', { e: 'cm', max: 3 })}</div><button type="button" class="taste zweit schmal" data-a="testHand" data-x="sprung">Hinzufügen</button></div>${versuche('sprung', L)}</section>${weiter(L.length ? 'Weiter' : 'Auslassen')}`; };

/* ---------- 5. Yo-Yo: Signale nach Plan ---------- */
const yoyoHTML = () => { const m = T.erg.yoyo; return `<section class="karte stapel"><h2 style="margin:0">Yo-Yo-Test</h2>${m === undefined ? liste(['20 Meter abmessen, dahinter 5 Meter zum Gehen.', 'Signal: loslaufen. Signal: an der Linie umdrehen. Signal: wieder zurück sein.', '10 Sekunden locker gehen, dann kommt das nächste Mal. Das Tempo steigt.', 'Zweimal zu spät an der Linie, dann ist Schluss.']) : ''}
<div class="mitte stapel eng messfeld" id="y-an" ${m === undefined ? '' : 'hidden'}><p class="zahl messzahl" id="y-z">0 m</p><p class="leise" id="y-t" aria-live="polite">Handy laut stellen und an den Rand legen</p><div class="fort"><i id="y-b" class="verlauf" style="width:0%"></i></div></div>
${m === undefined ? `<div class="reihe" style="gap:8px" id="y-k"><button type="button" class="taste waechst" data-a="yoyoStart">${ic('start')}Start</button></div>` : `<div class="mitte"><p class="klein leise">Geschafft</p><p class="zahl" style="font-size:44px">${zahl(F.TEST.yoyo, m)}</p></div>${pulsFeld()}<button type="button" class="textknopf" data-a="testNochmal" style="justify-self:center">Noch einmal von vorn</button>`}<details><summary class="textknopf">Ergebnis selbst eintragen</summary><div class="reihe" style="gap:8px;margin-top:8px;align-items:flex-end"><div class="waechst">${feld('t-hand', 'Strecke', '', { e: 'm', max: 4 })}</div><button type="button" class="taste zweit schmal" data-a="testDauerHand">Übernehmen</button></div></details></section>${weiter(m === undefined ? 'Auslassen' : 'Weiter')}`; };
const pulsFeld = () => `<div class="stapel eng neben">${feld('t-puls', 'Höchster Puls dabei', T.pmax || '', { e: 'bpm', max: 3 })}<p class="klein leise">Steht auf der Uhr. Ist er höher als bisher, passen sich deine Pulszonen an.</p></div>`;
F.akt.yoyoStart = () => {
  H.wecken(); H.ruhig(); H.bildschirm(true); const P = F.yoyoPlan(), M = T.lauf = { art: 'yoyo', ab: jetzt() + 5000, i: 0, spaet: 0, bis: -1 }; F.sag('Gleich geht es los'); fenster.classList.add('misst');
  $('#y-k', fenster).innerHTML = `<button type="button" class="taste zweit waechst" data-a="yoyoSpaet">Zu spät</button><button type="button" class="taste gefahr waechst" data-a="yoyoEnde">Aufhören</button>`;
  clearInterval(uhr); uhr = setInterval(() => {
    if (T.lauf !== M || !$('#y-z', fenster)) return; H.pruefen(); const t = (jetzt() - M.ab) / 1000; while (M.i < P.length - 1 && t >= P[M.i].ziel) { M.i++; if (M.i % 8 === 0 && F.klang(A.S) === 'stimme') setTimeout(() => F.sag(P[M.i - 1].m + ' Meter'), 900); }
    /* Signale ein paar Läufe im Voraus, damit sie auf die Sekunde stimmen */
    while (M.bis < Math.min(P.length - 1, M.i + 1)) { const q = P[++M.bis]; H.ton(q.ab - t, H.LOS3); H.ton(q.wende - t, H.EIN); H.ton(q.ziel - t, H.ZWEI); }
    const q = P[M.i], fertig = M.i ? P[M.i - 1].m : 0, e = (i, x) => { const y = $(i, fenster); if (y.textContent !== x) y.textContent = x; }; e('#y-z', fertig + ' m'); if (t < q.ab) { e('#y-t', (M.i ? 'Pause, weiter in ' : 'Start in ') + Math.ceil(q.ab - t)); $('#y-b', fenster).style.width = '0%'; } else { e('#y-t', (t < q.wende ? 'Hin' : 'Zurück') + ', ' + z(q.v, q.v % 1 ? 1 : 0) + ' km/h'); $('#y-b', fenster).style.width = F.klemm((t - q.ab) / (q.ziel - q.ab) * 100, 0, 100) + '%'; }
    M.fertig = t >= P[P.length - 1].ziel ? P[P.length - 1].m : fertig; if (t >= P[P.length - 1].ziel) F.akt.yoyoEnde();
  }, 80);
};
/* Ton aus, an oder kurz angehalten: die nächsten Signale neu planen */
H.neu = () => { const M = T && T.lauf; if (M && M.art === 'yoyo') M.bis = M.i - 1; else if (M && M.art === 'dauer') { const ges = F.TEST[T.s].min * 60, t = (F.jetzt() - M.ab) / 1000; if (t < 0) H.ton(-t, H.LOS3); H.ton(ges - t, H.ZWEI); } };
F.akt.yoyoSpaet = el => { const M = T.lauf; if (!M) return; M.spaet++; if (M.spaet > 1) return F.akt.yoyoEnde(); el.textContent = 'Zum 2. Mal zu spät'; F.sag('Einmal zu spät. Beim nächsten Mal ist Schluss.'); };
F.akt.yoyoEnde = () => { const M = T.lauf; if (!M) return; const m = M.fertig || 0; stopp(); T.lauf = null; if (m >= 40) { T.erg.yoyo = m; F.sag(m + ' Meter. Stark!'); } else F.meldung('Noch keine ganze Strecke geschafft'); merke(); F.neu(); };
F.akt.testNochmal = () => { delete T.erg[T.s]; merke(); F.neu(); };

/* ---------- 6. Auf Zeit laufen oder fahren ---------- */
const dauerHTML = () => { const k = T.s, X = F.TEST[k], v = T.erg[k], rad = k === 'rad20'; return `<section class="karte stapel"><h2 style="margin:0">${X.kurz}</h2>${v === undefined ? liste(rad ? ['Nimm immer dieselbe trockene Strecke, möglichst flach und ohne Ampeln.', 'Fahr sie so gleichmäßig schnell, dass du am Ende leer bist.', 'Kilometer am Tacho oder an der Uhr nullen.'] : ['Am besten auf der Bahn: Eine Runde sind 400 Meter.', 'Lauf so gleichmäßig schnell, dass du am Ende leer bist.', 'Zähl die Runden oder miss mit der Uhr.']) : ''}<div class="mitte stapel eng messfeld"><p class="zahl messzahl" id="d-z" role="timer">${F.uhr(X.min * 60)}</p><p class="leise" id="d-t" aria-live="polite">${T.zeitum === k ? 'Zeit um' : 'Die Stimme sagt dir, wie lange noch'}</p></div>${T.zeitum === k ? '' : `<button type="button" class="taste" data-a="dauerStart" id="d-k">${ic('start')}Start</button>`}
${feld('t-hand', 'Wie weit bist du gekommen?', v === undefined ? '' : z(v, X.st).replace(/\u202f/g, ''), { e: X.e, dez: X.st, max: 5 }).replace('class="', 'class="neben ')}${pulsFeld()}</section>${weiter(v === undefined ? 'Weiter' : 'Weiter')}`; };
F.akt.dauerStart = el => {
  const X = F.TEST[T.s], ges = X.min * 60, S = A.S; if (T.lauf) { stopp(); T.lauf = null; F.neu(); return; } H.wecken(); H.ruhig(); H.bildschirm(true); const M = T.lauf = { art: 'dauer', ab: F.jetzt() + 5000, sagte: {} }; F.sag('In 5 Sekunden geht es los'); H.ton(5, H.LOS3); H.ton(5 + ges, H.ZWEI); el.className = 'taste zweit'; el.textContent = 'Abbrechen'; fenster.classList.add('misst');
  const sag = (k, t) => { if (M.sagte[k]) return; M.sagte[k] = 1; F.sag(t); };
  clearInterval(uhr); uhr = setInterval(() => { if (T.lauf !== M || !$('#d-z', fenster)) return; H.pruefen(); const t = (F.jetzt() - M.ab) / 1000, r = ges - t, e = (i, x) => { const y = $(i, fenster); if (y.textContent !== x) y.textContent = x; }; if (t < 0) { e('#d-z', F.uhr(ges)); e('#d-t', 'Start in ' + Math.ceil(-t)); return; } e('#d-z', F.uhr(Math.max(0, Math.ceil(r)))); e('#d-t', 'Noch'); if (t >= ges / 2 && t < ges / 2 + 5) sag('halb', 'Halbzeit. Noch ' + X.min / 2 + ' Minuten.'); if (r <= 180 && r > 170) sag('drei', 'Noch 3 Minuten'); if (r <= 60 && r > 50) sag('eine', 'Noch eine Minute. Gib alles.'); if (r <= 0) { stopp(); T.lauf = null; T.zeitum = T.s; F.sag('Stopp. Zeit ist um. Merk dir, wie weit du bist.'); merke(); F.neu(); } }, 200);
};
F.akt.testDauerHand = el => { const X = F.TEST[T.s], v = zahlfeld(el.closest('.innen'), 't-hand', X.von, X.bis, 'Der Wert'); if (v === null) { F.meldung('Trag zuerst einen Wert ein'); return; } if (Number.isNaN(v)) return; T.erg[T.s] = Math.round(v / 40) * 40; merke(); F.neu(); };

/* ---------- 7. Ergebnis ---------- */
const werte = () => Object.fromEntries(Object.entries(T.erg).filter(([k]) => T.wahl.includes(k)).map(([k, v]) => [k, Array.isArray(v) ? best(k, v) : v]));
const FARBE = { besser: 'gruen', gleich: '', schlechter: 'gelb', erst: '' }, WORT = { besser: 'Besser', gleich: 'Wie zuletzt', schlechter: 'Diesmal weniger', erst: 'Erster Wert' };
const fertigHTML = S => {
  const W = werte(), L = Object.entries(W), p = T.pmax && F.testPuls(S, T.pmax); if (!L.length) return `<section class="karte leerbild">${ic('trophaee')}<h2>Noch kein Ergebnis</h2><p class="klein leise">Geh zurück und trag mindestens einen Wert ein.</p></section><div class="fuss2"><button type="button" class="taste" data-a="testZurueck">Zurück</button></div>`;
  return `${L.map(([k, v]) => { const c = F.testVergleich(S, k, v, T.d); return `<section class="karte stapel eng"><div class="reihe weit"><h2 style="margin:0">${F.TEST[k].n}</h2><span class="chip ${FARBE[c.stand]}">${WORT[c.stand]}</span></div><p class="zahl" style="font-size:38px">${z(v, F.TEST[k].st)}<small>${F.TEST[k].e}</small></p><p class="klein leise">${esc(c.t)}</p></section>`; }).join('')}
${p ? `<section class="karte stapel"><h2 style="margin:0">Neuer höchster Puls: ${p.neu}</h2><p>${p.alt ? `Bisher rechnet die App mit ${p.alt} (${p.art}).` : 'Bisher fehlt dein Maximalpuls.'} Nimmst du den neuen Wert, passen sich deine Pulszonen an.</p>${schalter('testPulsUm', 'Pulszonen anpassen', '', T.pneu !== 0)}</section>` : ''}
<p class="klein leise mitte">Der nächste Testtag ist ab ${F.dtag(F.plus(T.d, F.TESTABSTAND))} sinnvoll.</p><div class="fuss2"><button type="button" class="taste" data-a="testSpeichern">Speichern</button></div>`;
};
F.akt.testPulsUm = () => { T.pneu = T.pneu === 0 ? 1 : 0; merke(); F.neu(); };
F.akt.testSpeichern = () => {
  const S = A.S, W = werte(), t = F.jetzt(), p = T.pmax && T.pneu !== 0 && F.testPuls(S, T.pmax), min = Math.round(F.klemm((t - T.start) / 60000, 20, 90)); Object.entries(W).forEach(([k, v]) => { const L = T.erg[k]; S.tests[F.id()] = { art: k, v, d: T.d, z: t, ...(Array.isArray(L) && L.length > 1 ? { alle: L } : {}) }; });
  const e = { id: F.id(), d: T.d, art: 'sonst', k: 'testtag', n: 'Testtag', min, rpe: 7, schmerz: 0, quelle: 'live', ...(T.pmax ? { pmax: T.pmax } : {}), z: t }; if (F.einheitenAm(S, T.d).some(x => x.k === 'testtag')) e.extra = 1; F.festhalten(S, T.d); S.einheiten[e.id] = e; if (p) { S.profil.maxpuls = p.neu; S.profil.z = t; } S.einst.testw = ''; F.planMerken(S); F.sichern(); vergiss(); T = null; F.alleZu(); F.gehe('verlauf'); F.meldung(p ? 'Gespeichert, deine Pulszonen sind angepasst' : 'Testtag gespeichert');
};

/* Eingaben der laufenden Seite: Puls und Strecke gleich merken */
const binden = () => {
  if (!T.lauf) fenster.classList.remove('misst');
  const f = $('#t-feld', fenster); if (f && !f.dataset.an) { f.dataset.an = 1; f.addEventListener('pointerdown', e => { e.preventDefault(); sprintTipp(e); }); f.addEventListener('click', e => { if (e.detail === 0) sprintTipp(e); }); }
  const p = $('#t-puls', fenster); if (p) p.addEventListener('input', () => { const v = F.zahl(p.value); T.pmax = v >= 100 && v <= 240 ? Math.round(v) : null; merke(); });
  const s = ['lauf12', 'rad20'].includes(T.s) && $('#t-hand', fenster); if (s) s.addEventListener('input', () => { const X = F.TEST[T.s], v = F.zahl(s.value); if (v >= X.von && v <= X.bis) T.erg[T.s] = X.st ? Math.round(v * 10) / 10 : Math.round(v); else delete T.erg[T.s]; merke(); });
  const g = $('[data-gruppe=taus]', fenster); if (g) g.addEventListener('gewaehlt', () => { const k = gew(fenster, 'taus'); T.wahl = ALLE.filter(x => F.TEST[x].a ? x === k : T.wahl.includes(x)); merke(); F.neu(); });
  if (T.s === 'sprint20' && T.pause) { clearInterval(uhr); const zeig = () => { const e = fenster && $('#t-pause', fenster); if (!e || T.lauf) return; const r = Math.ceil((T.pause - F.jetzt()) / 1000); e.hidden = r <= -20; e.textContent = r > 0 ? 'Verschnaufen: noch ' + F.uhr(r) : 'Ausgeruht? Dann weiter.'; }; zeig(); uhr = setInterval(zeig, 500); }
};

/* ================= Hinweis und Planen ================= */
F.testKarte = S => {
  if (S.demo && !S.tests) return ''; const h = F.heute(), st = F.testStand(S); if (st.geplant) return ''; if (!st.faellig || F.pauseAm(S, h) || F.stufeAm(S, h) || (S.einst.testw || '') > h) return '';
  return `<section class="karte stapel"><h2 style="margin:0">Zeit für einen Testtag</h2><p class="klein leise" style="margin-top:-6px">${st.letzter ? 'Der letzte war am ' + F.dtag(st.letzter) + '.' : 'Dein erster legt den Ausgangswert fest.'} Sprint, Sprung und Ausdauer, mit Ansage. Dauert etwa 45 Minuten.</p>${A.nur ? '' : '<div class="reihe" style="gap:8px"><button type="button" class="taste schmal waechst" data-a="testPlanen">Einplanen</button><button type="button" class="taste ruhig schmal waechst" data-a="testSpaeter">In 2 Wochen</button></div>'}</section>`;
};
F.akt.testSpaeter = () => { Object.assign(A.S.einst, { testw: F.plus(F.heute(), 14), z: F.jetzt() }); F.sichern(); F.neu(); };
F.akt.testPlanen = () => { const S = A.S, L = F.testTage(S), st = F.testStand(S); F.blatt(`${kopf('Testtag einplanen')}<p>An diesen Tagen bist du am ehesten ausgeruht. Der Testtag ersetzt die Einheit.</p><div class="karte"><div class="liste">${L.map(x => `<button type="button" class="zeile" data-a="testAm" data-x="${x.d}"><span class="haupt"><b>${F.dlang(x.d)}</b><small>${x.statt ? 'Statt ' + esc(x.statt) : 'Bisher frei'}</small></span>${ic('weiter', 'k leise')}</button>`).join('') || '<p class="klein leise">In den nächsten zwei Wochen passt gerade kein Tag gut. Du kannst ihn trotzdem jederzeit starten.</p>'}</div></div><button type="button" class="taste zweit" data-a="testStart">Gleich jetzt starten</button>${st.geplant ? '<p class="klein leise mitte">Geplant am ' + F.dlang(st.geplant) + '</p>' : ''}`); };
F.akt.testAm = (el, d) => { const S = A.S, alt = S.tausch[d]; S.tausch[d] = { k: 'testtag', m: 45, x: {}, z: F.jetzt() }; F.planMerken(S); F.sichern(); F.zu(); F.neu(); F.meldung('Testtag am ' + F.dlang(d), 'Zurück', () => { F.waehleZurueck(S, d, alt); F.sichern(); F.neu(); }); };
})();
