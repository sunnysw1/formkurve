/* Einlesen: Aktivitäten aus Garmin (FIT, TCX, GPX, ZIP) und Uhrwerte aus Text oder Kurzbefehl */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* ---------- FIT: das Originalformat der Uhr ---------- */
const GR = { 0: 1, 1: 1, 2: 1, 3: 2, 4: 2, 5: 4, 6: 4, 7: 1, 8: 4, 9: 8, 10: 1, 11: 2, 12: 4, 13: 1, 14: 8, 15: 8, 16: 8 };
const lies = (dv, o, typ, le) => {
  switch (typ & 31) {
    case 0: case 2: case 10: case 13: { const v = dv.getUint8(o); return v === 255 ? null : v; }
    case 1: { const v = dv.getInt8(o); return v === 127 ? null : v; }
    case 3: { const v = dv.getInt16(o, le); return v === 32767 ? null : v; }
    case 4: case 11: { const v = dv.getUint16(o, le); return v === 65535 ? null : v; }
    case 5: { const v = dv.getInt32(o, le); return v === 2147483647 ? null : v; }
    case 6: case 12: { const v = dv.getUint32(o, le); return v === 4294967295 ? null : v; }
    case 8: return dv.getFloat32(o, le); case 9: return dv.getFloat64(o, le);
  }
  return null;
};
const EPOCHE = 631065600; // 31.12.1989 in Unix-Sekunden
F.fit = buf => {
  const dv = new DataView(buf); if (buf.byteLength < 14) throw new Error('Datei zu kurz');
  const kopf = dv.getUint8(0), len = dv.getUint32(4, true); if (dv.getUint32(8, false) !== 0x2E464954) throw new Error('Keine FIT-Datei');
  const def = {}, rec = [], ses = []; let o = kopf, zeit = 0; const ende = Math.min(kopf + len, buf.byteLength);
  const daten = L => {
    const D = def[L]; if (!D) throw new Error('FIT-Datei beschädigt'); const m = {};
    D.f.forEach(([n, gr, t]) => { if (o + gr > ende) throw new Error('FIT-Datei beschädigt'); if (gr >= (GR[t & 31] || 1) && (t & 31) !== 7) m[n] = lies(dv, o, t, D.le); o += gr; });
    o += D.dev; return [D.g, m];
  };
  while (o < ende) {
    const h = dv.getUint8(o++);
    let erg = null, ts = null;
    if (h & 0x80) { const a = h & 31, alt = zeit & 31; zeit = (zeit & ~31) + a + (a < alt ? 32 : 0); ts = zeit; erg = daten(h >> 5 & 3); }
    else if (h & 0x40) {
      const L = h & 15; o++; const le = dv.getUint8(o++) === 0, g = dv.getUint16(o, le); o += 2; const n = dv.getUint8(o++), f = [];
      for (let i = 0; i < n; i++) { f.push([dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2)]); o += 3; }
      let dev = 0; if (h & 0x20) { const k = dv.getUint8(o++); for (let i = 0; i < k; i++) { dev += dv.getUint8(o + 1); o += 3; } }
      def[L] = { le, g, f, dev }; continue;
    } else erg = daten(h & 15);
    const [g, m] = erg; if (m[253]) { zeit = m[253]; ts = zeit; }
    if (g === 20 && ts) rec.push({ t: ts + EPOCHE, p: m[3] ?? null, d: m[5] != null ? m[5] / 100 : null, v: (m[73] ?? m[6]) != null ? (m[73] ?? m[6]) / 1000 : null, w: m[7] ?? null });
    if (g === 18) ses.push(m);
  }
  const s = ses[0] || {}, SP = { 1: 'laufen', 2: 'rad', 5: 'schwimmen', 11: 'gehen', 17: 'gehen', 10: 'kraft', 4: 'kraft' };
  return fertig({ art: SP[s[5]] || 'sonst', start: s[2] ? (s[2] + EPOCHE) * 1000 : null, sek: s[8] != null ? s[8] / 1000 : null, km: s[9] != null ? s[9] / 1e5 : null, puls: s[16] ?? null, pmax: s[17] ?? null, watt: s[20] ?? null, rec, quelle: 'FIT' });
};

/* ---------- TCX und GPX ---------- */
const alle = (r, n) => [...r.getElementsByTagNameNS('*', n)], eins = (r, n) => alle(r, n)[0], txt = (r, n) => { const e = eins(r, n); return e ? e.textContent.trim() : null; };
F.xml = t => {
  const doc = new DOMParser().parseFromString(t, 'text/xml'); if (eins(doc, 'parsererror')) throw new Error('Datei ist nicht lesbar');
  if (eins(doc, 'TrainingCenterDatabase')) {
    const a = eins(doc, 'Activity'); if (!a) throw new Error('Keine Aktivität gefunden');
    const sp = (a.getAttribute('Sport') || '').toLowerCase(), rec = alle(a, 'Trackpoint').map(p => { const h = eins(p, 'HeartRateBpm'); return { t: Date.parse(txt(p, 'Time')) / 1000, p: h ? +txt(h, 'Value') : null, d: txt(p, 'DistanceMeters') != null ? +txt(p, 'DistanceMeters') : null, v: null, w: txt(p, 'Watts') != null ? +txt(p, 'Watts') : null }; }).filter(p => p.t);
    const laps = alle(a, 'Lap'), sum = n => laps.reduce((s, l) => { const e = [...l.children].find(c => c.localName === n); return s + (e ? +e.textContent : 0); }, 0);
    return fertig({ art: /run/.test(sp) ? 'laufen' : /bik|cycl/.test(sp) ? 'rad' : /swim/.test(sp) ? 'schwimmen' : 'sonst', start: rec[0] ? rec[0].t * 1000 : Date.parse(laps[0] && laps[0].getAttribute('StartTime')) || null, sek: sum('TotalTimeSeconds') || null, km: sum('DistanceMeters') / 1000 || null, rec, quelle: 'TCX' });
  }
  if (eins(doc, 'gpx')) {
    const ty = (txt(doc, 'type') || '').toLowerCase(); let d = 0, v = null; const R = 6371000, g = Math.PI / 180;
    const rec = alle(doc, 'trkpt').map(p => { const la = +p.getAttribute('lat'), lo = +p.getAttribute('lon'); if (v) { const a = Math.sin((la - v[0]) * g / 2) ** 2 + Math.cos(la * g) * Math.cos(v[0] * g) * Math.sin((lo - v[1]) * g / 2) ** 2; d += 2 * R * Math.asin(Math.min(1, Math.sqrt(a))); } v = [la, lo]; const h = txt(p, 'hr'); return { t: Date.parse(txt(p, 'time')) / 1000, p: h ? +h : null, d, v: null, w: null }; }).filter(p => p.t);
    if (!rec.length) throw new Error('Keine Zeitpunkte gefunden');
    return fertig({ art: /run|laufen|^9$/.test(ty) ? 'laufen' : /bik|cycl|rad|^1$/.test(ty) ? 'rad' : /swim/.test(ty) ? 'schwimmen' : /walk|hik/.test(ty) ? 'gehen' : 'sonst', start: rec[0].t * 1000, sek: null, km: d / 1000, rec, quelle: 'GPX' });
  }
  throw new Error('Format nicht erkannt');
};
/* Kennzahlen vervollständigen und Pulskurve auf höchstens 120 Punkte verkleinern */
const fertig = a => {
  const r = a.rec.filter(x => x.t).sort((x, y) => x.t - y.t); if (!a.start && r[0]) a.start = r[0].t * 1000; if (!a.start) throw new Error('Kein Datum in der Datei');
  if (!a.sek) { let s = 0; for (let i = 1; i < r.length; i++) { const dt = r[i].t - r[i - 1].t; if (dt < 60) s += dt; } a.sek = s; }
  if (a.km == null) { const l = r.map(x => x.d).filter(x => x != null); if (l.length) a.km = l[l.length - 1] / 1000; }
  const p = r.filter(x => x.p > 25 && x.p < 240); let zs = 0, ps = 0; const zeit = {};
  for (let i = 0; i < p.length; i++) { const dt = i ? Math.min(30, Math.max(0, p[i].t - p[i - 1].t)) : 1; zs += dt; ps += dt * p[i].p; zeit[p[i].p] = (zeit[p[i].p] || 0) + dt; }
  if (!a.puls && zs) a.puls = Math.round(ps / zs); if (!a.pmax && p.length) a.pmax = Math.max(...p.map(x => x.p));
  const t0 = r[0] ? r[0].t : 0, n = Math.min(120, p.length), kurve = [];
  for (let i = 0; i < n; i++) { const t = p.slice(Math.floor(i * p.length / n), Math.max(Math.floor(i * p.length / n) + 1, Math.floor((i + 1) * p.length / n))); kurve.push([Math.round((t[0].t - t0) / 6) / 10, Math.round(t.reduce((s, x) => s + x.p, 0) / t.length)]); }
  return { art: a.art, start: a.start, min: Math.round((a.sek || 0) / 6) / 10, km: a.km > 0 ? Math.round(a.km * 100) / 100 : null, puls: a.puls || null, pmax: a.pmax || null, watt: a.watt || null, kurve, zeit, quelle: a.quelle };
};
/* Zeit je Pulszone in Sekunden, aus der Häufigkeit der Pulswerte */
F.zonenzeit = (S, zeit) => { const z = [0, 0, 0, 0, 0, 0]; if (!F.maxpuls(S)) return null; Object.entries(zeit || {}).forEach(([p, s]) => { z[F.zoneVon(S, +p)] += s; }); return z.map(Math.round); };

/* ---------- ZIP: Garmin verpackt das Original in eine ZIP-Datei ---------- */
F.zip = async buf => {
  const dv = new DataView(buf); let e = buf.byteLength - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('ZIP-Datei ist beschädigt');
  let o = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true), aus = [];
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(o, true) !== 0x02014b50) break; const art = dv.getUint16(o + 10, true), gr = dv.getUint32(o + 20, true), nl = dv.getUint16(o + 28, true), xl = dv.getUint16(o + 30, true), cl = dv.getUint16(o + 32, true), lo = dv.getUint32(o + 42, true), name = new TextDecoder().decode(new Uint8Array(buf, o + 46, nl)); o += 46 + nl + xl + cl;
    if (!/\.(fit|tcx|gpx)$/i.test(name)) continue; const s = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), roh = buf.slice(s, s + gr);
    if (art === 0) aus.push([name, roh]); else if (art === 8 && globalThis.DecompressionStream) aus.push([name, await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()]); else throw new Error('ZIP kann hier nicht entpackt werden. Bitte die FIT-Datei einzeln wählen.');
  }
  if (!aus.length) throw new Error('In der ZIP-Datei ist keine Aktivität'); return aus;
};
F.datei = async (name, buf) => {
  const u = new Uint8Array(buf); if (u[0] === 0x50 && u[1] === 0x4B) { const l = await F.zip(buf); return F.datei(l[0][0], l[0][1]); }
  if (u.length > 12 && String.fromCharCode(u[8], u[9], u[10], u[11]) === '.FIT') return F.fit(buf);
  const t = new TextDecoder().decode(u).replace(/^\uFEFF/, '').trim(); if (t[0] === '<') return F.xml(t);
  throw new Error('Diese Datei kenne ich nicht. Es gehen FIT, TCX, GPX oder ZIP aus Garmin Connect.');
};

/* ---------- Uhrwerte aus Text: getippt, diktiert, eingefügt oder als JSON aus dem Kurzbefehl ---------- */
F.werteAusText = text => {
  const t = String(text || '').trim(), w = {}; if (!t) return w;
  const set = (k, v) => { v = Math.round(v); const G = F.WERTE[k]; if (G ? v >= G.von && v <= G.bis : v >= 0 && v <= 960) w[k] = v; };
  if (/^[[{]/.test(t)) {
    try {
      const flach = {}, geh = (o, p) => { if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => v && typeof v === 'object' ? geh(v, k) : (flach[(p + '.' + k).toLowerCase()] = v, flach[k.toLowerCase()] ??= v)); }; geh(JSON.parse(t), '');
      const n = (...k) => { for (const x of k) { const v = flach[x.toLowerCase()]; if (v !== undefined && v !== null && v !== '' && !isNaN(v)) return +v; } return null; }, setz = (k, v, f = 1) => v !== null && set(k, v * f);
      setz('rp', n('restingHeartRate', 'ruhepuls')); setz('hfv', n('lastNightAvg', 'hrv', 'hfv')); setz('bb', n('bodyBatteryMostRecentValue', 'bodyBattery', 'bodybattery')); setz('stress', n('averageStressLevel', 'stress')); setz('schritte', n('totalSteps', 'steps', 'schritte'));
      setz('schlaf', n('sleepTimeSeconds'), 1 / 60); setz('schlaf', n('schlafminuten')); setz('sp', n('overall.value', 'sleepScore', 'schlafpunkte', 'punkte')); setz('tief', n('deepSleepSeconds'), 1 / 60); setz('leicht', n('lightSleepSeconds'), 1 / 60); setz('rem', n('remSleepSeconds'), 1 / 60); setz('wach', n('awakeSleepSeconds'), 1 / 60);
      return w;
    } catch (e) { /* dann als Text lesen */ }
  }
  const s = ' ' + t.toLowerCase().replace(/\u202f|\u00a0/g, ' ').replace(/(\d)[ .](?=\d{3}(\D|$))/g, '$1') + ' ', zahl = m => m ? +m[1].replace(',', '.') : null;
  const f = (k, r) => { const v = zahl(s.match(r)); if (v !== null) set(k, v); };
  f('rp', /(?:ruhe\s?puls|ruheherzfrequenz|rhr|resting(?: heart rate)?)\D{0,18}(\d{2,3})/); f('hfv', /(?:hfv|hrv|herzfrequenzvariabilit[äa]t)\D{0,18}(\d{1,3})/); f('bb', /body\s?batt?er[yie]+\D{0,18}(\d{1,3})/); f('stress', /stress\D{0,18}(\d{1,3})/); f('schritte', /(?:schritte|steps)\D{0,12}(\d{2,6})/); if (!('schritte' in w)) f('schritte', /(\d{3,6})\s*(?:schritte|steps)/);
  let m = s.match(/(\d{1,2})\s*(?:h|std\.?|stunden?)\b\s*(?:und\s*)?(?:(\d{1,2})\s*(?:m|min\.?|minuten)?\b)?/) || s.match(/schlaf\D{0,18}(\d{1,2}):(\d{2})/); const k = s.match(/(\d{1,2})[,.](\d{1,2})\s*(?:h|std\.?|stunden)\b/);
  if (k) set('schlaf', +(k[1] + '.' + k[2]) * 60); else if (m && +m[1] < 17) set('schlaf', +m[1] * 60 + (+m[2] || 0));
  f('sp', /(?:schlafpunkte|schlaf\s?score|schlafindex|sleep score|punkte)\D{0,12}(\d{1,3})\b/); if (!('sp' in w)) f('sp', /(\d{1,3})\s*punkte/);
  return w;
};
})();
