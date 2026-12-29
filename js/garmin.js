/* Garmin: holt die eigenen Werte von selbst, mit dem offiziellen Schlüssel aus Garmin Connect (Personal API, nur lesen).
   Garmin antwortet Web-Apps nicht direkt. Der Abruf läuft deshalb über die eigene Brücke (server/worker.js), die nur durchreicht und nichts aufhebt.
   Gespeichert wird der Schlüssel nur auf diesem Gerät. Er kommt nie in die Sicherung, nie in den Abgleich und nie zum Trainer. */
(() => {
'use strict';
const F = globalThis.F, { esc, z, ic } = F, A = F.A, auf = F.auf, { $ } = F.form, { titel } = F.teile, { kopf } = F.kopfzeilen;
const TOKEN = '/personalapitoken-service/personal-api/personal-api-key/token', SEITE = 'https://connect.garmin.com/app/settings/personalApiToken';
const G = F.garmin = { laeuft: false, text: '' };
const ort = pid => 'form.garmin.' + pid;
G.lade = (pid = A.pid) => pid ? F.geraet.js(ort(pid), null) : null;
G.setz = (o, pid = A.pid) => { if (!pid) return; if (!o) { F.geraet.weg(ort(pid)); return; } F.geraet.leg(ort(pid), JSON.stringify({ ...(G.lade(pid) || {}), ...o })); };
G.an = () => { const g = G.lade(); return !!(g && g.k); };
/* Ohne eigene Brücke gibt es keinen Abruf */
const basis = () => globalThis.FORM_SERVER ? String(globalThis.FORM_SERVER).replace(/\/+$/, '') + '/garmin' : '';
G.geht = () => !!basis();

/* ---------- Abruf ---------- */
class Halt extends Error { constructor(art, text) { super(text); this.art = art; } }
G.Halt = Halt;
const TEXT = {
  netz: 'Gerade kein Internet.', sperre: 'Die Brücke zu Garmin antwortet gerade nicht. Ich versuche es später noch einmal.', schluessel: 'Garmin nimmt den Schlüssel nicht an. Ist er abgelaufen oder unvollständig kopiert?', pause: 'Garmin bremst gerade. Ich versuche es später noch einmal.'
};
const frist = (p, ms) => { let u; return Promise.race([p, new Promise((_, n) => { u = setTimeout(() => n(new Halt('netz', 'Garmin antwortet gerade nicht.')), ms); })]).finally(() => clearTimeout(u)); };
const ruf = async (pfad, recht, post) => {
  let r = null; try { r = await frist(fetch(basis() + pfad, { method: post ? 'POST' : 'GET', headers: { Authorization: recht }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }), 25000); } catch (e) { if (e instanceof Halt) throw e; const weg = navigator.onLine === false; throw new Halt(weg ? 'netz' : 'sperre', weg ? TEXT.netz : TEXT.sperre); }
  if (r.status === 401 || r.status === 403) throw new Halt('schluessel', TEXT.schluessel); if (r.status === 429) throw new Halt('pause', TEXT.pause);
  if (r.status === 204 || r.status === 404) return null; if (!r.ok) throw new Halt('fehler', 'Garmin meldet Fehler ' + r.status + '.'); return r;
};
/* Der Schlüssel wird gegen eine Eintrittskarte getauscht, die 24 Stunden gilt */
G.karteLesen = t => { let s = String(t || '').trim(); if (s[0] === '{') try { const o = JSON.parse(s); s = o.access_token || o.accessToken || o.token || ''; } catch (e) { s = ''; } s = s.replace(/^"|"$/g, ''); const p = s.split('.'); if (p.length !== 3) return null; try { const j = JSON.parse(atob(p[1].replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(p[1].length / 4) * 4, '='))); return { t: s, bis: +j.exp * 1000 || F.jetzt() + 36e5 }; } catch (e) { return null; } };
const karte = async (k, neu) => { const g = G.lade() || {}; if (!neu && g.t && g.bis - F.jetzt() > 36e5) return g.t; const r = await ruf(TOKEN, 'ApiKey ' + k, true), c = r && G.karteLesen(await r.text()); if (!c) throw new Halt('schluessel', TEXT.schluessel); if (G.an()) G.setz(c); return c.t; };
const hol = async (S, pfad, art = 'json') => {
  let r; try { r = await ruf(pfad, 'Bearer ' + await karte(S.k)); } catch (e) { if (e.art !== 'schluessel' || S.neu) throw e; S.neu = true; r = await ruf(pfad, 'Bearer ' + await karte(S.k, true)); }
  if (!r) return null; if (art === 'datei') return r.arrayBuffer(); const t = await r.text(); if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; }
};

/* ---------- Übersetzen: aus Garmins Feldern werden unsere Werte ---------- */
const zahl = (v, von, bis, f = 1) => { if (v === null || v === undefined || v === '' || isNaN(v)) return undefined; const x = Math.round(+v * f); return x >= von && x <= bis ? x : undefined; };
/* Zeitangaben kommen als Zahl oder als Text ohne Zeitzone. Gemeint ist dann Weltzeit. */
G.zeit = t => { if (t === null || t === undefined || t === '') return null; if (typeof t === 'number') return t; if (/^\d{12,}$/.test(t)) return +t; const s = String(t).replace(' ', 'T'), d = Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(s) ? s : s + 'Z'); return isNaN(d) ? null : d; };
G.tag = u => { const h = u.heartRate || {}, b = u.bodyBattery || {}, s = u.stress || {}, m = (u.movement || {}).steps || {}; return { rp: zahl(h.restingValue ?? u.restingHeartRate, 25, 130), bb: zahl(b.maxValue ?? u.bodyBatteryHighestValue, 1, 100), stress: zahl(s.avgLevel ?? u.averageStressLevel, 0, 100), schritte: zahl(m.value ?? u.totalSteps, 0, 80000) }; };
G.nacht = n => {
  const p = n.sleepScores || {}, a = G.zeit(n.sleepStartTimestampGMT), b = G.zeit(n.sleepEndTimestampGMT), d = n.calendarDate, w = { schlaf: zahl(n.sleepTimeSeconds, 1, 960, 1 / 60), sp: zahl((p.overall || {}).value, 1, 100), tief: zahl(n.deepSleepSeconds, 0, 700, 1 / 60), leicht: zahl(n.lightSleepSeconds, 0, 700, 1 / 60), rem: zahl(n.remSleepSeconds, 0, 700, 1 / 60), wach: zahl(n.awakeSleepSeconds, 0, 700, 1 / 60), wachx: zahl(n.awakeCount, 0, 40) };
  if (!w.schlaf) return {}; if (a && b && F.gueltig(d)) { const null0 = F.datum(d).setHours(0, 0, 0, 0); w.ein = zahl((a - null0) / 60000, -720, 1440); w.auf = zahl((b - null0) / 60000, 0, 1440); } return w;
};
G.pulsreihe = h => { const D = h.heartRateValueDescriptors || [], ix = k => { const x = D.find(e => e && String(e.key).toLowerCase() === k); return x ? +x.index : k === 'timestamp' ? 0 : 1; }, t = ix('timestamp'), p = ix('heartrate'); return (h.heartRateValues || []).filter(x => Array.isArray(x) && x[t] && x[p]).map(x => [G.zeit(x[t]), +x[p]]); };
G.art = k => { k = String(k || '').toLowerCase(); return /hockey/.test(k) ? 'hockey' : /swim/.test(k) ? 'schwimmen' : /run|treadmill/.test(k) ? 'laufen' : /cycl|bik|ride/.test(k) ? 'rad' : /walk|hik/.test(k) ? 'gehen' : /strength/.test(k) ? 'kraft' : 'sonst'; };
/* Von Hand Eingetragenes bleibt stehen. Überschrieben wird nur, was leer ist oder schon von Garmin kam. */
G.eintragen = (S, d, w) => {
  if (!F.gueltig(d)) return 0; const t = S.tage[d] || {}, g = { ...(t.g || {}) }, neu = { ...t }; let n = 0;
  Object.entries(w).forEach(([k, v]) => { if (v === undefined || v === null) return; if ((neu[k] === undefined || neu[k] === (t.g || {})[k]) && neu[k] !== v) { neu[k] = v; n++; } if (g[k] !== v) { g[k] = v; n++; } });
  if (n) S.tage[d] = { ...neu, g, z: F.jetzt() }; return n;
};
/* Aktivität zuordnen: gleiche Startzeit oder gleiche Sportart am selben Tag, sonst neuer Eintrag */
G.einbauen = (S, a) => {
  const w = F.garminWerte(S, a), d = F.iso(new Date(a.start)), E = F.einheitenAm(S, d); if (Object.values(S.einheiten).some(e => e.gid === a.gid)) return null;
  const nah = E.find(e => !e.gid && e.start && Math.abs(e.start - a.start) < 12e5 && (e.art === a.art || e.quelle === 'live')) || E.find(e => !e.gid && e.art === a.art && !e.kurve);
  if (nah) { const { start, min, ...r } = w; Object.assign(nah, nah.quelle === 'live' ? r : w, { gid: a.gid, z: F.jetzt() }); if (nah.quelle === 'live') nah.quelle = 'live'; return nah; }
  const e = { ...F.garminNeuer(S, a, w), gid: a.gid, z: F.jetzt() }; S.einheiten[e.id] = e; return e;
};

/* ---------- Alles holen ---------- */
const plan = (g, heute) => { const alt = g.stand && F.gueltig(g.stand) ? g.stand : null, von = alt ? F.plus(alt < heute ? alt : heute, -1) : F.plus(heute, -27); return F.abstand(von, heute) > 27 ? F.plus(heute, -27) : von; };
G.holen = async laut => {
  const pid = A.pid, S = A.S, g = G.lade(); if (!g || !g.k || !S || S.demo || A.nur || S.live || G.laeuft) return false;
  G.laeuft = true; G.zeig && G.zeig(); const h = { k: g.k }, heute = F.heute(), von = plan(g, heute), erst = !g.stand; let neu = 0, akt = [], teil = 0; const luecken = [];
  const da = () => A.pid === pid && A.S === S, versuch = async (n, f) => { try { await f(); teil++; } catch (e) { if (!(e instanceof Halt) || ['netz', 'sperre', 'schluessel', 'pause'].includes(e.art)) throw e; luecken.push(n); } };
  try {
    await versuch('Tageswerte', async () => { const r = await hol(h, `/usersummary-service/v2/dailysummaries?startDate=${von}&endDate=${heute}`); if (da()) ((r && r.data) || []).forEach(u => { neu += G.eintragen(S, u.calendarDate, G.tag(u)); }); });
    await versuch('Schlaf', async () => { const r = await hol(h, `/sleep-service/sleep/dailySleepSummariesByDate?startDate=${von}&endDate=${heute}`); if (da()) (Array.isArray(r) ? r : []).forEach(u => { neu += G.eintragen(S, u.calendarDate, G.nacht(u)); }); });
    await versuch('HFV', async () => { const r = await hol(h, `/hrv-service/hrv/daily/${von}/${heute}`); if (da()) ((r && r.hrvSummaries) || []).forEach(u => { neu += G.eintragen(S, u.calendarDate, { hfv: zahl(u.lastNightAvg, 5, 250) }); }); });
    const ab = erst ? F.plus(heute, -6) : von; await versuch('Tagespuls', async () => { for (let d = ab; d <= heute; d = F.plus(d, 1)) { const r = await hol(h, '/wellness-service/wellness/dailyHeartRate?date=' + d); if (!da()) return; if (r) neu += F.pulsEinsortieren(S, G.pulsreihe(r), 'g'); } });
    await versuch('Aktivitäten', async () => {
      const r = await hol(h, `/activitylist-service/activities/search/activities?start=0&limit=20&startDate=${erst ? F.plus(heute, -13) : von}&endDate=${heute}`), L = (Array.isArray(r) ? r : []).filter(x => x && x.activityId && !x.parentId && !Object.values(S.einheiten).some(e => e.gid === x.activityId)).slice(0, 12);
      for (const x of L) {
        const start = G.zeit(x.startTimeGMT), art = G.art((x.activityType || {}).typeKey); if (!start || !(x.duration > 120)) continue; let a = { art, start, min: x.duration / 60, km: x.distance > 50 ? Math.round(x.distance / 10) / 100 : null, puls: zahl(x.averageHR, 30, 230) || null, pmax: zahl(x.maxHR, 30, 240) || null, watt: zahl(x.avgPower, 1, 900) || null, kurve: [], zeit: null };
        try { const b = await hol(h, '/download-service/files/activity/' + x.activityId, 'datei'); if (b && b.byteLength > 60) { const f = await F.datei('a.zip', b); a = { ...a, kurve: f.kurve, zeit: f.zeit, puls: f.puls || a.puls, pmax: f.pmax || a.pmax, watt: f.watt || a.watt }; } } catch (e) { if (e instanceof Halt && ['netz', 'pause'].includes(e.art)) throw e; }
        if (!da()) return; const e = G.einbauen(S, { ...a, gid: x.activityId }); if (e) { akt.push(e); neu++; }
      }
    });
    if (!da()) return false; if (!teil) throw new Halt('fehler', 'Garmin hat keine Werte geschickt.');
    G.setz({ stand: heute, letzte: F.jetzt(), fehler: null, luecken }); if (neu) F.sichern();
    if (neu && !F.stapel.length) F.zeige(); if (akt.length) F.meldung(akt.length === 1 ? 'Neu aus Garmin: ' + akt[0].n : akt.length + ' Aktivitäten aus Garmin übernommen', akt.length === 1 ? 'Ansehen' : undefined, akt.length === 1 ? () => auf.aktiv(akt[0].id) : undefined); else if (laut) F.meldung(neu ? 'Garmin-Werte sind da' : 'Alles ist auf dem neuesten Stand');
    return true;
  } catch (e) { const t = e instanceof Halt ? e.message : 'Der Abruf hat nicht geklappt.'; if (A.pid === pid && G.an()) { G.setz({ fehler: t, fart: e.art || 'fehler', letzterVersuch: F.jetzt() }); if (neu) { F.sichern(); if (!F.stapel.length) F.zeige(); } } if (laut && !(blatt && blatt.isConnected)) F.meldung(t); return false; }
  finally { G.laeuft = false; G.zeig && G.zeig(); }
};
/* Von selbst: beim Öffnen, wenn die App wieder nach vorn kommt und alle 15 Minuten, solange sie offen ist */
let uhr = 0; const RUHE = 9e5;
G.anstossen = (ms = 1500) => { clearTimeout(uhr); uhr = setTimeout(() => { const g = G.lade(); if (!g || !g.k || !G.geht() || document.hidden) return; const zuletzt = Math.max(g.letzte || 0, g.letzterVersuch || 0), warte = ['schluessel', 'sperre'].includes(g.fart) && g.fehler ? 216e5 : RUHE; if (F.jetzt() - zuletzt > warte) G.holen(false); }, ms); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) G.anstossen(900); }); addEventListener('online', () => G.anstossen(1500)); setInterval(() => { if (!document.hidden) G.anstossen(0); }, 6e4);

/* ---------- Blatt ---------- */
const wann = t => { const d = F.iso(new Date(t)); return (d === F.heute() ? 'heute' : 'am ' + F.dkurz(d)) + ' um ' + F.hm(t); };
G.kurz = () => { const g = G.lade(); return !G.geht() ? 'Aktivitäten aus einer Datei einlesen' : !g || !g.k ? 'Schlaf, HFV, Stress und Puls von selbst holen' : G.laeuft ? 'Holt gerade neue Werte …' : g.fehler ? 'Hakt: ' + g.fehler : g.letzte ? 'Zuletzt ' + wann(g.letzte) : 'Verbunden'; };
const liste = L => `<ol class="schritte">${L.map(t => `<li><span>${t}</span></li>`).join('')}</ol>`;
const einzeln = `<button type="button" class="textknopf" data-a="garmin" style="justify-self:center">Einzelne Datei einlesen</button>`;
const inhalt = () => {
  const g = G.lade();
  if (!F.eigenstaendig) return `${kopf('Garmin')}<p>Hier in Claude ist der Weg zu Garmin gesperrt. In der eigenen App holst du an dieser Stelle Schlaf, HFV, Stress, Body Battery und den Puls über den Tag.</p><button type="button" class="taste zweit" data-a="garmin">Einzelne Datei einlesen</button>`;
  if (A.S.demo) return `${kopf('Garmin')}<p>Mit den Beispieldaten geht das nicht. Leg zuerst dein eigenes Profil an.</p>`;
  if (!G.geht()) return `${kopf('Garmin')}<p>Garmin gibt Werte nicht direkt an Web-Apps heraus. Von selbst kommen sie, sobald die eigene Brücke im Netz eingeschaltet ist. Sie ist vorbereitet, aber noch nicht aktiv.</p><h2 style="padding-top:6px">Das geht schon jetzt</h2><div class="karte"><div class="liste"><button type="button" class="zeile" data-a="pulsBlatt"><span class="rund" style="width:40px;height:40px;background:var(--as);color:var(--at);border:0">${ic('herz', 'k')}</span><span class="haupt"><b>Puls live</b><small>Direkt von der Uhr, während des Trainings</small></span>${ic('weiter', 'k leise')}</button><button type="button" class="zeile" data-a="garmin"><span class="rund" style="width:40px;height:40px;background:var(--as);color:var(--at);border:0">${ic('datei', 'k')}</span><span class="haupt"><b>Einzelne Datei einlesen</b><small>Eine Aktivität aus Garmin Connect, mit Pulskurve</small></span>${ic('weiter', 'k leise')}</button></div></div>`;
  if (G.laeuft && (!g || !g.letzte)) return `${kopf('Garmin')}<div class="karte stapel mitte" role="status"><span class="schlaegt laut">${ic('uhr')}</span><p class="fett">Ich hole deine letzten vier Wochen …</p><p class="klein leise">Das dauert ungefähr eine halbe Minute.</p></div>`;
  if (g && g.k) return `${kopf('Garmin')}<div class="karte stapel"><div class="reihe">${ic(g.fehler ? 'achtung' : 'ok')}<span class="waechst"><b class="fett">${g.fehler ? 'Der Abruf hakt' : G.laeuft ? 'Hole neue Werte …' : 'Verbunden'}</b><br><small class="leise klein">${g.fehler ? esc(g.fehler) : g.letzte ? 'Zuletzt geholt ' + wann(g.letzte) : ''}</small></span></div>${g.luecken && g.luecken.length && !g.fehler ? `<p class="klein leise">Nicht bekommen: ${esc(g.luecken.join(', '))}. Nicht jede Uhr misst alles.</p>` : ''}</div><p class="klein leise">Die App holt neue Werte beim Öffnen und alle 15 Minuten, solange sie offen ist. Vorher muss deine Uhr mit Garmin Connect abgeglichen sein. Was du selbst einträgst, bleibt stehen.</p>${g.fart === 'schluessel' && g.fehler ? eingabe('Neuen Schlüssel einfügen') : `<button type="button" class="taste" data-a="garminJetzt" ${G.laeuft ? 'disabled' : ''}>Jetzt holen</button>`}<button type="button" class="taste zweit" data-a="garminAus">Trennen</button>${einzeln}`;
  return `${kopf('Garmin verbinden')}<p>Einmal einrichten, danach kommen Schlaf, HFV, Stress, Body Battery, Puls und Aktivitäten von selbst.</p><div class="karte stapel">${liste(['Öffne Garmin Connect im Browser und melde dich an.', 'Tippe auf „Create Key“ und wähle ein Jahr.', 'Kopiere den Schlüssel sofort. Garmin zeigt ihn nur einmal.', 'Füge ihn hier ein.'])}<a class="taste zweit" href="${SEITE}" target="_blank" rel="noopener noreferrer">Garmin Connect öffnen</a></div>${eingabe('Schlüssel')}<p class="hinweis">${ic('schloss')}<span>Der Schlüssel darf nur lesen und wird nur auf diesem Gerät gespeichert. Garmin erlaubt ihn nur für die eigenen Daten. Löschen kannst du ihn jederzeit in Garmin Connect.</span></p>${einzeln}`;
};
const eingabe = n => `<div class="karte stapel"><label class="feld"><span>${n}</span><input id="g-k" type="password" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="4000"></label><p class="klein" id="g-f" role="alert" style="color:var(--rot-t)" hidden></p><button type="button" class="taste" data-a="garminAn">Verbinden</button></div>`;
let blatt = null;
G.zeig = () => { if (blatt && blatt.isConnected && !$('#g-k', blatt)) { const y = blatt.scrollTop; blatt.innerHTML = inhalt(); blatt.scrollTop = y; } };
F.akt.garminKonto = () => { blatt = F.blatt(inhalt(), { name: 'garmin', beimZu: () => { blatt = null; if (F.oben('einst')) F.neu(); } }); };
F.akt.garminAn = async el => {
  const r = el.closest('.blatt'), f = $('#g-f', r), k = $('#g-k', r).value.replace(/\s+/g, ''); const sag = t => { f.textContent = t; f.hidden = false; };
  if (k.length < 12) return sag('Das sieht nicht nach einem ganzen Schlüssel aus.'); el.disabled = true; el.textContent = 'Prüfe den Schlüssel …'; f.hidden = true;
  const alt = G.lade(); G.setz(null); try { const t = await karte(k, true), c = G.karteLesen(t); G.setz({ ...(alt || {}), k, ...c, fehler: null, fart: null }); } catch (e) { if (alt) G.setz(alt); el.disabled = false; el.textContent = 'Verbinden'; return sag(e instanceof Halt ? e.message : 'Das hat nicht geklappt.'); }
  if (blatt === r) { r.innerHTML = inhalt(); } const p = G.holen(true); G.zeig(); if (await p) G.zeig();
};
F.akt.garminJetzt = () => G.holen(true);
F.akt.garminAus = () => { G.setz(null); if (blatt) blatt.innerHTML = inhalt(); F.meldung('Getrennt. Deine Werte bleiben in der App.'); };
})();
