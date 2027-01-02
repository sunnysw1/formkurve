/* Live: Ausdauer in Blöcken, Kraft Übung für Übung.
   Alles rechnet mit Zeitstempeln. Die Zeit stimmt darum auch, wenn das Handy gesperrt oder die App zu war. */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $, $$, gew, reg, regler, wahl, schalter, feld, zahlfeld } = F.form, { sport, ampelchip } = F.teile, { kopf } = F.kopfzeilen, auf = F.auf;
const sek = () => F.jetzt() / 1000, kgT = v => z(v, v % 1 ? 1 : 0) + ' kg';
let iv = 0, fenster = null, figur = null;

/* ---------- Töne, Vibration, Bildschirm ---------- */
let ac = null, toene = [], frei0 = 0;
/* Steht das iPhone auf lautlos, bleiben Töne aus Web-Apps stumm, dafür läuft Musik daneben weiter. Mit „laut“ spielen sie trotzdem, dann hält andere Musik an. */
const tonart = () => { try { const q = navigator.audioSession, w = A.S && A.S.einst.laut && F.klang(A.S) !== 'stumm' ? 'playback' : 'auto'; if (q && q.type !== w) q.type = w; } catch (e) {} };
/* nach dem Training den Ton wieder freigeben, aber nie, solange ein Test oder die Atemübung läuft: dann ist auch der Bildschirm wach */
const tonFrei = () => { if (ac && ac.state === 'running' && !wach && !(A.S && A.S.live)) ac.suspend().catch(() => {}); };
const wecken = () => { clearTimeout(frei0); tonart(); try { ac = ac || new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ac = null; } };
const ruhig = () => { toene.forEach(o => { try { o.stop(); } catch (e) {} }); toene = []; takt = null; clearTimeout(frei0); frei0 = setTimeout(tonFrei, 1500); };
const ton = (dt, folge) => { if (!ac || !A.S || !A.S.einst.ton) return; folge.forEach(([t, hz, d]) => { if (dt + t < 0) return; try { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + dt + t; o.frequency.value = hz; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.35, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .03); toene.push(o); } catch (e) {} }); };
/* sanfter Ton, der über mehrere Sekunden steigt oder fällt: führt beim Atmen auch mit geschlossenen Augen. Die Oktave darüber macht ihn auch aus kleinen Lautsprechern hörbar. */
const gleit = (dt, von, bis, d) => { if (!ac || !A.S || !A.S.einst.ton || dt + d < .3) return; try { const s = ac.currentTime + Math.max(0, dt), e = ac.currentTime + dt + d, l = e - s, ab = von * (bis / von) ** (Math.max(0, -dt) / d); [[1, .15], [2, .06]].forEach(([n, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(ab * n, s); o.frequency.exponentialRampToValueAtTime(bis * n, e); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + Math.min(.9, l * .3)); g.gain.setValueAtTime(v, e - Math.min(1.4, l * .4)); g.gain.exponentialRampToValueAtTime(.0001, e); o.connect(g).connect(ac.destination); o.start(s); o.stop(e + .05); toene.push(o); }); } catch (x) {} };
const WECHSEL = [[-3, 740, .13], [-2, 740, .13], [-1, 740, .13], [0, 1046, .5]], LOS = [[0, 740, .2], [.3, 740, .2], [.6, 988, .34]], FERTIG = [[0, 784, .18], [.2, 988, .18], [.4, 1175, .5]];
/* Nach Ansagen oder Anrufen hält Safari den Ton manchmal an. Dann wieder wecken und neu planen, sonst kämen die Töne zu spät. */
let takt = null, geweckt = 0; const tonPruefen = () => { if (!ac || (!toene.length && !wach)) return; const j = performance.now() / 1000; if (ac.state !== 'running') { if (j - geweckt < 2) return; geweckt = j; ac.resume().then(neuPlanen).catch(() => {}); takt = null; return; } if (takt && takt.ac === ac && Math.abs(j - takt.j - (ac.currentTime - takt.c)) > .25) { takt = null; neuPlanen(); return; } if (!takt || takt.ac !== ac) takt = { ac, j, c: ac.currentTime }; };
F.nachStimme = () => tonPruefen();
/* wer gerade Signale braucht, plant sie neu: das laufende Training oder der Testtag */
const neuPlanen = () => { if (A.S && A.S.live) planen(); else if (F.geraeusch.neu) { ruhig(); F.geraeusch.neu(); } };
/* für andere Seiten: Töne auf die Sekunde planen, Bildschirm wach halten. signal() gibt zurück, nach wie vielen Millisekunden der Ton zu hören ist. */
F.geraeusch = { wecken: () => { wecken(); F.stimmeWecken(); }, ton: (dt, f) => ton(dt, f), gleit: (dt, von, bis, d) => gleit(dt, von, bis, d), ruhig: () => ruhig(), pruefen: () => tonPruefen(), bereit: () => !ac || ac.state === 'running', bildschirm: an => bildschirm(an), taste: k => klangTaste(k), neu: null, brumm: m => brumm(m), LOS3: WECHSEL, EIN: [[0, 880, .4]], ZWEI: [[0, 1046, .16], [.24, 1046, .16]], signal: () => { ton(.06, [[0, 1046, .6]]); brumm(200); return 60 + ((ac && (ac.outputLatency || ac.baseLatency)) || 0) * 1000; } };
const brumm = m => { try { navigator.vibrate && navigator.vibrate(m); } catch (e) {} };
let sperre = null, wach = false;
const bildschirm = an => { wach = an; if (!an) { clearTimeout(frei0); frei0 = setTimeout(tonFrei, 1500); } if (!navigator.wakeLock) return; if (an && !sperre) navigator.wakeLock.request('screen').then(s => { sperre = s; s.addEventListener('release', () => { sperre = null; }); if (!wach) s.release().catch(() => {}); }).catch(() => {}); if (!an && sperre) { sperre.release().catch(() => {}); sperre = null; } };

/* ================= AUSDAUER ================= */
const lage = L => { const dt = L.seit ? Math.max(0, sek() - L.seit) : 0; return { echt: L.echt + dt, pos: L.pos + dt }; };
const summe = L => L.bl.reduce((s, b) => s + b.s, 0);
const block = (L, pos) => { let a = 0; for (let i = 0; i < L.bl.length; i++) { const s = L.bl[i].s; if (pos < a + s - .05) return { i, b: L.bl[i], a, rest: a + s - pos, um: pos - a }; a += s; } return { i: L.bl.length, b: null, a, rest: 0, um: pos - a }; };
/* bei Rad und Lauf wechselt die Sportart mitten in der Einheit */
const jetztSport = (L, B) => B && B.b && B.b.sp || (L.k === 'koppel' && B && !B.b ? 'laufen' : L.sport);
const laufMinuten = L => { if (L.k !== 'koppel') return 0; let a = 0; for (const b of L.bl) { if (b.sp === 'laufen') return Math.max(0, Math.round((L.pos - a) / 60)); a += b.s; } return 0; };
const halten = L => { const q = lage(L); L.echt = q.echt; L.pos = q.pos; L.seit = null; };
F.lage = lage; F.block = block;
const neueAusdauer = (S, u, d) => ({ art: 'ausdauer', d, sport: u.art, k: u.k, n: u.n, min: u.min, test: !!u.test, stufe: u.x ? u.x.stufe : undefined, ampel: u.ampel || null, bl: u.bl.map(b => ({ ...b })), start: null, seit: null, echt: 0, pos: 0, km: 0, gps: false, hf: null });
/* Signaltöne für alle kommenden Wechsel vorausplanen: das klappt auch, wenn die Seite kurz gebremst wird */
const planen = () => {
  ruhig(); const L = A.S && A.S.live; if (!L) return;
  if (L.art === 'kraft') { if (L.pause && L.pause.bis > F.jetzt()) ton((L.pause.bis - F.jetzt()) / 1000, LOS); if (L.halt) haltToene(L); return; }
  if (!L.seit) return; const { pos } = lage(L); let a = 0; L.bl.forEach((b, i) => { if (b.takt || b.rufe) F.schlenzToene(b).forEach(([t, f]) => { if (a + t > pos + .1) ton(a + t - pos, f); }); a += b.s; if (a > pos + .2) ton(a - pos, i === L.bl.length - 1 ? FERTIG : WECHSEL); });
};
/* Lautsprecher: ein Tipp schaltet stumm, der nächste wieder ein */
const klangTaste = (k = '') => { const m = F.klang(A.S) === 'stumm'; return `<button type="button" class="rund ${k}" data-a="ton" aria-pressed="${!m}" aria-label="Ton">${ic(m ? 'stumm' : 'ton')}</button>`; };
const HIN = { rad: 'Handy in die Tasche oder in die Halterung. Tippen nur im Stand.', laufen: 'Handy an den Arm oder in die Tasche. Bildschirm an lassen, dann hörst du die Signale.', schwimmen: 'Das Handy bleibt trocken am Beckenrand. Die Meter trägst du danach ein.', gehen: 'Nimm dir Zeit.', koppel: 'Erst Rennrad, dann gleich weiter mit Laufen. Leg die Laufschuhe bereit.' };
const ausdauerHTML = (S, L) => {
  const g = summe(L); return `<div class="oben"><button type="button" class="rund" data-a="zu" aria-label="Verkleinern, die Zeit läuft weiter">${ic('runter')}</button><h1 class="mitte" style="font-size:20px">${esc(L.n)}</h1>${klangTaste()}</div>
<div class="mitte" style="min-height:66px"><h2 id="l-n" style="font-size:23px"></h2><p class="leise" id="l-t" style="margin-top:3px"></p></div>
<div class="uhr"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="91" fill="none" stroke="var(--spur)" stroke-width="8"/><circle id="l-r" cx="100" cy="100" r="91" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round" stroke-dasharray="0 999"/></svg><div class="mitte2" role="timer"><span class="klein leise" id="l-o"></span><span class="gross" id="l-z"></span><b class="fett" id="l-zo"></b><span class="klein leise" id="l-p"></span></div></div>
<div class="stapel" style="align-content:end"><div class="zonen" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i data-z="${i}"></i>`).join('')}</div><div class="menge" id="l-w"></div><div class="ablauf" aria-hidden="true">${F.ablauf(L.bl).map(b => `<i style="flex:${(b.s / g * 100).toFixed(2)} 1 0"></i>`).join('')}</div><p class="klein leise mitte" id="l-d" style="min-height:20px"></p><div class="umbruch" id="l-s" style="justify-content:center"></div></div>
<div class="stapel eng"><div class="steuer"><span><button type="button" class="rund" data-a="liveZurueck" aria-label="Abschnitt zurück">${ic('hinten')}</button>Zurück</span><span><button type="button" class="rund gross" data-a="liveAb" id="l-ab"></button><em id="l-abt" style="font-style:normal"></em></span><span><button type="button" class="rund" data-a="liveVor" aria-label="Nächster Abschnitt">${ic('vor')}</button>Weiter</span></div><button type="button" class="textknopf" data-a="liveEnde" id="l-e" style="justify-self:center">Beenden</button></div>`;
};
const setz = (id, t) => { const e = fenster && $('#' + id, fenster); if (e && e.textContent !== t) e.textContent = t; return e; };
let tempo = null, sig = '';
/* ---------- Ansagen: beim Wechsel, kurz vorher, zur Halbzeit, beim Trinken und beim Puls ---------- */
let sp = { L: null, i: -1, m: {} }; F.NACHTON = 420;
const einmal = (k, t) => { if (sp.m[k]) return; sp.m[k] = 1; F.sag(typeof t === 'function' ? t() : t); };
/* geführt: Aufwärmen, Balltechnik und Schlenztechnik zeigen Bilder statt Puls und Zonen */
const gef = L => ['warm', 'ball', 'schlenz'].includes(L.k);
const ansage = (L, i) => gef(L) && !L.bl[i] ? ({ ball: 'Zehn Minuten geschafft. Stark!', schlenz: 'Geschafft. Gut gemacht!' }[L.k] || 'Fertig aufgewärmt. Viel Erfolg!') : F.ansage(L.bl, i);
const angesagt = (L, i) => { sp = { L, i, m: {}, trink: sp.L === L ? sp.trink : undefined, rat: sp.L === L ? sp.rat : 0 }; };
const sprechen = (L, B, q, rt) => {
  if (!L.seit || F.klang(A.S) !== 'stimme') { if (sp.L !== L || sp.i !== B.i) angesagt(L, B.i); return; }
  if (sp.L !== L || sp.i !== B.i) { const weiter = sp.L === L && B.i === sp.i + 1; angesagt(L, B.i); if (weiter && (!B.b || B.um < 5)) setTimeout(() => { if (A.S && A.S.live === L && sp.i === B.i) F.sag(ansage(L, B.i)); }, F.NACHTON); return; }
  /* Schlenzen: jeden Ball und jedes Kommando ansagen, auch wenn die App verkleinert ist */
  if (B.b && (B.b.takt || B.b.rufe)) { const w = F.schlenzSagt(B.b, B.um); if (w) einmal(w[0], w[1]); return; }
  if (!B.b) return; const r = B.rest, s = B.b.s, v = gef(L) ? '' : F.vorschau(L.bl, B.i), sportart = jetztSport(L, B);
  if (v && s >= 40 && r <= 14 && r > 7) einmal('vor', v); else if (!v && s >= 60 && !B.b.ruf && L.bl[B.i + 1] && r <= 10.6 && r > 7) einmal('zehn', 'Noch 10 Sekunden');
  if (s >= 1200 && B.um >= s / 2 && B.um < s / 2 + 4) einmal('halb', () => 'Halbzeit. Noch ' + Math.round(r / 60) + ' Minuten.');
  /* lange Radfahrten: alle 15 Minuten ans Trinken denken */
  const t = Math.floor(q.echt / 900); if (sp.trink === undefined) sp.trink = t; if (sportart === 'rad' && L.min >= 60 && t > sp.trink) { sp.trink = t; if (r > 60 && s >= 300) F.sag('Trinken nicht vergessen.'); }
  if (rt && rt !== 'gut' && sek() - (sp.rat || 0) > 90) { sp.rat = sek(); F.sag(RAT[rt]); }
};
/* ---------- Bildschirm sperren: für die Tasche, damit nichts aus Versehen getippt wird ---------- */
let halt0 = 0;
const sperrTakt = (L, B, q) => { const e = $('.sperre', fenster); if (!e) return; const t = (i, x) => { const y = $(i, e); if (y.textContent !== x) y.textContent = x; }; t('b', F.uhr(B.b ? Math.ceil(B.rest - .05) : q.echt)); t('p', B.b ? B.b.n : 'Geschafft'); };
F.akt.sperren = () => {
  if (!fenster || $('.sperre', fenster)) return; F.stimmeWecken(); const e = document.createElement('div'), auf1 = () => { clearTimeout(halt0); e.remove(); }; e.className = 'sperre'; e.innerHTML = `<p></p><b role="timer"></b><button type="button">Zum Entsperren halten</button>`; fenster.append(e); const k = $('button', e), los = () => { clearTimeout(halt0); k.classList.remove('haelt'); };
  k.addEventListener('pointerdown', () => { k.classList.add('haelt'); clearTimeout(halt0); halt0 = setTimeout(auf1, 900); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => k.addEventListener(n, los)); k.addEventListener('contextmenu', x => x.preventDefault());
  /* Bedienung mit Tastatur oder Vorlesefunktion: dort genügt ein Tipp */
  k.addEventListener('click', x => { if (x.detail === 0) auf1(); }); k.focus({ preventScroll: true }); ticken();
};
/* ---------- Geführtes Aufwärmen: Figur statt Ring, die Uhr klein in der Ecke ---------- */
let bildI = null;
const warmHTMLlive = (S, L) => { const g = summe(L); return `<div class="oben"><button type="button" class="rund" data-a="zu" aria-label="Verkleinern, die Zeit läuft weiter">${ic('runter')}</button><h1 class="mitte" style="font-size:20px">${esc(L.n.replace(/^Balltechnik: /, ''))}</h1>${klangTaste()}</div>
<div class="buehne3 s-laufen warmbild"><div id="w-b"></div><div class="uhr klein"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="91" fill="none" stroke="rgba(43,35,48,.14)" stroke-width="15"/><circle id="l-r" cx="100" cy="100" r="91" fill="none" stroke="var(--a)" stroke-width="15" stroke-linecap="round" stroke-dasharray="0 999"/></svg><div class="mitte2" role="timer"><span class="gross" id="l-z"></span></div></div></div>
<div class="mitte" style="min-height:104px"><small class="leise" id="l-zo"></small><h2 id="l-n" style="font-size:25px"></h2><p class="leise" id="l-t" style="margin-top:4px"></p></div>
<div class="stapel" style="align-content:end"><div class="ablauf" aria-hidden="true">${L.bl.map(b => `<i style="flex:${(b.s / g * 100).toFixed(2)} 1 0"></i>`).join('')}</div><p class="klein leise mitte" id="l-d" style="min-height:20px"></p><div class="umbruch" id="l-s" style="justify-content:center"></div><div id="l-w" hidden></div></div>
<div class="stapel eng"><div class="steuer"><span><button type="button" class="rund" data-a="liveZurueck" aria-label="Übung zurück">${ic('hinten')}</button>Zurück</span><span><button type="button" class="rund gross" data-a="liveAb" id="l-ab"></button><em id="l-abt" style="font-style:normal"></em></span><span><button type="button" class="rund" data-a="liveVor" aria-label="Nächste Übung">${ic('vor')}</button>Weiter</span></div><button type="button" class="textknopf" data-a="liveEnde" id="l-e" style="justify-self:center">Beenden</button></div>`; };
const warmBild = (L, B) => {
  const e = $('#w-b', fenster), i = B.b ? B.i : -1; if (!e || bildI === i) return; bildI = i; if (figur) { figur.ende(); figur = null; } const S = A.S, v = F.variante(S), f = B.b ? B.b.f : 'jubel';
  if (f === 'jubel') { e.innerHTML = F.figurbild(`bilder/cheer_${v}.webp`); return; } if (!f || f === 'ball') { e.innerHTML = `<span class="ballbild">${ic(f ? 'hockey' : 'mobil')}</span>`; return; }
  e.innerHTML = '<canvas aria-hidden="true"></canvas>'; const c = $('canvas', e); figur = ['laufen', 'gehen'].includes(f) ? F.schleife(c, f, v) : F.uebfigur(c, S, f); figur && figur.los();
};
const warmFertig = () => {
  const S = A.S, L = S.live, d = L.d, g = summe(L); if (L.seit) halten(L); const da = lage(L).pos >= g * .5; S.live = null; if (F.puls.an()) F.puls.trennen(); ruhig(); if (lage(L).pos < g - 1) F.schweig(); if (da) F.setzTag(d, { warm: 1 }); F.sichern(true); F.alleZu(); F.zeige(); ticken(); F.meldung(da ? 'Aufgewärmt. Viel Erfolg!' : 'Aufwärmen beendet');
};
/* Balltechnik: Ab der Hälfte steht sie im Logbuch, als freiwillige Aktivität */
F.akt.ballStart = (el, k) => { const S = A.S; wecken(); if (S.live) return F.akt.live(); const u = F.ballProgramm(k); if (!u) return; S.live = { ...neueAusdauer(S, u, F.heute()), prog: k }; F.sichern(true); F.alleZu(); F.zeige(); F.akt.live(); F.akt.liveAb(); };
const ballFertig = () => {
  const S = A.S, L = S.live, g = summe(L); if (L.seit) halten(L); const pos = lage(L).pos, da = pos >= g * .5, e = { id: F.id(), d: L.d, art: 'ball', k: 'ball', prog: L.prog, n: L.n, min: Math.max(1, Math.round(Math.min(pos, g) / 60)), rpe: 3, schmerz: 0, start: L.start || F.jetzt(), quelle: 'live', extra: 1, z: F.jetzt() }; S.live = null; ruhig(); if (pos < g - 1) F.schweig(); if (da) S.einheiten[e.id] = e; F.sichern(true); if (da) F.sichern(); F.alleZu(); F.zeige(); ticken();
  if (da) F.meldung(e.min + ' Minuten Balltechnik eingetragen', 'Ändern', () => auf.aktivForm({ ...S.einheiten[e.id] })); else F.meldung('Balltechnik beendet');
};
/* Schlenztechnik: startet bereit, der Tipp auf „Los“ beginnt. y = drin: nur Haltung ohne Ball */
F.akt.schlenzStart = el => {
  const S = A.S, d = F.heute(); wecken(); if (S.live) return F.akt.live(); const W = F.schlenzWoche(S, F.montag(d)), h = F.schlenzHeute(S, d), drin = el.dataset.y === 'drin'; if (!W) return;
  if (!(S.tage[d] || {}).check && !el.dataset.trotz) { F.blatt(`${kopf('Kurz einchecken?')}<p>Dann weiß die App, ob heute weniger Bälle besser sind.</p><button type="button" class="taste" data-a="ersteCheck" data-x="${d}">Check-in machen</button><button type="button" class="taste zweit" data-a="schlenzStart" data-y="${drin ? 'drin' : ''}" data-trotz="1">Ohne Check-in starten</button>`); return; }
  const u = F.schlenzProgramm(S, d, { w: F.klemm(W.w, 1, 12), f: h ? h.f : 1, test: h ? h.test : false, drinnen: drin }); S.live = { ...neueAusdauer(S, u, d), x: u.x, baelle: u.baelle }; F.sichern(true); F.alleZu(); F.zeige(); F.akt.live();
};
F.akt.warmListe = () => { if (F.stapel.length) F.zu(true); F.warmSeite(); };
F.akt.warmStart = (el, art) => {
  const S = A.S; wecken(); if (S.live) return F.akt.live(); const u = F.aufwaermen(S, art === 'kurz'), k = F.aufwaermen(S, 1);
  if (art === 'lang' && !el.dataset.fest) { F.stimmeWecken(); F.blatt(`${kopf('Aufwärmen')}<p>Leg das Handy an den Rand oder steck es in die Tasche. ${F.klang(S) === 'stimme' ? 'Die Stimme sagt dir jede Übung an.' : 'Bei jedem Wechsel siehst du die nächste Übung.'}</p><button type="button" class="taste" data-a="warmStart" data-x="lang" data-fest="1">${ic('start')}Ganz, ${u.min} Minuten</button><button type="button" class="taste zweit" data-a="warmStart" data-x="kurz">Kurz, ${k.min} Minuten</button><button type="button" class="taste ruhig" data-a="warmListe">Übungen ansehen</button>`); return; }
  S.live = neueAusdauer(S, u, F.heute()); F.sichern(true); F.alleZu(); F.zeige(); F.akt.live(); F.akt.liveAb();
};
const ausdauerTakt = L => {
  const S = A.S, q = lage(L), g = summe(L), B = block(L, q.pos), an = !!L.seit, bereit = !L.start, SP = jetztSport(L, B), wort = B.b && B.b.w, p = B.b && !wort && SP !== 'schwimmen' ? F.zpuls(S, B.b.z) : null, R = gef(L) ? L.bl : F.ablauf(L.bl), km = SP === 'laufen' && L.k === 'koppel' ? L.kml || 0 : L.km, Q = B.b && !bereit && (B.b.takt || B.b.rufe) ? F.schlenzStand(B.b, B.um) : null;
  setz('l-n', bereit ? 'Bereit?' : B.b ? B.b.n : L.k === 'warm' ? 'Aufgewärmt' : L.k === 'ball' || L.k === 'schlenz' ? 'Geschafft' : 'Plan geschafft'); if (L.k === 'ball') F.ballBild($('#w-b', fenster), L, B); else if (L.k === 'schlenz') { if (F.schlenzLive($('#w-b', fenster), L, B)) bildI = null; else warmBild(L, B); } else if (L.k === 'warm') warmBild(L, B); const pj = F.puls.jetzt(), rt = raten(L, B, p), lt = setz('l-t', bereit ? (F.kommentare(S, L.d).map(k => 'Dein Trainer: ' + k.t)[0] || (L.k === 'schlenz' ? 'Leg das Handy an den Rand, mit dem Bild zu dir. ' + (F.klang(S) === 'stimme' ? 'Die Stimme sagt jeden Ball an.' : 'Ein Ton sagt dir, wann du dran bist.') : L.k === 'ball' ? 'Stell das Handy auf Augenhöhe vor dich hin.' : L.k === 'warm' ? (F.klang(S) === 'stimme' ? 'Die Stimme sagt dir jede Übung an.' : 'Lass den Bildschirm an, dann siehst du jede Übung.') : HIN[L.k] || HIN[L.sport]) || '') : RAT[rt] || (B.b ? B.b.t : L.k === 'ball' ? 'Zehn Minuten sauberes Handwerk.' : L.k === 'schlenz' ? 'Trag gleich ein, wie es lief.' : L.k === 'warm' ? 'Jetzt geht es los. Viel Erfolg!' : 'Mach locker weiter oder beende die Einheit.')); lt.className = RAT[rt] ? 'rat ' + rt : 'leise';
  setz('l-o', B.b ? (bereit ? B.b.n : an ? 'Noch' : 'Pause') : 'Insgesamt'); setz('l-z', F.uhr(Q ? Math.ceil(Q.rest - .05) : B.b ? Math.ceil(B.rest - .05) : q.echt)); setz('l-zo', B.b ? (Q ? wort + ', ' + Q.zeile : wort) || 'Zone ' + B.b.z : ''); setz('l-p', B.b ? (wort ? 'nach Gefühl' : p ? p[0] + ' bis ' + p[1] + ' bpm' : F.ZONEN[B.b.z][2]) : '');
  const u = 2 * Math.PI * 91, a = Q ? F.klemm(Q.p, 0, 1) : B.b ? F.klemm(B.um / B.b.s, 0, 1) : 1, r = $('#l-r', fenster); r.setAttribute('stroke-dasharray', a > .002 ? a * u + ' 999' : '0 999');
  const zi = pj ? F.zoneVon(S, pj) : null; $$('.zonen i', fenster).forEach(e => { const n = +e.dataset.z; e.classList.toggle('an', !!B.b && n === B.b.z); e.classList.toggle('ist', zi === n); });
  const T = [[F.uhr(q.echt), 'Zeit']];
  if (L.gps || km) { T.push([z(km, km < 10 ? 2 : 1), 'km']); T.push([tempo && an ? (SP === 'rad' ? z(tempo * 3.6, 1) : F.uhr(1000 / tempo)) : '–', SP === 'rad' ? 'km/h' : 'min je km']); } if (pj || F.puls.an()) T.push([pj || '–', 'bpm']);
  if (T.length < 3) T.splice(1, 0, [B.b ? F.uhr(Math.ceil(g - q.pos)) : F.uhr(Math.max(0, q.echt - g)), B.b ? 'noch geplant' : 'extra']); if (T.length < 3) { let s = 0, i = 0; while (i < R.length - 1 && q.pos >= s + R[i].s - .05) s += R[i++].s; T.splice(1, 0, [i + 1 + ' von ' + R.length, R.length === 1 ? 'Abschnitt' : 'Abschnitte']); }
  const W = $('#l-w', fenster), s = T.map(t => t[1]).join(); if (W.dataset.s !== s) { W.dataset.s = s; W.style.gridTemplateColumns = `repeat(${T.length},1fr)`; W.innerHTML = T.map(t => `<div><b></b><small>${t[1]}</small></div>`).join(''); } $$('b', W).forEach((e, i) => { const t = String(T[i][0]); if (e.textContent !== t) e.textContent = t; });
  let v = 0; $$('.ablauf i', fenster).forEach((e, i) => { if (!R[i]) return; e.style.setProperty('--p', F.klemm((q.pos - v) / R[i].s, 0, 1) * 100 + '%'); v += R[i].s; });
  const n = L.bl[B.i + 1]; setz('l-d', B.b ? (n ? 'Danach: ' + n.n + ', ' + (n.s < 60 ? n.s + ' s' : (n.s % 60 ? F.uhr(n.s) : n.s / 60) + ' min') : 'Letzter Abschnitt') : '');
  const m = $('#l-ab', fenster), z1 = an ? 'pause' : 'start'; if (m.dataset.i !== z1) { m.dataset.i = z1; m.innerHTML = ic(z1); m.setAttribute('aria-label', an ? 'Pause' : bereit ? 'Los geht es' : 'Weiter'); setz('l-abt', an ? 'Pause' : bereit ? 'Los' : 'Weiter'); setz('l-e', bereit ? 'Abbrechen' : 'Beenden'); }
  const sn = [L.gps, F.puls.stand, L.sport, bereit].join(); if (sig !== sn) { sig = sn; $('#l-s', fenster).innerHTML = (!gef(L) && F.eigenstaendig && navigator.geolocation && ['rad', 'laufen', 'gehen'].includes(L.sport) ? `<button type="button" class="wahl" data-a="gps" aria-pressed="${!!L.gps}">${ic('ort', 'k')}Strecke messen</button>` : '') + (L.sport !== 'schwimmen' && !gef(L) ? F.puls.knopf() : '') + (!bereit && L.sport !== 'schwimmen' && L.k !== 'ball' && L.k !== 'schlenz' ? `<button type="button" class="wahl" data-a="sperren">${ic('schloss', 'k')}Sperren</button>` : '') + '<span class="chip" id="l-b" hidden></span>'; }
  const la = L.hf ? F.pulslast(L.hf.z) : 0, lb = $('#l-b', fenster); if (lb) { lb.hidden = !la; if (la) setz('l-b', 'Belastung ' + z(la)); }
  sprechen(L, B, q, rt); sperrTakt(L, B, q);
  if (an && L.letzter !== undefined && B.i !== L.letzter) brumm(B.b ? [160, 90, 160] : [240, 120, 240]); L.letzter = B.i;
};
/* beim allerersten Mal sagen, dass es die Stimme gibt, und gleich „Stumm“ anbieten */
const stimmeNeu = () => { const S = A.S; if (S.einst.gehoert || F.klang(S) !== 'stimme' || !F.stimmeDa()) return; S.einst.gehoert = 1; S.einst.z = F.jetzt(); F.meldung('Die Stimme sagt jeden Wechsel an', 'Stumm', () => { if (A.S === S) klang(S, 'stumm'); }, 9000); };
F.akt.liveAb = () => { const L = A.S.live; wecken(); if (L.seit) { halten(L); bildschirm(false); } else { stimmeNeu(); if (!L.start) L.start = F.jetzt(); L.seit = sek(); L.letzter = block(L, L.pos).i; bildschirm(true); if (L.gps) messen(L); } planen(); F.sichern(true); laufen(); const i = block(L, L.pos).i; angesagt(L, i); F.sag(!L.seit ? 'Pause' : L.pos < 1 ? 'Los geht es. ' + ansage(L, i) : L.bl[i] ? 'Weiter. ' + L.bl[i].n : 'Weiter'); ticken(); };
F.akt.liveVor = () => { const L = A.S.live, lief = !!L.seit; if (!L.start) return; halten(L); const B = block(L, L.pos); if (B.b) L.pos = B.a + B.b.s; if (lief) L.seit = sek(); L.letzter = block(L, L.pos).i; planen(); F.sichern(true); neuDran(L); ticken(); };
F.akt.liveZurueck = () => { const L = A.S.live, lief = !!L.seit; if (!L.start) return; halten(L); const B = block(L, L.pos); let a = 0; for (let i = 0; i < Math.min(B.i, L.bl.length); i++) a += L.bl[i].s; L.pos = B.um > 4 || !B.i ? a : a - L.bl[B.i - 1].s; if (lief) L.seit = sek(); L.letzter = block(L, L.pos).i; planen(); F.sichern(true); neuDran(L); ticken(); };
/* selbst weitergeblättert: gleich ansagen, was jetzt dran ist */
const neuDran = L => { const i = block(L, L.pos).i; angesagt(L, i); if (L.seit) F.sag(ansage(L, i)); };
F.akt.ton = () => { const S = A.S; klang(S, F.klang(S) === 'stumm' ? (S.einst.stimme === false ? 'toene' : 'stimme') : 'stumm'); };
F.klangProbe = hilfe => { wecken(); ton(.05, LOS); const gut = F.klang(A.S) !== 'stimme' || F.sag('So klingt die Ansage. Noch 10 Sekunden.'); if (!gut) F.meldung('Dieses Gerät hat keine Stimme. Es kommen nur Töne.'); else if (hilfe) F.meldung('Nichts gehört? Schau, ob dein Handy auf lautlos steht.'); setTimeout(ruhig, 2500); };
const klang = (S, k) => {
  F.klangSetz(S, k); F.sichern(); wecken(); if (fenster) $$('[data-a=ton]', fenster).forEach(e => { e.setAttribute('aria-pressed', k !== 'stumm'); e.innerHTML = ic(k === 'stumm' ? 'stumm' : 'ton'); }); if (!fenster) document.querySelectorAll('.ebene [data-a=ton]').forEach(e => { e.setAttribute('aria-pressed', k !== 'stumm'); e.innerHTML = ic(k === 'stumm' ? 'stumm' : 'ton'); }); neuPlanen(); if (k === 'stimme') F.sag('Stimme an');
  const q = k === 'toene' ? 'stimme' : 'toene'; F.meldung({ stimme: 'Stimme und Töne an', toene: 'Nur Töne', stumm: 'Stumm' }[k], q === 'stimme' ? 'Mit Stimme' : 'Nur Töne', () => { if (A.S === S) klang(S, q); });
};

/* ---------- Strecke über das Handy: gespeichert werden nur die Kilometer, nie der Ort ---------- */
let geo = null, vor = null;
const meter = (a, b) => { const g = Math.PI / 180, h = Math.sin((b.la - a.la) * g / 2) ** 2 + Math.cos(a.la * g) * Math.cos(b.la * g) * Math.sin((b.lo - a.lo) * g / 2) ** 2; return 12742000 * Math.asin(Math.min(1, Math.sqrt(h))); };
const messenAus = () => { if (geo !== null) navigator.geolocation.clearWatch(geo); geo = null; vor = null; tempo = null; };
/* jeden Lauf-Kilometer mit seiner Zeit ansagen, auf dem Rad alle fünf */
const kmSagen = (L, SP) => { const lauf = SP === 'laufen', km = lauf && L.k === 'koppel' ? L.kml || 0 : L.km, je = SP === 'rad' ? 5 : 1, n = Math.floor(km / je) * je, k = 'kmS' + (lauf ? 'l' : ''), alt = L[k] || [0, lauf && L.k === 'koppel' ? null : 0], e = lage(L).echt; if (n <= alt[0]) return; const dt = alt[1] === null ? null : (e - alt[1]) / (n - alt[0]); L[k] = [n, e]; F.sag(n + ' Kilometer.' + (lauf && dt ? ' ' + F.dauerwort(dt) + '.' : '')); };
const messen = L => {
  if (geo !== null) return; vor = null;
  geo = navigator.geolocation.watchPosition(p => {
    const S = A.S, L = S && S.live; if (!L || L.art !== 'ausdauer') { messenAus(); return; } const c = p.coords, n = { la: c.latitude, lo: c.longitude, t: p.timestamp / 1000 }; if (c.accuracy > 35) return; if (!L.seit) { vor = null; return; }
    if (vor) { const d = meter(vor, n), dt = n.t - vor.t, SP = jetztSport(L, block(L, lage(L).pos)), max = { rad: 25, laufen: 9, gehen: 4 }[SP] || 9; if (dt <= 0) return; if (d < Math.max(3, c.accuracy * .4) && dt < 20) return; if (d / dt <= max) { if (SP === 'laufen' && L.k === 'koppel') L.kml = (L.kml || 0) + d / 1000; else L.km += d / 1000; const v = c.speed > 0 ? c.speed : d / dt; tempo = tempo ? tempo * .6 + v * .4 : v; if (d < 3 && dt >= 20) tempo = null; const B = block(L, lage(L).pos); if (L.test && B.b && B.b.n === 'Formtest') L.testkm = (L.testkm || 0) + d / 1000; } kmSagen(L, SP); }
    vor = n;
  }, e => { messenAus(); const L = A.S && A.S.live; if (L) L.gps = false; sig = ''; ticken(); F.meldung(e.code === 1 ? 'Der Standort ist hier nicht erlaubt.' : 'Gerade kein Standort. Trag die Kilometer danach ein.'); }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 30000 });
};
F.akt.gps = () => { const L = A.S.live; L.gps = !L.gps; if (L.gps) { messen(L); if (L.gps) F.meldung('Gespeichert werden nur die Kilometer, nicht dein Ort.'); } else messenAus(); F.sichern(true); ticken(); };

/* ---------- Puls in die laufende Einheit schreiben: Schnitt, Höchstwert, Zeit in den Zonen und eine Kurve mit zwei Punkten je Minute ---------- */
F.pulsBuchen = (p, dt) => {
  const S = A.S, L = S && S.live; if (!L || A.nur) return; const kraft = L.art === 'kraft'; if (kraft ? !!L.ende : !L.seit) return;
  const H = L.hf || (L.hf = { s: 0, n: 0, max: 0, z: [0, 0, 0, 0, 0, 0], k: [], b: [0, 0, 0] }), m = kraft ? Math.max(0, F.jetzt() - L.start) / 60000 : lage(L).echt / 60; H.s += p * dt; H.n += dt; H.max = Math.max(H.max, p); const zo = F.zoneVon(S, p); if (zo !== null) H.z[zo] += dt;
  const f = Math.floor(m * 2); if (f !== H.b[0] && H.b[2]) { H.k.push([H.b[0] / 2, Math.round(H.b[1] / H.b[2])]); H.b = [f, 0, 0]; } H.b[0] = f; H.b[1] += p; H.b[2]++;
};
/* Rückmeldung zum Pulsbereich. Träge, damit sie nicht flackert: erst nach 12 Sekunden daneben, nach 5 Sekunden wieder gut. */
let rat = 'gut', ratNeu = 'gut', ratSeit = 0;
const raten = (L, B, p) => {
  /* in kurzen Wiederholungen hinkt der Puls hinterher: dort zählt das Gefühl, p ist dann leer */
  const m = L.seit && B.b && p ? F.puls.schnitt(10) : null, t = sek(); if (!m || !F.puls.jetzt()) { rat = ratNeu = 'gut'; return ''; }
  const w = m > p[1] + (B.b.z < 2 ? 10 : 2) ? 'hoch' : B.b.z > 2 && B.um > 90 && m < p[0] - 3 ? 'tief' : 'gut'; if (w !== ratNeu) { ratNeu = w; ratSeit = t; } if (w !== rat && t - ratSeit >= (w === 'gut' ? 5 : 12)) rat = w; return rat;
};
const RAT = { hoch: 'Etwas zu schnell. Nimm Tempo raus.', tief: 'Du darfst etwas zulegen.' };

/* ================= KRAFT ================= */
const neueUeb = (S, e, leichter) => ({ k: e.k, s: e.s, w: e.w, seite: !!e.seite, ges: !!e.ges, mitKg: !!e.kg, kg: e.kg ? F.vorschlagKg(S, e, leichter) : null, einheit: e.einheit || '', tempo: e.tempo, pause: e.pause, tipp: e.tipp, vorsicht: e.vorsicht, bein: !!e.bein, plan: F.planKenn(e), last: e.last, fertig: [] });
const neueKraft = (S, u, d) => ({ art: 'kraft', d, k: u.k, n: u.n, min: u.min, ampel: u.ampel || null, leichter: !!u.leichter, reserve: u.reserve, start: F.jetzt(), schritt: u.kraft.warm ? 'warm' : 'ueb', i: 0, warm: {}, warmListe: u.kraft.warm ? F.warmListe(u) : [], warmText: u.kraft.warm ? [u.kraft.warm.immer, u.kraft.warm.danach && !(u.kraft.warm.danach.schnell && u.leichter) ? u.kraft.warm.danach.h : ''].filter(Boolean) : [], pause: null, schmerz: 0, ueb: u.ueb.map(e => neueUeb(S, e, u.leichter)) });
const uFertig = x => x.weg || x.fertig.length >= x.s, zeitKraft = L => Math.min(180, Math.max(1, Math.round(((L.ende || F.jetzt()) - L.start) / 60000)));
const punkte = L => `<div class="punkte" aria-hidden="true">${L.ueb.map((x, i) => `<i class="${i === L.i && L.schritt !== 'warm' ? 'hier' : ''}" style="--p:${x.weg ? 100 : x.fertig.length / x.s * 100}%"></i>`).join('')}</div>`;
const kraftOben = (L, t) => `<div class="oben"><button type="button" class="rund" data-a="zu" aria-label="Verkleinern, die Einheit läuft weiter">${ic('runter')}</button><h1 class="mitte" style="font-size:19px"><button type="button" class="listenknopf" data-a="kListe" aria-label="${t}. Alle Übungen anzeigen">${t}${ic('runter', 'k')}</button></h1><button type="button" class="wahl" data-a="zwickt" style="padding:8px 14px">Zwickt?</button></div>${punkte(L)}`;
const endKnopf = '<button type="button" class="textknopf" data-a="kEnde" style="justify-self:center">Einheit beenden</button>';
const warmHTML = (S, L) => { const v = F.variante(S); return `${kraftOben(L, 'Aufwärmen')}${F.kommentar(S, L.d)}<section class="karte"><div class="liste">${L.warmListe.map((w, i) => `<div class="zeile"><button type="button" class="haken${L.warm[i] ? '' : ' offen'}" data-a="warm" data-x="${i}" aria-pressed="${!!L.warm[i]}" aria-label="${esc(w.t)} erledigt" style="width:34px;height:34px">${ic('ok')}</button><span class="haupt"><b>${esc(w.n)} ${esc(w.t)}</b>${w.h ? `<small>${esc(w.h)}</small>` : ''}</span>${w.k && F.BILD[w.k + '_' + v] ? `<button type="button" class="winzig bild s-kraft" data-a="uebung" data-x="${w.k}" aria-label="${esc(w.t)} ansehen">${F.figurbild(`bilder/ue/${w.k}_${v}_t.webp`)}</button>` : ''}</div>`).join('')}</div></section>${L.warmText.map(t => `<p class="hinweis akzent">${ic('info')}<span>${esc(t)}</span></p>`).join('')}${F.puls.knopf() ? `<div class="umbruch" style="justify-content:center">${F.puls.knopf()}</div>` : ''}<div class="fuss2"><button type="button" class="taste" data-a="kLos">Zu den Übungen</button>${endKnopf}</div>`; };
const ziel = x => x.s + ' × ' + (x.w + '').replace(' s', ' s') + (x.ges ? ' gesamt' : x.seite ? ' je Seite' : '');
const uebHTML = (S, L) => {
  const x = L.ueb[L.i], U = F.UEB[S.profil.plan][x.k], q = String(x.tempo || '').split('-'), halt = x.tempo === 'halten', lg = F.kraftLog(S, x.k), l = lg[lg.length - 1], pe = { k: x.k, last: x.last, kg: x.mitKg };
  const hin = !x.mitKg ? '' : L.leichter ? 'Heute 10 bis 15 % leichter, schon eingestellt.' : F.zuSchwer(S, pe) ? 'Beim letzten Mal war die Reserve kleiner als geplant. Nimm heute etwas weniger.' : F.freigegeben(S, pe, F.letztesKg(S, pe) ?? 0) !== null ? 'Neues Gewicht, von deinem Trainer freigegeben.' : F.steigerungen(S).some(g => g.k === x.k) ? 'Zweimal leicht und schmerzfrei. Dein Trainer entscheidet über das nächste Gewicht.' : l && l.s.some(s => typeof s.kg === 'number') ? 'Letztes Mal ' + kgT(l.s.filter(s => typeof s.kg === 'number').pop().kg) + ' am ' + F.dkurz(l.d) : 'Plan: ' + x.last;
  return `${kraftOben(L, `Übung ${L.i + 1} von ${L.ueb.length}`)}
<div class="buehne3 s-kraft"><canvas id="k-cv" role="img" aria-label="Bewegung: ${esc(U.n)}"></canvas><button type="button" class="pulschip" data-a="pulsBlatt" id="k-pu" hidden aria-label="Puls –">${ic('herz', 'k')}<b id="k-pw">–</b></button>${halt ? '<div class="halt" id="k-halt" hidden><b></b><span></span></div>' : ''}${L.i || L.warmListe.length ? `<button type="button" class="rund seite l" data-a="kBlaettern" data-x="-1" aria-label="${L.i ? 'Vorige Übung' : 'Zurück zum Aufwärmen'}">${ic('zurueck')}</button>` : ''}${L.i < L.ueb.length - 1 ? `<button type="button" class="rund seite r" data-a="kBlaettern" data-x="1" aria-label="Nächste Übung">${ic('weiter')}</button>` : ''}<button type="button" class="rund ecke" data-a="uebung" data-x="${x.k}" aria-label="Übung erklären">${ic('info')}</button>${klangTaste('ecke2')}</div>
<div class="reihe weit"><div class="waechst"><h2 style="font-size:23px">${esc(U.n)}</h2><p class="leise">${ziel(x)}, ${halt ? 'ruhig halten' : 'Reserve ' + esc(L.reserve === '5+' ? '5+' : String(L.reserve).replace(/[–-]/, ' bis '))}</p></div><span id="k-aus"></span></div>
${q.length === 4 ? `<div class="tempo" role="group" aria-label="Tempo ${esc(x.tempo)}">${q.map((t, i) => `<div data-n="${i}" class="${t === '0' ? 'null' : ''}"><b>${t === 'X' ? 'X' : t}</b><small>${esc(U.ph[i])}</small></div>`).join('')}</div>` : ''}
${x.mitKg ? `<div class="stapel eng"><div class="gewicht"><button type="button" data-a="kg" data-x="-1" aria-label="Weniger Gewicht">${ic('minus')}</button><label><input id="k-kg" type="text" inputmode="decimal" maxlength="6" value="${x.kg === null ? '' : z(x.kg, x.kg % 1 ? 1 : 0)}" placeholder="0" aria-label="Gewicht in Kilogramm${x.einheit ? ', ' + x.einheit : ''}"><em>kg${x.einheit === 'je Hantel' ? ' je Hantel' : ''}</em></label><button type="button" data-a="kg" data-x="1" aria-label="Mehr Gewicht">${ic('plus')}</button></div><p class="klein leise mitte">${esc(hin)}</p></div>` : ''}
<div id="k-saetze" style="display:contents"></div><p class="hinweis">${ic('info')}<span>${esc(x.tipp || U.achte)}${x.vorsicht ? ' <b>' + esc(x.vorsicht) + '</b>' : ''}</span></p>
<div id="k-unten" style="display:contents"></div>`;
};
let frage = false;
const satzText = (x, s) => (x.mitKg && typeof s.kg === 'number' ? (s.kg ? kgT(s.kg) + ' × ' : 'ohne Gewicht × ') : '') + s.w + (x.seite ? ' je Seite' : x.ges ? ' gesamt' : '');
const RES = ['', '0 bis 1', '2', '3', '4', '5+'];
const unten = L => {
  const o = $('#k-unten', fenster); if (!o) return; const x = L.ueb[L.i], n = x.fertig.length, alle = uFertig(x), nx = naechste(L), halt = x.tempo === 'halten', lz = x.fertig[n - 1];
  const saetze = `<div class="saetze">${Array.from({ length: Math.max(x.s, n) }, (_, i) => { const s = x.fertig[i]; return s ? `<button type="button" class="satz fertig" data-a="satz" data-x="${i}"><span class="nr">${ic('ok', 'k')}</span><span class="waechst"><b>${esc(satzText(x, s))}</b></span>${s.r ? `<span class="klein">Reserve ${RES[s.r]}</span>` : ''}${ic('stift', 'k')}</button>` : `<div class="satz"><span class="nr">${i + 1}</span><span class="waechst">Satz ${i + 1}</span><span class="klein leise">${esc(x.w)}${x.seite ? ' je Seite' : ''}</span></div>`; }).join('')}</div>`;
  const rir = frage && lz ? `<div class="stapel eng"><p class="fett mitte">Wie viele wären noch gegangen?</p><div class="gleich">${[1, 2, 3, 4, 5].map(r => `<button type="button" class="wahl" data-a="rir" data-x="${r}">${['', '0–1', '2', '3', '4', '5+'][r]}</button>`).join('')}</div></div>` : '';
  const knopf = (x.weg ? `<button type="button" class="taste" data-a="${nx === null ? 'kEnde' : 'kWeiter'}">${nx === null ? 'Einheit beenden' : 'Weiter: ' + esc(F.UEB[A.S.profil.plan][L.ueb[nx].k].n)}</button>` : alle ? `<button type="button" class="taste" data-a="${nx === null ? 'kEnde' : 'kWeiter'}">${nx === null ? 'Einheit beenden' : 'Weiter: ' + esc(F.UEB[A.S.profil.plan][L.ueb[nx].k].n)}</button>` : halt ? `<button type="button" class="taste" data-a="halten">${L.halt ? 'Abbrechen' : 'Satz ' + (n + 1) + ': 20 Sekunden halten'}</button>` : `<button type="button" class="taste" data-a="satzFertig">Satz ${n + 1} geschafft</button>`);
  const warn = lz && lz.r && lz.r < 3 && !frage && L.k !== 'aktiv' ? `<p class="hinweis gelb">${ic('achtung')}<span>Weniger Reserve als geplant. Nimm ${alle ? 'beim nächsten Mal' : 'beim nächsten Satz'} etwas Gewicht runter.</span></p>` : '';
  const P = L.pause && L.pause.bis > F.jetzt(), leiste = P ? `<div class="pausenleiste" id="k-pause" role="timer"><span class="waechst"><b id="k-pz"></b> <span class="klein">Pause</span></span><button type="button" data-a="pausePlus">+15 s</button><button type="button" data-a="pauseWeg">${alle || x.weg ? 'Beenden' : 'Überspringen'}</button></div>` : '';
  $('#k-saetze', fenster).innerHTML = saetze + warn + (x.weg ? `<p class="hinweis">${ic('info')}<span>Heute ausgelassen.</span></p>` : ''); o.innerHTML = `<div class="fuss2">${rir}${leiste}${P && n && !alle && !x.weg ? '' : knopf}${rir || (alle && nx === null) ? '' : endKnopf}</div>`; const au = $('#k-aus', fenster); if (au) au.innerHTML = x.weg ? '<button type="button" class="wahl" data-a="dochMachen">Doch machen</button>' : alle ? '' : `<button type="button" class="wahl" data-a="auslassen">${n ? 'Rest auslassen' : 'Auslassen'}</button>`; pauseTakt(L); const p = $('.punkte', fenster); if (p) p.outerHTML = punkte(L);
};
const naechste = L => { for (let j = 1; j <= L.ueb.length; j++) { const i = (L.i + j) % L.ueb.length; if (!uFertig(L.ueb[i]) && i !== L.i) return i; } return null; };
const kraftZeigen = () => {
  const S = A.S, L = S.live; if (!fenster) return; frage = false; if (figur) { figur.ende(); figur = null; } fenster.innerHTML = L.schritt === 'warm' ? warmHTML(S, L) : uebHTML(S, L); const r = fenster.parentElement; r.scrollTop = 0;
  if (L.schritt !== 'warm') {
    const x = L.ueb[L.i], c = $('#k-cv', fenster), T = $$('.tempo div', fenster); let an = -1; figur = F.uebfigur(c, S, x.k, x.tempo, (n, u) => { if (!T.length) return; if (n !== an) { T.forEach(e => e.style.setProperty('--u', 0)); an = n; } T[n].style.setProperty('--u', u.toFixed(2)); }); figur && figur.los();
    const kg = $('#k-kg', fenster); if (kg) { kg.addEventListener('input', () => { const v = F.zahl(kg.value); x.kg = v !== null && v >= 0 && v <= 400 ? v : kg.value.trim() ? x.kg : null; F.sichern(true); }); kg.addEventListener('focus', () => kg.select()); kg.addEventListener('blur', () => { kg.value = x.kg === null ? '' : z(x.kg, x.kg % 1 ? 1 : 0); }); }
    wischen($('.buehne3', fenster)); unten(L); const nx = naechste(L); if (nx !== null) F.bildVorladen(`bilder/ue/${L.ueb[nx].k}_${F.variante(S)}.webp`);
  }
  F.beleben(fenster, S); ticken();
};
/* Blättern zwischen den Übungen: Pfeile, Wischen über die Figur oder die Übersicht */
F.akt.kBlaettern = (el, d) => { const L = A.S.live, n = L.i + +d; if (n >= L.ueb.length || (n < 0 && !L.warmListe.length)) return; if (n < 0) L.schritt = 'warm'; else L.i = n; F.sichern(true); kraftZeigen(); };
const wischen = b => { let x = null, y = 0; b.addEventListener('pointerdown', e => { x = e.target.closest('button') ? null : e.clientX; y = e.clientY; }); b.addEventListener('pointerup', e => { if (x === null) return; const dx = e.clientX - x, dy = e.clientY - y; x = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) F.akt.kBlaettern(null, dx < 0 ? 1 : -1); }); b.addEventListener('pointercancel', () => { x = null; }); };
F.akt.warm = (el, i) => { const L = A.S.live; L.warm[i] = !L.warm[i]; el.classList.toggle('offen', !L.warm[i]); el.setAttribute('aria-pressed', !!L.warm[i]); F.sichern(true); };
/* Übung ansagen: Name, Sätze, Gewicht */
const uebSagen = L => { const x = L.ueb[L.i], U = F.UEB[A.S.profil.plan][x.k]; if (uFertig(x)) return; F.sag(U.n.replace(/\s*\(.*?\)/g, '') + '. ' + (x.s === 1 ? 'Ein Satz' : x.s + ' Sätze') + (x.tempo === 'halten' ? ', ' + x.w + ' halten' : ' mit ' + x.w) + (x.seite ? ' je Seite' : '') + (x.mitKg && x.kg ? ', ' + kgT(x.kg) : '') + '.'); };
F.akt.kLos = () => { const L = A.S.live; wecken(); stimmeNeu(); L.schritt = 'ueb'; F.sichern(true); kraftZeigen(); uebSagen(L); };
F.akt.kWeiter = () => { const L = A.S.live, n = naechste(L); if (n === null) return; L.i = n; F.sichern(true); kraftZeigen(); uebSagen(L); };
const schritt = v => v >= 20 ? 2.5 : v >= 8 ? 1 : .5;
F.akt.kg = (el, d) => { const x = A.S.live.ueb[A.S.live.i], v = x.kg ?? 0, s = schritt(d > 0 ? v : v - .01); x.kg = Math.max(0, Math.round((v + d * s) * 10) / 10); $('#k-kg', fenster).value = z(x.kg, x.kg % 1 ? 1 : 0); F.sichern(true); };
const pauseAn = (L, s) => { if (!s) return; L.pause = { bis: F.jetzt() + s * 1000, s }; planen(); };
F.akt.satzFertig = () => { const L = A.S.live, x = L.ueb[L.i]; wecken(); x.fertig.push({ ...(x.mitKg ? { kg: x.kg ?? 0 } : {}), w: x.w }); frage = x.mitKg && x.fertig.length >= x.s; if (naechste(L) !== null || !uFertig(x)) pauseAn(L, x.pause); F.sichern(true); unten(L); F.stimmeWecken(); ticken(); };
F.akt.rir = (el, r) => { const L = A.S.live, x = L.ueb[L.i], s = x.fertig[x.fertig.length - 1]; if (s) s.r = +r; frage = false; F.sichern(true); unten(L); };
F.akt.pausePlus = () => { const L = A.S.live; if (!L.pause) return; L.pause.bis = Math.max(F.jetzt(), L.pause.bis) + 15000; L.pause.s += 15; planen(); F.sichern(true); pauseTakt(L); };
F.akt.pauseWeg = () => { const L = A.S.live; L.pause = null; planen(); F.sichern(true); unten(L); };
F.akt.satz = (el, i) => { const L = A.S.live, x = L.ueb[L.i], s = x.fertig[i]; frage = false; F.blatt(`${kopf('Satz ' + (+i + 1))}<div class="karte stapel"><div class="zwei-felder">${feld('s-w', x.tempo === 'halten' ? 'Sekunden' : 'Wiederholungen', String(s.w).replace(/\D/g, ''), { max: 3 })}${x.mitKg ? feld('s-kg', 'Gewicht', typeof s.kg === 'number' ? z(s.kg, s.kg % 1 ? 1 : 0) : '', { e: 'kg', dez: 1, max: 6 }) : ''}</div>${x.mitKg ? `<div class="stapel eng"><p class="feldname">Reserve</p>${wahl('r', [1, 2, 3, 4, 5].map(r => [r, ['', '0–1', '2', '3', '4', '5+'][r]]), s.r, { gleich: 1, n: 'Reserve' })}</div>` : ''}</div><button type="button" class="taste" data-a="satzSetzen" data-x="${i}">Speichern</button><button type="button" class="taste gefahr" data-a="satzWeg" data-x="${i}">Satz löschen</button>`, { name: 'formular' }); };
F.akt.satzSetzen = (el, i) => { const r = el.closest('.blatt'), L = A.S.live, x = L.ueb[L.i], s = x.fertig[i], w = zahlfeld(r, 's-w', 1, 200, 'Die Zahl'), kg = x.mitKg ? zahlfeld(r, 's-kg', 0, 400, 'Das Gewicht') : undefined; if (Number.isNaN(w) || Number.isNaN(kg)) return; if (w) s.w = x.tempo === 'halten' ? w + ' s' : String(w); if (x.mitKg) { s.kg = kg ?? 0; const q = gew(r, 'r'); if (q) s.r = +q; else delete s.r; } F.sichern(true); F.zu(); unten(L); };
F.akt.satzWeg = (el, i) => { const L = A.S.live; L.ueb[L.i].fertig.splice(+i, 1); F.sichern(true); F.zu(); unten(L); };
F.akt.kListe = () => { const S = A.S, L = S.live, v = F.variante(S); F.blatt(`${kopf('Übersicht')}<p class="leise" style="margin-top:-10px">Gerät besetzt? Tippe auf eine andere Übung und komm später zurück.</p><div class="karte"><div class="liste">${L.schritt === 'warm' || !L.warmListe.length ? '' : `<button type="button" class="zeile" data-a="kZu" data-x="-1"><span class="haupt"><b>Aufwärmen</b></span>${ic('weiter', 'k leise')}</button>`}${L.ueb.map((x, i) => `<button type="button" class="zeile${i === L.i && L.schritt !== 'warm' ? ' jetzt' : ''}" data-a="kZu" data-x="${i}"><span class="winzig bild s-kraft">${F.figurbild(`bilder/ue/${x.k}_${v}_t.webp`)}</span><span class="haupt"><b>${esc(F.UEB[S.profil.plan][x.k].n)}</b><small>${x.weg ? 'ausgelassen' : x.fertig.length + ' von ' + x.s + (x.s === 1 ? ' Satz' : ' Sätzen')}</small></span>${uFertig(x) ? `<span class="haken${x.weg ? ' aus' : ''}">${ic(x.weg ? 'minus' : 'ok')}</span>` : ic('weiter', 'k leise')}</button>`).join('')}</div></div>${F.puls.knopf() ? `<div class="umbruch" style="justify-content:center">${F.puls.knopf()}</div>` : ''}<button type="button" class="taste zweit" data-a="kEnde">Einheit beenden</button>`); };
F.akt.kZu = (el, i) => { const L = A.S.live; if (!F.oben('live')) F.zu(); if (+i < 0) L.schritt = 'warm'; else { L.schritt = 'ueb'; L.i = +i; } F.sichern(true); kraftZeigen(); };

/* ---------- 20 Sekunden halten, erst die eine, dann die andere Seite ---------- */
const HALT = [['Bereit machen', 5], ['Halten', 20], ['Seite wechseln', 6], ['Halten', 20]];
const folge = L => L.ueb[L.i].beid ? HALT.slice(0, 2) : HALT;
const haltToene = L => { let t = (L.halt - F.jetzt()) / 1000; const H = folge(L); H.forEach(([, s], i) => { t += s; if (t > 0) ton(t, i === H.length - 1 ? FERTIG : i === 1 ? LOS : WECHSEL); }); };
F.akt.halten = () => { const L = A.S.live; wecken(); if (L.halt) { L.halt = null; F.schweig(); } else { L.halt = F.jetzt(); L.pause = null; haltI = -1; } planen(); unten(L); ticken(); };
let haltI = -1, halt5 = 0;
const haltTakt = L => {
  const h = $('#k-halt', fenster); if (!h) { L.halt = null; return; } if (!L.halt) { h.hidden = true; return; } const H = folge(L); let t = (F.jetzt() - L.halt) / 1000, i = 0; while (i < H.length && t >= H[i][1]) { t -= H[i][1]; i++; }
  if (i >= H.length) { const x = L.ueb[L.i]; F.sag('Geschafft'); L.halt = null; h.hidden = true; x.fertig.push({ w: x.w }); brumm([240, 120, 240]); if (naechste(L) !== null || !uFertig(x)) pauseAn(L, x.pause); F.sichern(true); unten(L); return; }
  if (haltI !== i) { haltI = i; F.sag(H[i][0]); } else if (i % 2 && H[i][1] - t <= 5.4 && halt5 !== L.halt + i) { halt5 = L.halt + i; F.sag('Noch 5 Sekunden'); }
  h.hidden = false; h.className = 'halt' + (i % 2 ? ' an' : ''); h.children[0].textContent = Math.ceil(H[i][1] - t); h.children[1].textContent = H.length < 3 ? H[i][0] : i === 1 ? 'Seite 1 halten' : i === 3 ? 'Seite 2 halten' : H[i][0];
};
const pulsTakt = () => { const e = $('#k-pu', fenster), p = F.puls.jetzt(); if (!e) return; e.hidden = !p && !F.puls.an(); const t = String(p || '–'); if ($('#k-pw', fenster).textContent !== t) { setz('k-pw', t); e.setAttribute('aria-label', 'Puls ' + t); } };
const kraftTakt = L => {
  pulsTakt(); if (L.schritt === 'warm') return; haltTakt(L); if (!L.pause) return;
  if (L.pause.bis <= F.jetzt()) { const spaet = F.jetzt() - L.pause.bis > 20000, x = L.ueb[L.i], nx = naechste(L); L.pause = null; F.sichern(true); if (!spaet) { brumm([200, 100, 200]); const w = uFertig(x) ? nx === null ? '' : 'Als Nächstes: ' + F.UEB[A.S.profil.plan][L.ueb[nx].k].n.replace(/\s*\(.*?\)/g, '') : 'Satz ' + (x.fertig.length + 1); setTimeout(() => F.sag(w), 700); } unten(L); const b = $('.fuss2 .taste', fenster); if (b && !spaet) b.classList.add('bereit'); return; }
  if (L.pause.s >= 40 && L.pause.bis - F.jetzt() <= 10600 && L.pause.bis - F.jetzt() > 7000 && L.pause.sagte !== L.pause.bis) { L.pause.sagte = L.pause.bis; F.sag('Noch 10 Sekunden'); }
  pauseTakt(L);
};
const pauseTakt = L => { const p = fenster && $('#k-pause', fenster); if (!p || !L.pause) return; const r = (L.pause.bis - F.jetzt()) / 1000; p.style.setProperty('--p', F.klemm(1 - r / L.pause.s, 0, 1) * 100 + '%'); setz('k-pz', F.uhr(Math.max(0, Math.ceil(r)))); };

/* ---------- Zwickt? ---------- */
F.akt.zwickt = () => {
  const S = A.S, L = S.live, x = L.schritt === 'warm' ? null : L.ueb[L.i], p = S.profil.plan, alt = x ? F.TAUSCH[p][x.bein ? 'bein' : 'rumpf'].filter(k => k !== x.k && F.UEB[p][k] && !L.ueb.some(y => y.k === k)) : [];
  const b = F.blatt(`${kopf('Wo zwickt es?')}<div class="karte stapel">${wahl('ort', F.ORTE[p].map(o => [o, o]), null, { n: 'Ort' })}${regler('z-s', 'Wie stark?', 0, { texte: 'schmerz', skala: ['Keiner', 'Extrem'], farbe: 'var(--rot)' })}<p class="hinweis" id="z-t"></p></div>${x ? `<div class="karte"><h2>Stattdessen</h2><div class="liste">${alt.map(k => `<button type="button" class="zeile" data-a="ersatz" data-x="${k}"><span class="winzig bild s-kraft">${F.figurbild(`bilder/ue/${k}_${F.variante(S)}_t.webp`)}</span><span class="haupt"><b>${esc(F.UEB[p][k].n)}</b><small>ohne Gewicht</small></span></button>`).join('')}<button type="button" class="zeile" data-a="auslassen"><span class="haupt"><b>Diese Übung auslassen</b><small>Nichts nachholen</small></span></button></div></div>` : ''}<button type="button" class="taste gefahr" data-a="kEnde">Training beenden</button>`);
  const t = () => { const v = reg(b, 'z-s') || 0, e = $('#z-t', b), o = gew(b, 'ort'); if (v && o && v >= (L.schmerz || 0)) L.ort = o; L.schmerz = Math.max(L.schmerz || 0, v); e.className = 'hinweis ' + (v >= 3 ? 'rot' : v > 0 ? 'gelb' : ''); e.innerHTML = ic(v >= 3 ? 'achtung' : 'info') + '<span>' + (v >= 3 ? 'Ab 3 von 10 wechselst du besser die Übung. Ist der Schmerz stechend oder hinkst du, hör für heute lieber auf und sag deinem Trainer Bescheid.' : v > 0 ? 'Bis 2 von 10 ist es noch in Ordnung. Wird es mehr, wechsle die Übung.' : 'Stell den Regler auf deinen Schmerz.') + '</span>'; }; $('#z-s', b).addEventListener('input', t); b.addEventListener('gewaehlt', t); t();
};
F.akt.ersatz = (el, k) => { const S = A.S, L = S.live, x = L.ueb[L.i], U = F.UEB[S.profil.plan][k], n = { k, s: Math.max(1, x.s - x.fertig.length), w: '20', seite: ['clam', 'wall', 'open'].includes(k), ges: k === 'bug', mitKg: false, kg: null, einheit: '', tempo: k === 'pillow' ? 'halten' : '1-0-1-0', pause: 45, tipp: U.tipp || U.achte, vorsicht: '', bein: false, plan: 'ohneLast', last: 'ohne Last', fertig: [] }; if (k === 'pillow') { n.w = '20 s'; n.seite = false; n.beid = true; } if (x.fertig.length) { x.s = x.fertig.length; L.ueb.splice(L.i + 1, 0, n); L.i++; } else { x.weg = true; L.ueb.splice(L.i + 1, 0, n); L.i++; } L.pause = null; F.sichern(true); F.zu(); kraftZeigen(); };
F.akt.auslassen = () => { const L = A.S.live, i = L.i, x = L.ueb[i], s = x.s; if (x.fertig.length) x.s = x.fertig.length; else x.weg = true; L.pause = null; L.halt = null; planen(); F.sichern(true); if (!F.oben('live')) F.zu(); const n = naechste(L); if (n !== null) L.i = n; kraftZeigen(); F.meldung(F.UEB[A.S.profil.plan][x.k].n + (x.weg ? ' ausgelassen' : ' beendet'), 'Zurück', () => { if (!A.S || A.S.live !== L || !L.ueb.includes(x)) return; x.s = s; delete x.weg; L.i = L.ueb.indexOf(x); F.sichern(true); if (fenster && fenster.isConnected) kraftZeigen(); }, 5000); };
F.akt.dochMachen = () => { const L = A.S.live; delete L.ueb[L.i].weg; F.sichern(true); kraftZeigen(); };

/* ================= STARTEN, LAUFEN, BEENDEN ================= */
F.akt.starten = (el, d) => {
  const S = A.S; wecken(); if (S.live) return F.akt.live(); const u = F.einheit(S, d); if (!u || u.k === 'ruhe') return; if (u.k === 'testtag') return F.akt.testStart(el, d);
  if (!(S.tage[d] || {}).check && !el.dataset.trotz) { F.blatt(`${kopf('Kurz einchecken?')}<p>Ohne Check-in kennt die App deine Ampel heute nicht und kann den Plan nicht anpassen.</p><button type="button" class="taste" data-a="ersteCheck" data-x="${d}">Check-in machen</button><button type="button" class="taste zweit" data-a="starten" data-x="${d}" data-trotz="1">Ohne Check-in starten</button>`); return; }
  S.live = u.art === 'kraft' ? neueKraft(S, u, d) : neueAusdauer(S, u, d); F.sichern(true); F.alleZu(); F.zeige(); F.akt.live();
};
F.akt.ersteCheck = (el, d) => { F.zu(); setTimeout(() => auf.checkin(d), 200); };
F.akt.live = () => {
  const S = A.S, L = S && S.live; if (!L || F.oben('live')) return; wecken(); sig = '';
  bildI = null; fenster = F.ebene(L.art === 'kraft' ? '' : gef(L) ? warmHTMLlive(S, L) : ausdauerHTML(S, L), { name: 'live', klasse: 'live', beimZu: () => { fenster = null; if (figur) { figur.ende(); figur = null; } setTimeout(F.zeige, 0); } });
  fenster.setAttribute('aria-label', L.n); if (L.art === 'kraft') { bildschirm(true); kraftZeigen(); } planen(); laufen(); ticken();
};
F.liveTicken = () => { if (!A.S || !A.S.live || !fenster || !fenster.isConnected) return; $$('[data-a=pulsBlatt].wahl', document).forEach(e => { const t = document.createElement('div'); t.innerHTML = F.puls.knopf(); if (t.firstChild) e.replaceWith(t.firstChild); }); ticken(); };
const laufen = () => { clearInterval(iv); iv = setInterval(ticken, 250); };
let gesp = 0;
const ticken = () => {
  const S = A.S, L = S && S.live; if (!L || A.nur) { clearInterval(iv); iv = 0; bildschirm(false); messenAus(); F.pille(); return; }
  if (fenster && fenster.isConnected) L.art === 'kraft' ? kraftTakt(L) : ausdauerTakt(L); else { if (L.art !== 'kraft') { const q = lage(L), B = block(L, q.pos); sprechen(L, B, q, ''); } F.pille(); } tonPruefen();
  if ((L.seit ? L.gps || L.hf : L.art === 'kraft' && L.hf) && sek() - gesp > 20) { gesp = sek(); F.sichern(true); }
};
/* kleine Leiste auf den anderen Seiten */
F.pille = () => {
  const e = $('#laeuft'), L = A.S && !A.nur && A.S.live, da = !!L && !F.oben('live'); document.body.classList.toggle('mitlauf', da); e.hidden = !da; if (!da) { e.dataset.s = ''; return; }
  if (e.dataset.s !== L.n) { e.dataset.s = L.n; e.innerHTML = `<span class="waechst"><span class="klein"></span><br><b></b></span><button type="button" class="taste" data-a="live">Öffnen</button>`; } const t = L.art === 'kraft' ? F.dauer(zeitKraft(L)) : F.uhr(lage(L).echt); $('.klein', e).textContent = L.n + (L.art !== 'kraft' && !L.seit ? ', Pause' : ''); const p = F.puls.jetzt(); $('b', e).textContent = t + (p ? ', ' + p + ' bpm' : '');
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { ruhig(); return; } const L = A.S && A.S.live; if ((!L && !wach) || A.nur) return; if (wach) { wach = false; bildschirm(true); } if (ac && ac.state !== 'running') ac.resume().catch(() => {}); if (!L) return neuPlanen(); planen(); laufen(); ticken(); });
/* beim Öffnen der App: offene Einheit wieder aufnehmen */
F.liveWieder = () => {
  const S = A.S, L = S && S.live; if (!L) return; if (!(L.art === 'kraft' ? Array.isArray(L.ueb) && L.ueb.length : Array.isArray(L.bl) && L.bl.length)) { S.live = null; return; }
  if (L.art === 'ausdauer' && L.seit && lage(L).pos > summe(L) + 5400) { L.echt = Math.max(L.echt, L.echt + Math.max(0, summe(L) - L.pos)); L.pos = summe(L); L.seit = null; F.sichern(true); }
  if ((L.k === 'warm' || L.k === 'ball') && L.d !== F.heute()) { S.live = null; F.sichern(true); return; }
  laufen(); ticken();
  if (L.d !== F.heute()) setTimeout(() => { if (A.S === S && S.live === L && !F.stapel.length) F.blatt(`${kopf('Offene Einheit')}<p>${esc(L.n)} vom ${F.dlang(L.d)} ist noch nicht eingetragen.</p><button type="button" class="taste" data-a="liveFertig">Jetzt eintragen</button><button type="button" class="taste gefahr" data-a="liveWeg">Verwerfen</button>`); }, 500);
};
F.akt.liveEnde = () => { const L = A.S.live, lief = !!L.seit; if (L.start && L.k === 'ball') return ballFertig(); if (L.start && L.k === 'warm') return warmFertig(); if (!L.start) { A.S.live = null; F.sichern(true); F.alleZu(); F.zeige(); ticken(); return; } halten(L); planen(); F.sichern(true); ticken(); const m = Math.round(L.echt / 60), b = L.min - m; F.blatt(`${kopf('Einheit beenden?')}<p>Du warst ${m ? F.dauer(m) : 'unter einer Minute'} unterwegs${b > 2 ? ', geplant sind ' + F.dauer(L.min) + '. Kürzer ist völlig in Ordnung' : ''}.</p><button type="button" class="taste" data-a="liveFertig">Beenden und eintragen</button><button type="button" class="taste zweit" data-a="${lief ? 'liveWeiter' : 'zu'}">Weiter trainieren</button><button type="button" class="textknopf" data-a="liveWeg" style="justify-self:center;color:var(--rot-t)">Verwerfen</button>`); };
F.akt.liveWeiter = () => { F.zu(); F.akt.liveAb(); };
F.akt.kEnde = () => { const L = A.S.live, f = L.ueb.reduce((s, x) => s + (x.weg ? 0 : Math.max(0, x.s - x.fertig.length)), 0), g = L.ueb.reduce((s, x) => s + x.fertig.length, 0); if (F.stapel.length && !F.oben('live')) F.zu(true); if (!f) return F.akt.liveFertig(); const auf0 = L.ueb.filter(x => !uFertig(x)).map(x => F.UEB[A.S.profil.plan][x.k].n); F.blatt(`${kopf('Einheit beenden?')}<p>${g ? g + (g === 1 ? ' Satz ist' : ' Sätze sind') + ' geschafft, ' + f + (f === 1 ? ' ist' : ' sind') + ' noch offen. Weniger ist völlig in Ordnung.' : 'Du hast noch keinen Satz abgehakt.'}</p>${g && auf0.length ? `<p class="klein leise">Offen: ${esc(auf0.join(', '))}. Nichts davon musst du nachholen.</p>` : ''}<button type="button" class="taste" data-a="liveFertig">Beenden und eintragen</button><button type="button" class="taste zweit" data-a="zu">Weiter trainieren</button><button type="button" class="textknopf" data-a="liveWeg" style="justify-self:center;color:var(--rot-t)">Verwerfen</button>`); };
F.akt.liveWeg = () => { const S = A.S, L = S.live; if (L.seit) halten(L); S.live = null; if (F.puls.an()) F.puls.trennen(); ruhig(); F.schweig(); F.sichern(true); F.alleZu(); F.zeige(); ticken(); F.meldung('Einheit verworfen', 'Zurückholen', () => { S.live = L; F.sichern(true); F.zeige(); laufen(); ticken(); }); };
F.akt.liveFertig = () => {
  const S = A.S, L = S.live; if (L.k === 'ball') return ballFertig(); if (L.k === 'warm') return warmFertig(); if (F.stapel.length && !F.oben('live')) F.zu(true); if (L.seit) halten(L); ruhig(); L.pause = null; L.halt = null; if (L.art === 'kraft' && !L.ende) L.ende = L.d === F.heute() ? F.jetzt() : L.start + L.min * 60000; F.sichern(true);
  const e = { id: F.id(), d: L.d, k: L.k, n: L.n, soll: L.min, ampel: L.ampel || undefined, start: L.start || F.jetzt(), quelle: 'live', schmerz: L.schmerz || 0, ...(L.schmerz && L.ort ? { ort: L.ort } : {}) };
  const H = L.hf, hf = H && H.n > 30 ? { puls: Math.round(H.s / H.n), pmax: H.max, kurve: [...H.k, ...(H.b[2] ? [[H.b[0] / 2, Math.round(H.b[1] / H.b[2])]] : [])].slice(-240) } : null;
  if (L.art === 'kraft') Object.assign(e, hf || {}, { art: 'kraft', min: zeitKraft(L), kraft: L.ueb.filter(x => x.fertig.length || x.weg).map(x => ({ k: x.k, plan: x.plan, s: x.fertig })) });
  else { Object.assign(e, { art: L.sport, min: Math.max(1, Math.round(L.echt / 60)), stufe: L.stufe, km: L.km > .05 ? Math.round(L.km * 100) / 100 : undefined, laufmin: laufMinuten(L) || undefined, test: L.testkm > .5 ? Math.round(L.testkm * 100) / 100 : undefined }); if (hf) Object.assign(e, hf, { zonen: H.z.map(Math.round), plast: F.pulslast(H.z) || undefined }); }
  /* zusätzlich zum Plan, mit Bällen und Programmwoche */
  if (L.k === 'schlenz') { delete e.stufe; delete e.ampel; Object.assign(e, { t: 'schlenz', extra: 1, w: L.x.w, baelle: L.x.drin ? 0 : F.schlenzGespielt(L.bl, lage(L).pos), ...(L.x.drin ? { drin: 1 } : {}), ...(L.x.test ? { probe: 1 } : {}) }); }
  auf.aktivForm(e, { titel: 'Wie war es?', live: true, u: { test: L.test }, fertig: x => { S.live = null; if (F.puls.an()) F.puls.trennen(); F.sichern(); F.alleZu(); F.zeige(); ticken(); auf.geschafft(x); } });
};
auf.geschafft = e => {
  const S = A.S, W = F.woche(S, F.montag(e.d)), v = F.variante(S), weh = (e.schmerz || 0) >= 3, l = F.last(e), ef = F.effizienz(e), vorher = F.alleEinheiten(S).filter(x => x.id !== e.id && x.art === e.art && x.d <= e.d), tv = e.test && vorher.find(x => x.test), ev = ef && ['rad', 'laufen'].includes(e.art) && vorher.find(x => F.effizienz(x)), zs = e.k === 'schlenz' && F.schlenzGeschafft ? F.schlenzGeschafft(S, e) : [];
  if (tv) zs.push(['Formtest', z(e.test, 1) + ' km', F.vz(e.test - tv.test, 1) + ' km zum letzten Test']); if (ev) zs.push(['Meter je Herzschlag', z(ef, 2), F.vz(F.prozent(ef, F.effizienz(ev))) + ' % zum letzten Mal']);
  F.blatt(`${kopf(weh ? 'Eingetragen' : 'Geschafft!')}<div class="geschafft">${F.figurbild(`bilder/${weh ? 'ge' : 'cheer'}_${v}.webp`)}${weh ? `<p class="hinweis rot" style="text-align:left">${ic('achtung')}<span>Schmerz ${e.schmerz} von 10. Mach heute besser nichts mehr und sag deinem Trainer Bescheid.</span></p>` : `<p>${esc(e.n)}, ${F.dauer(e.min)}</p>`}</div><div class="menge"><div><b>${F.dauer(e.min).replace(' min', '')}</b><small>${e.min < 60 ? 'Minuten' : 'Dauer'}</small></div><div><b>${e.rpe ?? '–'}</b><small>Anstrengung</small></div><div><b>${z(l)}</b><small>Belastung</small></div></div>${zs.length ? `<div class="karte liste">${zs.map(([a, b, c]) => `<div class="zeile"><span class="haupt"><b>${a}</b><small>${c}</small></span><b class="fett">${b}</b></div>`).join('')}</div>` : ''}<div class="karte stapel eng"><div class="reihe weit"><b class="fett">Diese Woche</b><span>${W.ist.n} von ${W.soll.n} Einheiten</span></div><div class="fort"><i class="verlauf" style="width:${W.soll.n ? Math.min(100, W.ist.n / W.soll.n * 100) : 0}%"></i></div></div><button type="button" class="taste" data-a="zu">Fertig</button>`);
};
/* beim ersten Tippen nach dem Öffnen Ton und Stimme wecken, falls eine Einheit läuft */
document.addEventListener('pointerup', () => { if (A.S && A.S.live && !A.nur) { wecken(); F.stimmeWecken(); } }, { passive: true });
/* nur für die Prüfungen */
F.liveTest = { ticken, planen, toene: () => toene.length, fenster: () => fenster };
})();
