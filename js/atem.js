/* Atemübung: 4 Sekunden ein, 6 Sekunden aus, wie bei You 2021. Kreis, Stimme und ein sanfter Ton führen, auch mit geschlossenen Augen.
   Der obere Teil rechnet nur und läuft auch ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
const EIN = 4, AUS = 6, ZUG = EIN + AUS;
F.ATEMZEIT = [5, 10, 15]; F.ATEMPUNKT = 'Atemübung oder Entspannung';
F.atemdauer = S => { const m = S.einst && S.einst.atem; return F.ATEMZEIT.includes(m) ? m : 5; };
/* Wo im Atemzug? t in Sekunden ab dem ersten Einatmen, voll läuft von 0 (leer) bis 1 (eingeatmet) */
F.atemlage = (t, min) => {
  const ges = min * 60; if (t >= ges) return { fertig: true, noch: 0, voll: 0 }; if (t < 0) return { bald: Math.ceil(-t), noch: ges, voll: 0 };
  const q = t % ZUG, ein = q < EIN, x = ein ? q / EIN : 1 - (q - EIN) / AUS; return { zug: Math.floor(t / ZUG), ein, rest: Math.ceil((ein ? EIN : ZUG) - q), voll: .5 - .5 * Math.cos(Math.PI * x), noch: ges - t };
};
/* alle Wechsel mit Zeitpunkt, für Ton und Stimme */
F.atemplan = min => Array.from({ length: min * 60 / ZUG }, (_, i) => [{ t: i * ZUG, ein: true, s: EIN }, { t: i * ZUG + EIN, ein: false, s: AUS }]).flat();
/* Für welchen Abend zählt es im Tagebuch? Nach Mitternacht noch für gestern, tagsüber gar nicht. */
F.atemabend = ms => { const x = new Date(ms), h = x.getHours(), d = F.iso(x); return h < 4 ? F.plus(d, -1) : h >= 16 ? d : null; };

if (!F.form) return;
/* ================= ANZEIGE ================= */
const A = F.A, { ic } = F, { $, $$ } = F.form, { oben } = F.kopfzeilen, H = F.geraeusch;
const VORLAUF = 6, GENUG = 180, TIEF = 247, HOCH = 370;
let L = null, uhr = 0, bild = 0, fenster = null;
const lage = () => L.ab === null ? L.pos : (F.jetzt() - L.ab) / 1000;

/* ---------- Ton und Stimme ---------- */
/* immer nur die nächste Minute vorausplanen, der Takt legt nach */
const nachlegen = () => { if (!L || L.ab === null) return; const t = lage(); while (L.i < L.plan.length && L.plan[L.i].t < t + 60) { const p = L.plan[L.i++]; if (p.t + p.s > t + .2) H.gleit(p.t - t, p.ein ? TIEF : HOCH, p.ein ? HOCH : TIEF, p.s); } };
const planen = () => { H.ruhig(); if (!L) return; L.i = 0; nachlegen(); };
const vorher = H.neu; H.neu = () => { if (L) planen(); else if (vorher) vorher(); };
const sagen = (k, t) => { if (L.gesagt[k]) return; L.gesagt[k] = 1; F.sag(t); };

/* ---------- Seiten ---------- */
const punkte = T => `<ul class="stapel eng">${T.map(t => `<li class="reihe" style="align-items:flex-start;gap:10px"><span style="color:var(--at)">${ic('ok', 'k')}</span><span class="waechst">${t}</span></li>`).join('')}</ul>`;
const wahlHTML = S => `<section class="karte stapel"><div class="atemkreis ruht" aria-hidden="true"><i></i></div><p class="mitte">4 Sekunden ein, 6 Sekunden aus. Das beruhigt den Körper.</p><div class="gleich" role="group" aria-label="Wie lange?">${F.ATEMZEIT.map(m => `<button type="button" class="wahl" data-a="atemZeit" data-x="${m}" aria-pressed="${F.atemdauer(S) === m}">${m} min</button>`).join('')}</div></section>
<section class="karte stapel">${punkte(['Setz oder leg dich bequem hin, eine Hand auf dem Bauch.', 'Durch die Nase ein: Der Bauch wird rund.', 'Durch den Mund langsam aus, wie durch einen Strohhalm.', 'Augen zu, wenn du magst. Stimme und Ton führen dich.'])}<p class="klein leise">Wird dir schwindlig, atme einfach normal weiter.</p></section>
<section class="karte stapel eng"><p class="klein">5 Minuten steigern die HFV im Moment genauso wie 20. In einer Studie berichteten junge Erwachsene nach einem Monat von besserem Schlaf, wenn sie jeden Abend 15 Minuten so langsam atmeten, statt am Handy zu sein.</p><button type="button" class="textknopf" data-a="punkt" data-x="${F.ATEMPUNKT}" style="justify-self:start;margin-bottom:-8px">Studien dazu${ic('weiter', 'k')}</button></section>
<div class="fuss2"><button type="button" class="taste" data-a="atemLos">${ic('start')}Los</button></div>`;
const laufHTML = () => `<div class="atembuehne"><div class="atemkreis" id="at-k"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="97" class="bahn"/><circle cx="100" cy="100" r="97" class="weg" id="at-r" stroke-dasharray="0 999"/></svg><i id="at-i"></i><div role="timer"><b id="at-w"></b><span id="at-s"></span></div></div></div><p class="mitte leise" id="at-n"></p>
<div class="stapel eng"><div class="steuer"><span></span><span><button type="button" class="rund gross" data-a="atemPause" id="at-p"></button></span><span></span></div><button type="button" class="textknopf" data-a="atemEnde" style="justify-self:center">Beenden</button></div>`;
const fertigHTML = () => `<div class="leerbild" style="align-content:center;min-height:50vh"><span class="atemok">${ic('ok')}</span><h2 style="font-size:25px">Geschafft</h2><p class="leise">${L.dauer === 1 ? 'Eine Minute' : L.dauer + ' Minuten'} ruhig geatmet.</p>${L.da ? `<p class="klein leise">Im Tagebuch ist es schon abgehakt.</p>` : ''}</div><div class="fuss2"><button type="button" class="taste" data-a="zu">Fertig</button></div>`;
const seite = () => {
  const S = A.S, s = L ? L.s : 'wahl'; fenster = F.ebene(`${oben('Atemübung', H.taste())}${s === 'wahl' ? wahlHTML(S) : s === 'lauf' ? laufHTML() : fertigHTML()}`, { name: 'atem', klasse: 'atem', wieder: () => seite(), beimZu: () => { if (L && L.s === 'lauf') aufhoeren(true); L = null; fenster = null; } });
  fenster.classList.toggle('atemlauf', s === 'lauf'); if (s === 'lauf') zeigen();
};

/* ---------- Ablauf ---------- */
const setz = (id, t) => { const e = fenster && $('#' + id, fenster); if (e && e.textContent !== t) e.textContent = t; };
const zeigen = () => {
  if (!L || L.s !== 'lauf' || !fenster) return; const Q = F.atemlage(lage(), L.min), an = L.ab !== null; if (Q.fertig) return aufhoeren();
  setz('at-w', !an ? 'Pause' : Q.bald ? 'Gleich' : Q.ein ? 'Einatmen' : 'Ausatmen'); setz('at-s', !an ? '' : String(Q.bald || Q.rest)); setz('at-n', 'Noch ' + F.uhr(Math.ceil(Q.noch)));
  const i = $('#at-i', fenster), r = $('#at-r', fenster), u = 2 * Math.PI * 97; if (i) i.style.transform = `scale(${F.still() ? .8 : (.5 + .46 * Q.voll).toFixed(4)})`; if (r) r.setAttribute('stroke-dasharray', `${((1 - Q.noch / (L.min * 60)) * u).toFixed(1)} ${(u + 9).toFixed(1)}`);
  const p = $('#at-p', fenster), k = an ? 'pause' : 'start'; if (p && p.dataset.k !== k) { p.dataset.k = k; p.innerHTML = ic(k); p.setAttribute('aria-label', an ? 'Pause' : 'Weiter'); }
};
const takt = () => {
  if (!L || L.s !== 'lauf' || L.ab === null) return; H.pruefen(); const t = lage(), Q = F.atemlage(t, L.min); if (Q.fertig) return aufhoeren(); nachlegen();
  /* die Stimme nur am Anfang und zur Halbzeit, danach reicht der Ton */
  if (!Q.bald) { if (Q.zug < 3) sagen(Q.zug + (Q.ein ? 'e' : 'a'), Q.ein ? 'Einatmen' : 'Ausatmen'); else if (L.min > 5 && Q.zug === L.min * 3 && Q.ein) sagen('halb', 'Halbzeit'); }
  if (F.still()) zeigen();
};
const malen = () => { cancelAnimationFrame(bild); if (F.still()) return zeigen(); const los = () => { if (!L || L.s !== 'lauf' || L.ab === null) return; zeigen(); bild = requestAnimationFrame(los); }; los(); };
const anhalten = () => { clearInterval(uhr); uhr = 0; cancelAnimationFrame(bild); H.ruhig(); H.bildschirm(false); };
const starten = pos => { L.ab = F.jetzt() - pos * 1000; H.bildschirm(true); planen(); clearInterval(uhr); uhr = setInterval(takt, 200); malen(); };
/* im Tagebuch abhaken, wenn der Punkt dort steht und es Abend ist */
const abhaken = () => {
  const S = A.S, d = F.atemabend(F.jetzt()), n = F.ATEMPUNKT; if (!d || !S.einst.gew.includes(n)) return false; const g = (S.tage[d] || {}).gew || []; if (!g.includes(n)) F.setzTag(d, { gew: [...g, n] });
  F.stapel.forEach(l => { if (l.o.name === 'eintrag' && l.o.hot && l.o.hot[1] === d) { const b = $$('[data-gruppe=gew] .wahl', l.b).find(x => x.dataset.x === n); if (b) b.setAttribute('aria-pressed', 'true'); } }); return true;
};
const aufhoeren = still => {
  const t = Math.max(0, lage()), voll = t >= L.min * 60, s = Math.min(t, L.min * 60); anhalten(); L.dauer = Math.round(s / 60); L.da = s >= GENUG && abhaken();
  if (still) { if (L.da) F.meldung('Atemübung im Tagebuch abgehakt'); return; } if (s < 45) { L = null; F.neu(); return; }
  L.s = 'fertig'; L.ab = null; if (voll) F.sag('Geschafft. Atme ganz normal weiter.'); F.neu();
};
F.akt.atem = () => { if (A.nur) return; if (A.S.live) return F.akt.live(); L = null; seite(); };
F.akt.atemZeit = (el, m) => { Object.assign(A.S.einst, { atem: +m, z: F.jetzt() }); F.sichern(); F.neu(); };
F.akt.atemLos = () => { H.wecken(); const min = F.atemdauer(A.S); L = { s: 'lauf', min, plan: F.atemplan(min), i: 0, pos: -VORLAUF, ab: null, gesagt: {} }; F.neu(); const l = F.oben('atem'); if (l) l.rolle.scrollTop = 0; starten(-VORLAUF); F.sag('Mach es dir bequem. Gleich geht es los.'); };
F.akt.atemPause = () => { if (!L) return; H.wecken(); if (L.ab !== null) { L.pos = lage(); L.ab = null; anhalten(); zeigen(); } else starten(L.pos); };
F.akt.atemEnde = () => { if (L && L.s === 'lauf') aufhoeren(); };
F.atemZeile = () => `<button type="button" class="zeile" data-a="atem"><span class="rund flach">${ic('atem', 'k')}</span><span class="haupt"><b>Atemübung</b><small>5 bis 15 Minuten ruhig atmen, mit Ansage</small></span>${ic('weiter', 'k leise')}</button>`;
})();
