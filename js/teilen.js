/* Teilen und sichern: PDF, Kalender, Anleitung für ein neues Gerät, erste Schritte */
(() => {
'use strict';
const F = globalThis.F, { ic, esc } = F, A = F.A, { $, wahl, gew, schalter } = F.form, { titel } = F.teile, { kopf, oben } = F.kopfzeilen;
const fehler = e => { if (e && (e.name === 'AbortError' || e.code === 'declined')) return; F.meldung(e && e.code ? 'Das ging gerade nicht' : e && e.message || 'Das ging gerade nicht'); };

/* ---------- PDF ---------- */
let fertig = null; const W = { was: 'plan', tage: '28', notiz: false };
const pdfHTML = () => `${kopf('Als PDF')}<div class="seg" role="group" aria-label="Inhalt">${[['plan', 'Plan'], ['verlauf', 'Verlauf']].map(([k, n]) => `<button type="button" data-a="pdfWas" data-x="${k}" aria-pressed="${W.was === k}">${n}</button>`).join('')}</div>${W.was === 'plan' ? `<div class="karte stapel eng"><h2>Dein Trainingsplan</h2><p class="klein leise">Die nächsten 8 Wochen auf einen Blick, dazu jede Kraftübung mit Bild, Sätzen und Gewicht.</p></div>` : `<div class="karte stapel"><h2>Für Trainer oder Physio</h2><p class="klein leise">Training, Belastung, Schlaf, Ruhepuls, HFV, Schmerz und Ampel. Größe, Gewicht und Fotos sind nie dabei.</p><div class="seg" role="group" aria-label="Zeitraum">${[['28', '4 Wochen'], ['84', '12 Wochen']].map(([k, n]) => `<button type="button" data-a="pdfTage" data-x="${k}" aria-pressed="${W.tage === k}">${n}</button>`).join('')}</div>${schalter('pdfNotiz', 'Notizen mitnehmen', 'Deine Texte aus dem Tagebuch', W.notiz)}</div>`}<button type="button" class="taste" data-a="pdfLos">${ic('teilen')}PDF erstellen</button><p class="klein leise mitte">Entsteht auf deinem Handy. Es geht nur dorthin, wohin du es schickst.</p>`;
F.akt.pdf = (el, was) => { if (was) W.was = was; F.blatt(pdfHTML(), { name: 'pdf', wieder: () => { F.blatt(pdfHTML()); } }); };
F.akt.pdfWas = (el, k) => { W.was = k; F.neu(); }; F.akt.pdfTage = (el, k) => { W.tage = k; F.neu(); }; F.akt.pdfNotiz = () => { W.notiz = !W.notiz; F.neu(); };
F.akt.pdfLos = async el => {
  el.disabled = true; el.textContent = 'Wird erstellt …';
  try { const u = W.was === 'plan' ? await F.pdfPlan(A.S) : await F.pdfVerlauf(A.S, +W.tage, W.notiz); fertig = [`Formkurve_${W.was === 'plan' ? 'Plan' : 'Verlauf'}_${F.heute()}.pdf`, u]; }
  catch (e) { fehler(e); F.neu(); return; }
  try { await F.speichereDatei(fertig[0], fertig[1], 'application/pdf'); F.neu(); }
  catch (e) { F.neu(); if (e && e.name === 'NotAllowedError') F.blatt(`${kopf('Dein PDF ist fertig')}<button type="button" class="taste" data-a="pdfTeilen">${ic('teilen')}Teilen oder speichern</button>`); else fehler(e); }
};
F.akt.pdfTeilen = async () => { try { await F.speichereDatei(fertig[0], fertig[1], 'application/pdf'); F.zu(); } catch (e) { fehler(e); } };

/* ---------- Kalender ---------- */
let kzeit = '';
const kalHTML = () => {
  const S = A.S, k = S.kalender && S.kalender.code ? S.kalender : null, geht = F.kalenderMoeglich() && !S.demo, jung = F.alter(S) !== null && F.alter(S) < 18, zf = `<label class="feld"><span>Uhrzeit</span><input type="time" id="kal-z" value="${esc(kzeit)}"><span class="klein leise" style="font-weight:440">Leer lassen für ganztägig. Mit Uhrzeit ist eine Erinnerung 30 Minuten vorher dabei.</span></label>`;
  if (k) return `${kopf('Im Kalender')}<p>Deine Trainingstage stehen als Abo bereit. Änderst du den Plan, holt sich der Kalender die Änderung von selbst. Das kann ein paar Stunden dauern.</p><a class="taste" href="${esc(F.kalenderLink(k))}">${ic('plan')}Kalender abonnieren</a><p class="klein leise mitte">Beim ersten Mal fragt dein Handy, ob es das Abo hinzufügen soll. Kommt keine Erinnerung, schau im Abo nach „Erinnerungen entfernen“.</p><div class="karte stapel">${zf}<button type="button" class="taste zweit" data-a="kalZeit">Uhrzeit übernehmen</button></div><details><summary class="textknopf">Android oder Computer</summary><div class="stapel" style="margin-top:8px"><p class="klein leise">Kopiere den Link und füge ihn im Kalender unter „Per URL hinzufügen“ ein. Bei Google geht das nur am Computer.</p><button type="button" class="taste zweit" data-a="kopieren" data-x="${esc(F.kalenderLink(k).replace(/^webcal:/, 'https:'))}">Link kopieren</button></div></details><button type="button" class="taste ruhig" data-a="kalAus">Abo beenden</button>`;
  return `${kopf('In den Kalender')}<p>Deine Trainingstage erscheinen im Kalender deines Handys, mit Name und Dauer der Einheit. Ruhetage bleiben frei.</p><div class="karte stapel">${zf}</div>${geht ? `${jung ? `<p class="hinweis akzent">${ic('info')}<span>Sprich es vorher mit deinen Eltern ab.</span></p>` : ''}<button type="button" class="taste" data-a="kalAn">Abo einrichten</button><p class="klein leise">Der Kalender liegt dafür verschlüsselt im Netz, ohne Namen und ohne Messwerte. Nur wer deinen Link hat, kann ihn öffnen. Beim Abruf entschlüsselt ihn der Server kurz und merkt sich nichts.</p>` : S.demo ? '<p class="klein leise">Das Abo geht erst mit einem eigenen Profil.</p>' : ''}<button type="button" class="taste ${geht ? 'ruhig' : ''}" data-a="kalDatei">Einmalig als Datei</button>`;
};
F.akt.kalender = () => { kzeit = A.S.kalender && A.S.kalender.zeit || ''; F.blatt(kalHTML(), { name: 'kalender', wieder: () => { F.blatt(kalHTML()); } }); };
const zeit = el => { kzeit = $('#kal-z', el.closest('.blatt')).value || ''; return kzeit; };
F.akt.kalAn = async el => { const t = zeit(el), S = A.S; el.disabled = true; el.textContent = 'Wird eingerichtet …'; try { await F.kalenderAn(S, A.pid, t); F.sichern(); F.neu(); } catch (e) { el.disabled = false; el.textContent = 'Abo einrichten'; fehler(e); } };
F.akt.kalZeit = async el => { const S = A.S; S.kalender = { ...S.kalender, zeit: zeit(el), z: F.jetzt() }; F.sichern(); el.disabled = true; try { await F.kalenderHoch(S, A.pid); F.meldung('Uhrzeit übernommen'); } catch (e) { fehler(e); } F.neu(); };
F.akt.kalAus = async el => { el.disabled = true; try { await F.kalenderAus(A.S, A.pid); F.sichern(); F.neu(); F.meldung('Abo beendet. Im Handy-Kalender kannst du es jetzt löschen.', '', null, 6000); } catch (e) { el.disabled = false; fehler(e); } };
F.akt.kalDatei = async el => { try { await F.speichereDatei('Formkurve_Kalender.ics', F.kalenderText(A.S, zeit(el)), 'text/calendar'); } catch (e) { fehler(e); } };

/* ---------- Anleitung: sichern und neues Gerät ---------- */
const nr = l => `<ol class="stapel eng" style="list-style:decimal;padding-left:22px">${l.map(t => `<li>${t}</li>`).join('')}</ol>`;
F.akt.umzug = () => {
  const n = F.netz.lade(A.pid), an = n && n.code, s = F.geraet.js('form.sich.' + A.pid, null), tag = s ? F.iso(new Date(s)) : '';
  F.ebene(`${oben('Sichern und neues Gerät')}<section class="karte stapel"><h2>Dein Stand</h2><p class="reihe" style="align-items:flex-start"><span style="flex:none;color:var(--${an ? 'gruen' : 'leise'})">${ic(an ? 'ok' : 'minus')}</span><span><b>Code</b><br>${an ? 'Eingeschaltet, deine Daten liegen verschlüsselt im Netz.' : 'Noch nicht eingeschaltet.'}</span></p><p class="reihe" style="align-items:flex-start"><span style="flex:none;color:var(--${s ? 'gruen' : 'leise'})">${ic(s ? 'ok' : 'minus')}</span><span><b>Datei</b><br>${s ? 'Zuletzt gespeichert am ' + F.dtag(tag) + '.' : 'Noch keine Sicherung gespeichert.'}</span></p></section>
<section class="karte stapel"><h2>Weg 1: mit dem Code</h2><p class="klein leise">Am einfachsten. Danach haben beide Geräte immer denselben Stand.</p>${nr(['Hier: „Auf mehreren Geräten“ einschalten.', 'Den Code aufschreiben und sicher aufheben. Auf diesem Gerät siehst du ihn hier jederzeit wieder.', 'Neues Gerät: die App öffnen und auf den Home-Bildschirm legen.', 'Die App vom Home-Bildschirm starten, dann „Code oder Sicherung vorhanden?“ und „Mit Code anmelden“.'])}<button type="button" class="taste" data-a="setz" data-x="netz">${an ? 'Code ansehen' : 'Einschalten'}</button></section>
<section class="karte stapel"><h2>Weg 2: mit einer Datei</h2><p class="klein leise">Ganz ohne Netz und mit deinen Fotos. Am besten einmal pro Woche.</p>${nr(['Hier: „Sicherung speichern“ und die Datei in „Dateien“ oder iCloud ablegen.', 'Neues Gerät: die App vom Home-Bildschirm starten.', '„Code oder Sicherung vorhanden?“ und „Sicherung einlesen“, dann die Datei wählen.'])}<button type="button" class="taste zweit" data-a="sicherung">Sicherung speichern</button><p class="hinweis gelb">${ic('schloss')}<span>Die Datei ist nicht verschlüsselt. Schick sie nur an dich selbst.</span></p></section>
<section class="karte stapel"><h2>Was nicht mitkommt</h2><ul class="stapel eng"><li class="reihe" style="align-items:flex-start">${ic('uhr', 'k')}<span>Dein Garmin-Schlüssel. Verbinde Garmin auf dem neuen Gerät noch einmal.</span></li><li class="reihe" style="align-items:flex-start">${ic('bild', 'k')}<span>Deine Fotos, wenn du den Code nimmst. In der Datei sind sie dabei.</span></li></ul></section>
<section class="karte stapel"><h2>Gut zu wissen</h2><p>Safari und die App auf dem Home-Bildschirm speichern beim iPhone getrennt. Benutz immer die App vom Home-Bildschirm.</p><p>Löschst du die App oder die Website-Daten, sind die Einträge auf diesem Gerät weg. Mit Code oder Datei holst du sie zurück.</p></section>`, { name: 'umzug', wieder: () => F.akt.umzug() });
};

/* ---------- Erste Schritte: nur am Anfang, bis alles erledigt oder ausgeblendet ist ---------- */
F.ersteSchritte = S => {
  if (A.nur || S.demo || S.einst.erste || Object.values(S.tage).filter(t => t.check).length > 2) return ''; const n = F.netz.lade(A.pid), L = [[!F.alsApp(), 'geraet', 'Auf den Home-Bildschirm legen', 'homescreen'], [F.garmin.an(), 'uhr', 'Garmin verbinden', 'garminKonto'], [!!(n && n.code) || !!F.geraet.js('form.sich.' + A.pid, null), 'wolke', 'Daten sichern', 'umzug'], ...(F.eigenstaendig && globalThis.FORM_SERVER ? [[F.erinLage(S) === 'an', 'glocke', 'Erinnerungen einschalten', 'erinnerungen']] : []), [Object.values(S.tage).some(t => t.check), 'herz', 'Ersten Check-in machen', 'checkin']]; if (L.every(x => x[0])) return '';
  return `<section class="karte">${titel('Erste Schritte', '<button type="button" class="textknopf" data-a="ersteWeg" style="min-height:40px;padding:0 2px;margin:-10px 0">Ausblenden</button>')}<div class="liste">${L.map(([da, i, t, a]) => `<button type="button" class="zeile" data-a="${a}"><span class="rund" style="width:40px;height:40px;background:var(--as);color:var(--at);border:0">${ic(i, 'k')}</span><span class="haupt"><b>${t}</b></span>${da ? `<span class="haken" aria-label="erledigt">${ic('ok')}</span>` : ic('weiter', 'k leise')}</button>`).join('')}</div></section>`;
};
/* Wer die App schon länger hat, sieht den Hinweis auf die Erinnerungen einmal, bis sie an sind oder er ihn ausblendet */
F.neuKarte = S => A.nur || S.demo || S.einst.neu >= 9 || !F.eigenstaendig || !globalThis.FORM_SERVER || !['aus', 'browser'].includes(F.erinLage(S)) ? '' : `<section class="karte" style="padding:6px 8px 6px 16px"><div class="zeile"><button type="button" class="reihe waechst" data-a="erinnerungen" style="min-height:44px;text-align:left"><span class="rund" style="width:40px;height:40px;background:var(--as);color:var(--at);border:0">${ic('glocke', 'k')}</span><span class="haupt"><b>Erinnerungen einschalten</b><small>Mitteilung, wenn etwas offen ist</small></span></button><button type="button" class="rund" data-a="neuWeg" aria-label="Ausblenden" style="background:none;border:0">${ic('zu', 'k')}</button></div></section>`;
/* Was seit der letzten Fassung dazugekommen ist: einmal zeigen, bis sie es ausblendet */
/* Was seit der letzten Fassung dazukam. Je Fassung ein Merker, damit niemand etwas verpasst. */
const NEUES = {
  neu12: [['hockey', 'Schlenztechnik', 'Zwölf Wochen mit Filmen und Ansage', 'schlenz'], ['licht', 'Look „Studio“', 'Dunkel, mit Licht in deiner Farbe', 'einstellungen']],
  neu11: [['herz', 'Dein üblicher Bereich', 'Schraffiert siehst du, was bei dir normal ist', 'erholung'], ['ruhe', 'Schlafuhr und Schlafbilanz', 'Wann und wie lange du schläfst', 'erholung'], ['atem', 'Atemübung', '5 bis 15 Minuten, mit Stimme und Ton', 'atem']],
  neu10: [['ruhe', 'Pause', 'Krank, Urlaub, Prüfungen: Der Plan wartet', 'pausen'], ['koerper', 'Körperkarte', 'Zeig genau, wo es wehtut', 'koerper'], ['trophaee', 'Testtag', 'Alle sechs Wochen, mit Ansage', 'testPlanen'], ['hockey', 'Balltechnik', 'Zehn Minuten mit Schläger und Ball', 'ball']]
};
F.neuesKarte = S => {
  if (A.nur || S.demo || !Object.values(S.tage).some(t => t.check)) return ''; const L = Object.entries(NEUES).filter(([k]) => !S.einst[k]).flatMap(([, l]) => l); if (!L.length) return '';
  return `<section class="karte">${titel('Neu in der App', '<button type="button" class="textknopf" data-a="neuesWeg" style="min-height:40px;padding:0 2px;margin:-10px 0">Ausblenden</button>')}<div class="liste">${L.map(([i, t, u, a]) => `<button type="button" class="zeile" data-a="${a}"><span class="rund" style="width:40px;height:40px;background:var(--as);color:var(--at);border:0">${ic(i, 'k')}</span><span class="haupt"><b>${t}</b><small>${u}</small></span>${ic('weiter', 'k leise')}</button>`).join('')}</div></section>`;
};
F.neuesGelesen = S => { Object.keys(NEUES).forEach(k => { S.einst[k] = 1; }); };
F.akt.neuesWeg = () => { F.neuesGelesen(A.S); A.S.einst.z = F.jetzt(); F.sichern(); F.neu(); };
F.akt.neuWeg = () => { Object.assign(A.S.einst, { neu: 9, z: F.jetzt() }); F.sichern(); F.neu(); };
F.akt.ersteWeg = () => { Object.assign(A.S.einst, { erste: 1, neu: 9, z: F.jetzt() }); F.sichern(); F.neu(); };
})();
