/* Puls live: Garmin-Uhr im Sendemodus oder Brustgurt über Bluetooth. Eine Verbindung für die ganze App.
   Gelesen wird nur der genormte Pulsdienst. Die Werte bleiben auf dem Gerät und landen in der Einheit. */
(() => {
'use strict';
const F = globalThis.F, { ic, esc } = F, A = F.A, { $ } = F.form, { kopf } = F.kopfzeilen;
const sek = () => F.jetzt() / 1000;
/* stand: aus, waehlt, verbindet, an, sucht */
const P = F.puls = { stand: 'aus', name: '', p: null, t: 0, sitzt: true, spur: [], rr: [] };
P.hfv = () => F.rmssd(P.rr.map(x => x[1]));
let g = null, will = false, uhr = 0, n = 0, probe = 0, blatt = null;

/* ---------- Geht das hier? In Claude und in Safari ist Bluetooth für Seiten gesperrt. ---------- */
const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
P.huerde = () => !F.eigenstaendig ? 'claude' : navigator.bluetooth && navigator.bluetooth.requestDevice ? '' : iphone() ? 'iphone' : 'browser';
P.jetzt = () => P.p && sek() - P.t < 8 ? P.p : null;
P.an = () => P.stand !== 'aus';
P.schnitt = s => { const t = sek(), l = P.spur.filter(x => t - x[0] <= s); return l.length ? l.reduce((a, x) => a + x[1], 0) / l.length : null; };

/* ---------- Messwert lesen: Bit 0 sagt, ob der Puls ein oder zwei Bytes hat, Bit 1 und 2 sagen, ob der Sensor anliegt ---------- */
/* Brustgurte schicken zusätzlich die Abstände zwischen den Schlägen (Bit 4). Garmin-Uhren tun das beim Senden nicht. */
F.pulsLesen = d => { const f = d.getUint8(0), b = f & 1 ? 2 : 1, rr = []; if (f & 16) for (let o = 1 + b + (f & 8 ? 2 : 0); o + 1 < d.byteLength; o += 2) rr.push(Math.round(d.getUint16(o, true) / 1.024)); return { p: f & 1 ? d.getUint16(1, true) : d.getUint8(1), sitzt: f & 4 ? !!(f & 2) : true, rr }; };
const schlag = p => {
  if (!(p > 25 && p < 240)) return; const t = sek(), dt = P.t ? F.klemm(t - P.t, 0, 5) : 1; P.p = p; P.t = t; P.sitzt = true; P.spur.push([t, p]); while (P.spur.length && t - P.spur[0][0] > 75) P.spur.shift(); F.pulsTag && F.pulsTag(p);
  F.pulsBuchen && F.pulsBuchen(p, dt); werte();
};
F.herzschlag = schlag;
const wert = e => { const d = e.target.value; if (!d || d.byteLength < 2) return; const m = F.pulsLesen(d); P.sitzt = m.sitzt; if (m.rr.length) { const t = sek(); m.rr.forEach(x => P.rr.push([t, x])); while (P.rr.length && t - P.rr[0][0] > 60) P.rr.shift(); } if (m.sitzt) schlag(m.p); };

/* ---------- Verbinden, dranbleiben, trennen ---------- */
const frist = (p, s) => { let u; return Promise.race([p, new Promise((_, nein) => { u = setTimeout(() => nein(Object.assign(new Error('zu lange'), { name: 'Frist' })), s * 1000); })]).finally(() => clearTimeout(u)); };
const setz = s => { P.stand = s; zeigen(); };
const anschliessen = async () => {
  const s = await frist(g.gatt.connect(), 20), d = await frist(s.getPrimaryService('heart_rate'), 12), c = await frist(d.getCharacteristic('heart_rate_measurement'), 12);
  c.addEventListener('characteristicvaluechanged', wert); await frist(c.startNotifications(), 12);
};
const WARTEN = [1, 2, 4, 8, 15, 15, 30, 30, 30, 30, 30];
const nochmal = () => {
  clearTimeout(uhr); if (!will) return; if (n >= WARTEN.length) { P.trennen(); F.meldung('Der Puls ist weg. Sendet deine Uhr noch?'); return; }
  uhr = setTimeout(async () => { try { await anschliessen(); if (!will) return; n = 0; setz('an'); F.meldung('Der Puls ist wieder da'); } catch (e) { if (will && P.stand === 'sucht') nochmal(); } }, WARTEN[n++] * 1000);
};
const ab = () => { if (!will || !g || P.stand === 'verbindet' || P.stand === 'sucht') return; setz('sucht'); nochmal(); };
P.trennen = () => {
  will = false; clearTimeout(uhr); clearInterval(probe); probe = 0; n = 0; const alt = g; g = null; if (alt) { try { alt.removeEventListener('gattserverdisconnected', ab); } catch (e) {} try { alt.gatt.disconnect(); } catch (e) {} }
  Object.assign(P, { name: '', p: null, t: 0, sitzt: true, spur: [], rr: [] }); setz('aus');
};
/* Muss direkt aus dem Fingertipp kommen, sonst zeigt der Browser keine Geräteliste */
P.verbinden = async alle => {
  let wahl; try { wahl = navigator.bluetooth.requestDevice(alle ? { acceptAllDevices: true, optionalServices: ['heart_rate'] } : { filters: [{ services: ['heart_rate'] }] }); } catch (e) { wahl = Promise.reject(e); }
  P.trennen(); setz('waehlt'); let neu;
  try { neu = await wahl; } catch (e) { setz('aus'); if (e && (e.name === 'NotFoundError' || /cancel/i.test(e.message || ''))) return; F.meldung(e && (e.name === 'SecurityError' || e.name === 'NotAllowedError') ? 'Bluetooth ist für diese Seite nicht erlaubt.' : 'Ist Bluetooth am Handy an?'); return; }
  g = neu; will = true; P.name = String(g.name || '').slice(0, 40); g.addEventListener('gattserverdisconnected', ab); setz('verbindet');
  try { await anschliessen(); if (!will || g !== neu) return; setz('an'); } catch (e) { if (g !== neu) return; P.trennen(); F.meldung(e && e.name === 'NotFoundError' ? 'Dieses Gerät sendet keinen Puls.' : 'Das hat nicht geklappt. Zeigt die Uhr gerade „Herzfrequenz senden“?'); }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && will && P.stand === 'sucht') { n = 0; nochmal(); } });

/* ---------- Beispielpuls: nur mit den Beispieldaten, damit nie erfundene Werte in einem echten Profil landen ---------- */
P.beispiel = () => {
  P.trennen(); P.name = 'Beispielpuls'; let v = 82;
  const takt = () => {
    const S = A.S, L = S && S.live; if (!S || !S.demo) return P.trennen(); let ziel = 80;
    if (L && L.art === 'ausdauer' && L.seit) { const B = F.block(L, F.lage(L).pos), q = B.b && F.zpuls(S, B.b.z); if (q) ziel = q[0] * .4 + q[1] * .6; } else if (L && L.art === 'kraft' && L.schritt !== 'warm') ziel = L.pause ? 106 : 124;
    v += (ziel - v) * .07 + (Math.random() - .5) * 2.6; schlag(Math.round(v));
  };
  probe = setInterval(takt, 1000); setz('an'); takt();
};

/* ---------- Blatt ---------- */
const liste = L => `<ol class="schritte">${L.map(t => `<li><span>${t}</span></li>`).join('')}</ol>`;
const SENDEN = ['Leg die Uhr an und warte, bis sie deinen Puls zeigt.', 'Halte die Taste oben links lang gedrückt, bei Uhren mit zwei Tasten die obere. Wähle „Herzfrequenz senden“.', 'Tippe hier auf „Verbinden“ und such deine Uhr aus.'];
const demoknopf = c => A.S && A.S.demo ? `<button type="button" class="taste ${c}" data-a="pulsBeispiel">Mit Beispielpuls ansehen</button>` : '';
const inhalt = () => {
  const h = P.huerde(), s = P.stand;
  if (s === 'an' || s === 'sucht') return `${kopf('Puls live')}<div class="karte stapel puls"><div class="reihe weit"><span class="reihe" style="gap:12px"><span class="schlaegt" id="pu-h">${ic('herz')}</span><span class="zahl" style="font-size:52px"><b id="pu-z">–</b><small>bpm</small></span></span><span class="chip" id="pu-c" hidden></span></div><canvas id="pu-k" role="img" aria-label="Puls der letzten Minute"></canvas><p class="klein leise" id="pu-n" role="status"></p><p class="klein" id="pu-v" hidden></p></div><p class="hinweis">${ic('info')}<span>Lass die App offen und den Bildschirm an, sonst hört die Anzeige auf.</span></p><button type="button" class="taste" data-a="zu">Fertig</button><button type="button" class="taste zweit" data-a="pulsAus">Trennen</button>`;
  if (s === 'waehlt' || s === 'verbindet') return `${kopf('Puls live')}<div class="karte stapel mitte" role="status"><span class="schlaegt laut">${ic('herz')}</span><p class="fett">${s === 'waehlt' ? 'Wähle deine Uhr in der Liste aus.' : `Verbinde mit ${esc(P.name || 'deiner Uhr')} …`}</p></div><button type="button" class="taste zweit" data-a="pulsAus">Abbrechen</button>`;
  if (h === 'claude') return `${kopf('Puls live')}<p>Hier in Claude ist Bluetooth gesperrt. In der eigenen App verbindest du an dieser Stelle deine Garmin oder einen Brustgurt.</p><div class="karte">${liste(SENDEN)}</div>${demoknopf('')}`;
  if (h === 'iphone') return `${kopf('Puls live')}<p>Safari darf sich nicht mit Uhren verbinden. Im kostenlosen Browser Bluefy geht es.</p><div class="karte">${liste(['Lade im App Store „Bluefy – Web BLE Browser“.', 'Kopiere die Adresse dieser App und öffne sie in Bluefy.', globalThis.FORM_SERVER ? 'Melde dich dort mit deinem Code an. Dann sind deine Daten da.' : 'Leg dort dein Profil an oder lies deine Sicherung ein.'])}</div><button type="button" class="taste" data-a="kopieren" data-x="${esc(location.origin + location.pathname)}">Adresse kopieren</button>${demoknopf('zweit')}`;
  if (h === 'browser') return `${kopf('Puls live')}<p>Dieser Browser kann sich nicht mit einer Uhr verbinden. Mit Chrome oder Edge geht es, auf dem iPhone mit Bluefy.</p>${demoknopf('')}`;
  return `${kopf('Puls live')}<div class="karte stapel">${liste(SENDEN)}<p class="klein leise">Ein Brustgurt mit Bluetooth sendet von allein, sobald du ihn trägst.</p></div><button type="button" class="taste" data-a="pulsAn">Verbinden</button>${demoknopf('zweit')}<details><summary class="textknopf">Deine Uhr fehlt in der Liste?</summary><div class="stapel" style="margin-top:6px"><p>Sie muss beim Senden deinen Puls anzeigen. Ältere Modelle senden nur an andere Garmin-Geräte, dann hilft ein Brustgurt mit Bluetooth.</p><button type="button" class="taste zweit" data-a="pulsAlle">Alle Geräte zeigen</button></div></details>`;
};
const zeigen = () => { if (blatt && !blatt.isConnected) blatt = null; if (blatt) { const y = blatt.scrollTop; blatt.innerHTML = inhalt(); blatt.scrollTop = y; werte(); } F.liveTicken && F.liveTicken(); };
let takt = 0;
const werte = () => {
  const r = blatt && blatt.isConnected ? blatt : null, e = r && $('#pu-z', r); if (!e) return; const p = P.jetzt(), zo = p ? F.zoneVon(A.S, p) : null, c = $('#pu-c', r), h = $('#pu-h', r);
  e.textContent = p || '–'; c.hidden = zo === null; if (zo !== null) c.textContent = zo ? 'Zone ' + zo + ', ' + F.ZONEN[zo][2].toLowerCase() : 'Ruhe'; h.classList.toggle('laut', !!p); if (p && Math.abs(60 / p - (takt || 0)) > .05) h.style.setProperty('--takt', (takt = 60 / p).toFixed(2) + 's');
  $('#pu-n', r).textContent = P.stand === 'sucht' ? 'Verbindung weg. Ich versuche es weiter.' : p ? (P.name === 'Beispielpuls' ? 'Beispielpuls, keine echte Messung' : 'Verbunden' + (P.name ? ' mit ' + P.name : '')) : P.sitzt ? 'Verbunden. Warte auf den ersten Wert.' : 'Verbunden, aber der Sensor liegt nicht an.'; linie($('#pu-k', r)); const v = P.hfv(), ve = $('#pu-v', r); ve.hidden = v === null; if (v !== null) ve.innerHTML = `<b class="fett">HFV jetzt ${v} ms</b> <span class="leise">aus der letzten Minute. Aussagekräftig nur im Sitzen oder Liegen.</span>`;
};
/* die letzte Minute als Linie */
const linie = c => {
  if (!c) return; const w = c.clientWidth, h = c.clientHeight, q = Math.min(3, devicePixelRatio || 1); if (!w) return; if (c.width !== Math.round(w * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); } const x = c.getContext('2d'), t = sek(), L = P.spur.filter(s => t - s[0] <= 61); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h); if (!L.length) return;
  const st = getComputedStyle(c), farbe = st.getPropertyValue('--a').trim() || '#CF3A70', v = L.map(s => s[1]), mi = Math.min(...v), ma = Math.max(...v), m = (mi + ma) / 2, sp = Math.max(24, ma - mi + 10), u = Math.round((m - sp / 2) / 10) * 10, o = Math.max(u + 20, Math.round((m + sp / 2) / 10) * 10), X = s => (1 - (t - s) / 60) * (w - 44) , Y = p => 12 + (1 - (p - u) / (o - u)) * (h - 24);
  x.font = '500 13px ' + st.fontFamily; x.fillStyle = st.color; x.textBaseline = 'middle'; x.textAlign = 'right'; [u, o].forEach(p => { x.globalAlpha = .75; x.fillText(p, w, Y(p)); x.globalAlpha = .16; x.fillRect(0, Y(p) - .5, w - 36, 1); }); x.globalAlpha = 1;
  x.strokeStyle = farbe; x.lineWidth = 2.6; x.lineJoin = x.lineCap = 'round'; x.beginPath(); let vor = null; L.forEach(s => { const a = X(s[0]), b = Y(s[1]); vor === null || s[0] - vor > 8 ? x.moveTo(a, b) : x.lineTo(a, b); vor = s[0]; }); x.stroke(); const l = L[L.length - 1]; x.fillStyle = farbe; x.beginPath(); x.arc(X(l[0]), Y(l[1]), 5, 0, 7); x.fill();
};
setInterval(() => { if (blatt && !document.hidden) werte(); }, 1000);
F.akt.pulsBlatt = () => { blatt = F.blatt(inhalt(), { name: 'puls', beimZu: () => { blatt = null; takt = 0; if (P.stand === 'waehlt') setz('aus'); } }); requestAnimationFrame(werte); };
F.akt.pulsAn = () => { P.verbinden(false); };
F.akt.pulsAlle = () => { P.verbinden(true); };
F.akt.pulsAus = () => { const war = P.stand; P.trennen(); if (war === 'an') F.meldung('Puls getrennt'); };
F.akt.pulsBeispiel = () => P.beispiel();
/* Knopf im Training. In Claude nur bei den Beispieldaten, weil es dort sonst nichts zu tun gibt. */
P.knopf = () => P.huerde() === 'claude' && !(A.S && A.S.demo) ? '' : `<button type="button" class="wahl" data-a="pulsBlatt" aria-pressed="${P.an()}">${ic('herz', 'k')}${P.stand === 'sucht' ? 'Puls sucht …' : 'Puls live'}</button>`;
})();
