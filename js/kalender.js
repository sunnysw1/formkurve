/* Trainingstage im Kalender des Handys: als Abo, das sich mit dem Plan ändert, oder einmalig als Datei.
   Im Netz liegt der Kalender verschlüsselt. Der Schlüssel steckt nur im Link. Name, Werte und Ampel stehen nie darin. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
const falten = l => { const te = new TextEncoder(); let r = '', n = 0; for (const c of l) { const b = te.encode(c).length; if (n + b > 74) { r += '\r\n '; n = 1; } r += c; n += b; } return r; };
const sauber = t => String(t).replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\n/g, '\\n');
const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), kurz = d => d.replace(/-/g, '');
/* zeit: '' für ganztägig oder 'HH:MM' */
F.kalenderText = (S, zeit) => {
  const Z = /^([01]\d|2[0-3]):[0-5]\d$/.test(zeit || '') ? zeit : '', P = S.profil, stempel = utc(new Date(Date.UTC(...P.start.split('-').map((x, i) => i === 1 ? x - 1 : +x)))), o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Formkurve//Training//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Training', 'NAME:Training', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H'];
  /* diese Woche und die sieben danach; das Abo rückt von selbst weiter */
  const erste = Math.max(1, F.planwoche(S, F.heute())), letzte = Math.min(erste + 7, F.wochenzahl(S));
  for (let i = (erste - 1) * 7; i < letzte * 7; i++) {
    const d = F.plus(P.start, i), u = F.einheit(S, d, true), sz = F.schlenzAm && F.schlenzAm(S, d);
    if (sz) o.push('BEGIN:VEVENT', 'UID:schlenz' + kurz(d) + '@formkurve', 'DTSTAMP:' + stempel, 'DTSTART;VALUE=DATE:' + kurz(d), 'DTEND;VALUE=DATE:' + kurz(F.plus(d, 1)), 'TRANSP:TRANSPARENT', 'SUMMARY:Schlenztechnik', 'DESCRIPTION:' + sauber(sz.min + ' min\nWoche ' + sz.w + ': ' + F.SCHLENZPLAN[P.plan].wochen[sz.w - 1].t), 'END:VEVENT');
    if (!u || !u.zaehlt) continue; o.push('BEGIN:VEVENT', 'UID:' + kurz(d) + '@formkurve', 'DTSTAMP:' + stempel);
    if (Z) { const [h, m] = Z.split(':').map(Number), a = F.datum(d); a.setHours(h, m, 0, 0); o.push('DTSTART:' + utc(a), 'DTEND:' + utc(new Date(+a + u.min * 60000))); } else o.push('DTSTART;VALUE=DATE:' + kurz(d), 'DTEND;VALUE=DATE:' + kurz(F.plus(d, 1)), 'TRANSP:TRANSPARENT');
    o.push('SUMMARY:' + sauber(u.n + (u.opt ? ' (freiwillig)' : '')), 'DESCRIPTION:' + sauber([u.minT + ' min', u.art === 'schwimmen' ? F.schwimmsatz(u.k, u.m, u.x).kurz : u.k === 'laufstufe' ? F.stufeText(u.x.stufe || 0) : u.x && u.x.r ? F.reiheText(u) : u.zone ? 'Zone ' + u.zone + ', ' + F.ZONEN[u.zone][2].toLowerCase() : u.ueb ? u.ueb.length + ' Übungen' : '', 'Die zweite Option und alle Details stehen in der App.'].filter(Boolean).join('\n')));
    if (Z) o.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT30M', 'DESCRIPTION:' + sauber(u.n), 'END:VALARM'); o.push('END:VEVENT');
  }
  o.push('END:VCALENDAR'); return o.map(falten).join('\r\n') + '\r\n';
};
if (typeof document === 'undefined') return;
const basis = () => String(globalThis.FORM_SERVER || '').replace(/\/+$/, '');
F.kalenderLink = k => basis().replace(/^https?:/, 'webcal:') + '/kalender/' + F.codeNorm(k.code) + '.ics';
F.kalenderMoeglich = () => !!basis() && F.krypto();
/* nur hochladen, wenn sich etwas geändert hat */
const merker = pid => 'form.kal.' + pid; let kz = 0;
F.kalenderHoch = async (S, pid) => { const k = S.kalender; if (!k || !k.code) return; const t = F.kalenderText(S, k.zeit), alt = F.geraet.js(merker(pid), null); if (alt && alt.c === k.code && alt.t === t) return; const A = await F.ablage(); if (!A || A.art !== 'server') throw new Error('Der Speicher ist gerade nicht erreichbar.'); const s = await F.schluessel(k.code); await A.lesen(s.id); await A.schreiben(s.id, await F.packen({ ics: t }, s.k), k.recht); F.geraet.leg(merker(pid), JSON.stringify({ c: k.code, t })); };
F.kalenderBald = () => { const { S, pid, nur } = F.A; if (nur || !S || !S.kalender || !S.kalender.code) return; clearTimeout(kz); kz = setTimeout(() => F.kalenderHoch(S, pid).catch(() => {}), 3000); };
F.kalenderAn = async (S, pid, zeit) => { const neu = { code: F.neuerCode('K'), recht: [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join(''), zeit, z: F.jetzt() }; await F.kalenderHoch({ ...S, kalender: neu }, pid); S.kalender = neu; };
F.kalenderAus = async (S, pid) => { const k = S.kalender; if (!k || !k.code) return; const A = await F.ablage(); if (!A) throw new Error('Der Speicher ist gerade nicht erreichbar.'); await A.loeschen((await F.schluessel(k.code)).id, k.recht); S.kalender = { code: null, z: F.jetzt() }; F.geraet.weg(merker(pid)); };
})();
