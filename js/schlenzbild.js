/* Schlenztechnik als Film: Figur aus Bildbögen (bilder/sz), dazu Rasen, Ball, Linien und Schilder, alles mit derselben Kamera gerechnet.
   x = nach rechts, y = zum Tor, z = nach oben, in Metern. Nullpunkt = die Stelle, an der der vordere Fuß landet. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {}, G = Math.PI / 180;
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], quer = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ein = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, misch = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), weich = u => (u = Math.max(0, Math.min(1, u)), u * u * (3 - 2 * u));
const kamera = ([az, el, di, l, fov]) => { const a = az * G, e = el * G, o = plus(l, [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)], di), Z = ein(plus(l, o, -1)), X = ein(quer(Z, [0, 0, 1])); return { o, X, Y: quer(X, Z), Z, f: .5 / Math.tan(fov / 2 * G) }; };
/* Raumpunkt im Bild, in Bildhöhen ab der Mitte, y nach oben; dazu die Entfernung */
const blick = (C, v) => { const w = plus(v, C.o, -1), z = mal(w, C.Z); return [mal(w, C.X) / z * C.f, mal(w, C.Y) / z * C.f, z]; };
F.schlenzKamera = kamera; F.schlenzBlick = blick;
/* welcher Teil der Bildebene auf dem Hintergrund liegt: links, rechts, unten, oben */
const GRUND = F.SZGRUND = { vorn: [-.95, 1.05, -.72, .608], seite: [-1.02, 1.02, -.771, .583], schraeg: [-.95, 1.36, -.545, .849] };
const TOR = { x: 1.32, y: 12.6, b: 1.83, h: 2.14 };

/* ---------- Übungen: Sicht, Ablauf [von, bis, Sekunden, Name], Kamera [Sekunde, Blickpunkt im Raum oder im Bild, Vergrößerung], Schilder ---------- */
const AN = [-.66, -.17], P0 = [0, .05, 0];
const SZ = F.SCHLENZFILM = {
  fuss: { s: 'vorn', spur: [[-.66, -.17, 1.5, 'an'], [-.17, -.17, 2.5, 'halt']], kam: [[0, [-.2, -1.35, .58], 1.36], [1.5, [.12, -.24, .25], 1.48]], still: 'halt' },
  stand: { s: 'seite', tief: .075, spur: [[-.66, -.17, 1.5, 'an'], [-.17, -.17, 2.6, 'halt']], kam: [[0, [0, -1.35, .62], 1.45], [1.5, [0, -.62, .42], 1.62]], still: 'halt' },
  schalter: { s: 'schalter', spur: [[0, 0, .7, 'land'], [0, 2, 1, 'huefte'], [2, 2, .7, 'huefte2'], [2, 5, 1.1, 'schulter'], [5, 5, .8, 'schulter2'], [5, 0, .9, 'zurueck']], kam: [[0, [0, -.62, .47], 1.75]], still: 'huefte2', ball: 0, rund: 1 },
  pause: { s: 'schraeg', spur: [[-.66, -.17, 1.3, 'an'], [-.17, -.17, 1.2, 'halt'], [-.17, .02, 1.5, 'zug'], [.02, .75, 1.4, 'flug']], kam: [[0, [-.46, -.125], 1.35], [1.3, [-.13, -.10], 1.75], [3.6, [.03, -.06], 1.62], [5, [.96, .42], 1.5]], still: 'halt' },
  roll: { s: 'vorn', spur: [[-.40, -.17, 1.1, 'an'], [-.17, -.045, 1.6, 'hoch'], [-.045, 0, 1.3, 'roll'], [0, .13, .7, 'flug']], kam: [[0, [.12, -1.05, .40], 1.72], [2.7, [.34, -.40, .34], 1.95], [4, [.42, .02, .22], 1.8]], still: 'hoch', stab: 1 },
  hand: { s: 'vorn', spur: [[-.40, -.12, 1.1, 'an'], [-.12, 0, 1.5, 'zug'], [0, 0, 1.4, 'halt'], [0, .13, 1, 'flug']], kam: [[0, [0, -.9, .45], 1.6], [2.6, [-.06, -.12, .33], 1.86], [4.2, [-.06, -.12, .33], 1.86], [5, [.0, -.2, .42], 1.62]], still: 'halt' },
  gasse: { s: 'vorn', spur: [[-.60, -.17, 1.3, 'an'], [-.17, 0, 1.7, 'zug'], [0, .13, 1, 'flug'], [.13, .4, .7, 'aus']], kam: [[0, [.1, -1.3, .55], 1.32], [1.3, [.42, -.35, .26], 1.42], [3.6, [.5, 0, .25], 1.36]], still: 'zug' },
  band: { s: 'vorn', spur: [[-.40, -.17, 1.3, 'an'], [-.17, -.17, 1.5, 'halt'], [-.17, 0, 2, 'roll'], [0, .13, .7, 'flug']], kam: [[0, [.12, -1.2, .40], 1.72], [1.3, [.30, -.72, .36], 1.95], [2.8, [.30, -.72, .36], 1.95], [4.8, [.42, .0, .24], 1.8]], still: 'halt', stab: 1 },
  hinten: { s: 'seite', spur: [[-.40, -.17, .9, 'an'], [-.17, -.17, 1.1, 'halt'], [-.17, -.05, 2.1, 'huefte'], [-.05, .13, 1.6, 'durch']], kam: [[0, [0, -1, .5], 1.5], [.9, [0, -.68, .42], 1.68], [4.1, [0, -.5, .42], 1.6], [5.7, [0, -.1, .5], 1.4]], still: 'huefte' },
  ziele: { s: 'schraeg', spur: [[-.66, -.17, 1, 'an'], [-.17, .02, 1.3, 'zug'], [.02, .78, 1.7, 'flug'], [.78, .78, .8, 'tor']], kam: [[0, [-.46, -.125], 1.35], [1, [-.11, -.10], 1.6], [2.3, [.06, -.04], 1.5], [3.6, [.97, .43], 1.7]], still: 'tor', wechsel: 1 },
  flach: { s: 'seite', spur: [[-.40, -.12, 1, 'an'], [-.12, 0, 1.5, 'zug'], [0, 0, 1.3, 'halt'], [0, .13, 1.2, 'durch']], kam: [[0, [0, -.95, .5], 1.5], [2.5, [0, -.1, .45], 1.45], [5, [0, -.05, .5], 1.4]], still: 'halt' },
  frei: { s: 'schraeg', spur: [[-.66, -.17, 1, 'an'], [-.17, .02, 1.4, 'zug'], [.02, .75, 1.7, 'flug'], [.75, .75, .5, 'tor']], kam: [[0, [-.46, -.125], 1.35], [1, [-.13, -.10], 1.65], [2.4, [.04, -.05], 1.55], [3.8, [.97, .43], 1.6]], still: 'zug' }
};
/* Flug nach dem Abwurf: gerade zum Ziel, mit Schwerkraft. Im Netz fällt der Ball. */
const FLUG = .62, ZIEL = { links: [TOR.x - 1.45, TOR.y + .75, .75], rechts: [TOR.x + .95, TOR.y + .8, 1.15], mitte: [TOR.x - .9, TOR.y + .8, 1.05] };
const flug = (p, z, t) => { if (t <= FLUG) { const u = t / FLUG; return [p[0] + (z[0] - p[0]) * u, p[1] + (z[1] - p[1]) * u, p[2] + (z[2] - p[2]) * u + 4.9 * t * (FLUG - t)]; } const e = Math.min(1, (t - FLUG) / .4); return [z[0], z[1] - .15 * e, Math.max(.04, z[2] * (1 - e * e))]; };
F.schlenzFlug = flug;
/* Im Training macht die Figur vor, was die Stimme gerade sagt: Kommando -> [ab diesem Abschnitt, bis zu diesem]. Ohne Eintrag blendet sie zurück zum Start. */
const LAND = { Los: ['an', 'halt'], Halten: ['an', 'halt', 1] }, RUFE = { schalter: { Hüfte: ['huefte', 'huefte2'], Schultern: ['schulter', 'schulter2'], Zurück: ['zurueck', 'zurueck'] }, hinten: { Landen: ['an', 'halt'], Hüfte: ['huefte', 'huefte'], Durch: ['durch', 'durch'] } };
const grenze = (Z, name, ende) => { let a = 0; for (const x of Z.spur) { if (x[3] === name) return ende ? a + x[2] : a; a += x[2]; } return null; };
/* Filmsekunde, Deckkraft und Runde für einen Abschnitt b bei Sekunde um; null = der Film läuft frei */
F.schlenzFuehrung = (key, b, um) => {
  const Z = SZ[key]; if (!Z || !b) return null; const v = b.vor || F.SCHLENZVOR, lang = Z.spur.reduce((a, x) => a + x[2], 0) + (Z.rund ? 0 : .45);
  if (b.takt) { const n = F.schlenzBall(b, um); return n ? { s: (um - v - (n - 1) * b.takt) % lang, da: 1, runde: Z.wechsel ? +(n > b.anz / 2) : n } : null; }
  const r = b.rufe && F.schlenzRuf(b, um); if (!r) return b.rufe && um > v ? { s: .25, da: 1, runde: 0 } : null;
  const T = RUFE[key] || LAND, i = r.nr % b.rufe.length, t = um - v - (r.mal - 1) * b.je, wo = j => { const q = T[b.rufe[j][1]]; if (!q) return null; const e = grenze(Z, q[1], 1) ?? grenze(Z, 'an', 1); return Math.min(grenze(Z, q[0]) + t - (q[2] ? b.rufe[0][0] : b.rufe[j][0]), e - .01); }, s = wo(i);
  if (s !== null) return Z.rund && s >= lang - .02 ? { s: 0, da: 1, runde: 0 } : { s, da: 1, runde: 0 }; const x = t - b.rufe[i][0]; return x < .35 ? { s: Math.min(grenze(Z, (T[b.rufe[i - 1][1]] || [])[1], 1) ?? grenze(Z, 'an', 1), lang) - .01, da: 1 - weich(x / .35), runde: 0 } : { s: .25, da: weich((x - .35) / .35), runde: 0 };
};
if (typeof document === 'undefined' || !F.fig) return;

/* ================= ANZEIGE ================= */
const { esc } = F, hole = u => F.bildVorladen(u), nahe = (T, t) => { let a = 0, b = T.length - 1; while (b - a > 1) { const m = a + b >> 1; if (T[m] <= t) a = m; else b = m; } return t - T[a] < T[b] - t ? a : b; };
const meter = x => F.z(x, 2) + ' m';
class Film {
  constructor(el, S, key, o = {}) {
    const Z = SZ[key], n = Z.s, D = F.SZBILD[n], q = F.SZPUNKT[D.g], v = F.variante(S), grund = n === 'schalter' ? 'seite' : n;
    Object.assign(this, { el, S, key, o, Z, D, q, C: kamera(D.k), G: GRUND[grund], laeuft: false, will: false, s0: 0, runde: 0, f: '', l: [], breite: 0 }); this.lang = Z.spur.reduce((a, x) => a + x[2], 0); this.aus = Z.rund ? 0 : .45;
    el.classList.add('szbuehne'); el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="szs" aria-hidden="true"></div>'; this.cv = el.firstChild; this.sch = el.lastChild; this.c = this.cv.getContext('2d'); this.zettel = {}; F.fig.a.add(this); F.schau(this.cv);
    Promise.all([hole(`bilder/sz/${n}_${v}.webp`), hole(`bilder/sz/${n}_s.webp`), hole(`bilder/sz/g_${grund}.webp`)]).then(([b, s, g]) => { if (this.tot) return; this.b = b; this.sb = s; this.gb = g; if (!b) { el.classList.add('ohne'); return; } this.s = F.still() || o.ruhig ? this.beginn(Z.still) : 0; this.male(); el.classList.add('da'); F.figurenOrdnen(); });
  }
  beginn(name) { let a = 0; for (const x of this.Z.spur) { if (x[3] === name) return a + x[2] * .6; a += x[2]; } return 0; }
  /* wo der Film bei Sekunde s steht */
  stelle(s) { let a = 0; for (const [von, bis, d, name] of this.Z.spur) { if (s <= a + d + 1e-6) { const u = d ? (s - a) / d : 1; return { t: von + (bis - von) * u, u, name, seit: s - a, a }; } a += d; } const x = this.Z.spur[this.Z.spur.length - 1]; return { t: x[1], u: 1, name: x[3], seit: s - a + x[2], a: a - x[2], aus: Math.min(1, (s - a) / (this.aus || 1)) }; }
  kam(s) { const K = this.Z.kam; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= s) i++; const a = K[i], b = K[i + 1], h = x => [...(x[1].length > 2 ? blick(this.C, x[1]).slice(0, 2) : x[1]), x[2]]; if (s > this.lang && this.aus) return misch(h(K[K.length - 1]), h(K[0]), weich((s - this.lang) / this.aus)); return b ? misch(h(a), h(b), weich((s - a[0]) / (b[0] - a[0]))) : h(a); }
  punkt(i) { const p = this.q.p[i], m = j => [p[j] / 100, p[j + 1] / 100, p[j + 2] / 100]; return { hand: m(0), stab: [p[3] / 1000, p[4] / 1000, p[5] / 1000], becken: m(6), schulter: m(9), knie: m(12), fussL: m(15), fussR: m(18), kopf: m(21), ball: m(24) }; }
  los() { this.will = true; if (!this.b || this.laeuft || F.still() || this.o.ruhig) return; this.laeuft = true; this.t0 = performance.now() - (this.s || 0) * 1000; const go = t => { if (!this.laeuft) return; if (!this.cv.isConnected) return this.ende(); if (t - (this.tz || 0) > 30) { this.tz = t; const q = this.fuehrung && this.fuehrung(); this.blende = q ? q.da : 1; if (q) { this.s = q.s; this.runde = q.runde; this.t0 = t - q.s * 1000; } else { this.s = (t - this.t0) / 1000; const g = this.lang + this.aus; if (this.s >= g) { this.t0 = t; this.s = 0; this.runde++; } } this.male(); } this.r = requestAnimationFrame(go); }; this.r = requestAnimationFrame(go); }
  halt() { this.will = false; this.laeuft = false; cancelAnimationFrame(this.r); }
  ende() { this.halt(); this.tot = true; this.l.forEach(c => { c.width = c.height = 0; }); this.l = []; F.fig.a.delete(this); }
  male() {
    const { c, cv, C, D, Z, G: g } = this, dp = Math.min(devicePixelRatio || 1, 2.5), W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return; if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
    const s = this.s, m = this.stelle(s), T = this.q.t, i = nahe(T, m.t), p = this.punkt(i), [ku0, kv0, kz] = this.kam(s), w = this.o.weit && W < H * 1.15, M = kz * H * (w ? .88 : 1), ku = ku0 + (w ? .05 : 0), kv = kv0 - (w ? Z.tief || .012 : 0), rand = (x, a, b, h) => b - a > 2 * h ? F.klemm(x, a + h, b - h) : (a + b) / 2, kx = rand(ku, g[0], g[1], W / 2 / M), ky = rand(kv, g[2], g[3], H / 2 / M); this.farbe = getComputedStyle(this.el).getPropertyValue('--a').trim() || '#e2447e';
    const xy = (u, v) => [W / 2 + (u - kx) * M, H / 2 - (v - ky) * M], P = v => { const q = blick(C, v); return [...xy(q[0], q[1]), q[2]]; }, L = { c, W, H, M, P, p, m, i, C, s, film: this, w: (r, z) => r * C.f / z * M };
    c.setTransform(dp, 0, 0, dp, 0, 0); c.globalAlpha = 1; const [gx, gy] = xy(g[0], g[3]), gb = (g[1] - g[0]) * M, gh = (g[3] - g[2]) * M; if (this.gb) c.drawImage(this.gb, gx, gy, gb, gh); else { c.fillStyle = '#16283a'; c.fillRect(0, 0, W, H); }
    const da = (m.aus !== undefined ? 1 - m.aus : Z.rund ? 1 : Math.min(1, s / .25)) * (this.blende ?? 1), mit = Z.ball !== 0 && !this.o.ohneBall; L.da = da; L.ball = !mit ? null : m.t > 0 ? flug(this.punkt(nahe(T, 0)).ball, Z.wechsel ? this.runde % 2 ? ZIEL.rechts : ZIEL.links : ZIEL.mitte, m.t) : p.ball;
    const un = UNTER[this.key]; if (un) { c.save(); un(L); c.restore(); }
    /* Schatten, Ball, Figur */
    const [ox, oy] = D.o[i], [mx, my] = xy(ox, oy), k = M / (D.H * D.z), r = D.r[i], sb = D.W * 1.5 * k, sh = D.H * 1.5 * k; c.globalAlpha = da * .92; if (this.sb) c.drawImage(this.sb, i % 8 * 192, Math.floor(i / 8) * 128, 192, 128, mx - sb / 2, my - sh / 2, sb, sh);
    c.globalAlpha = da; const hinter = D.g === 'bein'; if (L.ball && hinter) ballBild(L); c.globalAlpha = da; this.zelle(i, r, mx + (r[4] - D.W / 2) * k, my + (r[5] - D.H / 2) * k, r[2] * k, r[3] * k); if (L.ball && !hinter) ballBild(L);
    const ob = UEBER[this.key]; if (ob) { c.save(); ob(L); c.restore(); }
    c.globalAlpha = 1; if (!this.o.klein) this.schilder(L);
  }
  /* ein Bild in der Trikotfarbe */
  zelle(i, r, x, y, w, h) { const f = F.trikot(); if (f !== this.f) { this.l.forEach(q => { q.width = q.height = 0; }); this.l = []; this.f = f; } if (f) this.c.drawImage(this.l[i] || (this.l[i] = F.gefaerbt(this.b, r[0], r[1], r[2], r[3], f)), x, y, w, h); else this.c.drawImage(this.b, r[0], r[1], r[2], r[3], x, y, w, h); }
  schilder(L) {
    const liste = SCHILD[this.key] ? SCHILD[this.key](L, this) : [], da = {}; liste.forEach(([id, text, x, y, an = 1, art = '']) => { da[id] = 1; let e = this.zettel[id]; if (!e) { e = this.zettel[id] = document.createElement('span'); this.sch.append(e); } if (e.textContent !== text) { e.textContent = text; e.b = 0; } if (e.className !== art) { e.className = art; e.b = 0; } const b = e.b || (e.b = e.offsetWidth / 2 + 8), a = x < -24 || y < -24 || x > L.W + 24 || y > L.H + 24 ? 0 : an * L.da; e.style.opacity = a < .02 ? 0 : a.toFixed(2); e.style.transform = `translate(${F.klemm(x, b, L.W - b).toFixed(1)}px,${F.klemm(y, 18, L.H - 18).toFixed(1)}px) translate(-50%,-50%)`; });
    Object.entries(this.zettel).forEach(([id, e]) => { if (!da[id]) e.style.opacity = 0; });
  }
}

/* ---------- Zeichnen im Raum ---------- */
const weg = (c, L) => { c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
/* Klebeband auf dem Boden, 5 cm breit */
const band = (L, a, b, breit = .05, farbe = 'rgba(255,255,255,.94)') => { const d = ein(plus(b, a, -1)), n = [-d[1] * breit / 2, d[0] * breit / 2, 0], c = L.c; weg(c, [plus(a, n), plus(b, n), plus(b, n, -1), plus(a, n, -1)].map(L.P)); c.closePath(); c.fillStyle = farbe; c.fill(); };
const richtung = (w, r, o = P0) => [o[0] + Math.sin(w * G) * r, o[1] + Math.cos(w * G) * r, 0];
const strich = (L, A, farbe, dick, strichel) => { const c = L.c; weg(c, A); c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(strichel || []); c.stroke(); c.setLineDash([]); };
const leuchten = (L, A, dick = 3, staerke = 1, strichel) => { const c = L.c, f = L.film.farbe; c.save(); c.globalAlpha *= staerke; c.shadowColor = f; c.shadowBlur = 12; strich(L, A, f, dick + 1.5, strichel); c.shadowBlur = 0; strich(L, A, 'rgba(255,255,255,.95)', Math.max(1.2, dick * .45), strichel); c.restore(); };
const spitze = (L, a, b, g = 9) => { const c = L.c, w = Math.atan2(b[1] - a[1], b[0] - a[0]); c.beginPath(); c.moveTo(b[0] + Math.cos(w) * g * .5, b[1] + Math.sin(w) * g * .5); c.lineTo(b[0] - Math.cos(w - .55) * g, b[1] - Math.sin(w - .55) * g); c.lineTo(b[0] - Math.cos(w + .55) * g, b[1] - Math.sin(w + .55) * g); c.closePath(); c.fillStyle = '#fff'; c.shadowColor = L.film.farbe; c.shadowBlur = 10; c.fill(); c.shadowBlur = 0; };
/* Bogenpfeil um einen Körperpunkt, waagerecht im Raum */
const drehpfeil = (L, o, r, von, bis, u, staerke = 1) => { const A = [], e = von + (bis - von) * weich(u); for (let i = 0; i <= 24; i++) { const w = (von + (e - von) * i / 24) * G; A.push(L.P([o[0] + Math.sin(w) * r, o[1] + Math.cos(w) * r, o[2]])); } if (Math.abs(e - von) < 3) return; L.c.save(); L.c.globalAlpha *= staerke; leuchten(L, A, 3.4); spitze(L, A[22], A[24], 11); L.c.restore(); };
/* flaches Markierhütchen, 5 cm hoch: Der Schläger zieht darüber */
const kegel = (L, x, y) => { const c = L.c, [a, b, z] = L.P([x, y, 0]), R = L.w(.115, z), e = R * .5, [u, v] = L.P([x, y, .055]), r = R * .52, f = r * .5; c.save(); c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(a + R * .3, b + e * .2, R * 1.22, e * 1.12, 0, 0, 7); c.fill(); const g = c.createLinearGradient(a - R, b - e, a + R, b + e); g.addColorStop(0, '#ffb066'); g.addColorStop(.4, '#ff7d22'); g.addColorStop(1, '#b8430a'); c.fillStyle = g; c.beginPath(); c.moveTo(a - R, b); c.ellipse(a, b, R, e, 0, Math.PI, 0, true); c.lineTo(u + r, v); c.ellipse(u, v, r, f, 0, 0, Math.PI, true); c.closePath(); c.fill(); c.fillStyle = '#ff9a4d'; c.beginPath(); c.ellipse(u, v, r, f, 0, 0, 7); c.fill(); c.fillStyle = '#7c2c05'; c.beginPath(); c.ellipse(u, v, r * .66, f * .62, 0, 0, 7); c.fill(); c.restore(); };
/* Maßlinie auf dem Boden mit Enden */
const mass = (L, a, b, u = 1) => { const e = misch(a, b, weich(u)), d = ein(plus(b, a, -1)), n = [-d[1] * .07, d[0] * .07, 0], q = [a, e].map(L.P); leuchten(L, q, 3); [a, e].forEach(x => leuchten(L, [L.P(plus(x, n)), L.P(plus(x, n, -1))], 3)); };
const ballBild = L => { const c = L.c, b = L.ball, [x, y, z] = L.P(b), r = Math.max(1.6, L.w(.038, z)), [sx, sy] = L.P([b[0], b[1], 0]), t = L.m.t; c.save();
  c.fillStyle = `rgba(0,0,0,${(.42 / (1 + b[2] * 1.6)).toFixed(3)})`; c.beginPath(); c.ellipse(sx + r * .3, sy, r * (1.15 + b[2] * .5), r * (.5 + b[2] * .2), 0, 0, 7); c.fill();
  if (t > .01 && t < FLUG) { const q = L.film.punkt(nahe(L.film.q.t, 0)).ball, Z = L.film.Z, z0 = Z.wechsel ? L.film.runde % 2 ? ZIEL.rechts : ZIEL.links : ZIEL.mitte, A = []; for (let i = 0; i <= 10; i++) A.push(L.P(flug(q, z0, Math.max(0, t - .11 * (1 - i / 10))))); for (let i = 1; i < A.length; i++) { c.globalAlpha = i / 10 * .55 * L.da; c.beginPath(); c.moveTo(...A[i - 1]); c.lineTo(...A[i]); c.strokeStyle = '#FFE680'; c.lineCap = 'butt'; c.lineWidth = r * 1.5 * i / 10; c.stroke(); } c.globalAlpha = L.da; }
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#FFF3B0'); g.addColorStop(.4, '#FFD21A'); g.addColorStop(1, '#C98F00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); };
/* Punkt am Schläger: s = Meter ab der linken Hand */
const amStab = (p, s) => plus(p.hand, p.stab, s);
const streifen = L => { const p = L.p, a = L.P(amStab(p, .697)), b = L.P(amStab(p, .727)), r = L.w(.021, a[2]); L.c.save(); strich(L, [a, b], '#7d1414', r * 2.1); strich(L, [a, b], '#ff5348', r * 1.8); L.c.lineCap = 'butt'; L.c.restore(); };
const leibchen = (L, x, z, farbe, an) => { const c = L.c, y = TOR.y + 1.02, q = [[x - .24, y, z + .3], [x + .24, y, z + .3], [x + .2, y, z - .3], [x - .2, y, z - .3]].map(L.P); c.save(); c.globalAlpha *= .92; weg(c, q); c.closePath(); c.fillStyle = farbe; if (an) { c.shadowColor = farbe; c.shadowBlur = 16; } c.fill(); c.restore(); };

const huelle = (m, name) => m.name === name ? weich(m.seit / .3) : 0, ab = (m, L) => L.includes(m.name) ? 1 : 0;
/* unter der Figur */
const UNTER = {
  fuss: L => { const c = L.c, h = L.m.name === 'halt' ? weich(L.m.seit / .35) : 0, A = [L.P(P0)]; for (let w = 0; w <= 45; w += 5) A.push(L.P(richtung(w, 1.15))); weg(c, A); c.closePath(); c.fillStyle = L.film.farbe; c.globalAlpha = L.da * (.16 + .26 * h); c.fill(); c.globalAlpha = L.da; band(L, richtung(180, .25), richtung(0, 1.25)); band(L, richtung(225, .25), richtung(45, 1.25)); },
  stand: L => { band(L, [-.32, .02, 0], [.32, .02, 0]); if (L.m.name === 'halt') { const x = .42; mass(L, [x, L.p.fussR[1] - .06, 0], [x, .02, 0], L.m.seit / .7); } },
  gasse: L => { const c = L.c, u = L.m.name === 'an' ? .5 : 1, lo = -1.7, hi = 1.6, q = [[.2, lo, 0], [.2, hi, 0], [.84, hi, 0], [.84, lo, 0]].map(L.P); weg(c, q); c.closePath(); c.fillStyle = L.film.farbe; c.globalAlpha = L.da * .2 * u; c.fill(); c.globalAlpha = L.da; mass(L, [.1, .05, 0], [.86, .05, 0]); kegel(L, .95, .05); },
  ziele: L => { const n = L.film.runde % 2, an = ab(L.m, ['tor']) || L.m.t > FLUG; leibchen(L, TOR.x - 1.45, .75, L.film.farbe, an && !n); leibchen(L, TOR.x + .95, 1.15, '#FFC400', an && n); }
};
/* über der Figur */
const UEBER = {
  fuss: L => { if (L.m.name !== 'halt') return; const u = L.m.seit / .9, [x, y, z] = L.P([.06, .06, 0]), r = L.w(.2, z); if (u < 1) { L.c.globalAlpha = L.da * (1 - u); L.c.strokeStyle = '#fff'; L.c.lineWidth = 3; L.c.beginPath(); L.c.ellipse(x, y, r * (.7 + u), r * (.38 + .5 * u), 0, 0, 7); L.c.stroke(); } },
  stand: L => { if (L.m.name !== 'halt') return; const k = L.p.knie, a = L.P(k), b = L.P([k[0], k[1], .02]); L.c.globalAlpha = L.da * weich((L.m.seit - .7) / .4); leuchten(L, [a, b], 2.4, 1, [6, 7]); },
  schalter: L => { const m = L.m, p = L.p; if (m.name === 'huefte' || m.name === 'huefte2') drehpfeil(L, plus(p.becken, [0, 0, .02]), .34, 124, 62, m.name === 'huefte' ? m.u : 1); if (m.name === 'schulter' || m.name === 'schulter2') drehpfeil(L, plus(p.schulter, [0, 0, .02]), .36, 118, 58, m.name === 'schulter' ? m.u : 1); },
  pause: L => { const m = L.m; if (m.name === 'zug' && m.u < .6) drehpfeil(L, L.p.becken, .34, 232, 138, m.u / .5, 1 - weich((m.u - .45) / .15)); },
  roll: L => { const p = L.p, m = L.m; if (m.name === 'flug') return; const u = L.ball ? mal(plus(L.ball, p.hand, -1), p.stab) : .7, A = []; for (let i = 0; i <= 12; i++) A.push(L.P(plus(amStab(p, u + (.83 - u) * i / 12), [0, 0, .05]))); L.c.globalAlpha = L.da * .9; if (m.name === 'roll') { leuchten(L, A, 2.6); spitze(L, A[10], A[12], 9); } else if (m.name === 'hoch') { const B = [L.P(plus(amStab(p, .74), [0, 0, .07])), L.P(plus(amStab(p, .62), [0, 0, .07]))]; leuchten(L, B, 2.6); spitze(L, B[0], B[1], 9); } },
  band: L => { streifen(L); if (L.ball && L.m.name !== 'flug') ballBild(L); },
  hand: L => { if (!ab(L.m, ['zug', 'halt'])) return; const h = L.P(L.p.hand), k = L.P(L.p.knie), x = (h[0] + k[0]) / 2, y = (h[1] + k[1]) / 2, r = Math.hypot(h[0] - k[0], h[1] - k[1]) / 2 + L.w(.12, h[2]), a = L.m.name === 'halt' ? 1 : weich((L.m.u - .5) / .4), A = []; for (let i = 0; i <= 40; i++) { const w = i / 40 * 6.2832; A.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); } L.c.globalAlpha = L.da * a; leuchten(L, A, 3); },
  hinten: L => { const m = L.m; if (!ab(m, ['halt', 'huefte'])) return; const [x, y, z] = L.P(amStab(L.p, .83)), r = L.w(.15, z), A = []; for (let i = 0; i <= 36; i++) { const w = i / 36 * 6.2832; A.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); } L.c.save(); L.c.globalAlpha = L.da * (m.name === 'halt' ? weich(m.seit / .3) : 1 - weich((m.u - .75) / .25)); leuchten(L, A, 2.6); L.c.restore(); if (m.name === 'huefte') drehpfeil(L, L.p.becken, .34, 138, 62, m.u / .8, 1 - weich((m.u - .9) / .1)); },
  flach: L => { if (!ab(L.m, ['zug', 'halt', 'durch'])) return; const a = L.p.becken, b = L.p.schulter, d = ein(plus(b, a, -1)), q = [plus(a, d, -.4), plus(b, d, -.13)].map(x => L.P(plus(x, [.05, 0, .2]))); L.c.globalAlpha = L.da * (L.m.name === 'zug' ? weich((L.m.u - .4) / .4) : L.m.name === 'durch' ? 1 - weich((L.m.u - .5) / .4) : 1); leuchten(L, q, 2.8, 1, [9, 8]); }
};
/* Schilder: Kennung, Text, Ort, Deckkraft, Art */
const SCHILD = {
  fuss: L => { const a = L.P(richtung(0, 1.02)), b = L.P(richtung(45, 1.02)), h = huelle(L.m, 'halt'), f = L.P([.05, .05, .02]); return [['a', 'zum Tor', a[0] + 46, a[1], L.film.o.weit ? 0 : 1], ['b', '45°', b[0] - 32, b[1]], ['h', '2 Sekunden halten', f[0] - L.w(.75, f[2]), f[1] - L.w(.1, f[2]), h, 'stark']]; },
  stand: (L, f) => { const h = huelle(L.m, 'halt'), g = f.S.profil && f.S.profil.groesse, a = L.P([.42, (L.p.fussR[1]) / 2, 0]), k = L.P(L.p.knie); return [['a', g ? `80 % deiner Größe, bei dir ${meter(g * .008)}` : '80 % deiner Körpergröße', a[0], a[1] + 24, h, 'stark'], ['k', 'Knie über dem Fuß', k[0] + 8, k[1] - 34, weich((L.m.seit - .7) / .4) * (L.m.name === 'halt')]]; },
  schalter: L => { const m = L.m, b = L.P(L.p.becken), s = L.P(L.p.schulter); return [['h', '1 Hüfte zum Tor', b[0] + 26, b[1] - L.w(.6, b[2]), ab(m, ['huefte', 'huefte2']) * weich(m.name === 'huefte' ? m.u * 3 : 1), 'stark'], ['s', '2 Schultern folgen', s[0] + 26, s[1] - L.w(.5, s[2]), ab(m, ['schulter', 'schulter2']) * weich(m.name === 'schulter' ? m.u * 3 : 1), 'stark']]; },
  pause: L => { const m = L.m, b = L.P(L.p.becken), k = L.P(L.p.kopf); return [['p', 'Kurz stoppen', b[0], b[1] - L.w(.55, b[2]), huelle(m, 'halt'), 'stark'], ['h', '„Hüfte“', b[0], b[1] - L.w(.55, b[2]), m.name === 'zug' && m.u < .6 ? weich(m.u * 5) * (1 - weich((m.u - .45) / .15)) : 0, 'stark']]; },
  roll: L => { const m = L.m, s = L.P(amStab(L.p, .7)); return [['h', 'Ball wandert den Schaft hoch', s[0], s[1] - 46, m.name === 'hoch' ? weich(m.u * 4) : 0, 'stark'], ['r', 'rollt zum Haken', s[0], s[1] - 46, m.name === 'roll' ? weich(m.u * 4) : 0, 'stark']]; },
  hand: L => { const h = L.P(L.p.hand), k = L.P(L.p.knie), r = Math.hypot(h[0] - k[0], h[1] - k[1]) / 2 + L.w(.12, h[2]); return [['h', 'linke Hand am Knie', (h[0] + k[0]) / 2 + r + 88, (h[1] + k[1]) / 2, L.m.name === 'halt' ? 1 : L.m.name === 'zug' ? weich((L.m.u - .5) / .4) : 0, 'stark']]; },
  gasse: L => { const a = L.P([.48, .05, 0]), b = L.P([.52, 1.05, 0]); return [['m', '95 cm', a[0], a[1] + 22, 1, 'stark'], ['b', 'Ball läuft hier', b[0], b[1], L.m.name === 'zug' && !L.film.o.weit ? 1 : 0]]; },
  band: L => { const m = L.m, s = L.P(amStab(L.p, .712)); return [['h', 'Ball liegt am Streifen', s[0], s[1] - 46, ab(m, ['an', 'halt']) * (m.name === 'an' ? weich(m.u * 3) : 1), 'stark'], ['r', 'rollt erst jetzt', s[0], s[1] - 46, m.name === 'roll' && m.t > -.07 ? 1 : 0, 'stark']]; },
  hinten: L => { const m = L.m, s = L.P(amStab(L.p, .83)), b = L.P(L.p.becken); return [['s', 'Spitze bleibt hinten', s[0] + 20, s[1] + L.w(.15, s[2]) + 22, m.name === 'halt' ? huelle(m, 'halt') : m.name === 'huefte' ? 1 - weich((m.u - .75) / .25) : 0, 'stark'], ['h', 'Hüfte zuerst', b[0] + 16, b[1] - L.w(.44, b[2]), m.name === 'huefte' ? weich(m.u * 4) * (1 - weich((m.u - .9) / .1)) : 0]]; },
  ziele: L => { const y = TOR.y + 1.02, a = L.P([TOR.x - 1.45, y, .75]), b = L.P([TOR.x + .95, y, 1.15]), an = L.m.name === 'tor' || (L.m.name === 'flug' && L.m.u > .25) ? 1 : 0; return [['a', '1', a[0], a[1], an, 'zahl'], ['b', '2', b[0], b[1], an, 'zahl']]; },
  flach: L => { const s = L.P(L.p.schulter), a = L.m.name === 'halt' ? 1 : L.m.name === 'zug' ? weich((L.m.u - .4) / .4) : L.m.name === 'durch' ? 1 - weich((L.m.u - .5) / .4) : 0, h = L.P(L.p.hand); return [['r', 'Rumpf flach', s[0] - L.w(.7, s[2]), s[1] - L.w(.42, s[2]), a, 'stark'], ['a', 'Arme lang', h[0] - L.w(.12, h[2]), h[1] + L.w(.46, h[2]), a]]; }
};
F.schlenzfilm = (el, S, key, o) => SZ[key] && F.SZBILD && F.SZBILD[SZ[key].s] ? new Film(el, S, key, o) : null;
/* kleines Standbild für Listen */
F.schlenzKlein = (S, key) => SZ[key] ? F.figurbild(`bilder/sz/t_${key}_${F.variante(S)}.webp`, 'loading="lazy"') : F.ic('ball');
})();
