/* Figur und Trikotfarbe: Es gibt zwei Figuren. Ihre Bilder sind einmal in Rosa gespeichert, jede andere Farbe rechnet das Gerät selbst um. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
/* Zielfarbe: Farbton, Sättigung, Helligkeit */
const TON = { blau: [213, 1.02, .90], petrol: [182, .92, .72], gruen: [152, .80, .74], apricot: [22, .92, 1.16], lila: [260, .74, 1] };
const kl = x => x < 0 ? 0 : x > 1 ? 1 : x;
/* Ein Farbwert (0 bis 1) im neuen Trikot. Haut, Lippen und Haare bleiben, wie sie sind. */
F.ton = (r, g, b, art) => {
  const T = TON[art], hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (!T || d < 1e-6 || g > lo + 1e-9) return [r, g, b];
  const h = hi === r ? 360 + 60 * (g - b) / d : 240 + 60 * (r - g) / d, s = d / hi; if (h <= 292) return [r, g, b];
  const w = kl((h - 292) / 12) * Math.max(kl((s - .16) / .14), kl((s - .04) / .05) * kl((h - 300) / 8) * kl((346 - h) / 6)) * Math.max(kl((351 - h) / 7), kl((359 - h) / 4) * kl((s - .52) / .10)); if (w <= 0) return [r, g, b];
  const H = (((h - 326) * .3 + T[0]) % 360 + 360) % 360 / 60, S = s * (1 - w) + kl(s * T[1]) * w, V = hi * (1 - w) + kl(hi * T[2]) * w, q = Math.min(1, w * 1.7), f = n => { const k = (n + H) % 6; return V - V * S * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [r * (1 - q) + f(5) * q, g * (1 - q) + f(3) * q, b * (1 - q) + f(1) * q];
};
/* Tafel mit den Unterschieden für 64 Stufen je Grundfarbe: einmal rechnen, dann nur noch nachschlagen */
const tafeln = {};
F.tontafel = art => tafeln[art] || (tafeln[art] = (() => {
  const t = new Int16Array(64 * 64 * 64 * 3); for (let r = 0; r < 64; r++) for (let b = 0; b < 64; b++) for (let g = 0, m = Math.min(r, b); g <= m; g++) { const a = [r, g, b].map(x => (x * 4 + 1.5) / 255), n = F.ton(a[0], a[1], a[2], art), i = (r << 12 | g << 6 | b) * 3; for (let j = 0; j < 3; j++) t[i + j] = Math.round((n[j] - a[j]) * 255); } return t;
})());
/* Ganzes Bild umfärben. An den Rändern mischen sich Stoff und Haut zu Rot. Dort zählt, wie viel Stoff im Bildpunkt steckt, und die Änderung kommt vom nächsten Stoffpunkt. */
let D = new Int16Array(0), N = new Uint8Array(0);
F.toene = (d, t, w) => {
  const n = d.length >> 2; if (N.length < n) { D = new Int16Array(n * 4); N = new Uint8Array(n); } N.fill(0, 0, n); let rot = 0;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    if (!d[j + 3]) continue; const r = d[j], g = d[j + 1], b = d[j + 2]; if (r - g < 14 && b - g < 14) continue; let x = 0, y = 0, z = 0;
    if (g < r && g < b) { const k = ((r >> 2) << 12 | (g >> 2) << 6 | b >> 2) * 3; x = t[k]; y = t[k + 1]; z = t[k + 2]; }
    if (Math.abs(x) + Math.abs(y) + Math.abs(z) > 84 && b - g > 26) { N[i] = 1; D[j] = x; D[j + 1] = y; D[j + 2] = z; D[j + 3] = b - g; } else if (r - g > 26 && b - g > -14) { N[i] = 255; rot++; } else { d[j] = r + x; d[j + 1] = g + y; d[j + 2] = b + z; }
  }
  if (rot) { const nb = [-1, -w, -w - 1, -w + 1], gang = (i, v) => { if (N[i] < 2) return; let m = N[i], q = -1; for (const o of nb) { const k = i + o * v; if (k >= 0 && k < n && N[k] && N[k] < 7 && N[k] + 1 < m) { m = N[k] + 1; q = k; } } if (q >= 0) { N[i] = m; q *= 4; const j = i * 4; D[j] = D[q]; D[j + 1] = D[q + 1]; D[j + 2] = D[q + 2]; D[j + 3] = D[q + 3]; } }; for (let i = 0; i < n; i++) gang(i, 1); for (let i = n - 1; i >= 0; i--) gang(i, -1); }
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const m = N[i]; if (!m) continue; const r = d[j], g = d[j + 1], b = d[j + 2]; let a = 1, x = D[j], y = D[j + 1], z = D[j + 2];
    if (m === 255) { if (g < r && g < b) { const k = ((r >> 2) << 12 | (g >> 2) << 6 | b >> 2) * 3; x = t[k]; y = t[k + 1]; z = t[k + 2]; } else continue; } else if (m > 1) a = kl((b - g + 20) / (D[j + 3] + 20));
    d[j] = r + x * a; d[j + 1] = g + y * a; d[j + 2] = b + z * a;
  }
  return d;
};
if (typeof document === 'undefined') return;

/* Welche Figur, welche Farbe */
F.FIGUR = { dunkel: ['Dunkle Locken', 'd'], blond: ['Blonde Haare', 'h'] };
F.figurArt = S => { const f = S && S.einst && S.einst.figur; return F.FIGUR[f] ? f : S && S.profil && S.profil.plan === 'schulter' ? 'blond' : 'dunkel'; };
F.variante = S => F.FIGUR[F.figurArt(S)][1];
/* Manche Browser verfälschen ausgelesene Bilder zum Schutz vor Verfolgung. Dann bleibt das Trikot rosa. */
let lesbar = null; const flaeche = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const kannLesen = () => { if (lesbar === null) try { const c = flaeche(4, 4), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = 'rgb(207,60,114)'; x.fillRect(0, 0, 4, 4); const d = x.getImageData(0, 0, 4, 4).data; lesbar = [...d].every((v, i) => Math.abs(v - [207, 60, 114, 255][i % 4]) < 8); } catch (e) { lesbar = false; } return lesbar; };
F.trikot = () => { const f = document.documentElement.dataset.farbe; return TON[f] && kannLesen() ? f : ''; };
/* Ausschnitt eines Bildes in der Trikotfarbe */
F.gefaerbt = (bild, x, y, w, h, art) => { const c = flaeche(w, h), k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(bild, x, y, w, h, 0, 0, w, h); const d = k.getImageData(0, 0, w, h); F.toene(d.data, F.tontafel(art), w); k.putImageData(d, 0, 0); return c; };

/* Stehende Bilder: erst zeigen, wenn die Farbe stimmt */
const fertig = new Map(), ziel = u => { const f = F.trikot(); return !f ? u : fertig.get(f + '|' + u) || ''; };
F.figurbild = (u, zus = '') => { const a = ziel(u); return `<img ${zus} data-bild="${u}"${a ? '' : ' data-roh'} src="${a || u}" alt="">`; };
F.umkleiden = () => document.querySelectorAll('img[data-bild]').forEach(i => { const u = i.dataset.bild, a = ziel(u); i.toggleAttribute('data-roh', !a); if (i.getAttribute('src') !== (a || u)) i.src = a || u; else if (!a && i.complete && i.naturalWidth) faerbe(i); });
const faerbe = i => {
  const u = i.dataset.bild, f = F.trikot(); if (!u || i.getAttribute('src') !== u) return; if (!f) { i.removeAttribute('data-roh'); return; } const k = f + '|' + u, nimm = a => { if (i.dataset.bild === u && F.trikot() === f) { i.src = a; i.removeAttribute('data-roh'); } };
  if (fertig.has(k)) return nimm(fertig.get(k)); try { F.gefaerbt(i, 0, 0, i.naturalWidth, i.naturalHeight, f).toBlob(b => { if (!b) return i.removeAttribute('data-roh'); if (!fertig.has(k)) fertig.set(k, URL.createObjectURL(b)); nimm(fertig.get(k)); }); } catch (e) { i.removeAttribute('data-roh'); }
};
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && 'roh' in i.dataset) faerbe(i); }, true);
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && 'roh' in i.dataset) i.removeAttribute('data-roh'); }, true);
})();
