/* Aktivität eintragen und ändern: Auswahl nach Gruppen, Dauer, Belastung */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $, $$, gew, reg, regler, feld, schalter, zahlfeld } = F.form, { kopf } = F.kopfzeilen, auf = F.auf;
/* Gruppe: [Schlüssel, Name, Sportart, übliche Minuten, Kennung im Plan] */
F.AKTIV = {
  Hockey: [['hockey', 'Hockeytraining', 'hockey', 90], ['spiel', 'Hockeyspiel', 'hockey', 70], ['halle', 'Hallenhockey', 'hockey', 75], ['technik', 'Techniktraining', 'hockey', 45], ['turnier', 'Turnier', 'hockey', 120]],
  Ausdauer: [['rad', 'Rennrad', 'rad', 60], ['laufen', 'Laufen', 'laufen', 30], ['schwimmen', 'Schwimmen', 'schwimmen', 30], ['freiwasser', 'Freiwasser', 'schwimmen', 30], ['koppel', 'Rad und Lauf', 'rad', 55, 'koppel'], ['gehzug', 'Zügiges Gehen', 'gehen', 30, 'gehzug'], ['wandern', 'Wandern', 'gehen', 120]],
  Kraft: [['kraft', 'Krafttraining', 'kraft', 50], ['rumpf', 'Rumpftraining', 'kraft', 20], ['mobil', 'Dehnen und Mobilität', 'mobil', 20], ['yoga', 'Yoga', 'mobil', 45], ['physio', 'Physio', 'mobil', 30]],
  Anderes: [['schulsport', 'Schulsport', 'sonst', 60], ['gehen', 'Spaziergang', 'gehen', 40, 'gehen'], ['ski', 'Skifahren', 'sonst', 180], ['eigen', 'Eigene Aktivität', 'sonst', 60]]
};
const ALLE = Object.entries(F.AKTIV).flatMap(([g, l]) => l.map(x => ({ g, k: x[0], n: x[1], a: x[2], m: x[3], p: x[4] }))), finde = k => ALLE.find(x => x.k === k);
const OHNEKM = ['kraft', 'hockey', 'sonst', 'mobil'], einh = a => a === 'schwimmen' ? 'm' : 'km', W = v => v == null ? '' : z(v, v % 1 ? (v * 10 % 1 ? 2 : 1) : 0).replace(/\u202f/g, '');
F.namen = () => [...Object.values(F.TYP).map(t => t.n), ...Object.values(F.ARTEN).map(t => t.n), ...ALLE.map(x => x.n)];

const auswahl = (S, e, u, d) => {
  const heute = F.heute(), g = u ? '' : 'Hockey', wahl = u ? 'plan' : 'hockey';
  const tage = [[heute, 'Heute'], [F.plus(heute, -1), 'Gestern']], chip = (k, n, kat, an) => `<button type="button" class="wahl" data-a="waehl" data-x="${k}" data-kat="${kat}" aria-pressed="${an}" ${kat !== g && kat !== 'plan' ? 'hidden' : ''}>${esc(n)}</button>`;
  return `<div class="karte stapel"><div class="gleich" role="group" aria-label="Wann?">${tage.map(([x, n]) => `<button type="button" class="wahl" data-a="aktTag" data-x="${x}" aria-pressed="${d === x}">${n}</button>`).join('')}<label class="wahl tagwahl${tage.some(x => x[0] === d) ? '' : ' an'}"><span>${tage.some(x => x[0] === d) ? 'Anderer Tag' : F.dkurz(d)}</span><input type="date" id="a-d" value="${d}" max="${heute}" aria-label="Anderer Tag"></label></div></div>
<div class="karte stapel"><h2>Was hast du gemacht?</h2>${u ? `<div class="umbruch" data-planzeile>${''}</div>` : ''}<div class="seg" role="group" aria-label="Gruppe">${Object.keys(F.AKTIV).map(k => `<button type="button" data-a="aktKat" data-x="${k}" aria-pressed="${k === g}">${k}</button>`).join('')}</div><div class="umbruch" data-gruppe="art" data-pflicht="1" role="group" aria-label="Aktivität">${u ? chip('plan', 'Geplant: ' + u.n, 'plan', true) : ''}${ALLE.map(x => chip(x.k, x.n, x.g, x.k === wahl)).join('')}</div>${u ? `<div id="a-statt" hidden>${schalter('um', 'Statt der geplanten Einheit', esc(u.n) + ' gilt dann als gemacht', false)}</div>` : ''}</div>`.replace('<div class="umbruch" data-planzeile></div>', '');
};
F.akt.aktKat = (el, k) => { const r = el.closest('.blatt'); $$('[data-a=aktKat]', r).forEach(b => b.setAttribute('aria-pressed', String(b === el))); $$('[data-gruppe=art] .wahl', r).forEach(b => { b.hidden = b.dataset.kat !== k && b.dataset.kat !== 'plan'; }); };
F.akt.aktTag = (el, d) => { const l = F.oben('aktiv'); if (!l || !F.gueltig(d) || d > F.heute()) return; const frei = l.b.daten.frei; F.zu(true); auf.nachtragen(d, frei); };

auf.aktivForm = (e, o = {}) => {
  const S = A.S, u = o.u, vor = F.pulsrpe(e.zonen);
  const test = (u && u.test) || e.test ? `<div class="karte stapel"><div class="hinweis akzent">${ic('trophaee')}<span>Formtest: Wie viele Kilometer waren es in den 20 Minuten?</span></div>${feld('a-test', 'Strecke im Formtest', W(e.test), { e: 'km', dez: 1 })}</div>` : '';
  const wo = `<div class="karte stapel"><h2>Wie lange?</h2>${o.live ? '' : `<div class="gleich" data-gruppe="adauer" role="group" aria-label="Dauer">${[20, 30, 45, 60, 90].map(m => `<button type="button" class="wahl" data-a="waehl" data-x="${m}" aria-pressed="${e.min === m}">${m}</button>`).join('')}</div>`}<div class="zwei-felder">${feld('a-min', 'Dauer', W(e.min), { e: 'min', dez: 1 })}<div id="a-kmf" ${OHNEKM.includes(e.art) ? 'hidden' : ''}>${feld('a-km', e.k === 'koppel' ? 'Strecke Rad' : 'Strecke', e.km ? (e.art === 'schwimmen' ? W(Math.round(e.km * 1000)) : W(e.km)) : '', { e: einh(e.art), dez: 1 })}</div></div><div id="a-lf" ${e.k === 'koppel' ? '' : 'hidden'}>${feld('a-lmin', 'Davon Laufen', W(e.laufmin ?? (u && u.k === 'koppel' ? u.x.lauf : null)), { e: 'min', dez: 1 })}</div></div>`;
  const mehr = `<details class="karte" ${e.puls || e.pmax ? 'open' : ''}><summary class="textknopf">Name und Puls</summary><div class="stapel" style="margin-top:8px">${o.live ? '' : feld('a-n', 'Name', e.n, { typ: 'text', max: 60 })}<div class="zwei-felder">${feld('a-puls', 'Puls im Schnitt', e.puls, { e: 'bpm' })}${feld('a-pmax', 'Höchster Puls', e.pmax, { e: 'bpm' })}</div></div></details>`;
  const gefuehl = `<div class="karte stapel">${F.belastung('a-rpe', e.rpe, 'Wie anstrengend war es?')}${vor && !e.rpe ? `<p class="klein leise">Dein Puls spricht für etwa ${vor} von 10. Es zählt, wie es sich für dich angefühlt hat.</p>` : ''}${regler('a-schmerz', 'Schmerz', e.schmerz ?? 0, { texte: 'schmerz', skala: ['Keiner', 'Extrem'], farbe: 'var(--rot)' })}<div id="a-kk" ${e.schmerz > 0 ? '' : 'hidden'}>${F.kkZeile(e.kk, 'aktKoerper')}</div><p class="hinweis rot" id="a-warn" ${(e.schmerz || 0) >= 3 ? '' : 'hidden'}>${ic('achtung')}<span>Ab 3 von 10 hörst du für heute besser auf. Sag deinem Trainer Bescheid.</span></p><label class="feld"><span>Notiz</span><textarea id="a-notiz" maxlength="1000" placeholder="Strecke, Wetter, wie es lief">${esc(e.notiz || '')}</textarea></label></div>`;
  const b = F.blatt(`${kopf(o.titel || (o.neu ? 'Aktivität eintragen' : 'Aktivität ändern'), o.titel ? esc(e.n) : F.dlang(e.d))}${o.neu ? auswahl(S, e, u, e.d) : ''}${o.live ? test + gefuehl + wo + mehr : wo + test + gefuehl + mehr}
<div class="fuss"><button type="button" class="taste" data-a="aktivfertig">Speichern</button></div>`, { name: 'aktiv', daten: { e, u, neu: o.neu, fertig: o.fertig, frei: o.frei } });
  const zeig = F.belastungAn(b, 'a-rpe', () => F.zahl($('#a-min', b).value) || 0), min = $('#a-min', b), dau = v => $$('[data-gruppe=adauer] .wahl', b).forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.x === v)));
  min.addEventListener('input', () => { min.dataset.selbst = 1; dau(F.zahl(min.value)); zeig(); }); b.daten.kk = F.kkSauber(e.kk); $('#a-schmerz', b).addEventListener('input', x => { const v = +x.target.value; $('#a-warn', b).hidden = v < 3; $('#a-kk', b).hidden = !v; if (!b.daten.still) { b.daten.kk = F.kkRegler(b.daten.kk, v); $('#a-kk', b).innerHTML = F.kkZeile(b.daten.kk, 'aktKoerper'); } }); const dt = $('#a-d', b); if (dt) dt.addEventListener('change', () => F.akt.aktTag(dt, dt.value));
  b.addEventListener('gewaehlt', x => {
    if (x.detail === 'adauer') { const v = gew(b, 'adauer'); if (v) { min.value = v; min.dataset.selbst = 1; const f = min.closest('.feld'); f.classList.remove('falsch'); $('.fehler', f) && $('.fehler', f).remove(); } zeig(); return; } if (x.detail !== 'art') return;
    const k = gew(b, 'art'), X = k === 'plan' ? { a: u.art, n: u.n, m: u.min, p: u.k } : finde(k) || finde('eigen'), n = $('#a-n', b); $('#a-kmf', b).hidden = OHNEKM.includes(X.a); $('#a-km', b).closest('.mit').querySelector('em').textContent = einh(X.a); $('#a-lf', b).hidden = X.p !== 'koppel'; $('#a-km', b).closest('.feld').firstElementChild.textContent = X.p === 'koppel' ? 'Strecke Rad' : 'Strecke';
    if (!n.value.trim() || F.namen().includes(n.value.trim())) n.value = k === 'eigen' ? '' : X.n; if (k === 'eigen') { n.closest('details').open = true; } if (!min.dataset.selbst) { min.value = X.m; dau(X.m); zeig(); }
    const st = $('#a-statt', b); if (st) { st.hidden = k === 'plan' || !F.ARTEN[X.a].plan || !u.zaehlt; $('.schalter', st).setAttribute('aria-checked', String(X.a === u.art)); }
  });
  return b;
};
auf.nachtragen = (d = F.heute(), frei) => {
  const S = A.S, u = frei ? null : F.einheit(S, d), x = F.erledigt(S, d), nimm = u && u.zaehlt && !x.fertig ? u : u && u.k === 'gehen' && !x.fertig ? u : null, T = nimm ? null : F.termineAm(S, d).find(t => t.a && !F.terminDa(S, d, t)), X = T ? finde(T.art) || finde('hockey') : finde('hockey');
  auf.aktivForm({ id: F.id(), d, art: nimm ? nimm.art : 'hockey', k: nimm ? nimm.k : undefined, n: nimm ? nimm.n : 'Hockeytraining', min: nimm ? nimm.min : T ? T.min : X.m, soll: nimm ? nimm.min : undefined, stufe: nimm && nimm.x ? nimm.x.stufe : undefined, laufmin: nimm && nimm.k === 'koppel' ? nimm.x.lauf : undefined, ampel: F.ampel(S, d).f || undefined, quelle: 'hand' }, { neu: true, u: nimm, frei });
};
F.akt.aktivfertig = el => {
  const r = el.closest('.blatt'), D = r.daten, e = { ...D.e }; let falsch = false; const n = (id, von, bis, name) => { const v = zahlfeld(r, id, von, bis, name); if (Number.isNaN(v)) falsch = true; return v; };
  if (D.neu) { const k = gew(r, 'art'), X = finde(k), st = $('#a-statt', r); if (X) { delete e.k; delete e.soll; delete e.stufe; delete e.laufmin; e.art = X.a; e.was = X.k; if (X.p) e.k = X.p; if (st && !st.hidden && $('.schalter', st).getAttribute('aria-checked') !== 'true') e.extra = 1; else delete e.extra; } }
  const m = n('a-min', 1, 900, 'Die Dauer'); if (m === null) { const f = $('#a-min', r).closest('.feld'); f.classList.add('falsch'); f.insertAdjacentHTML('beforeend', '<span class="fehler">Bitte trag die Dauer ein.</span>'); falsch = true; }
  const schw = e.art === 'schwimmen', km = $('#a-kmf', r).hidden ? null : n('a-km', schw ? 10 : .1, schw ? 20000 : 400, 'Die Strecke'), pu = n('a-puls', 40, 230, 'Der Puls'), px = n('a-pmax', 40, 240, 'Der Puls'), te = $('#a-test', r) ? n('a-test', 1, 30, 'Die Strecke') : e.test, lm = $('#a-lf', r).hidden ? null : n('a-lmin', 1, 300, 'Die Laufzeit');
  if (falsch) { const f = $('.falsch', r); f.closest('details') && (f.closest('details').open = true); f.scrollIntoView({ block: 'center' }); $('input', f).focus(); return; }
  Object.assign(e, { n: ($('#a-n', r) ? $('#a-n', r).value.trim() : e.n) || F.ARTEN[e.art].n, min: m, km: km ? (schw ? km / 1000 : km) : null, puls: pu, pmax: px, test: te || null, laufmin: lm ? Math.min(lm, m) : null, rpe: reg(r, 'a-rpe'), schmerz: reg(r, 'a-schmerz') ?? 0, kk: Object.keys(D.kk || {}).length ? F.kkSauber(D.kk) : null, notiz: $('#a-notiz', r).value.trim() || null, z: F.jetzt() });
  Object.keys(e).forEach(k => { if (e[k] === null || e[k] === undefined) delete e[k]; }); if (!e.extra && F.TYP[e.k]) F.festhalten(A.S, e.d); A.S.einheiten[e.id] = e; F.sichern(); F.zu(); F.neu(); D.fertig ? D.fertig(e) : F.meldung(D.neu ? 'Aktivität gespeichert' : 'Änderung gespeichert');
};
})();
