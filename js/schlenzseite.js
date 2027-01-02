/* Schlenztechnik: Seite mit Film, Übungen, Tage, Weg und Tests, dazu Eintragen und Einstellen.
   Gerechnet wird in schlenz.js, die Filme zeichnet schlenzbild.js, das geführte Training läuft in training.js */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $, $$, gew, wahl, feld, zahlfeld } = F.form, { titel } = F.teile, { kopf, oben } = F.kopfzeilen, auf = F.auf, U = F.SCHLENZUEB;
const BRUCH = { 'halbes Tempo': '½', 'zwei Drittel Tempo': '⅔', 'drei Viertel Tempo': '¾', 'volles Tempo': 'voll' };
const plan = S => F.SCHLENZPLAN[S.profil.plan], woche = (S, w) => plan(S).wochen[F.klemm(w, 1, 12) - 1], baelle = n => n + (n === 1 ? ' Ball' : ' Bälle');
const film = k => `<div class="szbuehne" data-schlenz="${k}"></div>`, chef = () => !A.nur || !!(A.tcode && F.trainerId(A.tcode));
/* die Woche, um die es geht: diese, vor dem Start die erste */
const montag = S => { const m = F.montag(F.heute()), a = F.schlenzAb(S); return m < a ? a : m; };
const eintragAm = (S, d) => F.einheitenAm(S, d).find(e => e.k === 'schlenz'), menge = L => `<div class="menge">${L.map(([b, t]) => `<div><b>${b}</b><small>${t}</small></div>`).join('')}</div>`;
const uebZeile = (S, k) => `<button type="button" class="zeile" data-a="schlenzUeb" data-x="${k}"><span class="winzig bild szmini">${F.schlenzKlein(S, k)}</span><span class="haupt"><b>${U[k].n}</b><small>${U[k].wie}</small></span>${ic('weiter', 'k leise')}</button>`;
/* eine Zeile für andere Seiten: Heute, Tag, Logbuch, Plan */
F.schlenzText = (S, t) => `Woche ${t.w}: ${woche(S, t.w).t}`;
F.schlenzZeile = (S, d, t) => {
  const e = eintragAm(S, d), h = F.schlenzHeute(S, d), n = h ? h.n : woche(S, t.w).n;
  return `<div class="zeile"><span class="winzig bild szmini">${F.schlenzKlein(S, woche(S, t.w).ue[0])}</span><button type="button" class="haupt" ${e ? `data-a="aktiv" data-x="${esc(e.id)}"` : 'data-a="schlenz"'} style="min-height:44px"><b>Schlenztechnik</b><small>${e ? [e.baelle ? baelle(e.baelle) : 'ohne Ball', F.dauer(e.min)].join(', ') : esc(F.schlenzText(S, t))}</small>${e ? '' : `<small>${baelle(n)}, ${F.dauer(t.min)}</small>`}</button>${e ? `<span class="haken" role="img" aria-label="eingetragen">${ic('ok')}</span>` : A.nur ? '' : d < F.heute() ? `<button type="button" class="taste schmal zweit" data-a="schlenzWar" data-x="${d}">Eintragen</button>` : '<button type="button" class="taste schmal zweit" data-a="schlenz">Öffnen</button>'}</div>`;
};

/* Zeile auf der Seite „Feste Termine“ */
F.schlenzPunkt = S => { const mo = montag(S), W = F.schlenzWoche(S, mo), t = F.schlenzTageText(S, mo); return `<button type="button" class="zeile" data-a="schlenz"><span class="rund flach">${ic('hockey', 'k')}</span><span class="haupt"><b>Schlenztechnik</b><small>${!W ? 'Ausgeschaltet' : W.fertig ? 'Zwölf Wochen geschafft' : (mo > F.montag(F.heute()) ? 'Ab ' + F.dkurz(mo) : 'Diese Woche') + (t ? ': ' + t : ' keine')}</small></span>${ic('weiter', 'k leise')}</button>`; };
/* ================= SEITE ================= */
const kopfkarte = (S, mo, W) => {
  const heute = F.heute(), P = woche(S, W.w), B = plan(S).bloecke[F.schlenzBlock(W.w)], T = F.schlenzTage(S, mo), nx = T.find(t => t.d >= heute && !t.da), da = eintragAm(S, heute), vor = heute < mo, d = vor ? (nx || { d: mo }).d : heute, h = F.schlenzHeute(S, d) || { f: 1, n: P.n, test: false }, G = F.schlenzProgramm(S, d, { w: W.w, f: h.f, test: h.test });
  const H = da ? [] : F.schlenzHinweise(S, d).slice(0, 3), dran = T.some(t => t.d === heute && !t.da), wann = vor ? `Los geht es in der Woche ab ${F.dtag(mo)}${T.length ? ', am ' + F.schlenzTageText(S, mo) : ''}.` : !da && !dran && nx ? `Geplant am ${F.dlang(nx.d)}. Du kannst auch heute.` : '';
  const kn = A.nur || vor ? '' : S.live ? `<button type="button" class="taste" data-a="live">${esc('Weiter mit ' + S.live.n)}</button>` : da ? `<button type="button" class="zeile" data-a="aktiv" data-x="${esc(da.id)}" style="padding:0;min-height:48px"><span class="haken">${ic('ok')}</span><span class="haupt"><b>Heute geschafft: ${da.baelle ? baelle(da.baelle) : F.dauer(da.min)}</b><small>Ansehen und ergänzen</small></span>${ic('weiter', 'k')}</button>` : `<button type="button" class="taste" data-a="schlenzStart">${ic('start')}Starten</button><div class="reihe" style="gap:8px"><button type="button" class="taste ruhig schmal waechst" data-a="schlenzStart" data-y="drin">Ohne Ball üben</button><button type="button" class="taste ruhig schmal waechst" data-a="schlenzWar" data-x="${heute}">Schon erledigt</button></div>`;
  return `<section class="karte heute">${film(P.ue[0])}<div class="unten"><div><p class="klein leise">Woche ${W.w} von 12, ${B[0]}</p><h2 style="font-size:23px;line-height:1.15">${P.t}</h2></div>${menge([[G.baelle, 'Bälle'], [h.f < 1 ? '½' : BRUCH[P.tempo], 'Tempo'], [G.min, 'Minuten']])}${P.voll && h.f === 1 ? `<p class="klein leise">Davon ${baelle(P.voll)} mit vollem Tempo.</p>` : ''}${H.map(F.hinweisHTML).join('')}${wann ? `<p class="klein leise">${wann}</p>` : ''}${kn}</div></section>`;
};
const tage = (S, mo, W) => {
  const heute = F.heute(), T = F.schlenzTage(S, mo), aus = Object.entries(S.schlenz || {}).filter(([d, x]) => F.gueltig(d) && d >= mo && d <= F.plus(mo, 6) && x && !x.weg && x.aus).map(([d]) => d); if (W.fertig) return '';
  const zeile = t => { const e = eintragAm(S, t.d); return `<div class="zeile${t.d === heute ? ' jetzt' : ''}"><span class="tag">${F.WK[F.wt(t.d)]}<small>${F.dkurz(t.d)}</small></span><span class="haupt"><b>${e ? e.baelle ? baelle(e.baelle) : 'Ohne Ball geübt' : t.d < heute ? 'Nicht gemacht' : t.d === heute ? 'Heute dran' : 'Geplant'}</b><small>${e ? [F.dauer(e.min), e.rpe ? 'Anstrengung ' + e.rpe : ''].filter(Boolean).join(', ') : t.d < heute ? 'Nichts nachholen' : 'Etwa ' + F.schlenzProgramm(S, t.d, { w: W.w }).min + ' min'}</small></span>${e ? `<span class="haken" role="img" aria-label="erledigt">${ic('ok')}</span>` : t.d < heute || !chef() ? '' : `<button type="button" class="wahl" data-a="schlenzTag" data-x="${t.d}">Ändern</button>`}</div>`; };
  return `<section class="karte">${titel(mo > F.montag(heute) ? 'Erste Woche' : 'Diese Woche', `<span class="klein leise nb">${F.dkurz(mo)} bis ${F.dkurz(F.plus(mo, 6))}</span>`)}${T.length ? `<div class="liste">${T.map(zeile).join('')}</div>` : `<p class="klein leise">${aus.length ? 'Fällt diese Woche aus.' : 'Diese Woche ist kein Tag frei dafür.'} Nichts nachholen, nächste Woche geht es weiter.</p>`}${aus.length && chef() ? `<button type="button" class="textknopf" data-a="schlenzDoch" data-x="${mo}">Doch wieder einplanen</button>` : ''}</section>`;
};
const weg = (S, W) => {
  const war = new Set(F.alleEinheiten(S).filter(e => e.k === 'schlenz' && e.baelle > 0 && e.w).map(e => e.w)); return `<section class="karte">${titel('Dein Weg', '<span class="mini leise">12 Wochen</span>')}<div class="stapel">${plan(S).bloecke.map(([n, t], i) => `<div class="szblock${!W.fertig && F.schlenzBlock(W.w) === i ? ' jetzt' : ''}"><b>${n}</b><p class="klein leise">${t}</p><div class="szwochen" role="group" aria-label="${n}">${[1, 2, 3, 4].map(j => { const w = i * 4 + j; return `<button type="button" data-a="schlenzWo" data-x="${w}" class="${!W.fertig && w === W.w ? 'jetzt' : war.has(w) ? 'war' : ''}" ><span class="vorlesen">Woche </span>${w}${w % 4 ? '' : ' <small>Test</small>'}<span class="vorlesen">: ${woche(S, w).t}${war.has(w) ? ', geübt' : ''}</span></button>`; }).join('')}</div></div>`).join('')}</div></section>`;
};
const kmh = (S, e) => e.st && F.schlenzKmh(S.profil.plan, e.st.b);
const tests = S => {
  const L = F.schlenzTests(S).slice(-4).reverse(); return `<section class="karte">${titel('Tests', '<button type="button" class="textknopf" data-a="schlenzTestInfo" style="min-height:40px;padding:0 2px;margin:-10px 0">So geht es</button>')}${L.length ? `<div class="liste">${L.map((e, i) => { const v = kmh(S, e); return `<button type="button" class="zeile" data-a="aktiv" data-x="${esc(e.id)}"><span class="haupt"><b>${typeof e.st.tor === 'number' ? e.st.tor + ' von 10 aufs Tor' : 'Test'}</b><small>${F.dmittel(e.d)}${i ? '' : ', ' + F.schlenzVergleich(S, e).replace(/^./, c => c.toLowerCase())}</small></span>${v ? `<span class="rechts nb"><b class="fett">${v} km/h</b></span>` : ic('weiter', 'k leise')}</button>`; }).join('')}</div>` : '<p class="klein leise">In Woche 4, 8 und 12 filmst du zehn Schlenzer mit vollem Tempo. Verglichen wird nur mit dir selbst.</p>'}</section>`;
};
const regeln = `<section class="karte">${titel('Damit der Körper mitmacht')}<ul class="stapel eng">${['Höchstens zweimal pro Woche, dazwischen mindestens ein Tag Pause.', 'Nie am Tag vor einem Spiel.', 'Immer erst aufwärmen, das führt die App.', 'Schmerz in Leiste, Knie, Rücken oder rechter Schulter? Hör auf. Ist er nach zwei Tagen noch da, lass ihn ärztlich abklären.'].map(t => `<li class="reihe" style="align-items:flex-start;gap:10px"><span style="color:var(--at);margin-top:1px">${ic('ok', 'k')}</span><span class="waechst">${t}</span></li>`).join('')}</ul></section>`;
const seite = () => {
  const S = A.S, mo = montag(S), an = F.schlenzAn(S), W = an ? F.schlenzWoche(S, mo) : null, r = chef() ? `<button type="button" class="rund" data-a="schlenzEin" aria-label="Schlenztechnik anpassen">${ic('stift')}</button>` : '';
  const inhalt = !W ? `<section class="karte leerbild">${ic('hockey')}<h2>Gerade ausgeschaltet</h2><p class="klein leise">Zwölf Wochen, zweimal pro Woche, mit eigenen Übungen und Filmen.</p>${chef() ? '<button type="button" class="taste schmal" data-a="schlenzAn">Einschalten</button>' : ''}</section>`
    : W.fertig ? `<section class="karte heute">${film('frei')}<div class="unten"><h2 style="font-size:23px">Zwölf Wochen geschafft</h2><p>Stark! Bleib dran: Such dir eine Woche aus, die du noch einmal üben magst.</p>${A.nur ? '' : '<button type="button" class="taste zweit" data-a="schlenzEin">Woche aussuchen</button>'}</div></section>`
    : `${kopfkarte(S, mo, W)}<section class="karte">${titel('Übungen', '<span class="mini leise">mit Film</span>')}<div class="liste">${woche(S, W.w).ue.map(k => uebZeile(S, k)).join('')}</div></section>${tage(S, mo, W)}`;
  F.ebene(`${oben('Schlenztechnik', r)}${inhalt}${W ? weg(S, W) + tests(S) : ''}${regeln}`, { name: 'schlenz', wieder: () => seite() });
};
F.akt.schlenz = () => { if (F.stapel.some(l => l.o.name === 'schlenz')) return; seite(); };

/* ---------- eine Übung, eine Woche ---------- */
F.akt.schlenzUeb = (el, k) => { const u = U[k]; if (!u || !u.t) return; F.blatt(`${kopf(u.n, u.wie)}${film(k)}<p>${esc(u.t)}</p><p class="hinweis gruen">${ic('ok')}<span><b>Es sitzt, wenn:</b> ${u.gut}</span></p>${u.brauch ? `<p class="hinweis">${ic('info')}<span>Dafür brauchst du ${u.brauch}.</span></p>` : ''}`, { name: 'schlenzueb' }); };
F.akt.schlenzWo = (el, w) => {
  const S = A.S, P = woche(S, +w), G = F.schlenzProgramm(S, montag(S), { w: +w }), W = F.schlenzWoche(S, montag(S)), jetzt = W && !W.fertig && W.w === +w;
  F.blatt(`${kopf('Woche ' + w, P.t)}${menge([[P.n, 'Bälle'], [BRUCH[P.tempo], 'Tempo'], [G.min, 'Minuten']])}${P.voll ? `<p class="hinweis">${ic('info')}<span>Davon ${baelle(P.voll)} mit vollem Tempo, mit langen Pausen dazwischen.</span></p>` : ''}${P.test ? `<p class="hinweis akzent">${ic('trophaee')}<span>Am Ende kommt der Test: zehn Schlenzer mit vollem Tempo, gefilmt von hinten.</span></p>` : ''}<div class="karte"><div class="liste">${P.ue.map(k => uebZeile(S, k)).join('')}</div></div>${jetzt || !chef() ? '' : `<button type="button" class="taste zweit" data-a="schlenzHin" data-x="${w}">Diese Woche damit üben</button>`}`, { name: 'schlenzwo' });
};
F.akt.schlenzTestInfo = () => { const S = A.S; F.blatt(`${kopf('So geht der Test')}${film('frei')}<ol class="stapel">${['Stell das Handy hinter dich: 1,5 Meter hoch, das ganze Tor im Bild, 60 Bilder pro Sekunde.', 'Leg zehn Bälle an die Kreislinie. Wärm dich vorher ganz auf.', 'Zehn Schlenzer mit vollem Tempo, dazwischen in Ruhe zurückgehen.', 'Zähl danach: Wie viele gehen aufs Tor, wie viele rechts vorbei?', 'Fürs Tempo zählst du im Video die Bilder vom Abwurf bis zur Torlinie. Die App rechnet daraus km/h.'].map((t, i) => `<li class="reihe" style="align-items:flex-start;gap:12px"><b class="nb leise" style="width:16px">${i + 1}</b><span class="waechst">${t}</span></li>`).join('')}</ol><div class="karte"><h2>Darauf achtest du</h2><ul class="stapel eng">${F.SCHLENZTEST[S.profil.plan].map(t => `<li class="reihe" style="align-items:flex-start;gap:10px"><span style="color:var(--at);margin-top:1px">${ic('ok', 'k')}</span><span class="waechst">${t}</span></li>`).join('')}</ul></div>`); };

/* ================= EINSTELLEN: sie selbst oder ihr Trainer ================= */
/* o = { an, tage, woche oder ein Datum: neuer Stand }. Nichts wird gelöscht, nur überschrieben. */
const merken = async (o, text) => {
  const S = A.S, alt = Object.fromEntries(Object.keys(o).map(k => [k, (S.schlenz || {})[k]])), setz = (x, tr) => { S.schlenz = { ...(S.schlenz || {}) }; Object.entries(x).forEach(([k, v]) => { S.schlenz[k] = { ...(v || { weg: 1 }), z: F.jetzt(), ...(tr ? { tr: 1 } : {}) }; }); };
  if (A.nur) { const id = F.trainerId(A.tcode); if (!id) return; if (await F.trainerSchreibt(id, { schlenz: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v || { weg: 1 }])) }, 'Geschickt')) { setz(o, 1); F.neu(); } return; }
  setz(o); F.planMerken(S); F.sichern(); F.neu(); F.meldung(text, 'Zurück', () => { setz(alt); F.planMerken(S); F.sichern(); F.neu(); });
};
F.akt.schlenzAn = () => merken({ an: { ja: true } }, 'Schlenztechnik eingeschaltet');
F.akt.schlenzHin = (el, w) => { F.zu(); merken({ woche: { w: +w, mo: montag(A.S) } }, 'Woche ' + w + ' ist dran'); };
F.akt.schlenzEin = () => {
  const S = A.S, an = F.schlenzAn(S), fest = F.schlenzFest(S), W = F.schlenzWoche(S, montag(S)) || { w: 1 }, w = F.klemm(W.w, 1, 12);
  const b = F.blatt(`${kopf('Schlenztechnik anpassen', A.nur ? 'Deine Änderung kommt beim nächsten Abgleich an.' : '')}<div class="karte">${F.form.schalter('um', 'Im Plan', 'Zweimal pro Woche, zusätzlich zum Training', an, 'an')}</div>
<div class="karte stapel"><h2>An welchen Tagen?</h2>${wahl('sztage', [['app', 'Die App sucht'], ['fest', 'Feste Tage']], fest ? 'fest' : 'app', { gleich: 1, n: 'Tage' })}<div id="sz-wt" ${fest ? '' : 'hidden'}>${wahl('szwt', F.WK.map((x, i) => [i, x]), (fest || []).map(String), { mehr: 1, gleich: 1, n: 'Wochentage' })}</div><p class="klein leise" id="sz-hin">${fest ? 'Am besten zwei Tage mit einer Pause dazwischen.' : 'Sie nimmt freie Tage, nie zwei hintereinander und nie den Tag vor einem Spiel.'}</p></div>
<div class="karte stapel"><h2>Welche Woche?</h2><div class="reihe weit"><button type="button" class="rund" data-a="schlenzMehr" data-x="-1" aria-label="Eine Woche zurück">${ic('minus')}</button><div class="mitte" aria-live="polite"><b class="fett" id="sz-w" data-w="${w}">Woche ${w} von 12</b><p class="klein leise" id="sz-t">${woche(S, w).t}</p></div><button type="button" class="rund" data-a="schlenzMehr" data-x="1" aria-label="Eine Woche weiter">${ic('plus')}</button></div></div>
<div class="fuss"><button type="button" class="taste" data-a="schlenzFertig">${A.nur ? 'Schicken' : 'Speichern'}</button></div>`, { name: 'formular' });
  b.addEventListener('gewaehlt', x => { if (x.detail !== 'sztage') return; const f = gew(b, 'sztage') === 'fest'; $('#sz-wt', b).hidden = !f; $('#sz-hin', b).textContent = f ? 'Am besten zwei Tage mit einer Pause dazwischen.' : 'Sie nimmt freie Tage, nie zwei hintereinander und nie den Tag vor einem Spiel.'; });
};
F.akt.schlenzMehr = (el, x) => { const b = el.closest('.blatt'), e = $('#sz-w', b), w = F.klemm(+e.dataset.w + +x, 1, 12); e.dataset.w = w; e.textContent = `Woche ${w} von 12`; $('#sz-t', b).textContent = woche(A.S, w).t; F.oben().neuwert = true; };
F.akt.schlenzFertig = el => {
  const S = A.S, b = el.closest('.blatt'), an = $('.schalter', b).getAttribute('aria-checked') === 'true', fest = gew(b, 'sztage') === 'fest', wt = fest ? gew(b, 'szwt').map(Number).sort() : [], w = +$('#sz-w', b).dataset.w, W = F.schlenzWoche(S, montag(S)), vor = F.schlenzFest(S) || [], o = {};
  if (fest && !wt.length) { F.meldung('Wähl mindestens einen Wochentag'); return; } if (an !== F.schlenzAn(S)) o.an = { ja: an }; if (JSON.stringify(wt) !== JSON.stringify(vor)) o.tage = wt.length ? { wt } : null; if (!W || (W.fertig ? 13 : W.w) !== w) o.woche = { w, mo: montag(S) };
  F.zu(); if (Object.keys(o).length) merken(o, an ? 'Gespeichert' : 'Schlenztechnik ausgeschaltet');
};
/* ---------- einen Tag verschieben oder ausfallen lassen ---------- */
F.akt.schlenzTag = (el, d) => {
  const S = A.S, mo = F.montag(d), heute = F.heute(), T = F.schlenzTage(S, mo).map(t => t.d).filter(x => x !== d), frei = Array.from({ length: 7 }, (_, i) => F.plus(mo, i)).filter(x => x !== d && x >= heute && !T.includes(x));
  const was = x => { const L = F.termineRoh(S, x).filter(t => t.a || t.zu), u = F.einheit(S, x); return T.some(y => Math.abs(F.abstand(x, y)) === 1) ? 'direkt neben dem anderen Schlenztag' : L.some(t => t.spiel) ? 'da ist Spiel' : F.termineRoh(S, F.plus(x, 1)).some(t => t.spiel) ? 'am Tag danach ist Spiel' : L.length ? 'da ist ' + L.map(t => t.n).join(' und ') : u && u.zaehlt ? 'auch ' + u.n + ', ' + u.minT + ' min' : 'freier Tag'; };
  F.blatt(`${kopf('Schlenzen am ' + F.WT[F.wt(d)], F.dlang(d))}${frei.length ? `<div class="karte">${titel('Lieber an einem anderen Tag')}<div class="liste">${frei.map(x => `<button type="button" class="zeile" data-a="schlenzNach" data-x="${d}" data-y="${x}"><span class="tag">${F.WK[F.wt(x)]}<small>${F.dkurz(x)}</small></span><span class="haupt"><b>${x === heute ? 'Heute' : F.WT[F.wt(x)]}</b><small>${esc(was(x))}</small></span>${ic('weiter', 'k leise')}</button>`).join('')}</div></div>` : ''}<button type="button" class="taste zweit" data-a="schlenzWeg" data-x="${d}">Fällt aus</button>`);
};
F.akt.schlenzNach = (el, d) => { const x = el.dataset.y; F.zu(); merken({ [d]: { nach: x } }, 'Verschoben auf ' + F.WT[F.wt(x)]); };
F.akt.schlenzWeg = (el, d) => { F.zu(); merken({ [d]: { aus: 1 } }, 'Fällt aus, nichts nachholen'); };
F.akt.schlenzDoch = (el, mo) => merken(Object.fromEntries(Object.entries(A.S.schlenz || {}).filter(([d, x]) => F.gueltig(d) && d >= mo && d <= F.plus(mo, 6) && x && x.aus && !x.weg).map(([d]) => [d, null])), 'Wieder eingeplant');

/* ================= EINTRAGEN: zusätzliche Felder im Blatt „Wie war es?“ ================= */
const JA = [[2, 'Ja'], [1, 'Fast'], [0, 'Noch nicht']];
F.schlenzFelder = (S, e) => {
  const P = woche(S, e.w || 1), st = e.st || {}, ok = e.ok || {}, ue = e.drin ? P.ue.filter(k => U[k].roh) : P.ue, mitTest = !e.drin && (P.test || e.st), offen = !!(e.st || e.probe);
  return `${e.drin ? '' : `<div class="karte stapel"><h2>Wie viele Bälle?</h2>${feld('sz-b', 'Bälle mit Schlenzen', e.baelle ?? P.n, { e: 'Bälle', max: 3 })}</div>`}<div class="karte stapel"><h2>Hat es geklappt?</h2>${ue.map(k => `<div class="stapel eng"><p class="feldname">${U[k].n}</p><p class="klein leise">${U[k].gut}</p>${wahl('sz_' + k, JA, ok[k] ?? null, { gleich: 1, n: U[k].n })}</div>`).join('')}</div>${mitTest ? `<details class="karte" ${offen ? 'open' : ''}><summary class="textknopf">Test eintragen</summary><div class="stapel" style="margin-top:8px"><div class="zwei-felder">${feld('sz-tor', 'Aufs Tor', st.tor ?? '', { e: 'von 10', max: 2 })}${feld('sz-vorbei', 'Rechts vorbei', st.vorbei ?? '', { e: 'von 10', max: 2 })}</div>${feld('sz-bild', 'Bilder bis zur Torlinie', st.b ?? '', { e: 'Bilder', max: 2 })}<p class="klein leise" id="sz-kmh"></p><div class="stapel eng"><p class="feldname">Was siehst du im Video?</p>${wahl('szok', F.SCHLENZTEST[S.profil.plan].map((t, i) => [i, t]), (st.ok || []).map(String), { mehr: 1, n: 'Im Video' })}</div></div></details>` : ''}`;
};
F.schlenzFelderAn = (S, b) => { const i = $('#sz-bild', b), p = $('#sz-kmh', b); if (!i) return; const zeig = () => { const v = F.schlenzKmh(S.profil.plan, F.zahl(i.value)); p.textContent = v ? `Das sind etwa ${v} km/h.` : 'Zähl im Video die Bilder vom Abwurf bis zur Torlinie, bei 60 Bildern pro Sekunde. Leer lassen geht auch.'; }; i.addEventListener('input', zeig); zeig(); };
/* liest die Felder in e; false = etwas stimmt nicht */
F.schlenzLesen = (S, r, e) => {
  let gut = true; const n = (id, von, bis, name) => { const v = zahlfeld(r, id, von, bis, name); if (Number.isNaN(v)) gut = false; return v; }, bl = n('sz-b', 0, 300, 'Die Zahl der Bälle'), tor = n('sz-tor', 0, 10, 'Die Zahl'), vb = n('sz-vorbei', 0, 10, 'Die Zahl'), b = n('sz-bild', 20, 90, 'Die Zahl der Bilder'); if (!gut) return false;
  e.baelle = e.drin ? 0 : bl ?? e.baelle ?? 0; const ok = {}; Object.keys(U).forEach(k => { const v = gew(r, 'sz_' + k); if (v !== null && v !== undefined) ok[k] = +v; }); e.ok = Object.keys(ok).length ? ok : null; delete e.probe;
  const hat = $('[data-gruppe=szok]', r), sicht = hat ? gew(r, 'szok').map(Number) : []; if (hat) { const st = {}; if (typeof tor === 'number') st.tor = tor; if (typeof vb === 'number') st.vorbei = vb; if (typeof b === 'number') st.b = b; if (sicht.length) st.ok = sicht; e.st = Object.keys(st).length ? st : null; } return true;
};
/* im Blatt einer eingetragenen Einheit und nach dem Speichern */
F.schlenzDetails = (S, e) => {
  const L = Object.entries(e.ok || {}).filter(([k]) => U[k]), v = kmh(S, e), st = e.st; return `<div class="karte">${titel('Schlenztechnik', e.w ? `<span class="klein leise">Woche ${e.w}</span>` : '')}<table class="tab werte"><tbody>${e.baelle ? `<tr><td>Bälle</td><td>${e.baelle}</td></tr>` : ''}${L.map(([k, x]) => `<tr><td>${U[k].n}</td><td>${(JA.find(j => j[0] === x) || ['', ''])[1]}</td></tr>`).join('')}</tbody></table></div>${st ? `<div class="karte">${titel('Test')}<table class="tab werte"><tbody>${typeof st.tor === 'number' ? `<tr><td>Aufs Tor</td><td>${st.tor} von 10</td></tr>` : ''}${typeof st.vorbei === 'number' ? `<tr><td>Rechts vorbei</td><td>${st.vorbei} von 10</td></tr>` : ''}${v ? `<tr><td>Tempo</td><td>etwa ${v} km/h</td></tr>` : ''}</tbody></table>${(st.ok || []).length ? `<ul class="stapel eng" style="margin-top:10px">${st.ok.map(i => `<li class="reihe klein" style="align-items:flex-start;gap:8px"><span style="color:var(--gruen-t)">${ic('ok', 'k')}</span><span>${F.SCHLENZTEST[S.profil.plan][i] || ''}</span></li>`).join('')}</ul>` : ''}<p class="klein leise" style="margin-top:8px">${F.schlenzVergleich(S, e)}</p></div>` : ''}`;
};
/* Zeilen im Blatt „Geschafft!“ */
F.schlenzGeschafft = (S, e) => { const v = kmh(S, e), L = []; if (e.baelle) L.push(['Bälle', e.baelle, 'Woche ' + e.w + ': ' + woche(S, e.w).t]); if (e.st && typeof e.st.tor === 'number') L.push(['Aufs Tor', e.st.tor + ' von 10', F.schlenzVergleich(S, e)]); if (v) L.push(['Tempo', v + ' km/h', 'aus deinem Video gerechnet']); return L; };
F.akt.schlenzWar = (el, d) => {
  const S = A.S, tag = F.gueltig(d || '') ? d : F.heute(), t = F.schlenzAm(S, tag), W = F.schlenzWoche(S, F.montag(tag)), w = F.klemm(t ? t.w : (W || {}).w || 1, 1, 12), h = F.schlenzHeute(S, tag), G = F.schlenzProgramm(S, tag, { w, f: h ? h.f : 1, test: h ? h.test : false });
  auf.aktivForm({ id: F.id(), d: tag, art: 'ball', k: 'schlenz', t: 'schlenz', n: 'Schlenztechnik', w, baelle: G.baelle, min: G.min, rpe: woche(S, w).rpe, extra: 1, quelle: 'hand', ...(G.x.test ? { probe: 1 } : {}) }, { titel: 'Wie war es?', fertig: e => e.st ? auf.geschafft(e) : F.meldung('Schlenztechnik eingetragen') });
};

/* ================= IM TRAINING: Film, dazu Ballnummer oder Kommando groß ================= */
let lf = null;
F.schlenzLive = (e, L, B) => {
  if (!e) return false; const b = B.b, n = b && b.p ? L.bl[B.i + 1] : b, f = n && /^[so]:/.test(n.f || '') ? n.f : '';
  if (!f) { if (lf) { lf.ende(); lf = null; } delete e.dataset.sz; return false; }
  if (e.dataset.sz !== f || !lf || lf.tot || !e.contains(lf.cv)) { if (lf) lf.ende(); e.dataset.sz = f; e.innerHTML = '<div class="szbuehne frei"></div><b class="szruf" aria-hidden="true"></b>'; lf = F.schlenzfilm(e.firstChild, A.S, f.slice(2), { weit: 1, ohneBall: f[0] === 'o' }); if (!lf) return false; lf.will = true; }
  lf.stand = b && !b.p && L.seit ? [b, B.um, performance.now()] : b && !b.p && L.start ? [b, B.um, 0] : null; lf.fuehrung = () => { const s = lf && lf.stand; return s ? F.schlenzFuehrung(f.slice(2), s[0], s[1] + (s[2] ? (performance.now() - s[2]) / 1000 : 0)) : null; };
  const q = b && L.seit ? F.schlenzStand(b, B.um) : null, r = e.lastChild, t = b && b.p ? 'Gleich' : q ? q.gross : ''; if (r.textContent !== t) { r.textContent = t; r.className = 'szruf' + (b && b.p ? ' leise' : /^\d/.test(t) ? '' : ' wort'); r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; } return true;
};
})();
