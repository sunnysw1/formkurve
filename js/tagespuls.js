/* Puls über den Tag: 288 Felder zu je 5 Minuten. Gefüllt aus Garmin, aus dem Live-Puls und aus Trainings.
   Der Rechenteil läuft ohne Browser, damit er geprüft werden kann. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
const N = 288, AUFHEBEN = 90;

/* ---------- Ablegen: zwei Zeichen je Feld, ein Tag braucht nur 576 Zeichen ---------- */
F.kurveZu = a => Array.from({ length: N }, (_, i) => { const v = Math.round(a[i] || 0); return (v > 25 && v < 240 ? v : 0).toString(16).padStart(2, '0'); }).join('');
F.kurveAuf = t => { const s = typeof t === 'string' ? t : ''; return Array.from({ length: N }, (_, i) => parseInt(s.slice(i * 2, i * 2 + 2), 16) || null); };
F.tagfeld = t => { const d = new Date(t); return Math.floor((d.getHours() * 60 + d.getMinutes()) / 5); };
/* Messwerte [[Zeit in Millisekunden, Puls], ...] auf Tage verteilen und je Feld mitteln. schicht: g = Garmin, l = live */
F.pulsEinsortieren = (S, paare, schicht = 'g') => {
  const T = {}; paare.forEach(([t, p]) => { if (!(p > 25 && p < 240) || !(t > 0)) return; const d = F.iso(new Date(t)), i = F.tagfeld(t), x = T[d] = T[d] || {}; (x[i] = x[i] || [0, 0])[0] += p; x[i][1]++; });
  const K = S.kurven = S.kurven || {}; let neu = 0;
  Object.entries(T).forEach(([d, x]) => { const k = K[d] || {}, a = F.kurveAuf(k[schicht]); Object.entries(x).forEach(([i, [s, n]]) => { a[i] = Math.round(s / n); }); const h = F.kurveZu(a); if (h !== k[schicht]) { K[d] = { ...k, [schicht]: h, z: F.jetzt() }; neu++; } });
  F.kurvenKuerzen(S); return neu;
};
F.kurvenKuerzen = S => { const g = F.plus(F.heute(), -AUFHEBEN); Object.keys(S.kurven || {}).forEach(d => { if (d < g) delete S.kurven[d]; }); };

/* ---------- Ein Tag, fertig zusammengesetzt ---------- */
F.tagpuls = (S, d) => {
  const k = (S.kurven || {})[d] || {}, g = F.kurveAuf(k.g), l = F.kurveAuf(k.l), v = g.map((x, i) => x || l[i]), z = {};
  F.einheitenAm(S, d).forEach(e => { if (!e.start || !Array.isArray(e.kurve)) return; e.kurve.forEach(([m, p]) => { const t = e.start + m * 60000; if (F.iso(new Date(t)) !== d) return; const i = F.tagfeld(t), x = z[i] = z[i] || [0, 0]; x[0] += p; x[1]++; }); });
  Object.entries(z).forEach(([i, [s, n]]) => { if (!v[i]) v[i] = Math.round(s / n); });
  return v;
};
F.tagwerte = (S, d) => {
  const v = F.tagpuls(S, d), da = v.map((p, i) => p ? { i, p } : null).filter(Boolean), t = S.tage[d] || {}, e = F.einheitenAm(S, d), m = F.maxpuls(S);
  const hoch = Math.max(0, ...da.map(x => x.p), ...e.map(x => x.pmax || 0));
  return { v, n: da.length, min: da.length ? Math.min(...da.map(x => x.p)) : null, max: hoch || null, mittel: da.length ? Math.round(da.reduce((s, x) => s + x.p, 0) / da.length) : null, letzter: da[da.length - 1] || null, ruhe: typeof t.rp === 'number' ? t.rp : null, zone: m && hoch ? F.zoneVon(S, hoch) : null };
};
F.feldzeit = i => String(Math.floor(i / 12)).padStart(2, '0') + ':' + String(i % 12 * 5).padStart(2, '0');

/* ---------- Belastung aus dem Puls: Minuten je Zone mal typische Anstrengung. Gleiche Punkte wie Anstrengung mal Minuten. ---------- */
F.ZONENLAST = [1, 2, 3, 5, 7, 9];
F.pulslast = zonen => Array.isArray(zonen) ? Math.round(zonen.reduce((s, x, i) => s + (x || 0) / 60 * F.ZONENLAST[i], 0)) : null;
F.pulsrpe = zonen => { const g = Array.isArray(zonen) ? zonen.reduce((a, b) => a + (b || 0), 0) : 0; return g > 240 ? F.klemm(Math.round(zonen.reduce((s, x, i) => s + (x || 0) * F.ZONENLAST[i], 0) / g), 1, 9) : null; };

/* ---------- Herzfrequenzvariabilität aus den Abständen eines Brustgurts ---------- */
/* RMSSD: wie stark sich aufeinanderfolgende Abstände unterscheiden. Ausreißer über 20 Prozent zählen nicht. */
F.rmssd = rr => { let s = 0, n = 0; for (let i = 1; i < rr.length; i++) { const a = rr[i - 1], b = rr[i]; if (a < 300 || b < 300 || a > 2000 || b > 2000 || Math.abs(b - a) > .2 * a) continue; s += (b - a) ** 2; n++; } return n >= 20 ? Math.round(Math.sqrt(s / n)) : null; };

if (typeof document === 'undefined') return;
const { esc, z, ic } = F, A = F.A, { titel } = F.teile;

/* ---------- Die Kurve ---------- */
F.tagkurve = (el, o) => {
  const w = Math.max(240, el.clientWidth), h = o.h || 196, L = 34, R = 8, T = 16, U = 26, da = o.v.map((p, i) => p ? { i, p } : null).filter(Boolean); if (!da.length) { el.innerHTML = ''; return; }
  const mi = Math.min(...da.map(x => x.p), o.ruhe || 999), ma = Math.max(...da.map(x => x.p)), sp = ma - mi, st = sp > 130 ? 50 : sp > 85 ? 40 : sp > 45 ? 30 : 20, lo = Math.max(20, Math.floor((mi - 4) / st) * st), hi = Math.max(lo + 2 * st, Math.ceil((ma + 4) / st) * st), S = []; for (let y = lo; y <= hi; y += st) S.push(y);
  const X = m => L + F.klemm(m, 0, 1440) / 1440 * (w - L - R), Y = p => T + (hi - p) / (hi - lo) * (h - T - U), px = x => X(x.i * 5 + 2.5), f = n => n.toFixed(1);
  const zug = l => { let s = '', vor = null; l.forEach(x => { s += (vor !== null && x.i - vor <= 6 ? 'L' : 'M') + f(px(x)) + ' ' + f(Y(x.p)); vor = x.i; }); return s; };
  const stuecke = []; da.forEach(x => { const l = stuecke[stuecke.length - 1]; if (l && x.i - l[l.length - 1].i <= 6) l.push(x); else stuecke.push([x]); });
  const flaeche = stuecke.filter(l => l.length > 1).map(l => zug(l) + `L${f(px(l[l.length - 1]))} ${f(h - U)}L${f(px(l[0]))} ${f(h - U)}Z`).join(''), le = da[da.length - 1], id = 'tk' + (F.tagkurve.n = (F.tagkurve.n || 0) + 1);
  el.innerHTML = `<svg height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.titel || 'Puls über den Tag')}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a)" stop-opacity=".26"/><stop offset="1" stop-color="var(--a)" stop-opacity=".02"/></linearGradient></defs>${(o.schlaf || []).filter(([a, b]) => b > a).map(([a, b]) => `<rect class="nacht" x="${f(X(a))}" width="${f(X(b) - X(a))}" y="${T}" height="${h - T - U}" rx="8"/>`).join('')}${S.map(y => `<line class="netz" x1="${L}" x2="${w - R}" y1="${f(Y(y))}" y2="${f(Y(y))}"/><text x="${L - 8}" y="${f(Y(y) + 4)}" text-anchor="end">${y}</text>`).join('')}${(o.ein || []).map(e => `<rect x="${f(X(e.a))}" width="${f(Math.max(4, X(e.b) - X(e.a)))}" y="${h - U + 2}" height="4" rx="2" fill="var(--${e.c})"/>`).join('')}<path d="${flaeche}" fill="url(#${id})"/>${o.ruhe ? `<line class="schnitt" x1="${L}" x2="${w - R}" y1="${f(Y(o.ruhe))}" y2="${f(Y(o.ruhe))}"/>` : ''}<path class="kurve" d="${zug(da)}"/>${(o.ein || []).map(e => { const l = da.filter(x => x.i * 5 + 5 > e.a && x.i * 5 < e.b); return l.length > 1 ? `<path class="kurve" d="${zug(l)}" style="stroke:var(--${e.c});stroke-width:3"/>` : ''; }).join('')}<circle class="pkt" cx="${f(px(le))}" cy="${f(Y(le.p))}" r="5"/>${[0, 6, 12, 18, 24].map((s, i) => `<text x="${f(X(s * 60))}" y="${h - 4}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${s}${i ? '' : ' Uhr'}</text>`).join('')}<g class="zg" visibility="hidden"><line class="zeiger" y1="${T}" y2="${h - U}"/><circle class="pkt" r="6"/></g></svg><div class="blase" hidden></div>`;
  const zg = el.querySelector('.zg'), bl = el.querySelector('.blase'), zeig = cx => {
    const r = el.getBoundingClientRect(), q = (cx - r.left) * w / r.width; let b = da[0]; da.forEach(x => { if (Math.abs(px(x) - q) < Math.abs(px(b) - q)) b = x; });
    zg.setAttribute('visibility', 'visible'); zg.children[0].setAttribute('x1', px(b)); zg.children[0].setAttribute('x2', px(b)); zg.children[1].setAttribute('cx', px(b)); zg.children[1].setAttribute('cy', Y(b.p));
    bl.hidden = false; bl.innerHTML = b.p + ' bpm<small>' + F.feldzeit(b.i) + ' Uhr</small>'; const bw = bl.offsetWidth / 2 + 4; bl.style.left = F.klemm(px(b) * r.width / w, bw, r.width - bw) + 'px';
  }, aus = () => { zg.setAttribute('visibility', 'hidden'); bl.hidden = true; };
  el.onpointerdown = e => { el.beruehrt = Date.now(); zeig(e.clientX); }; el.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) { el.beruehrt = Date.now(); zeig(e.clientX); } }; el.onpointerleave = aus; el.onpointercancel = aus; el.onpointerup = e => { if (e.pointerType !== 'mouse') setTimeout(aus, 1600); };
};

/* ---------- Karte ---------- */
const teile = (S, d) => {
  const t = S.tage[d] || {}, m = S.tage[F.plus(d, 1)] || {}, E = F.einheitenAm(S, d).filter(e => e.start && (e.quelle !== 'hand' || S.demo) && F.iso(new Date(e.start)) === d);
  const schlaf = []; if (typeof t.ein === 'number' && typeof t.auf === 'number') schlaf.push([Math.max(0, t.ein), Math.min(1440, t.auf)]); if (typeof m.ein === 'number' && m.ein < 0) schlaf.push([1440 + m.ein, 1440]);
  const ein = E.map(e => { const x = new Date(e.start), a = x.getHours() * 60 + x.getMinutes(); return { a, b: Math.min(1440, a + (e.min || 1)), c: (F.ARTEN[e.art] || F.ARTEN.sonst).c, n: (F.ARTEN[e.art] || F.ARTEN.sonst).n }; });
  return { schlaf, ein };
};
F.tagkarte = (S, d, o = {}) => {
  const W = F.tagwerte(S, d), heute = d === F.heute(), live = heute && F.puls && F.puls.jetzt(); if (W.n < 3 && !live) return o.leer || '';
  const { schlaf, ein } = teile(S, d), l = W.letzter; A.tagk = { v: W.v, ruhe: W.ruhe, schlaf, ein, titel: `Puls am ${F.dlang(d)}: ${W.min} bis ${W.max} Schläge pro Minute` };
  const kz = (n, v) => `<div><p class="mini leise">${n}</p><p class="fett" style="font-size:18px">${v ?? '–'}</p></div>`, arten = [...new Map(ein.map(e => [e.n, e.c]))];
  return `<section class="karte${o.klasse ? ' ' + o.klasse : ''}" data-tagkarte="${d}">${o.nav || titel(heute ? 'Puls heute' : 'Puls am Tag', `<span class="mini leise" id="tk-t">${live ? 'live' : l ? 'zuletzt ' + F.feldzeit(l.i) : ''}</span>`)}<div class="reihe weit" style="align-items:flex-end;margin-bottom:10px"><p class="zahl" style="font-size:34px"><span id="tk-z">${heute ? live || (l ? l.p : '–') : W.mittel ?? '–'}</span><small>${heute ? 'bpm' : 'bpm im Schnitt'}</small></p><div class="reihe" style="gap:18px;text-align:right">${kz('Ruhe', W.ruhe)}${heute ? kz('Schnitt', W.mittel) : ''}${kz('Höchster', W.max)}</div></div><div class="dia" data-dia="tag"></div>${schlaf.length || arten.length || W.ruhe ? `<div class="legende">${schlaf.length ? '<span><i class="band2" style="background:var(--ruhe)"></i>Schlaf</span>' : ''}${arten.map(([n, c]) => `<span><i class="punkt" style="background:var(--${c})"></i>${n}</span>`).join('')}${W.ruhe ? '<span><i class="strich"></i>Ruhepuls</span>' : ''}</div>` : ''}</section>`;
};

/* ---------- Live-Puls in den Tag schreiben: je Feld ein Mittelwert, höchstens alle 30 Sekunden gespeichert ---------- */
let sam = null, ge = 0, gez = 0;
F.pulsTag = p => {
  const S = A.S; if (!S || A.nur) return; const t = F.jetzt(), i = F.tagfeld(t), d = F.heute(), k = d + '/' + i; if (!sam || sam.k !== k) sam = { k, s: 0, n: 0 }; sam.s += p; sam.n++;
  if (t - ge > 30000) { ge = t; if (F.pulsEinsortieren(S, [[t, sam.s / sam.n]], 'l')) F.sichern(true); }
  if (t - gez < 2000) return; gez = t; const c = document.querySelector(`#seite [data-tagkarte="${d}"]`); if (!c) { if (sam.n === 3 && A.tab === 'heute' && !F.stapel.length && !document.querySelector('#seite [data-tagkarte]')) F.zeige(); return; }
  const a = c.querySelector('#tk-z'), b = c.querySelector('#tk-t'); if (a) a.textContent = p; if (b) b.textContent = 'live'; const e = c.querySelector('[data-dia=tag]'); if (e && !F.stapel.length && Date.now() - (e.beruehrt || 0) > 4000 && t - (e.neu || 0) > 10000) { e.neu = t; const W = F.tagwerte(S, d); Object.assign(A.tagk, { v: W.v }); F.tagkurve(e, A.tagk); }
};
})();
