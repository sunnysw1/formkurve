/* Erinnerungen als Mitteilung aufs Handy: Check-in am Morgen, Tagebuch am Abend, Aufwärmen am Spieltag.
   Auf dem Server liegen nur die Adresse für Mitteilungen an dieses Gerät, die Uhrzeiten und ob heute schon eingetragen ist.
   Keine Namen und keine Werte. Alles lässt sich stumm schalten, pausieren und ausschalten. */
(() => {
'use strict';
const F = globalThis.F, A = F.A, { ic, esc } = F, { $, schalter } = F.form, { titel } = F.teile, { kopf } = F.kopfzeilen;
/* öffentlicher Schlüssel für Mitteilungen; der geheime Teil liegt nur auf dem Server */
F.PUSH = 'BCycSQEhMLptj6ik9AipRqCvHkz49qeY00z4pdNtwbRy2B2UYSjdq11X0lxwTB_-mr5WUAn_fCSQcO5LUINuGA0';
const VOR = { an: 0, c: 1, cw: 405, ce: 540, t: 1, tz: 1230, w: 1, k: 1, still: 0, pause: '' }, basis = () => String(globalThis.FORM_SERVER || '').replace(/\/+$/, '');
const zahl = (v, a) => Number.isInteger(v) && v >= 0 && v < 1440 ? v : a;
F.erin = S => { const E = { ...VOR, ...(S.einst.erin || {}) }; ['cw', 'ce', 'tz'].forEach(k => { E[k] = zahl(E[k], VOR[k]); }); if (!F.gueltig(E.pause || '')) E.pause = ''; return E; };
const setz = o => { const S = A.S; S.einst.erin = { ...F.erin(S), ...o }; S.einst.z = F.jetzt(); F.sichern(); };
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Vienna'; } catch (e) { return 'Europe/Vienna'; } };
/* Was der Server wissen muss, mehr nicht */
F.erinPlan = S => {
  const E = F.erin(S), h = F.heute(), t = S.tage[h] || {}, fertig = {}; if (t.check) fertig.c = h; if (F.gefragt(t)) fertig.t = h;
  const stelle = (d, m) => { const x = F.datum(d); return Math.floor(new Date(x.getFullYear(), x.getMonth(), x.getDate(), 0, m).getTime() / 60000); };
  /* in einer Pause bleibt es still. Ohne Ende nur ein paar Tage im Voraus, das erneuert sich mit jedem Öffnen. */
  const aus = F.pausenListe(S).filter(p => p.voll && (!p.bis || p.bis >= h)).slice(0, 6).map(p => [p.von, p.bis || F.plus(h, 6)]);
  /* läuft die Pause schon, gilt sie auch wie „stumm bis“ */
  const nun = aus.find(x => x[0] <= h && h <= x[1]), bis = [E.pause >= h ? E.pause : '', nun ? nun[1] : ''].sort().pop();
  return { zone: zone(), still: E.still ? 1 : 0, pause: bis, aus, c: E.c ? [E.cw, E.ce] : null, t: E.t ? [E.tz, E.tz] : null, w: E.w ? F.warmZeiten(S, h, 14).slice(0, 12).map(([d, m]) => stelle(d, m - 5)) : [], fertig };
};

/* ---------- Gerät ---------- */
const geraet = () => F.geraet.js('form.push', null), merke = v => v ? F.geraet.leg('form.push', JSON.stringify(v)) : F.geraet.weg('form.push');
const kann = () => 'serviceWorker' in navigator && 'PushManager' in globalThis && 'Notification' in globalThis;
/* rahmen = in Claude, browser = noch nicht auf dem Home-Bildschirm, alt = zu altes System, aus, abgelehnt, an */
F.erinLage = S => { const G = geraet(); return S.demo ? 'beispiel' : !F.eigenstaendig ? 'rahmen' : !basis() ? 'ohne' : F.alsApp() && !kann() ? 'browser' : !kann() ? 'alt' : Notification.permission === 'denied' ? 'abgelehnt' : G && G.pid === A.pid && Notification.permission === 'granted' && F.erin(S).an ? 'an' : F.alsApp() && /iP(hone|ad|od)/.test(navigator.userAgent) ? 'browser' : 'aus'; };
const roh = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), zufall = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const dienst = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, nein) => setTimeout(() => nein(new Error('Bitte schließ die App einmal und öffne sie neu.')), 8000))]);
const abo = async () => { const r = await dienst(), s = await r.pushManager.getSubscription() || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: roh(F.PUSH) }), j = s.toJSON(); return { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }; };
const ruf = async (art, G, o, weg = '', bleib) => {
  let r; try { r = await fetch(`${basis()}/erinnerung/${G.id}${weg}`, { method: art, headers: { 'X-Schreibrecht': G.recht, ...(o ? { 'Content-Type': 'application/json' } : {}) }, body: o ? JSON.stringify(o) : undefined, keepalive: !!bleib, referrerPolicy: 'no-referrer' }); } catch (e) { throw new Error('Kein Netz. Versuch es gleich noch einmal.'); }
  if (!r.ok) throw new Error(r.status === 429 ? 'Gerade zu viele Anfragen. Versuch es später.' : r.status === 404 ? 'weg' : 'Der Server antwortet gerade nicht.'); return true;
};
/* Erinnerungen auf diesem Gerät beenden: auf dem Server löschen und das Handy abmelden */
const TR = 'form.pushT', abmelden = async () => { if (geraet() || F.geraet.js(TR, null)) return; try { const r = await dienst(), s = await r.pushManager.getSubscription(); s && await s.unsubscribe(); } catch (e) {} };
const beenden = async G => { merke(null); try { await ruf('DELETE', G, null, '', true); } catch (e) {} await abmelden(); };
F.erinWeg = pid => { const G = geraet(); return G && G.pid === pid ? beenden(G) : Promise.resolve(); };
/* auf einem anderen Gerät ausgeschaltet: hier auch */
const fremdAus = (G, S) => { if (!G || !S || A.nur || S.demo || G.pid !== A.pid || F.erin(S).an) return false; beenden(G); return true; };
/* Kennung, unter der ihr Handy sich meldet, wenn der Trainer etwas geändert hat. Leer, wenn sie das nicht möchte. */
const klingel = async S => { const f = S.freigabe; return F.erin(S).k && f && f.code ? F.klingelId(f.code).catch(() => '') : ''; };
/* Seite des Trainers: nach der letzten Änderung einmal klingeln, nicht bei jedem Tipp */
const kwart = {}, klingeln = async code => { clearTimeout(kwart[code]); delete kwart[code]; if (!basis() || !F.eigenstaendig) return; try { await fetch(`${basis()}/klingel/${await F.klingelId(code)}`, { method: 'POST', keepalive: true, referrerPolicy: 'no-referrer' }); } catch (e) {} };
F.klingelBald = code => { clearTimeout(kwart[code]); kwart[code] = setTimeout(() => klingeln(code), 20000); };
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(kwart).forEach(klingeln); });
/* nach jeder Änderung nur schicken, wenn sich für den Server etwas geändert hat */
let ez = 0;
const schicken = async bleib => {
  clearTimeout(ez); ez = 0; const S = A.S, G = geraet(); if (fremdAus(G, S)) return false; if (!S || A.nur || S.demo || !G || G.pid !== A.pid || !F.erin(S).an || !kann() || Notification.permission !== 'granted' || !basis()) return false;
  const p = F.erinPlan(S), kl = await klingel(S), sig = JSON.stringify(p) + kl; if (G.sig === sig && F.jetzt() - (G.zeit || 0) < 6 * 86400000) return true;
  try { await ruf('PUT', G, { abo: G.abo, plan: p, klingel: kl }, '', bleib); merke({ ...G, sig, zeit: F.jetzt() }); return true; } catch (e) { return false; }
};
F.erinBald = () => { if (!ez && geraet()) ez = setTimeout(schicken, 2500); };
document.addEventListener('visibilitychange', () => { if (document.hidden && ez) schicken(true); });
/* beim Start prüfen, ob die Adresse für Mitteilungen noch stimmt */
F.erinStart = async () => { const G = geraet(), S = A.S; if (fremdAus(G, S)) return; if (!G || !S || G.pid !== A.pid || !F.erin(S).an || !kann() || Notification.permission !== 'granted') return; try { const a = await abo(); if (a.endpoint !== (G.abo || {}).endpoint) merke({ ...G, abo: a, sig: '' }); } catch (e) { return; } schicken(); };

/* ---------- Seite ---------- */
const zeit = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
F.erinZeile = S => { const l = F.erinLage(S), E = F.erin(S); return l !== 'an' ? 'Kurze Mitteilung, wenn noch etwas offen ist' : E.pause >= F.heute() ? (E.pause === F.heute() ? 'Heute stumm' : 'Stumm bis ' + F.dkurz(E.pause)) : [E.c ? 'Check-in ' + F.minUhr(E.cw) : '', E.t ? 'Tagebuch ' + F.minUhr(E.tz) : '', E.w && !E.c && !E.t ? 'Aufwärmen' : ''].filter(Boolean).join(', ') || 'Nichts ausgewählt'; };
const feld = (id, n, m) => `<label class="feld"><span>${n}</span><input type="time" id="${id}" value="${zeit(m)}" step="300"></label>`;
const TEXT = {
  beispiel: 'Im Beispiel gibt es keine Mitteilungen. Leg zuerst dein eigenes Profil an.',
  rahmen: 'Mitteilungen gibt es nur in der eigenständigen App auf dem Handy, nicht in dieser Vorschau.', ohne: 'Dafür braucht die App ihren Speicher im Netz. Hier ist keiner eingerichtet.',
  browser: 'Dafür muss die App auf deinem Home-Bildschirm liegen. Öffne sie dann von dort und komm hierher zurück.', alt: 'Dieses Gerät kann das noch nicht. Auf dem iPhone brauchst du mindestens iOS 16.4.',
  abgelehnt: 'Mitteilungen sind für diese App ausgeschaltet. Erlaube sie in den iPhone-Einstellungen unter „Mitteilungen“, „Formkurve“.'
};
F.akt.erinnerungen = () => {
  const S = A.S, E = F.erin(S), l = F.erinLage(S), geht = l === 'an' || l === 'aus', h = F.heute(), p = E.pause >= h ? (E.pause === h ? 'heute' : 'woche') : '';
  const b = F.blatt(`${kopf('Erinnerungen')}<p>Eine kurze Mitteilung, wenn noch etwas offen ist. Hast du schon eingetragen, kommt nichts.</p>
${geht ? '' : `<p class="hinweis">${ic('info')}<span>${TEXT[l]}</span></p>${l === 'browser' ? '<button type="button" class="taste" data-a="homescreen">So geht es</button>' : ''}`}
${geht ? `<div class="karte stapel">${schalter('erinSetz', 'Check-in am Morgen', '', E.c, 'c')}${E.c ? `<div class="zwei-felder">${feld('e-cw', 'Montag bis Freitag', E.cw)}${feld('e-ce', 'Samstag und Sonntag', E.ce)}</div>` : ''}${schalter('erinSetz', 'Tagebuch am Abend', '', E.t, 't')}${E.t ? `<div class="zwei-felder">${feld('e-tz', 'Jeden Tag', E.tz)}</div>` : ''}${schalter('erinSetz', 'Aufwärmen am Spieltag', 'Wenn der Anpfiff eingetragen ist', E.w, 'w')}${S.freigabe && S.freigabe.code ? schalter('erinSetz', 'Änderungen vom Trainer', 'Wenn er etwas an deinem Plan ändert', E.k, 'k') : ''}</div>` : ''}
${l === 'aus' ? `<button type="button" class="taste" data-a="erinAn">${ic('glocke')}Einschalten</button><p class="klein leise mitte">Das iPhone fragt danach einmal, ob du Mitteilungen erlaubst.</p>` : ''}
${l === 'an' ? `<div class="karte stapel">${schalter('erinSetz', 'Ohne Ton', 'Die Mitteilung kommt lautlos', E.still, 'still')}<div class="stapel eng"><p class="feldname">Stumm schalten</p><div class="gleich" role="group" aria-label="Stumm schalten">${[['', 'Nein'], ['heute', 'Heute'], ['woche', '1 Woche']].map(([k, n]) => `<button type="button" class="wahl" data-a="erinPause" data-x="${k}" aria-pressed="${p === k}">${n}</button>`).join('')}</div>${p === 'woche' ? `<p class="klein leise">Stumm bis ${F.dlang(E.pause)}.</p>` : ''}</div></div><button type="button" class="taste zweit" data-a="erinProbe">Probe schicken</button><button type="button" class="taste ruhig" data-a="erinAus">Ausschalten</button>` : ''}
<p class="klein leise">In einer Pause bleibt es still. Auf dem Server liegen nur die Uhrzeiten, eine Adresse für Mitteilungen an dein Handy, ob du heute schon eingetragen hast und von wann bis wann Pause ist. Keine Namen, keine Gründe, keine Werte.</p>`, { name: 'erin', wieder: () => F.akt.erinnerungen() });
  [['e-cw', 'cw'], ['e-ce', 'ce'], ['e-tz', 'tz']].forEach(([id, k]) => { const i = $('#' + id, b); if (i && !i.dataset.an) { i.dataset.an = 1; i.addEventListener('change', () => { const m = F.uhrMin(i.value); if (m !== null) setz({ [k]: m }); }); } });
};
F.akt.erinSetz = (el, k) => { setz({ [k]: F.erin(A.S)[k] ? 0 : 1 }); F.neu(); };
F.akt.erinPause = (el, k) => { setz({ pause: k === 'heute' ? F.heute() : k === 'woche' ? F.plus(F.heute(), 6) : '' }); F.neu(); F.meldung(k ? (k === 'heute' ? 'Heute kommt nichts mehr' : 'Eine Woche Ruhe') : 'Erinnerungen kommen wieder'); };
F.akt.erinAn = async el => {
  el.disabled = true;
  try {
    const p = await Notification.requestPermission(); if (p !== 'granted') { F.neu(); F.meldung('Ohne Erlaubnis geht es nicht'); return; }
    const a = await abo(), G = { pid: A.pid, id: zufall(16), recht: zufall(32), abo: a }, S = A.S; S.einst.erin = { ...F.erin(S), an: 1, pause: '' }; S.einst.z = F.jetzt(); const kl = await klingel(S); await ruf('PUT', G, { abo: a, plan: F.erinPlan(S), klingel: kl }); merke({ ...G, sig: JSON.stringify(F.erinPlan(S)) + kl, zeit: F.jetzt() }); F.sichern(); F.neu(); F.meldung('Erinnerungen sind an');
  } catch (e) { if (A.S) A.S.einst.erin = { ...F.erin(A.S), an: 0 }; F.neu(); F.meldung(e && e.message && e.message !== 'weg' && e.name === 'Error' ? e.message : 'Das hat nicht geklappt. Versuch es noch einmal.'); } finally { el.disabled = false; }
};
F.akt.erinAus = async () => {
  const G = geraet(), fort = G ? beenden(G) : 0; setz({ an: 0 }); F.neu(); F.meldung('Erinnerungen sind aus'); await fort;
};
F.akt.erinProbe = async el => { const G = geraet(); if (!G) return; el.disabled = true; try { await schicken(); await ruf('POST', G, null, '/probe'); F.meldung('Unterwegs. Sie kommt gleich an.'); } catch (e) { F.meldung(e.message === 'weg' ? 'Bitte schalte die Erinnerungen einmal aus und wieder ein.' : e.message); } finally { setTimeout(() => { el.disabled = false; }, 4000); } };
/* ---------- Gerät des Trainers: sonntags meldet sich der Wochenbericht ---------- */
const trG = () => F.geraet.js(TR, null), trMerke = v => v ? F.geraet.leg(TR, JSON.stringify(v)) : F.geraet.weg(TR), trPlan = G => ({ zone: zone(), still: G.still ? 1 : 0, pause: '', aus: [], c: null, t: null, w: [], b: G.b, fertig: {} });
const trLage = () => !F.eigenstaendig ? 'rahmen' : !basis() ? 'ohne' : F.alsApp() && (!kann() || /iP(hone|ad|od)/.test(navigator.userAgent)) ? 'browser' : !kann() ? 'alt' : Notification.permission === 'denied' ? 'abgelehnt' : trG() && Notification.permission === 'granted' ? 'an' : 'aus';
F.trErinKarte = () => { const l = trLage(), G = trG() || { b: 1080 }; return `<section class="karte stapel">${titel('Sonntags Bescheid geben').replace('class="titelzeile"', 'class="titelzeile" style="margin:0"')}<p class="klein leise">${l === 'an' ? 'Jeden Sonntag kommt eine kurze Mitteilung, sobald der Bericht bereitsteht.' : l === 'aus' ? 'Dann bekommst du jeden Sonntagabend eine kurze Mitteilung.' : TEXT[l]}</p>${l === 'aus' ? `<button type="button" class="taste zweit" data-a="trErinAn">${ic('glocke', 'k')}Einschalten</button>` : l === 'browser' ? '<button type="button" class="taste zweit" data-a="homescreen">So geht es</button>' : l === 'an' ? `<div class="zwei-felder">${feld('e-tb', 'Uhrzeit', G.b)}</div>${schalter('trErinStill', 'Ohne Ton', 'Die Mitteilung kommt lautlos', G.still)}<div class="reihe" style="gap:8px"><button type="button" class="taste zweit schmal waechst" data-a="trErinProbe">Probe schicken</button><button type="button" class="taste ruhig schmal waechst" data-a="trErinAus">Ausschalten</button></div>` : ''}</section>`; };
const trSchick = async o => { const G = { ...trG(), ...o }; await ruf('PUT', G, { abo: G.abo, plan: trPlan(G) }); trMerke({ ...G, zeit: F.jetzt() }); };
F.akt.trErinAn = async el => { el.disabled = true; try { const p = await Notification.requestPermission(); if (p !== 'granted') { F.neu(); F.meldung('Ohne Erlaubnis geht es nicht'); return; } const a = await abo(); await trSchick({ id: zufall(16), recht: zufall(32), abo: a, b: 1080, still: 0 }); F.neu(); F.meldung('Sonntags um 18 Uhr bekommst du Bescheid'); } catch (e) { F.neu(); F.meldung(e && e.name === 'Error' && e.message !== 'weg' ? e.message : 'Das hat nicht geklappt. Versuch es noch einmal.'); } finally { el.disabled = false; } };
F.akt.trErinAus = async () => { const G = trG(); trMerke(null); F.neu(); F.meldung('Ausgeschaltet'); if (G) { try { await ruf('DELETE', G, null, '', true); } catch (e) {} await abmelden(); } };
F.akt.trErinStill = async () => { const G = trG(); try { await trSchick({ still: G.still ? 0 : 1 }); } catch (e) { F.meldung(e.message === 'weg' ? 'Bitte schalte es einmal aus und wieder ein.' : e.message); } F.neu(); };
F.akt.trErinProbe = async el => { el.disabled = true; try { await ruf('POST', trG(), null, '/probe'); F.meldung('Unterwegs. Sie kommt gleich an.'); } catch (e) { F.meldung(e.message === 'weg' ? 'Bitte schalte es einmal aus und wieder ein.' : e.message); } finally { setTimeout(() => { el.disabled = false; }, 4000); } };
document.addEventListener('change', async e => { if (e.target.id !== 'e-tb') return; const m = F.uhrMin(e.target.value); if (m === null || !trG()) return; try { await trSchick({ b: m }); F.meldung('Sonntags um ' + F.minUhr(m) + ' Uhr'); } catch (x) { F.meldung(x.message); F.neu(); } });
/* beim Start: Adresse prüfen und den Eintrag alle paar Tage erneuern */
F.trErinStart = async () => { const G = trG(); if (!G || !kann() || Notification.permission !== 'granted') return; try { const a = await abo(); if (a.endpoint !== (G.abo || {}).endpoint || F.jetzt() - (G.zeit || 0) > 6 * 86400000) await trSchick({ abo: a }); } catch (e) {} };

/* Tipp auf eine Mitteilung: gleich dorthin, wo etwas offen ist */
F.oeffne = was => {
  const S = A.S, h = F.heute(); if (was === 'wochenbericht') { if (S && S.live) return; F.alleZu(); return F.akt.trBericht(); } if (!S || A.nur || S.live) return; F.alleZu(); if (A.tab !== 'heute') F.gehe('heute'); const t = S.tage[h] || {};
  if (was === 'checkin') { if (!t.check) F.auf.checkin(h); } else if (was === 'tagebuch') F.auf.eintrag(h); else if (was === 'spieltag') { if (F.spieleAm(S, h).length) F.auf.einheit(h); } else if (was === 'trainer') F.abgleichBald(200);
};
if ('serviceWorker' in navigator) try { navigator.serviceWorker.addEventListener('message', e => { if (e.data && typeof e.data.auf === 'string') F.oeffne(e.data.auf); }); } catch (e) {}
})();
