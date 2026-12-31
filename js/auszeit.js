/* Pause eintragen, der Weg zurück als Zeitleiste und die Karten auf der Startseite. Gerechnet wird in pause.js */
(() => {
'use strict';
const F = globalThis.F, { ic, esc } = F, A = F.A, { $, wahl, gew, schalter } = F.form, { titel } = F.teile, { kopf, oben } = F.kopfzeilen;
const tage = n => n + (n === 1 ? ' Tag' : ' Tage');

/* ---------- Zeitleiste ---------- */
const wann = x => x.tag ? (x.tagBis && x.tagBis > x.tag ? 'Tag ' + x.tag + ' bis ' + x.tagBis : x.tagBis ? x.tag + '. Tag' : 'Ab dem ' + x.tag + '. Tag') : '';
F.wegLeiste = (S, p, o = {}) => {
  const L = F.wegZurueck(S, p).filter(x => !(o.ohnePause && x.pause)), h = F.heute(), offen = !p.bis && !o.datum;
  return `<div class="zeitplan">${L.map(x => { const jetzt = !offen && x.von <= h && (!x.bis || h <= x.bis), vorbei = !offen && x.bis && x.bis < h; return `<div class="zeitpunkt${jetzt ? ' jetzt' : vorbei ? ' vorbei' : ''}"><i aria-hidden="true"></i><div class="waechst"><small>${x.pause && offen ? 'Seit ' + F.dmittel(x.von) : offen && x.tag ? wann(x) : F.vonBis(x.von, x.bis)}</small><b>${esc(x.t)}</b>${x.x ? `<p>${esc(x.x)}</p>` : ''}</div></div>`; }).join('')}</div>`;
};
/* wie lange schon, wie lange noch */
F.pausenStand = (S, d, p = F.pauseAm(S, d)) => {
  if (!p) return ''; const n = F.abstand(p.von, d) + 1, r = p.bis ? F.abstand(d, p.bis) : null;
  return r === null ? (n < 2 ? 'Seit heute' : 'Seit ' + tage(n).replace('Tage', 'Tagen')) : r === 0 ? 'Heute ist der letzte Tag' : `Bis ${F.dlang(p.bis)}`;
};
F.pausenKurz = S => { const h = F.heute(), L = F.pausenListe(S).filter(p => !p.bis || p.bis >= h), p = L[0]; return p ? F.PAUSEN[p.art].n + ', ' + (p.bis ? F.vonBis(p.von, p.bis) : 'seit ' + F.dmittel(p.von)) : 'Krank, Urlaub, Skikurs oder Prüfungen'; };

/* ---------- Eintragen und ändern ----------
   o.id = vorhandene Pause, o.art = Vorschlag. o.fuer und o.sende setzt die Seite des Trainers. */
let K = null;
const spanne = (art, h) => art === 'urlaub' ? [F.plus(h, 1), F.plus(h, 7)] : art === 'ski' ? [F.plus(F.montag(h), 7), F.plus(F.montag(h), 12)] : art === 'schule' ? [h, F.plus(h, 13)] : [h, F.plus(h, 3)];
F.pausenBlatt = (S, o = {}) => {
  K = { S, ...o, selbst: !!o.id }; const p = o.id ? (S.pausen || {})[o.id] : null, h = F.heute(), art = p ? p.art : o.art || null, [v, e] = p ? [p.von, p.bis || F.plus(p.von > h ? p.von : h, 3)] : spanne(art, h), off = p ? !p.bis : !art || !!F.PAUSEN[art].offen, sie = !!o.sende;
  const b = F.blatt(`${kopf(p ? 'Pause ändern' : 'Pause eintragen')}${o.fuer || ''}
<div class="karte stapel"><h2>Warum?</h2>${wahl('part', Object.entries(F.PAUSEN).map(([k, P]) => [k, P.n]), art, { n: 'Grund' })}</div>
<div class="karte stapel"><h2>Wann?</h2><div class="zwei-felder"><label class="feld"><span>Erster Tag</span><input type="date" id="p-von" value="${v}"></label><label class="feld" id="p-bisf"><span>Letzter Tag</span><input type="date" id="p-bis" value="${e}"></label></div><div id="p-off">${schalter('um', 'Ende noch offen', sie ? 'Sie tippt auf „Wieder fit“, sobald es geht' : 'Tipp auf „Wieder fit“, sobald es geht', off)}</div></div>
<div class="karte" id="p-weg" aria-live="polite" hidden></div>
<div class="fuss"><button type="button" class="taste" data-a="pauseFertig">Speichern</button>${p ? '<button type="button" class="taste gefahr" data-a="auszeitWeg">Löschen</button>' : ''}</div>`, { name: 'formular' });
  const zeig = () => {
    const a = gew(b, 'part'), P = F.PAUSEN[a], sw = $('#p-off .schalter', b), offen = !!(P && P.offen) && sw.getAttribute('aria-checked') === 'true'; $('#p-off', b).hidden = !(P && P.offen); $('#p-bisf', b).hidden = offen;
    const von = $('#p-von', b).value, bis = $('#p-bis', b).value, w = $('#p-weg', b), gut = P && F.gueltig(von) && (offen || (F.gueltig(bis) && bis >= von)); w.hidden = !gut; if (gut) w.innerHTML = titel(P.voll ? 'So geht es danach weiter' : 'Das ändert sich') + F.wegLeiste(S, { id: o.id, art: a, von, bis: offen ? '' : bis }, { ohnePause: 1 }) + (offen ? '<p class="klein leise">Je länger die Pause, desto kleiner die Schritte.</p>' : '');
  };
  b.addEventListener('gewaehlt', x => { if (x.detail !== 'part') return; if (!K.selbst) { const [a, z] = spanne(gew(b, 'part'), h); $('#p-von', b).value = a; $('#p-bis', b).value = z; } zeig(); });
  ['#p-von', '#p-bis'].forEach(s => $(s, b).addEventListener('change', () => { K.selbst = true; zeig(); })); $('#p-off', b).addEventListener('click', () => setTimeout(zeig)); zeig();
};
const lesen = r => {
  const art = gew(r, 'part'), P = F.PAUSEN[art], von = $('#p-von', r).value, bis = $('#p-bis', r).value, offen = !!(P && P.offen) && $('#p-off .schalter', r).getAttribute('aria-checked') === 'true';
  if (!P) return F.meldung('Wähl zuerst einen Grund'), null; if (!F.gueltig(von) || (!offen && !F.gueltig(bis))) return F.meldung('Bitte trag beide Tage ein'), null; if (!offen && bis < von) return F.meldung('Der letzte Tag liegt vor dem ersten'), null;
  if (F.abstand(von, F.heute()) > 365 || (!offen && F.abstand(von, bis) > 365)) return F.meldung('Höchstens ein Jahr'), null; if (offen && von > F.heute()) return F.meldung('Ohne Ende geht nur, wenn die Pause schon begonnen hat'), null;
  return { art, von, bis: offen ? '' : bis };
};
/* speichern mit Rückweg */
const mit = (f, text) => { const S = A.S, alt = JSON.stringify(S.pausen || {}), id = f(S); F.planMerken(S); F.sichern(); F.neuAlles(); F.meldung(text, 'Zurück', () => { const v = JSON.parse(alt), z = F.jetzt(); Object.keys(S.pausen).forEach(k => { if (JSON.stringify(v[k]) !== JSON.stringify(S.pausen[k])) S.pausen[k] = v[k] ? { ...v[k], z } : { weg: 1, z }; }); F.planMerken(S); F.sichern(); F.neuAlles(); }); return id; };
F.akt.pauseForm = (el, id) => F.pausenBlatt(A.S, { id: id || '', art: el.dataset.y || '' });
F.akt.pauseFertig = el => {
  const r = el.closest('.blatt'), p = lesen(r); if (!p) return; const k = K; if (k.sende) return k.sende(k.id || F.id(), p, r);
  F.zu(); mit(S => { const id = k.id || F.id(); F.pauseSetzen(S, id, p); return id; }, p.von <= F.heute() && F.PAUSEN[p.art].offen ? 'Gute Besserung, der Plan wartet' : F.PAUSEN[p.art].voll ? 'Eingetragen, der Plan wartet' : 'Eingetragen, der Plan wird kleiner');
};
F.akt.auszeitWeg = el => { const k = K; if (k.sende) return k.sende(k.id, null, el.closest('.blatt')); F.zu(); mit(S => { S.pausen[k.id] = { weg: 1, z: F.jetzt() }; }, 'Pause gelöscht'); };

/* ---------- Seite: alle Pausen ---------- */
F.akt.pausen = () => {
  const S = A.S, h = F.heute(), L = F.pausenListe(S).reverse(), nun = L.filter(p => !p.bis || p.bis >= h), war = L.filter(p => p.bis && p.bis < h).slice(0, 12), z = p => `<button type="button" class="zeile" data-a="pauseForm" data-x="${esc(p.id)}"><span class="rund flach">${ic('ruhe', 'k')}</span><span class="haupt"><b>${F.PAUSEN[p.art].n}</b><small>${p.bis ? F.vonBis(p.von, p.bis) + ', ' + tage(F.pausenTage(p)) : 'Seit ' + F.dmittel(p.von)}</small></span>${ic('weiter', 'k leise')}</button>`;
  F.ebene(`${oben('Pause')}<p class="leise" style="padding:0 4px">Krank, verletzt, im Urlaub oder mitten in Prüfungen? Trag es ein. Der Plan wartet und bringt dich danach in Schritten zurück. Nachholen musst du nichts.</p><button type="button" class="taste" data-a="pauseForm">${ic('plus', 'k')}Pause eintragen</button>${nun.length ? `<section class="karte"><div class="liste">${nun.map(z).join('')}</div></section>` : ''}${war.length ? `<section class="karte">${titel('Schon vorbei')}<div class="liste">${war.map(z).join('')}</div></section>` : ''}<button type="button" class="textknopf" data-a="warum" style="justify-self:center">Warum in Schritten?</button>`, { name: 'pausen', wieder: () => F.akt.pausen() });
};

/* ---------- Wieder fit ---------- */
const FRAGE = { krank: 'Warte, bis du einen ganzen Tag ohne Fieber bist und dich im Alltag wieder normal fühlst.', verletzt: 'Hat dein Physiotherapeut oder dein Arzt zugestimmt? Dann geht es in Schritten los.', urlaub: 'Dann geht es früher weiter.', ski: 'Dann geht es früher weiter.' };
F.akt.wiederFit = (el, id) => {
  const S = A.S, p = (S.pausen || {})[id], h = F.heute(); if (!p) return; const g = F.plus(h, -1);
  F.blatt(`${kopf(F.PAUSEN[p.art].offen ? 'Wieder fit?' : 'Schon zurück?')}<p>${FRAGE[p.art] || ''}</p>${p.von <= g ? `<div class="karte">${titel('So geht es weiter')}${F.wegLeiste(S, { ...p, id, bis: g }, { ohnePause: 1, datum: 1 })}</div>` : ''}<button type="button" class="taste" data-a="fitAb" data-x="${esc(id)}" data-y="heute">Ab heute</button><button type="button" class="taste zweit" data-a="fitAb" data-x="${esc(id)}" data-y="morgen">Ab morgen</button>`);
};
F.akt.fitAb = (el, id) => { const m = el.dataset.y === 'morgen'; F.zu(); mit(S => { if (m) S.pausen[id] = { ...S.pausen[id], bis: F.heute(), z: F.jetzt() }; else F.pauseBeenden(S, id); }, m ? 'Morgen geht es weiter' : 'Schön, dass du wieder da bist'); };
F.akt.nochNicht = () => { while (F.oben() && F.oben().o.name === 'weg') F.zu(true); mit(S => F.pauseWeiter(S), 'Der Plan wartet wieder. Gute Besserung!'); };
F.akt.probeGut = (el, id) => mit(S => { S.pausen[id] = { ...S.pausen[id], ok: 1, z: F.jetzt() }; }, 'Schön. Morgen geht es weiter.');
F.akt.wegAnsehen = () => {
  const S = A.S, p = F.letztePause(S); if (!p) return; const r = F.rueckkehr(S, F.plus(F.pausenEnde(p), 1)), q = r ? { ...p, art: r.art, von: F.plus(r.start, -r.tage) } : p;
  F.blatt(`${kopf('Zurück nach der Pause')}<div class="karte">${F.wegLeiste(S, q)}</div>${A.nur ? '' : `<button type="button" class="taste zweit" data-a="nochNicht">Doch noch nicht fit</button><button type="button" class="textknopf" data-a="warum" style="justify-self:center">Warum in Schritten?</button>`}`, { name: 'weg' });
};

/* ---------- Startseite ---------- */
/* Knöpfe unter dem Bild, solange die Pause läuft */
F.pausenKnoepfe = (S, d) => {
  const p = F.vollePause(S, d); if (!p || A.nur) return ''; const off = F.PAUSEN[p.art].offen, ski = p.art === 'ski';
  return `<button type="button" class="taste${off ? '' : ' zweit'}" data-a="wiederFit" data-x="${esc(p.id)}">${off ? 'Wieder fit' : 'Schon zurück'}</button>${ski ? '<button type="button" class="taste ruhig" data-a="skitag">Skitag eintragen</button>' : ''}<div class="wahlzeile"><button type="button" class="textknopf" data-a="pauseForm" data-x="${esc(p.id)}">Ändern</button><button type="button" class="textknopf" data-a="tausch" data-x="${d}">Trotzdem etwas machen</button></div>`;
};
/* eine Zeile, solange es in Schritten zurückgeht */
F.schrittZeile = (S, d) => {
  const s = F.stufeAm(S, d); if (!s) return ''; if (s.schule) { const p = F.pauseAm(S, d); return `<p class="hinweis">${ic('info')}<span>Prüfungszeit bis ${F.dmittel(p.bis)}: Der Plan ist kleiner. Viel Erfolg!</span></p>`; }
  const t = `<span class="schrittpunkte" aria-hidden="true">${Array.from({ length: s.alle }, (_, i) => `<i class="${i <= s.i ? 'an' : ''}"></i>`).join('')}</span><span class="waechst"><b>Nach der Pause, Schritt ${s.i + 1} von ${s.alle}</b><small>${esc(s.t)}</small></span>`; return A.nur ? `<div class="schrittzeile">${t}</div>` : `<button type="button" class="schrittzeile" data-a="wegAnsehen">${t}${ic('weiter', 'k')}</button>`;
};
/* am Tag nach der Probe: Wie war es? */
F.nachspueren = (S, d) => { const p = F.letztePause(S); if (!p || A.nur) return ''; return p.ok ? `<p class="hinweis gruen">${ic('ok')}<span>Alles gut. Morgen geht es locker weiter.</span></p>` : `<div class="reihe" style="gap:8px"><button type="button" class="taste waechst" data-a="probeGut" data-x="${esc(p.id)}">Alles gut</button><button type="button" class="taste zweit waechst" data-a="nochNicht">Noch nicht</button></div>`; };
F.pausenGruss = (S, d) => { const p = F.pauseAm(S, d); return p ? { krank: 'Gute Besserung!', verletzt: 'Gute Besserung!', urlaub: 'Hab eine schöne freie Zeit!', ski: 'Viel Spaß im Schnee!' }[p.art] || '' : ''; };
F.akt.skitag = () => F.auf.aktivForm({ id: F.id(), d: F.heute(), art: 'sonst', k: 'ski', n: 'Skifahren', min: 180, rpe: 4, schmerz: 0, quelle: 'hand', extra: 1 }, { neu: false, titel: 'Skitag' });
})();
