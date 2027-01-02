/* Seite für den Trainer: je Sportlerin eine eigene Karte mit offenen Entscheidungen und Hinweisen. Kein Vergleich untereinander. */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $, wahl, gew } = F.form, { titel, ampelchip } = F.teile, { kopf, oben } = F.kopfzeilen;
/* Quellen: freigegebene Trainer-Codes und Profile auf diesem Gerät */
const daten = {}; let laeuft = false;
const quellen = () => { const P = F.geraet.profile().filter(p => p.id !== 'beispiel'), c = F.geraet.js('form.trainer', []); return [...c.map(x => ({ id: 'c' + F.codeNorm(x.code).slice(-8), code: x.code, name: x.name })), ...(c.length || P.length > 1 ? P : []).map(p => ({ id: 'p' + p.id, pid: p.id, name: p.name }))]; };
const quelle = id => quellen().find(q => q.id === id);
const lade = async q => {
  if (q.pid) { const S = q.pid === A.pid && !A.nur ? A.S : F.geraet.laden(q.pid); return S ? { S, stand: '' } : null; }
  const o = await F.vomNetz(q.code), r = await F.rueckLesen(q.code).catch(() => null), S = F.heil(o); return { S: r ? F.rueckEin(S, r) : S, stand: o.erstellt };
};
/* Entscheidungen, die auf den Trainer warten */
const offen = S => {
  const d = F.heute(), L = F.steigerungen(S).map(g => ({ art: 'kg', g })); if (!Object.values(S.einheiten).some(e => !e.weg && e.k === 'laufstufe')) return L; const st = S.steig || {};
  const l = F.laufstufe(S, d), s = st.lauf; if (l.neu && !(s && s.ok === l.i)) L.push({ art: 'stufe', i: l.i }); else if (l.halt && s && s.halt !== undefined) L.push({ art: 'halt', i: s.halt }); return L;
};
const naechste = S => { for (let i = 0; i < 8; i++) { const d = F.plus(F.heute(), i), u = F.einheit(S, d); if (u && u.k !== 'ruhe' && !(i === 0 && F.erledigt(S, d).fertig)) return { d, u }; } return null; };
const entscheid = (q, S, o) => {
  const kn = (a, x, t, ja) => `<button type="button" class="wahl${ja ? ' ja' : ''}" data-a="${a}" data-x="${x}" data-y="${q.id}">${t}</button>`;
  if (o.art === 'kg') return F.gewichtZeile(S, o.g, q.id);
  if (o.art === 'stufe') return `<div class="zeile entscheid"><span class="haupt"><b>Nächste Laufstufe</b><small>Zwei ruhige Läufe. Weiter mit ${F.stufeText(o.i)}</small></span><span class="reihe" style="gap:6px">${kn('trStufe', 'halt' + (o.i - 1), 'Noch nicht')}${kn('trStufe', 'ok' + o.i, 'Passt', 1)}</span></div>`;
  return `<div class="zeile entscheid"><span class="haupt"><b>Laufstufe angehalten</b><small>Sie bleibt bei ${F.stufeText(o.i)}</small></span>${kn('trStufe', 'los', 'Weitergehen', 1)}</div>`;
};
/* Pause, Wiedereinstieg oder ausgelassen: eine Zeile */
const lage = (S, d) => { const p = F.pauseAm(S, d), s = F.stufeAm(S, d), t = (S.tausch || {})[d]; if (p) return `<p class="hinweis">${ic('ruhe')}<span><b>${F.PAUSEN[p.art].n}</b>, ${p.bis ? 'bis ' + F.dmittel(p.bis) : 'seit ' + F.dmittel(p.von)}${p.voll ? '. Der Plan setzt aus.' : '. Der Plan ist kleiner.'}</span></p>`; if (s) return `<p class="hinweis">${ic('verlauf')}<span>Nach der Pause, Schritt ${s.i + 1} von ${s.alle}: ${esc(s.t)}</span></p>`; return (F.einheit(S, d) || {}).frei === 'nicht' && !(t && t.tr) ? '<p class="klein leise">Heute hat sie das Training ausgelassen.</p>' : ''; };
const karte = q => {
  const D = daten[q.id], bild = `<span class="avatar">${esc((q.name || '?')[0].toUpperCase())}</span>`; if (!D) return `<section class="karte"><div class="reihe">${bild}<div class="waechst"><h2>${esc(q.name)}</h2><p class="klein leise">Wird geladen …</p></div></div></section>`;
  if (D.fehler) return `<section class="karte stapel"><div class="reihe">${bild}<div class="waechst"><h2>${esc(q.name)}</h2><p class="klein leise">${esc(D.fehler)}</p></div></div><button type="button" class="taste ruhig schmal" data-a="trNeu" style="justify-self:start">Noch einmal versuchen</button></section>`;
  const S = D.S, d = F.heute(), t = S.tage[d] || {}, a = F.ampel(S, d), W = F.woche(S, F.montag(d)), n = naechste(S), L = offen(S), K = Object.entries(S.komm || {}).filter(([, k]) => !k.weg && k.d >= d).sort((x, y) => x[1].d < y[1].d ? -1 : 1), let1 = Object.keys(S.tage).filter(x => S.tage[x].check).sort().pop();
  return `<section class="karte stapel"><div class="reihe">${bild}<div class="waechst"><h2>${esc(S.profil.name || q.name)}</h2><p class="klein leise">${t.check ? 'Check-in ' + F.hm(t.check) + ' Uhr' : let1 ? 'Letzter Check-in am ' + F.dkurz(let1) : 'Noch kein Check-in'}</p></div>${ampelchip(a.f)}</div>
${a.g.length ? `<p class="klein leise">${esc(a.g.map(g => g.p && !q.pid ? 'Heute leichter' : g.t).join(', '))}</p>` : ''}<div class="stapel eng"><div class="reihe weit klein"><span>Diese Woche</span><b>${z(W.ist.n)} von ${z(W.soll.n)} Einheiten, ${F.dauer(W.ist.min)}</b></div><div class="fort"><i class="verlauf" style="width:${W.soll.n ? Math.min(100, W.ist.n / W.soll.n * 100) : 0}%"></i></div></div>
${L.length ? `<div><h3 style="margin-bottom:2px">Deine Entscheidung</h3><div class="liste">${L.map(o => entscheid(q, S, o)).join('')}</div></div>` : ''}
${lage(S, d)}${n ? `<div class="liste"><div class="zeile" style="min-height:0"><span class="rund flach">${ic(n.u.art, 'k')}</span><span class="haupt"><b>${esc(n.u.n)}</b><small>${[n.d === d ? 'Heute' : F.dlang(n.d), n.u.minT + ' min', F.vorgabe(S, n.u)].filter(Boolean).join(', ')}</small></span></div></div>` : ''}
${K.map(([id, k]) => `<div class="hinweis akzent"><span class="waechst"><b>${F.dkurz(k.d)}:</b> ${esc(k.t)}</span><button type="button" data-a="trKommWeg" data-x="${esc(id)}" data-y="${q.id}" aria-label="Hinweis löschen" style="min-width:36px;min-height:36px;display:grid;place-items:center">${ic('weg', 'k')}</button></div>`).join('')}
<button type="button" class="taste zweit" data-a="trPlan" data-x="${q.id}">${ic('plan', 'k')}Plan ändern</button><div class="reihe" style="gap:8px"><button type="button" class="taste ruhig schmal waechst" data-a="trKomm" data-x="${q.id}">Hinweis</button><button type="button" class="taste ruhig schmal waechst" data-a="trAnsehen" data-x="${q.id}">Ansehen</button></div>${q.code ? `<div class="reihe weit"><span class="mini leise">${D.stand ? 'Stand ' + (F.iso(new Date(D.stand)) === d ? 'heute' : F.dkurz(F.iso(new Date(D.stand)))) + ' um ' + F.hm(D.stand) : ''}</span><button type="button" class="textknopf mini" data-a="trWeg" data-x="${q.id}" style="min-height:36px">Entfernen</button></div>` : ''}</section>`;
};
const seite = () => F.ebene(`${oben('Trainer', `<button type="button" class="rund" data-a="trNeu" aria-label="Neu laden">${ic('tausch')}</button>`)}<p class="leise" style="padding:0 4px">Offene Entscheidungen und Hinweise. Jede Karte steht für sich.</p><section class="karte" style="padding:6px 16px"><button type="button" class="zeile" data-a="trBericht"><span class="rund flach">${ic('logbuch', 'k')}</span><span class="haupt"><b>Wochenbericht</b><small>${F.vonBis(F.berichtswoche(), F.plus(F.berichtswoche(), 6))}</small></span>${ic('weiter', 'k leise')}</button></section>${quellen().map(karte).join('')}<button type="button" class="taste zweit" data-a="code" data-x="T">${ic('plus', 'k')}Trainer-Code eingeben</button><p class="klein leise mitte">Deine Antworten gehen verschlüsselt zu ihr und erscheinen beim nächsten Abgleich in ihrer App.</p>`, { name: 'trainer', wieder: () => seite() });
const holen = async () => { if (laeuft) return; laeuft = true; await Promise.all(quellen().map(async q => { try { const D = await lade(q); if (D) daten[q.id] = D; } catch (e) { if (!daten[q.id] || !daten[q.id].S) daten[q.id] = { fehler: e.message || 'Kein Netz' }; } })); laeuft = false; if (F.oben('trainer') || F.oben('trbericht')) F.neu(); };
F.akt.trainerliste = () => { if (F.oben() && !F.oben('einst')) F.zu(true); if (!quellen().length) return F.akt.code(null, 'T'); seite(); holen(); };
F.akt.trNeu = () => { quellen().forEach(q => { if (daten[q.id] && daten[q.id].fehler) delete daten[q.id]; }); F.neu(); holen(); };
F.akt.trWeg = (el, id) => { const q = quelle(id); F.geraet.leg('form.trainer', JSON.stringify(F.geraet.js('form.trainer', []).filter(x => x.code !== q.code))); delete daten[id]; if (quellen().length) F.neu(); else F.zu(); F.meldung(q.name + ' ist aus deiner Liste entfernt'); };
F.akt.trAnsehen = async (el, id) => { const q = quelle(id); if (q.pid) return F.wechsle(q.pid); el.disabled = true; try { F.zeigeTrainer(await F.vomNetz(q.code), q.code); } catch (e) { el.disabled = false; F.meldung(e.message); } };

/* ---------- Antworten: entweder ins Profil auf diesem Gerät oder verschlüsselt ins Netz ---------- */
const schreib = async (q, neu) => {
  const t = F.jetzt(), voll = {}; ['komm', 'steig', 'termine', 'tausch', 'pausen', 'stufen', 'schlenz'].forEach(k => { voll[k] = {}; Object.entries(neu[k] || {}).forEach(([i, x]) => { voll[k][i] = { ...x, z: t, ...(k === 'komm' || k === 'steig' ? {} : { tr: 1 }) }; }); });
  if (q.pid) { const S = q.pid === A.pid && !A.nur ? A.S : F.geraet.laden(q.pid); Object.assign(S, F.rueckEin(S, F.rueckSauber(voll))); F.planMerken(S); if (S === A.S) F.sichern(); else F.geraet.sichern(q.pid, S); daten[q.id] = { S, stand: '' }; }
  else {
    /* sofort zeigen, und zurück, wenn es nicht ankommt; auch in der offenen Trainer-Ansicht */
    const D = daten[q.id], alt = D && D.S, hier = A.nur && A.tcode && F.codeNorm(A.tcode) === F.codeNorm(q.code), alt2 = hier && { ...A.S }, neuS = S => F.rueckEin(S, F.rueckSauber(voll)); if (D) D.S = neuS(D.S); if (hier) Object.assign(A.S, neuS(A.S)); F.neu();
    try { await F.rueckSchreiben(q.code, voll); F.klingelBald(q.code); } catch (e) { if (D) D.S = alt; if (hier && A.nur) Object.assign(A.S, alt2); F.neu(); throw e; }
  } F.neu();
};
/* für die Seiten in steuern.js: Stand einer Sportlerin und der Weg, ihr etwas zu schicken */
F.trainerStand = id => daten[id] && daten[id].S; F.trainerNamen = () => quellen().filter(q => daten[q.id] && daten[q.id].S).map(q => [q.id, daten[q.id].S.profil.name || q.name]); F.trainerListe = () => quellen().map(q => [q.id, (daten[q.id] && daten[q.id].S && daten[q.id].S.profil.name) || q.name || 'Ohne Namen']); F.trainerFehler = id => daten[id] && daten[id].fehler; F.trainerEntscheide = id => { const S = F.trainerStand(id); return S ? offen(S).map(o => entscheid(quelle(id), S, o)).join('') : ''; }; F.trainerLaden = () => holen();
F.trainerSchreibt = (id, neu, text) => los(quelle(id), neu, text);
F.trainerHolen = async id => { const q = quelle(id), D = q && await lade(q); if (D) daten[id] = D; }; F.trainerId = code => { const q = quellen().find(x => x.code && F.codeNorm(x.code) === F.codeNorm(code)); return q ? q.id : ''; };
const los = async (q, neu, text) => { try { await schreib(q, neu); if (text) F.meldung(text); return true; } catch (e) { F.meldung(e.message || 'Das ging gerade nicht'); return false; } };
F.trainerAntwort = (id, k, ja) => { const q = quelle(id), S = daten[id].S, g = F.steigerungen(S).find(x => x.k === k); if (g) los(q, { steig: { [k]: { von: g.von, auf: g.auf, ja, d: g.d } } }, ja ? 'Freigegeben' : 'Bleibt, wie es ist'); };
F.akt.trStufe = (el, x) => { const n = +x.replace(/\D/g, ''); los(quelle(el.dataset.y), { steig: { lauf: x === 'los' ? { weg: 1 } : x.startsWith('halt') ? { halt: n } : { ok: n } } }, x.startsWith('halt') ? 'Sie bleibt auf dieser Stufe' : 'Freigegeben'); };

/* ---------- Hinweis zu einer Einheit ---------- */
const hinweisBlatt = (S, ziel, d0) => {
  const T = Array.from({ length: 8 }, (_, i) => F.plus(F.heute(), i)).map(d => [d, F.einheit(S, d)]).filter(([d, u]) => u && u.k !== 'ruhe' && !F.erledigt(S, d).fertig).slice(0, 5);
  F.blatt(`${kopf('Hinweis schreiben')}<div class="karte stapel"><p class="feldname">Zu welcher Einheit?</p>${wahl('ktag', T.map(([d, u]) => [d, (d === F.heute() ? 'Heute' : F.WK[F.wt(d)]) + ': ' + u.n]), d0 || (T[0] || [])[0], { n: 'Einheit' })}<label class="feld"><span>Dein Hinweis</span><textarea id="k-t" maxlength="240" rows="3" placeholder="Zum Beispiel: Heute ganz locker, Fersen am Boden."></textarea></label></div><button type="button" class="taste" data-a="trKommLos" data-x="${ziel}">Senden</button>`, { name: 'formular' });
};
F.akt.trKomm = (el, id) => hinweisBlatt(daten[id].S, id);
F.akt.trKommLos = (el, id) => { const r = el.closest('.blatt'), d = gew(r, 'ktag'), t = $('#k-t', r).value.trim(); if (!d) { F.meldung('Wähl zuerst eine Einheit'); return; } if (!t) { $('#k-t', r).focus(); return; } const neu = { komm: { [F.id()]: { d, t } } }; F.zu(true); if (id === 'ansicht') { const S = A.S; F.rueckSchreiben(A.tcode, { komm: Object.fromEntries(Object.entries(neu.komm).map(([k, v]) => [k, { ...v, z: F.jetzt() }])) }).then(g => { if (A.S === S) { Object.assign(S, F.rueckEin(S, g)); F.neu(); } F.meldung('Hinweis gesendet'); }).catch(e => F.meldung(e.message)); return; } los(quelle(id), neu, 'Hinweis gesendet'); };
F.akt.trKommWeg = (el, id) => los(quelle(el.dataset.y), { komm: { [id]: { weg: 1 } } }, 'Hinweis gelöscht');
/* in der Trainer-Ansicht direkt an der Einheit */
F.trainerTag = (S, d) => A.tcode ? `<div class="reihe" style="gap:8px">${F.trainerId(A.tcode) ? `<button type="button" class="taste zweit waechst" data-a="trTagHier" data-x="${d}">Ändern</button>` : ''}<button type="button" class="taste zweit waechst" data-a="trHier" data-x="${d}">${ic('stift', 'k')}Hinweis</button></div>` : '';
F.akt.trHier = (el, d) => hinweisBlatt(A.S, 'ansicht', d);
})();
