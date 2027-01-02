/* Ziel wählen, feste Termine, neue Gewichte */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $, $$, gew, reg, feld, wahl, zahlfeld } = F.form, { titel } = F.teile, { kopf, oben } = F.kopfzeilen, auf = F.auf;
const karten = (a, L, w) => `<div class="planwahl">${L.map(([k, n, t]) => `<button type="button" data-a="${a}" data-x="${k}" aria-pressed="${w === k}"><span class="waechst"><b>${n}</b><small>${t}</small></span></button>`).join('')}</div>`;

/* ---------- Kurztexte zum Stand im Plan ---------- */
F.planinfo = S => {
  const zi = F.ziel(S), w = F.planwoche(S, F.heute()), n = F.wochenzahl(S), R = zi === 'triathlon' && S.profil.zielD ? F.abstand(F.heute(), S.profil.zielD) : null;
  if (w < 1) return { kurz: 'Start am ' + F.dkurz(S.profil.start), lang: 'Start am ' + F.dlang(S.profil.start) };
  if (zi === 'feld') { const t = 'Woche ' + w + (w > 8 ? '' : ' von 8'); return { kurz: t, lang: F.wi(S, w).n + ', ' + t }; }
  const wi = F.wi(S, w), noch = R === null || R < 0 ? '' : !R ? 'heute ist dein Rennen' : R < 14 ? 'noch ' + R + (R === 1 ? ' Tag' : ' Tage') : 'noch ' + Math.round(R / 7) + ' Wochen'; return { kurz: noch ? noch[0].toUpperCase() + noch.slice(1) : 'Woche ' + w, lang: wi.n + ', Woche ' + w + (noch ? ', ' + noch : '') };
};
F.zielText = S => { const zi = F.ziel(S), P = S.profil; return zi === 'triathlon' ? F.distanz(S).n + (P.zielD ? ' am ' + F.dtag(P.zielD) : ', noch ohne Termin') : zi === 'laufen' ? (F.laeuft(S) ? 'Erst regelmäßig, dann schneller' : 'Laufen ist gerade ausgeschaltet') : 'In 8 Wochen bereit, dann durch die Saison'; };
/* Solange noch kein Ziel gewählt ist, bietet der Plan es einmal an */
F.zielkarte = S => {
  if (!S.profil.ziel) return A.nur ? '' : `<section class="karte stapel"><h2 style="margin:0">Worauf trainierst du?</h2><p class="klein leise" style="margin-top:-6px">Wähle ein Ziel, dann baut die App deinen Plan darauf auf und steigert ihn Woche für Woche.</p><button type="button" class="taste schmal" data-a="ziel" style="justify-self:start">Ziel wählen</button></section>`;
  const r = `<span class="rund flach">${ic('trophaee', 'k')}</span><span class="haupt"><b>${F.ZIELE[F.ziel(S)][0]}</b><small>${F.zielText(S)}</small></span>`; return `<section class="karte" style="padding:6px 16px">${A.nur ? `<div class="zeile">${r}</div>` : `<button type="button" class="zeile" data-a="ziel">${r}${ic('stift', 'k leise')}</button>`}</section>`;
};

/* ---------- Ziel wählen ---------- */
let Z = null;
const einheiten = [[3, '3'], [4, '4'], [5, '5'], [6, '6']];
/* Felder für Ziel und Ausgangslage, auch beim Anlegen eines Profils */
F.zielFelder = Z => {
  const D = F.DISTANZ[Z.zielS], tri = Z.ziel === 'triathlon', b = Z.basis || {};
  return `${karten('zielArt', F.zieleFuer(Z.plan).map(k => [k, ...F.ZIELE[k]]), Z.ziel)}
${tri ? `<div class="karte stapel"><h2>Dein Rennen</h2><div class="stapel eng"><div class="gleich" role="group" aria-label="Strecke">${Object.entries(F.DISTANZ).map(([k, d]) => `<button type="button" class="wahl" data-a="zielStrecke" data-x="${k}" aria-pressed="${Z.zielS === k}">${d.n}</button>`).join('')}</div><p class="klein leise">${F.distanzText(D)}</p></div><label class="feld"><span>Renntag</span><input type="date" id="z-d" value="${esc(Z.zielD || '')}" min="${F.plus(F.heute(), 1)}"><span class="klein leise" style="font-weight:440">Leer lassen, wenn er noch nicht feststeht. Mit Datum rechnet die App vom Rennen zurück.</span></label></div>` : ''}
${Z.ziel ? `<div class="karte stapel"><h2>Was schaffst du jetzt locker?</h2><div class="zwei-felder">${feld('z-rad', 'Längste Radfahrt', b.rad ?? '', { e: 'min', max: 3, ph: '60' })}${feld('z-lauf', 'Längster Lauf', b.lauf ?? '', { e: 'min', max: 3, ph: Z.plan === 'bein' ? '20' : '30' })}${feld('z-schwimm', 'Schwimmen', b.schwimm ?? '', { e: 'min', max: 3, ph: '30' })}</div><p class="klein leise">Der Plan startet hier. Leer heißt: Er nimmt die graue Zahl.</p></div>
<div class="karte stapel eng"><h2 style="margin-bottom:6px">Einheiten pro Woche</h2><div class="gleich" role="group" aria-label="Einheiten pro Woche">${einheiten.map(([n, t]) => `<button type="button" class="wahl" data-a="zielTage" data-x="${n}" aria-pressed="${Z.tage === n}">${t}</button>`).join('')}</div><p class="klein leise">Hockey kommt dazu und zählt mit. Trag es unter „Feste Termine“ ein, dann plant die App darum herum.</p></div>` : ''}`;
};
/* liest die Felder in Z zurück; false, wenn etwas nicht stimmt */
F.zielLesen = (r, Z, pruefen) => {
  const d = $('#z-d', r); if (d) Z.zielD = F.gueltig(d.value) ? d.value : ''; const b = Z.basis = { ...(Z.basis || {}) }; let gut = true;
  [['rad', 20, 300, 'Die Radfahrt'], ['lauf', 5, 120, 'Der Lauf'], ['schwimm', 10, 120, 'Das Schwimmen']].forEach(([k, u, o, n]) => { if (!$('#z-' + k, r)) return; const v = pruefen ? zahlfeld(r, 'z-' + k, u, o, n) : F.zahl($('#z-' + k, r).value); if (Number.isNaN(v)) gut = false; else if (v === null || v === undefined) delete b[k]; else b[k] = v; });
  if (gut && pruefen && Z.zielD && Z.zielD <= F.heute()) { F.meldung('Der Renntag liegt in der Vergangenheit'); return false; } return gut;
};
const zielSeite = () => F.ebene(`${oben('Dein Ziel')}${F.zielFelder(Z)}<p class="klein leise mitte">Deine Einträge bleiben erhalten. Was schon war, ändert sich nicht.</p>${F.planwoche(A.S, F.heute()) > 1 ? '<button type="button" class="textknopf" data-a="zielNeu" style="justify-self:center">Plan neu beginnen</button>' : ''}<div class="fuss2"><button type="button" class="taste" data-a="zielFertig">${A.S.profil.ziel ? 'Plan anpassen' : 'Plan erstellen'}</button></div>`, { name: 'ziel', wieder: () => zielSeite() });
F.akt.ziel = () => { const P = A.S.profil; Z = { plan: P.plan, ziel: P.ziel || F.zieleFuer(P.plan)[0], zielD: P.zielD && P.zielD > F.heute() ? P.zielD : '', zielS: P.zielS || 'sprint', basis: { ...P.basis }, tage: P.tage || 6 }; zielSeite(); };
const woher = el => { const l = F.oben(); return { r: l.b, neu: l.o.name === 'neu' }; };
const aendern = (el, o) => { const { r, neu } = woher(el), X = neu ? F.neuZiel() : Z; F.zielLesen(r, X); Object.assign(X, o); if (neu) F.neuZeigen(); else F.neu(); };
F.akt.zielArt = (el, k) => aendern(el, { ziel: k }); F.akt.zielStrecke = (el, k) => aendern(el, { zielS: k }); F.akt.zielTage = (el, n) => aendern(el, { tage: +n });
/* neues Ziel übernehmen: Woche 1 ist diese Woche, die Tage bis heute bleiben, wie sie im alten Plan standen */
F.zielSetzen = (S, X) => {
  const P = S.profil, heute = F.heute(), mo = F.montag(heute), t = F.jetzt(), vorher = F.ziel(S), alt = Array.from({ length: 7 }, (_, i) => F.roh(S, F.plus(mo, i))), basis0 = { ...P.basis }; Object.assign(P, { ziel: X.ziel, zielD: X.ziel === 'triathlon' ? X.zielD || '' : '', zielS: X.zielS, basis: X.basis || {}, tage: X.tage, z: t });
  if (F.ziel(S) !== vorher) {
    P.start = mo; P.basisD = ''; S.wochen = {}; Object.keys(S.tausch).forEach(d => { if (d >= heute && !S.tausch[d].weg) S.tausch[d] = { weg: 1, z: t }; }); const i = F.wt(heute);
    if (i) S.wochen[mo] = { p: alt.map((r, j) => j < i && r ? [r.k, r.m, r.x] : ['ruhe', 0, {}]), lv: 0, k: '', sig: '', z: t };
  }
  else if (JSON.stringify(basis0) !== JSON.stringify(P.basis)) P.basisD = mo;
  F.planMerken(S);
};
/* Plan ab dieser Woche von vorn, zum Beispiel nach einer langen Pause */
F.akt.zielNeu = () => F.blatt(`${kopf('Neu beginnen?')}<p>Diese Woche wird Woche 1. Der Umfang startet wieder bei dem, was du unter „Was schaffst du jetzt locker?“ eingetragen hast. Deine Einträge bleiben.</p><button type="button" class="taste" data-a="zielNeuJa">Neu beginnen</button><button type="button" class="taste ruhig" data-a="zu">Abbrechen</button>`);
F.akt.zielNeuJa = () => { const S = A.S, mo = F.montag(F.heute()), i = F.wt(F.heute()), alt = Array.from({ length: 7 }, (_, j) => F.roh(S, F.plus(mo, j))); Object.assign(S.profil, { start: mo, basisD: '', z: F.jetzt() }); S.wochen = i ? { [mo]: { p: alt.map((r, j) => j < i && r ? [r.k, r.m, r.x] : ['ruhe', 0, {}]), lv: 0, k: '', sig: '', z: F.jetzt() } } : {}; F.planMerken(S); F.sichern(); F.alleZu(); Object.assign(A, { wo: null, planSicht: 'woche' }); F.gehe('plan'); F.meldung('Woche 1 beginnt'); };
F.akt.zielFertig = el => { const r = el.closest('.innen'); if (!F.zielLesen(r, Z, true)) { const f = $('.falsch', r); f && f.scrollIntoView({ block: 'center' }); return; } F.zielSetzen(A.S, Z); F.sichern(); F.alleZu(); Object.assign(A, { wo: null, planSicht: 'woche' }); F.gehe('plan'); F.meldung('Dein Plan ist fertig'); };

/* ---------- Feste Termine ---------- */
const wann = t => t.wt && t.wt.length ? (t.wt.length === 7 ? 'Jeden Tag' : 'Jeden ' + t.wt.map(i => F.WK[i]).join(', ').replace(/, (\w+)$/, ' und $1')) : t.d ? F.dlang(t.d) : '';
const terminZeile = F.terminZeile = (id, t, a = 'terminForm', y = '') => { const T = F.TERMINE[t.art]; return `<button type="button" class="zeile" data-a="${a}" data-x="${esc(id)}"${y ? ` data-y="${esc(y)}"` : ''}><span class="rund flach">${ic(T.a === 'hockey' ? 'hockey' : T.zu ? 'ruhe' : 'sonst', 'k')}</span><span class="haupt"><b>${esc(t.n || T.n)}</b><small>${wann(t)}${t.uhr ? ', ' + esc(t.uhr) + ' Uhr' : ''}${T.zu ? '' : ', ' + F.dauer(t.min)}</small></span>${ic('weiter', 'k leise')}</button>`; };
F.terminListe = S => Object.entries(S.termine || {}).filter(([, t]) => !t.weg && F.TERMINE[t.art] && !(t.d && !(t.wt || []).length && t.d < F.heute()) && !(t.bis && t.bis < F.heute())).sort((a, b) => (a[1].wt || [9])[0] - (b[1].wt || [9])[0] || ((a[1].d || '') < (b[1].d || '') ? -1 : 1));
F.akt.termine = () => {
  const L = F.terminListe(A.S);
  F.ebene(`${oben('Feste Termine')}<p class="leise" style="padding:0 4px">Hockey, Spiele und Schulsport zählen mit. Die App plant darum herum und schlägt vor einem Spiel nur Leichtes vor.</p>${L.length ? `<section class="karte"><div class="liste">${L.map(([id, t]) => terminZeile(id, t)).join('')}</div></section>` : `<section class="karte leerbild">${ic('hockey')}<h2>Noch kein Termin</h2><p class="klein leise">Trag zum Beispiel dein Hockeytraining ein, dann steht es an diesen Tagen im Plan.</p></section>`}<button type="button" class="taste" data-a="terminForm">${ic('plus', 'k')}Termin eintragen</button><section class="karte" style="padding:6px 16px"><button type="button" class="zeile" data-a="pausen"><span class="rund flach">${ic('ruhe', 'k')}</span><span class="haupt"><b>Pause</b><small>${esc(F.pausenKurz(A.S))}</small></span>${ic('weiter', 'k leise')}</button>${F.schlenzPunkt(A.S)}</section>`, { name: 'termine', wieder: () => F.akt.termine() });
};
/* Belastung: drei Stufen zum Antippen, dazu der genaue Regler */
F.STUFE = [['leicht', 'Leicht', 3], ['mittel', 'Mittel', 5], ['hart', 'Hart', 8]];
F.stufeVon = r => !r ? null : r <= 3 ? 'leicht' : r <= 6 ? 'mittel' : 'hart';
F.belastung = (id, rpe, n = 'Belastung') => `<div class="stapel eng" data-last="${id}"><p class="feldname">${n}</p>${wahl('stufe', F.STUFE.map(([k, t]) => [k, t]), F.stufeVon(rpe), { gleich: 1, n })}${F.form.regler(id, 'Genauer', rpe ?? null, { texte: 'rpe', skala: ['Ruhe', 'Alles gegeben'] })}<p class="klein leise" data-punkte></p></div>`;
/* hält Stufe, Regler und Punkte zusammen; minuten() liefert die Dauer */
F.belastungAn = (r, id, minuten) => {
  const b = $(`[data-last="${id}"]`, r), i = $('#' + id, r), p = $('[data-punkte]', b), g = $('[data-gruppe=stufe]', b), zeig = () => { const v = i.dataset.leer ? 0 : +i.value, m = minuten(); p.textContent = v && m ? `${z(m)} min × ${v} = ${z(Math.round(m * v))} Punkte` : ''; };
  g.addEventListener('gewaehlt', () => { const s = F.STUFE.find(x => x[0] === gew(b, 'stufe')); if (!s) return; if (F.stufeVon(+i.value) !== s[0] || i.dataset.leer) { i.value = s[2]; delete i.dataset.leer; i.dispatchEvent(new Event('input', { bubbles: true })); } });
  i.addEventListener('input', () => { const s = F.stufeVon(+i.value); $$('.wahl', g).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.x === s))); zeig(); }); zeig(); return zeig;
};
/* o.fuer und o.sende setzt die Seite des Trainers */
let TB = {};
F.akt.terminForm = (el, id) => F.terminBlatt(A.S, id);
F.terminBlatt = (S, id, o = {}) => {
  TB = o; const neu = !id || !S.termine[id], t = neu ? { art: 'hockey', wt: [], min: 90, rpe: 6 } : { ...S.termine[id] }, art = t.d && !(t.wt || []).length ? 'einmal' : 'woche';
  const b = F.blatt(`${kopf(neu ? 'Neuer Termin' : 'Termin ändern')}${o.fuer || ''}<div class="karte stapel"><h2>Was?</h2>${wahl('tart', Object.entries(F.TERMINE).map(([k, T]) => [k, T.n]), t.art, { n: 'Art' })}<div id="t-nf" ${t.art === 'eigen' ? '' : 'hidden'}>${feld('t-n', 'Name', t.n || '', { typ: 'text', max: 40, ph: 'zum Beispiel Tanzen' })}</div></div>
<div class="karte stapel"><h2>Wann?</h2>${wahl('oft', [['woche', 'Jede Woche'], ['einmal', 'Einmal']], art, { gleich: 1, n: 'Wie oft' })}<div id="t-wt" ${art === 'woche' ? '' : 'hidden'}>${wahl('twt', F.WK.map((w, i) => [i, w]), (t.wt || []).map(String), { mehr: 1, gleich: 1, n: 'Wochentage' })}</div><label class="feld" id="t-df" ${art === 'einmal' ? '' : 'hidden'}><span>Tag</span><input type="date" id="t-tag" value="${esc(t.d || F.plus(F.heute(), 1))}"></label><label class="feld"><span id="t-uhrn">${F.TERMINE[t.art].spiel ? 'Anpfiff' : 'Uhrzeit'}</span><input type="time" id="t-uhr" value="${esc(t.uhr || '')}"></label></div>
<div class="karte stapel" id="t-last" ${F.TERMINE[t.art].zu ? 'hidden' : ''}><div class="stapel eng"><h2 style="margin-bottom:6px">Wie lange?</h2>${wahl('tdauer', [45, 60, 75, 90, 120].map(m => [m, m]), t.min, { gleich: 1, n: 'Dauer' })}</div>${feld('t-min', 'Dauer genau', t.min, { e: 'min', max: 3 })}${F.belastung('t-rpe', t.rpe, 'So anstrengend ist es meistens')}</div>
<div class="fuss"><button type="button" class="taste" data-a="terminFertig" data-x="${esc(neu ? '' : id)}">Speichern</button>${neu ? '' : `<button type="button" class="taste gefahr" data-a="terminWeg" data-x="${esc(id)}">Löschen</button>`}</div>`, { name: 'formular' });
  const zeig = F.belastungAn(b, 't-rpe', () => F.zahl($('#t-min', b).value) || 0); $('#t-min', b).addEventListener('input', zeig);
  b.addEventListener('gewaehlt', e => {
    if (e.detail === 'tart') { const k = gew(b, 'tart') || 'hockey', T = F.TERMINE[k]; $('#t-nf', b).hidden = k !== 'eigen'; $('#t-uhrn', b).textContent = T.spiel ? 'Anpfiff' : 'Uhrzeit'; $('#t-last', b).hidden = !!T.zu; if (!T.zu) { $('#t-min', b).value = T.min; $$('[data-gruppe=tdauer] .wahl', b).forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.x === T.min))); const i = $('#t-rpe', b); i.value = T.rpe; delete i.dataset.leer; i.dispatchEvent(new Event('input', { bubbles: true })); } }
    if (e.detail === 'oft') { const w = gew(b, 'oft') !== 'einmal'; $('#t-wt', b).hidden = !w; $('#t-df', b).hidden = w; }
    if (e.detail === 'tdauer') { const m = gew(b, 'tdauer'); if (m) { $('#t-min', b).value = m; zeig(); } }
  });
};
F.akt.terminFertig = (el, id) => {
  const r = el.closest('.blatt'), art = gew(r, 'tart'), T = F.TERMINE[art]; if (!T) { F.meldung('Wähl aus, was es ist'); return; } const einmal = gew(r, 'oft') === 'einmal', wt = gew(r, 'twt').map(Number).sort(), d = $('#t-tag', r).value, m = T.zu ? 0 : zahlfeld(r, 't-min', 5, 600, 'Die Dauer'), n = $('#t-n', r).value.trim(), uhr = $('#t-uhr', r).value;
  if (!einmal && !wt.length) { F.meldung('Wähl mindestens einen Wochentag'); return; } if (einmal && !F.gueltig(d)) { F.meldung('Bitte wähl einen Tag'); return; } if (Number.isNaN(m)) return;
  const S = TB.S || A.S, t = { art, min: m || T.min, rpe: T.zu ? 0 : reg(r, 't-rpe') || T.rpe, z: F.jetzt() }; if (art === 'eigen' && n) t.n = n; if (uhr) t.uhr = uhr; if (einmal) t.d = d; else { t.wt = wt; t.von = id && S.termine[id] && S.termine[id].von || F.heute(); if (id && S.termine[id] && S.termine[id].ohne) t.ohne = S.termine[id].ohne; }
  if (TB.sende) return TB.sende(id || '', t, r);
  S.termine[id || F.id()] = t; F.planMerken(S); F.sichern(); F.zu(); F.neu(); F.meldung('Gespeichert, dein Plan ist angepasst');
};
F.akt.terminWeg = (el, id) => { if (TB.sende) return TB.sende(id, null, el.closest('.blatt')); const S = A.S, t = S.termine[id]; S.termine[id] = { weg: 1, z: F.jetzt() }; F.planMerken(S); F.sichern(); F.zu(); F.neu(); F.meldung('Termin gelöscht', 'Zurückholen', () => { S.termine[id] = { ...t, z: F.jetzt() }; F.planMerken(S); F.sichern(); F.neu(); }); };
/* ein einzelner Tag eines Wochentermins fällt aus */
F.akt.terminAus = (el, id) => { const S = A.S, d = el.dataset.y, t = S.termine[id], alt = { ...t }; if (!t) return F.neu(); S.termine[id] = t.wt && t.wt.length ? { ...t, ohne: [...(t.ohne || []).filter(x => F.abstand(x, F.heute()) < 60), d], z: F.jetzt() } : { weg: 1, z: F.jetzt() }; F.planMerken(S); F.sichern(); F.neu(); F.meldung('Fällt aus', 'Zurück', () => { S.termine[id] = { ...alt, z: F.jetzt() }; F.planMerken(S); F.sichern(); F.neu(); }); };
/* schon eingetragen? */
F.terminDa = (S, d, t) => F.einheitenAm(S, d).find(e => e.t === t.id || (t.schlenz && e.k === 'schlenz')) || (t.a === 'hockey' && F.einheitenAm(S, d).find(e => e.art === 'hockey' && !e.t));
F.terminkarte = (S, d) => {
  const L = F.termineAm(S, d).filter(t => t.a), heute = F.heute(); if (!L.length) return '';
  return `<section class="karte" style="padding:6px 16px"><div class="liste">${L.map(t => { if (t.schlenz) return F.schlenzZeile(S, d, t); const e = F.terminDa(S, d, t); return `<div class="zeile"><span class="rund flach">${ic(t.a === 'hockey' ? 'hockey' : 'sonst', 'k')}</span><button type="button" class="haupt" ${e ? `data-a="aktiv" data-x="${esc(e.id)}"` : `data-a="terminForm" data-x="${esc(t.id)}"`} ${A.nur ? 'disabled' : ''} style="min-height:44px"><b>${esc(t.n)}</b><small>${e ? F.dauer(e.min) + (e.rpe ? ', Anstrengung ' + e.rpe : '') : (t.uhr ? esc(t.uhr) + ' Uhr, ' : '') + F.dauer(t.min)}</small></button>${e ? `<span class="haken" aria-label="eingetragen">${ic('ok')}</span>` : A.nur || d > heute ? '' : `<button type="button" class="taste schmal zweit" data-a="terminWar" data-x="${esc(t.id)}" data-y="${d}">Eintragen</button>`}</div>`; }).join('')}</div></section>`;
};
/* mit einem Tipp eingetragen; ändern geht danach */
F.akt.terminWar = (el, id) => { const S = A.S, d = el.dataset.y, t = F.termineAm(S, d).find(x => x.id === id); if (!t) return; const e = { id: F.id(), d, t: id, art: t.a, k: F.TERMINE[t.art] === undefined ? undefined : t.art, n: t.n, min: t.min, rpe: t.rpe, schmerz: 0, quelle: 'hand', extra: 1, z: F.jetzt() }; S.einheiten[e.id] = e; F.sichern(); F.neu(); F.meldung(t.n + ' eingetragen, ' + F.dauer(t.min), 'Ändern', () => auf.aktivForm({ ...e })); };

/* ---------- Neue Gewichte: Die App schlägt vor, der Trainer entscheidet ---------- */
const kg = v => z(v, v % 1 ? 1 : 0) + ' kg';
F.gewichtZeile = (S, g, wer = '') => `<div class="zeile entscheid"><span class="winzig bild s-kraft">${F.figurbild(`bilder/ue/${g.k}_${F.variante(S)}_t.webp`, 'loading="lazy"')}</span><span class="haupt"><b>${esc(F.UEB[S.profil.plan][g.k].n)}</b><small>${kg(g.von)} auf <b class="fett" style="display:inline;color:var(--tinte)">${kg(g.auf)}</b></small></span><span class="reihe" style="gap:6px"><button type="button" class="wahl" data-a="gewNein" data-x="${g.k}" data-y="${esc(wer)}">Noch nicht</button><button type="button" class="wahl ja" data-a="gewJa" data-x="${g.k}" data-y="${esc(wer)}">Ja</button></span></div>`;
F.gewichtkarte = (S, zeigen) => { if (!zeigen || A.nur) return ''; const L = F.steigerungen(S); return L.length ? `<section class="karte">${titel('Neue Gewichte?', '<span class="mini leise">dein Trainer entscheidet</span>')}<p class="klein leise" style="margin:-6px 0 4px">Zweimal hintereinander leicht und schmerzfrei. Frag ihn, dann tippst du hier seine Antwort ein.</p><div class="liste">${L.map(g => F.gewichtZeile(S, g)).join('')}</div></section>` : ''; };
const antwort = (el, k, ja) => { const w = el.dataset.y; if (w) return F.trainerAntwort(w, k, ja); const S = A.S, g = F.steigerungen(S).find(x => x.k === k); if (!g) return; F.entscheiden(S, k, { von: g.von, auf: g.auf, ja, d: g.d }); F.sichern(); F.neu(); F.meldung(ja ? F.UEB[S.profil.plan][k].n + ': ab jetzt ' + kg(g.auf) : 'Bleibt bei ' + kg(g.von)); };
F.akt.gewJa = (el, k) => antwort(el, k, true); F.akt.gewNein = (el, k) => antwort(el, k, false);
/* Hinweise vom Trainer zu einem Tag */
F.kommentare = (S, d) => Object.entries(S.komm || {}).filter(([, k]) => !k.weg && k.d === d && k.t).map(([id, k]) => ({ id, ...k })).sort((a, b) => a.z - b.z);
/* und was er für den Tag geplant hat */
F.vomTrainer = (S, d) => { const t = (S.tausch || {})[d]; return !!(t && !t.weg && t.tr); };
F.kommentar = (S, d) => (F.vomTrainer(S, d) && d >= F.heute() && (A.nur || !F.kommentare(S, d).length) ? `<p class="hinweis akzent">${ic('person')}<span>${A.nur ? 'Von dir geplant.' : S.tausch[d].o === 0 ? 'Dein Trainer gibt dir frei.' : 'So hat es dein Trainer für dich geplant.'}</span></p>` : '') + F.kommentare(S, d).map(k => `<p class="hinweis akzent">${ic('person')}<span><b>Dein Trainer:</b> ${esc(k.t)}</span></p>`).join('');
})();
