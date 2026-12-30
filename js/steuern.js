/* Der Trainer steuert mit: andere Einheit, frei, Dauer, leichtere oder schwerere Woche, Termine und Pausen.
   Alles geht verschlüsselt über den Rückweg in trainer.js. Danach kann sie trotzdem selbst wählen. */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $, $$, wahl, gew } = F.form, { titel, sport, min } = F.teile, { kopf, oben } = F.kopfzeilen;
let P = { id: '', mehr: 0 }, T = null;
const stand = () => F.trainerStand(P.id), gilt = (S, d) => { const t = (S.tausch || {})[d]; return t && !t.weg ? t : null; };
/* an eine oder beide schicken; machen(id) baut für jede ihre eigene Änderung */
const senden = async (ids, machen, text) => { const gut = await Promise.all(ids.map(id => F.trainerSchreibt(id, machen(id)))); if (gut.every(Boolean)) F.meldung(text); };

/* ================= Plan der nächsten Wochen ================= */
const wahlText = t => t.tr ? (t.o === 0 ? 'Von dir freigegeben' : 'Von dir geändert') : t.o === 0 ? 'Sie lässt es aus' : t.o === 1 ? '' : t.o === 2 ? 'Sie hat Option 2 gewählt' : 'Sie hat getauscht';
const zeile = (S, d) => {
  const u = F.einheit(S, d), h = F.heute(), E = F.einheitenAm(S, d), e = E.find(F.zaehltE) || E[0], T = F.termineAm(S, d).filter(q => q.a), t = gilt(S, d), K = F.kommentare(S, d).length, fr = u && u.frei && u.frei !== 'nicht', art = e ? e.art : fr && T[0] ? T[0].a : u ? u.art : 'ruhe', n = e ? e.n : fr && T[0] ? T[0].n : u ? u.n : 'Noch kein Plan';
  const sub = e ? F.dauer(e.min) + (e.rpe ? ', Anstrengung ' + e.rpe : '') : !u ? '' : u.k === 'ruhe' ? (fr && T.length ? T.map(q => (q.uhr ? q.uhr + ' Uhr, ' : '') + F.dauer(q.min)).join(' und ') : u.frei === 'pause' ? F.pausenStand(S, d) : u.frei ? '' : 'Erholung') : min(u) + (F.vorgabe(S, u) ? ', ' + F.vorgabe(S, u).replace(/, \d+ s Pause$/, '') : ''), dazu = [T.length && !fr ? T.map(q => q.n).join(', ') : '', t && !e ? wahlText(t) : '', K ? (K > 1 ? K + ' Hinweise' : 'Dein Hinweis') : ''].filter(Boolean).join(', ').replace(', Dein', ', dein');
  const in_ = `<span class="tag">${F.WK[F.wt(d)]}<small>${F.dkurz(d)}</small></span><span class="winzig bild ${sport(art)}">${F.kleinbild(S, null, art, u ? u.k : 'ruhe')}</span><span class="haupt"><b>${esc(n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}${dazu ? `<small class="dazu">${esc(dazu)}</small>` : ''}</span>`;
  return e || !u ? `<div class="zeile${d === h ? ' jetzt' : ''}">${in_}${e ? `<span class="haken" aria-label="erledigt">${ic('ok')}</span>` : ''}</div>` : `<button type="button" class="zeile${d === h ? ' jetzt' : ''}" data-a="trTag" data-x="${d}">${in_}${ic('stift', 'k leise')}</button>`;
};
F.stufenWahl = (S, mo, id) => {
  const w = F.planwoche(S, mo); if (w < 1) return ''; const wi = F.wi(S, w), q = F.wochenstufe(S, mo), an = !q ? 'normal' : q.s; if (['rennen', 'ruhig'].includes(wi.typ)) return `<p class="klein leise">${wi.typ === 'rennen' ? 'Rennwoche: kurz und leicht.' : 'Erholung nach dem Rennen.'}</p>`;
  const auto = !q && wi.typ === 'leicht'; return `<div class="seg" role="group" aria-label="Wie viel?">${Object.entries(F.WSTUFE).map(([k, n]) => `<button type="button" data-a="trStufeW" data-x="${mo}" data-y="${id}" data-s="${k}" aria-pressed="${an === k}">${n}</button>`).join('')}</div>${auto ? `<div class="reihe weit"><p class="klein leise">Hier ist ohnehin eine leichte Woche geplant.</p><button type="button" class="textknopf mini" data-a="trStufeW" data-x="${mo}" data-y="${id}" data-s="voll">Normal trainieren</button></div>` : q && q.s === 'normal' && q.tr ? '<p class="klein leise">Die leichte Woche fällt aus.</p>' : ''}`;
};
const wochenname = (mo, h) => { const n = F.abstand(F.montag(h), mo) / 7; return n === 0 ? 'Diese Woche' : n === 1 ? 'Nächste Woche' : 'Kalenderwoche ' + F.kw(mo); };
const woche = (S, mo) => {
  const h = F.heute(), W = F.woche(S, mo), T = Array.from({ length: 7 }, (_, i) => F.plus(mo, i)).filter(d => d >= h);
  return `<section class="karte">${titel(wochenname(mo, h), `<span class="klein leise nb">${F.dkurz(mo)} bis ${F.dkurz(F.plus(mo, 6))}</span>`)}<div class="stapel eng" style="margin-bottom:8px">${F.stufenWahl(S, mo, P.id)}<p class="klein leise">${W.soll.n} Einheiten, ${F.dauer(W.soll.min)} geplant${W.ist.n ? ', ' + W.ist.n + ' schon gemacht' : ''}</p></div><div class="liste">${T.map(d => zeile(S, d)).join('')}</div></section>`;
};
const termine = S => {
  const h = F.heute(), L = F.terminListe(S), R = F.pausenListe(S).filter(p => !p.bis || p.bis >= h);
  return `<section class="karte">${titel('Termine und Pausen')}${L.length || R.length ? `<div class="liste">${R.map(p => `<button type="button" class="zeile" data-a="trPause" data-x="${esc(p.id)}"><span class="rund flach">${ic('ruhe', 'k')}</span><span class="haupt"><b>${F.PAUSEN[p.art].n}</b><small>${p.bis ? F.vonBis(p.von, p.bis) : 'Seit ' + F.dmittel(p.von)}</small></span>${ic('weiter', 'k leise')}</button>`).join('')}${L.map(([id, t]) => F.terminZeile(id, t, 'trTermin')).join('')}</div>` : '<p class="klein leise">Noch nichts eingetragen.</p>'}<div class="reihe" style="gap:8px;margin-top:12px"><button type="button" class="taste zweit schmal waechst" data-a="trTermin">${ic('plus', 'k')}Termin</button><button type="button" class="taste zweit schmal waechst" data-a="trPause">${ic('plus', 'k')}Pause</button></div></section>`;
};
const planSeite = () => {
  const S = stand(); if (!S) return; const mo = F.montag(F.heute());
  F.ebene(`${oben('Plan ändern')}<p class="leise" style="padding:0 4px">${esc(S.profil.name || 'Ohne Namen')}. Deine Änderung kommt beim nächsten Abgleich in ihrer App an. Sie sieht, dass sie von dir ist, und kann trotzdem selbst wählen.</p>${Array.from({ length: 2 + P.mehr }, (_, i) => woche(S, F.plus(mo, i * 7))).join('')}${P.mehr < 4 ? '<button type="button" class="textknopf" data-a="trMehr" style="justify-self:center">Noch eine Woche zeigen</button>' : ''}${termine(S)}`, { name: 'trplan', wieder: () => planSeite() });
};
F.akt.trPlan = async (el, id) => { P = { id, mehr: 0 }; if (!stand()) { el.disabled = true; try { await F.trainerHolen(id); } catch (e) { F.meldung(e.message || 'Das ging gerade nicht'); } el.disabled = false; if (!stand()) return; } planSeite(); };
/* aus der Trainer-Ansicht heraus direkt am Tag */
F.akt.trTagHier = async (el, d) => { const id = F.trainerId(A.tcode); if (!id) return; P = { id, mehr: 0 }; el.disabled = true; try { if (!stand()) await F.trainerHolen(id); } catch (e) { F.meldung(e.message || 'Das ging gerade nicht'); } el.disabled = false; if (stand()) F.akt.trTag(null, d); };
F.akt.trMehr = () => { P.mehr++; F.neu(); };
F.akt.trStufeW = (el, mo) => {
  const k = el.dataset.s, id = el.dataset.y, S = F.trainerStand(id), q = F.wochenstufe(S, mo), wer = wochenname(mo, F.heute()); if (k === (q ? q.s : 'normal')) return;
  senden([id], () => ({ stufen: { [mo]: k === 'normal' ? { weg: 1 } : { s: k === 'voll' ? 'normal' : k } } }), wer + (k === 'leicht' ? ' wird leichter' : k === 'schwer' ? ' wird schwerer' : ' läuft wie geplant'));
};

/* ================= Ein Tag ================= */
const reihe = () => F.REIHEN[T.k] || T.k === 'rad_int' ? (T.x.r ? 'r' : '') : ['kraft'].includes(F.TYP[T.k].art) || ['ruhe', 'laufstufe', 'aktiv'].includes(T.k) ? '' : 'm';
const einheit = S => F.bau(S, T.k, T.m, T.k === 'laufstufe' ? { stufe: F.laufstufe(S, F.heute()).i } : T.x);
const tagHTML = () => {
  const S = stand(), d = T.d, t = gilt(S, d), frei = T.k === 'ruhe', u = frei ? null : einheit(S), r = frei ? '' : reihe(), T2 = F.termineAm(S, d).filter(q => q.a), pa = F.vollePause(S, d);
  return `${kopf(F.dlang(d))}${T2.length ? `<p class="hinweis">${ic('hockey')}<span>An dem Tag: ${esc(T2.map(q => q.n + (q.uhr ? ' um ' + q.uhr + ' Uhr' : '')).join(', '))}</span></p>` : ''}${pa ? `<p class="hinweis">${ic('ruhe')}<span>${F.PAUSEN[pa.art].n}: Der Plan setzt gerade aus. Eine Einheit von dir gilt trotzdem.</span></p>` : ''}
<div class="karte stapel"><button type="button" class="zeile" data-a="trListe" style="padding:0;min-height:56px"><span class="winzig bild ${sport(frei ? 'ruhe' : u.art)}">${F.kleinbild(S, null, frei ? 'ruhe' : u.art, T.k)}</span><span class="haupt"><b>${frei ? 'Frei' : esc(u.n)}</b><small>${frei ? 'Kein Training an diesem Tag' : esc([min(u), F.vorgabe(S, u)].filter(Boolean).join(', '))}</small></span>${ic('weiter', 'k leise')}</button>
${r ? `<div class="reihe weit"><span class="feldname">${r === 'r' ? 'Umfang' : 'Dauer'}</span><span class="reihe" style="gap:12px"><button type="button" class="rund" data-a="trMin" data-x="-1" aria-label="Weniger">${ic('minus')}</button><b class="nb" style="min-width:64px;text-align:center" aria-live="polite">${r === 'r' ? T.x.r.join(' × ') : T.m + ' min'}</b><button type="button" class="rund" data-a="trMin" data-x="1" aria-label="Mehr">${ic('plus')}</button></span></div>` : ''}
<div class="reihe" style="gap:8px"><button type="button" class="taste zweit schmal waechst" data-a="trListe">Andere Einheit</button>${frei ? '' : '<button type="button" class="taste zweit schmal waechst" data-a="trFrei">Frei geben</button>'}</div></div>
<div class="karte stapel"><label class="feld"><span>Hinweis dazu, wenn du magst</span><textarea id="tt-t" maxlength="240" rows="2" placeholder="Zum Beispiel: Ganz locker, morgen ist Spiel.">${esc(T.text)}</textarea></label></div>
<button type="button" class="taste" data-a="trTagFertig">Schicken</button>${t && (t.tr || t.o === undefined || t.o === 0) ? '<button type="button" class="textknopf" data-a="trTagWeg" style="justify-self:center">Zurück zur Empfehlung der App</button>' : ''}`;
};
const tagBlatt = () => F.blatt(tagHTML(), { name: 'formular', wieder: () => tagBlatt() });
const merkText = () => { const l = F.oben('formular'), t = l && $('#tt-t', l.b); if (t) T.text = t.value; };
F.akt.trTag = (el, d) => { const S = stand(), r = F.roh(S, d); if (!r) return; T = { d, k: r.k, m: r.m, x: { ...r.x }, neu: false, text: '' }; if (T.k === 'ruhe') T.x = {}; tagBlatt(); };
F.akt.trMin = (el, x) => {
  merkText(); const v = +x; if (reihe() === 'r') { const r = [...T.x.r], i = r.length - 1, n = r[i] + v; if (n < 1 || n > 30) return; r[i] = n; const m = F.minuten(T.k, 0, { ...T.x, r }); if (v > 0 && m > 90) return; T.x = { ...T.x, r }; T.m = m; }
  else { const s = T.m < 30 || (T.m === 30 && v < 0) ? (F.TYP[T.k].art === 'laufen' ? 1 : 5) : 5; T.m = F.klemm(v > 0 ? Math.floor(T.m / s) * s + s : Math.ceil(T.m / s) * s - s, 10, 240); } T.neu = true; F.oben().neuwert = true; F.neu();
};
F.akt.trFrei = () => { merkText(); Object.assign(T, { k: 'ruhe', m: 0, x: {}, neu: true }); F.oben().neuwert = true; F.neu(); };
const SPARTEN = [['', 'Alle'], ['laufen', 'Laufen'], ['rad', 'Rennrad'], ['schwimmen', 'Schwimmen'], ['kraft', 'Kraft'], ['erholung', 'Erholung']], sparte = a => ['gehen', 'ruhe'].includes(a) ? 'erholung' : a;
F.akt.trListe = () => {
  merkText(); const S = stand(), L = F.wahl(S, T.d).filter(w => w.k !== 'ruhe');
  F.blatt(`${kopf('Andere Einheit', F.dlang(T.d))}<div class="karte stapel"><div class="umbruch sparten" role="group" aria-label="Sportart">${SPARTEN.map(([k, n]) => `<button type="button" class="wahl" data-a="tauschArt" data-x="${k}" aria-pressed="${!k}">${n}</button>`).join('')}</div><div class="liste">${L.map(w => { const u = F.bau(S, w.k, w.m, w.k === 'laufstufe' ? { stufe: F.laufstufe(S, F.heute()).i } : w.x); return `<button type="button" class="zeile" data-a="trWahl" data-x="${w.k}" data-art="${sparte(u.art)}"><span class="winzig bild ${sport(u.art)}">${F.kleinbild(S, null, u.art, u.k)}</span><span class="haupt"><b>${esc(u.n)}</b><small>${esc([min(u), F.vorgabe(S, u)].filter(Boolean).join(', '))}</small></span></button>`; }).join('')}</div></div>`);
};
F.akt.trWahl = (el, k) => { const w = F.wahl(stand(), T.d).find(x => x.k === k); if (!w) return; Object.assign(T, { k, m: w.m || 0, x: { ...w.x }, neu: true }); F.zu(true); F.oben().neuwert = true; F.neu(); };
F.akt.trTagFertig = () => {
  merkText(); const { d, k, m, x, neu, text } = T, t = text.trim(), o = {}; if (neu) o.tausch = { [d]: k === 'ruhe' ? { o: 0, k: 'ruhe', m: 0, x: { nicht: 1 } } : { k, m, x } }; if (t) o.komm = { [F.id()]: { d, t } }; if (!neu && !t) { F.meldung('Noch nichts geändert'); return; }
  F.zu(); senden([P.id], () => o, 'Geschickt');
};
F.akt.trTagWeg = () => { const d = T.d; F.zu(); senden([P.id], () => ({ tausch: { [d]: { weg: 1 } } }), 'Es gilt wieder die Empfehlung'); };

/* ================= Termine und Pausen, für eine oder beide ================= */
const fuer = () => { const L = F.trainerNamen(); return L.length > 1 ? `<div class="karte stapel"><h2>Für wen?</h2>${wahl('fuer', L, [P.id], { mehr: 1, n: 'Für wen' })}</div>` : ''; };
const ziele = r => { if (!$('[data-gruppe=fuer]', r)) return [P.id]; const L = gew(r, 'fuer'); if (!L.length) F.meldung('Wähl aus, für wen'); return L.length ? L : null; };
/* jede bekommt ihren eigenen Eintrag, nichts verbindet die beiden */
const eintrag = (art, texte) => (id, was, r) => { const L = ziele(r); if (!L) return; F.zu(); senden(L, () => ({ [art]: { [id || F.id()]: was || { weg: 1 } } }), was ? texte[0] : texte[1]); };
F.akt.trTermin = (el, id) => { const S = stand(); F.terminBlatt(S, id || '', { S, fuer: id ? '' : fuer(), sende: eintrag('termine', ['Termin geschickt', 'Termin gelöscht']) }); };
F.akt.trPause = (el, id) => { const S = stand(), neu = !id, f = eintrag('pausen', ['Pause geschickt', 'Pause gelöscht']); F.pausenBlatt(S, { id: id || '', fuer: neu ? fuer() : '', sende: (i, was, r) => f(neu ? '' : i, was, r) }); };

/* ================= Auf ihrer Seite: Was ist neu? ================= */
/* t = was sich ändert, u = wann, q = sein Hinweis dazu. Hinweis und Änderung am selben Tag stehen zusammen. */
F.trainerNeu = S => {
  const ab = S.einst.trz || 0, h = F.heute(), n = x => x && x.z > ab, L = [];
  Object.entries(S.stufen || {}).forEach(([mo, q]) => { if (n(q) && q.tr && !q.weg && mo >= F.montag(h)) { const w = mo === F.montag(h) ? 'Diese Woche' : mo === F.plus(F.montag(h), 7) ? 'Nächste Woche' : ''; L.push({ d: mo, i: 'verlauf', t: (w || 'Die Woche') + ({ leicht: ' wird leichter', schwer: ' wird schwerer', normal: ' läuft normal' })[q.s], u: F.vonBis(mo, F.plus(mo, 6)) }); } });
  Object.entries(S.pausen || {}).forEach(([, p]) => { if (n(p) && p.tr && !p.weg && F.PAUSEN[p.art]) L.push({ d: p.von, i: 'ruhe', t: 'Pause: ' + F.PAUSEN[p.art].n, u: p.bis ? F.vonBis(p.von, p.bis) : 'Seit ' + F.dtag(p.von) }); });
  Object.entries(S.termine || {}).forEach(([, t]) => { const X = F.TERMINE[t.art]; if (n(t) && t.tr && !t.weg && X) L.push({ d: t.d || h, i: X.a === 'hockey' ? 'hockey' : 'plan', t: (t.n || X.n) + (t.uhr ? ', ' + t.uhr + ' Uhr' : ''), u: (t.wt || []).length ? 'Jeden ' + t.wt.map(i => F.WT[i]).join(', ').replace(/, ([^,]*)$/, ' und $1') : F.dlang(t.d) }); });
  const K = Object.values(S.komm || {}).filter(k => n(k) && !k.weg && k.d >= h).sort((a, b) => (a.z || 0) - (b.z || 0));
  Object.entries(S.tausch || {}).forEach(([d, t]) => { if (!n(t) || !t.tr || t.weg || d < h) return; const u = F.einheit(S, d, true); if (u && u.frei === 'pause') return; L.push({ d, auf: d, i: 'tausch', t: t.o === 0 ? 'Frei' : u ? u.n + ', ' + min(u) : F.TYP[t.k].n, u: F.dlang(d), q: K.filter(k => k.d === d).map(k => k.t) }); });
  K.forEach(k => { if (!L.some(x => x.auf === k.d)) L.push({ d: k.d, auf: k.d, i: 'stift', t: 'Hinweis', u: F.dlang(k.d), q: K.filter(x => x.d === k.d).map(x => x.t) }); });
  return L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
};
F.trainerNeuKarte = S => {
  if (A.nur) return ''; const L = F.trainerNeu(S); if (!L.length) return '';
  const innen = x => `<b>${esc(x.t)}</b><small>${esc(x.u)}</small>${(x.q || []).map(t => `<q>${esc(t)}</q>`).join('')}`;
  return `<section class="karte stapel">${titel('Neu von deinem Trainer').replace('class="titelzeile"', 'class="titelzeile" style="margin:0"')}<ul class="neuliste">${L.slice(0, 6).map(x => `<li>${ic(x.i, 'k')}${x.auf ? `<button type="button" data-a="einheit" data-x="${x.auf}">${innen(x)}</button>` : `<div>${innen(x)}</div>`}</li>`).join('')}${L.length > 6 ? `<li class="klein leise">und ${L.length - 6} weitere</li>` : ''}</ul><button type="button" class="taste zweit schmal" data-a="trGesehen" style="justify-self:start">Alles klar</button></section>`;
};
F.akt.trGesehen = () => { Object.assign(A.S.einst, { trz: F.jetzt(), z: F.jetzt() }); F.sichern(); F.neu(); };
})();
