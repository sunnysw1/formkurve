/* Zeichnen: Symbole, Ringe, Diagramme und bewegte Figuren */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
F.still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Symbole ---------- */
const I = {
  heute: '<path d="M4 11.2 12 4.500l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M9.500 20v-5.500h5V20"/>',
  plan: '<rect x="4" y="5.500" width="16" height="15" rx="3.500"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4M8.500 14.500h3M8.500 17.300h6"/>',
  verlauf: '<path d="M4 19.500h16"/><path d="M4.500 15.500 9 10.500l3.500 3L19.500 6"/><path d="M15.500 5.700h4.200v4.200"/>',
  logbuch: '<path d="M6.500 3.500H17A1.800 1.800 0 0 1 18.800 5.300v13.400a1.800 1.800 0 0 1-1.800 1.800H6.500a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="M8.300 3.500v17M11.500 8.500h4M11.500 12h4"/>',
  kraft: '<path d="M3 9.700v4.600M6.300 7v10M17.700 7v10M21 9.700v4.600M6.300 12h11.400"/>',
  rad: '<circle cx="5.700" cy="16" r="3.700"/><circle cx="18.300" cy="16" r="3.700"/><path d="M5.700 16 8.800 9.500h6.400L18.300 16M8.800 9.500l3.400 6.500 3-6.500M12.200 16H5.700M7.300 7.300h2.600M15.200 9.500l-.700-2.700h3.100"/>',
  laufen: '<circle cx="15.300" cy="4.600" r="1.900"/><path d="M5.500 11 9 7.800l4.300 1.100-2.600 5.100 3.300 2.400-.800 4.600M10.200 14.400 8.200 17.500H4.300M13.300 8.900l2 2.600h3.400"/>',
  schwimmen: '<circle cx="17.300" cy="8.700" r="2"/><path d="M4.300 13.600 10 8.300l2.900.600 3 4.200M8.800 6.200 5.700 7.500"/><path d="M2.500 18c1.600 0 1.600 1.400 3.200 1.400S7.300 18 8.900 18s1.600 1.400 3.100 1.400S13.600 18 15.200 18s1.600 1.400 3.200 1.400S20 18 21.500 18"/>',
  koerper: '<circle cx="12" cy="4.600" r="2.100"/><path d="M6 14l1.300-4.300C7.700 8.600 9 8.100 12 8.100s4.300.500 4.700 1.600L18 14M9.400 9.200v6L8.600 21M14.600 9.200v6l.8 5.800M9.400 14.600h5.200"/>',
  gehen: '<circle cx="12.600" cy="4.400" r="1.900"/><path d="M12.300 8.300 10.200 14l3 2.600 1 4.200M10.200 14l-1 3-2.500 3.800M12.300 8.300 8.500 10.500 8 13.300M12.300 8.300l2.400 3.200 2.700.8"/>',
  ruhe: '<path d="M19.800 14.300A8.300 8.300 0 1 1 9.700 4.200a6.700 6.700 0 0 0 10.100 10.100z"/>',
  suche: '<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.600 15.600 20 20"/>', mobil: '<circle cx="12" cy="4.600" r="1.900"/><path d="M4.800 6.700 12 9.200l7.200-2.500M12 9.200V14l-4 6M12 14l4 6"/>',
  hockey: '<path d="M15.500 3 8.300 15.700a2.900 2.900 0 0 1-5.100-2.700"/><circle cx="16.800" cy="18" r="2.300"/>',
  ball: '<path d="M15.500 3 8.300 15.700a2.900 2.900 0 0 1-5.100-2.700"/><circle cx="16.800" cy="18" r="2.300"/>',
  sonst: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>',
  weiter: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>', zurueck: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', runter: '<path d="M5.500 9.500 12 16l6.500-6.500"/>',
  ok: '<path d="M5 12.700 9.600 17.200 19 7.200"/>', plus: '<path d="M12 5.500v13M5.500 12h13"/>', minus: '<path d="M5.500 12h13"/>',
  start: '<path d="M8 5.300v13.400L19 12z" fill="currentColor" stroke-linejoin="round"/>', pause: '<path d="M8.700 6v12M15.300 6v12" stroke-width="3.400"/>', vor: '<path d="M6 6v12l8.500-6zM18 6v12" />', stopp: '<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="8.700"/><path d="M12 11.300v5M12 7.900h.01"/>', achtung: '<path d="M12 4.200 3 19.300h18z"/><path d="M12 10v4.200M12 16.800h.01"/>', tausch: '<path d="M7 4.500 3.700 8 7 11.500M3.700 8H17M17 12.500l3.300 3.500-3.300 3.500M20.300 16H7"/>',
  stift: '<path d="M4.500 19.500l.800-3.900L16.200 4.700a1.700 1.700 0 0 1 2.400 0l.700.700a1.700 1.700 0 0 1 0 2.400L8.400 18.700z"/>', weg: '<path d="M5 7h14M10 7V4.500h4V7M7 7l.900 12.500h8.200L17 7M10.300 10.500v5.500M13.700 10.500v5.500"/>',
  teilen: '<path d="M12 15V4M8 7.500 12 3.500l4 4M6.500 11H5v9.500h14V11h-1.500"/>', datei: '<path d="M6.500 3.500h7l4.500 4.500v11a1.500 1.500 0 0 1-1.500 1.500h-10A1.500 1.500 0 0 1 5 19V5a1.500 1.500 0 0 1 1.500-1.500z"/><path d="M13 3.800V8.500h4.700"/>', schloss: '<rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', wolke: '<path d="M7 18.500a4.300 4.300 0 0 1-.500-8.600 6 6 0 0 1 11.500 1.300 3.700 3.700 0 0 1-.700 7.300z"/>',
  hinten: '<path d="M18 6v12l-8.500-6zM6 6v12"/>', stumm: '<path d="M5 9.500v5h3.300l4.200 3.500V6L8.300 9.500z"/><path d="M16 9.700l4.600 4.600M20.600 9.700 16 14.300"/>', ort: '<path d="M12 20.500s6.500-5.600 6.500-10.700a6.500 6.500 0 0 0-13 0c0 5.100 6.500 10.700 6.500 10.700z"/><circle cx="12" cy="9.800" r="2.300"/>', zahnrad: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', geraet: '<rect x="6.500" y="2.800" width="11" height="18.400" rx="3"/><path d="M10.700 18.300h2.600"/>',
  licht: '<path d="M4.500 6.800 11 3.500l3.300 6.300-6.500 3.400z"/><path d="M14.800 7.200l1.900-1M13 15.500l1.500 4.500M17 12.500l3 2.500M17.800 9.300h3"/>',
  glocke: '<path d="M6.700 16.300V11a5.300 5.300 0 0 1 10.600 0v5.300l1.600 1.700H5.100z"/><path d="M10.300 20.600h3.400"/>',
  atem: '<path d="M3.500 9.300h9.700a2.600 2.600 0 1 0-2.400-3.600M3.500 13h13.700a2.700 2.700 0 1 1-2.500 3.700M3.500 16.700h6.300"/>',
  uhr: '<circle cx="12" cy="12" r="8.700"/><path d="M12 7.300V12l3.200 2"/>', herz: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/>', bild: '<rect x="3.500" y="5" width="17" height="14" rx="3.500"/><circle cx="9" cy="10" r="1.700"/><path d="M4 17l5-4.500 3.500 3 3-2.500 4.700 4"/>', wetter: '<circle cx="12" cy="12" r="4"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600 18 18M18 6l-1.400 1.400M7.400 16.600 6 18"/>', buch: '<path d="M12 6.500c-2-1.500-4.800-2-7.800-1.500v13c3-.500 5.800 0 7.800 1.500 2-1.500 4.800-2 7.800-1.500V5c-3-.500-5.800 0-7.800 1.500zM12 6.500v13"/>', ton: '<path d="M5 9.500v5h3.300l4.200 3.500V6L8.300 9.500z"/><path d="M16 9a4.300 4.300 0 0 1 0 6M18.500 6.700a7.700 7.700 0 0 1 0 10.600"/>', person: '<circle cx="12" cy="8" r="3.900"/><path d="M4.500 20c.800-4 3.800-6 7.500-6s6.700 2 7.500 6"/>', auge: '<path d="M2.700 12S6 5.700 12 5.700 21.300 12 21.300 12 18 18.300 12 18.300 2.700 12 2.700 12z"/><circle cx="12" cy="12" r="2.800"/>', mikro: '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.700 11.500a6.300 6.300 0 0 0 12.600 0M12 17.800v3"/>', trophaee: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H4.800c0 3 1.200 4.700 3.400 5M16 5.500h3.200c0 3-1.200 4.700-3.400 5M12 13v4M8.500 20.500h7M9.500 20.500c0-2 1-3.500 2.500-3.500s2.500 1.500 2.500 3.500"/>'
};
/* ---------- Hintergrund: ein Hockeyfeld in feinen Linien, in der Farbe des Profils ----------
   m = Bildpunkte je Meter. Maße nach der Regel: 91,4 mal 55 Meter, Schusskreis 14,63, gestrichelte Linie 5 Meter davor, Viertellinie 22,9 */
const spielfeld = (b, h, m, dick, dy, farbe, deck) => {
  const n = x => Math.round(x * 10) / 10, k = 1.83 * m, L = 91.4 * m, B = 27.5 * m, kreis = (r, e = '') => `<path d="M${n(-k - r)} 0A${n(r)} ${n(r)} 0 0 0 ${n(-k)} ${n(r)}H${n(k)}A${n(r)} ${n(r)} 0 0 0 ${n(k + r)} 0"${e}/>`;
  const halb = kreis(14.63 * m) + kreis(19.63 * m, ` stroke-dasharray="${n(.7 * m)} ${n(1.5 * m)}"`) + `<path d="M${n(-k)} 0V${n(-1.4 * m)}H${n(k)}V0M${n(-B)} ${n(22.9 * m)}H${n(B)}"/>`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}"><g opacity="${deck}" fill="none" stroke="${farbe}" stroke-width="${dick}" transform="translate(${b / 2} ${h / 2 + dy}) rotate(-12)"><path d="M${n(-B)} ${n(-L / 2)}H${n(B)}V${n(L / 2)}H${n(-B)}zM${n(-B)} 0H${n(B)}"/><g transform="translate(0 ${n(-L / 2)})">${halb}</g><g transform="translate(0 ${n(L / 2)}) scale(1 -1)">${halb}</g></g></svg>`)}")`;
};
/* setzt das Muster passend zu Farbe und Helligkeit: eines fürs Handy, eines für breite Bildschirme */
F.hintergrund = () => {
  const r = document.documentElement, s = getComputedStyle(r), dunkel = r.dataset.modus === 'dunkel', farbe = s.getPropertyValue(dunkel ? '--ad' : '--a').trim(), deck = r.dataset.look ? .085 : dunkel ? .13 : .2; if (!/^#[0-9a-f]{6}$/i.test(farbe)) return;
  r.style.setProperty('--muster-h', spielfeld(430, 932, 9.6, 1.9, -20, farbe, deck)); r.style.setProperty('--muster-b', spielfeld(1200, 1200, 15, 2.2, 0, farbe, deck));
};
F.ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.sonst}</svg>`;

/* ---------- Ring ---------- */
F.ring = (anteil, gr, dick, innen, teile, farbe) => {
  const r = 60 - dick / 2, u = 2 * Math.PI * r; let o = 0;
  const bogen = teile ? teile.map(([a, f]) => { const s = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${f}" stroke-width="${dick}" stroke-dasharray="${Math.max(0, a * u - 2.5)} ${u}" stroke-dashoffset="${-o * u}"/>`; o += a; return s; }).join('')
    : anteil > 0 ? `<circle class="wert" cx="60" cy="60" r="${r}" fill="none" stroke="${farbe || 'var(--a)'}" stroke-width="${dick}" stroke-linecap="round" stroke-dasharray="${F.klemm(anteil, 0, 1) * u} ${u + 9}"/>` : '';
  return `<div class="ring" style="width:${gr}px;height:${gr}px"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--spur)" stroke-width="${dick}"/>${bogen}</svg><div class="innen2">${innen}</div></div>`;
};

/* ---------- Kleine Kurve in den Kacheln ---------- */
F.funke = (reihe) => {
  const p = reihe.map((x, i) => [i, x.v]).filter(x => x[1] !== null); if (p.length < 2) return '';
  const w = 120, h = 30, v = p.map(x => x[1]), a = Math.min(...v), b = Math.max(...v), X = i => 3 + i * (w - 8) / (reihe.length - 1), Y = y => b === a ? h / 2 : h - 5 - (y - a) / (b - a) * (h - 10), z = p[p.length - 1];
  return `<svg class="fk" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${p.map(([i, y]) => X(i).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}" fill="none" stroke="var(--a)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".85"/><circle cx="${X(z[0]).toFixed(1)}" cy="${Y(z[1]).toFixed(1)}" r="0"/></svg>`;
};

/* ---------- Achsen ---------- */
const stufen = (a, b, n = 4) => { if (a === b) { a -= 1; b += 1; } const r = (b - a) / n, p = 10 ** Math.floor(Math.log10(r)), s = (p < 10 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10]).map(x => x * p).find(x => x >= r) || 10 * p, u = Math.floor(a / s) * s, o = []; for (let v = u; v <= b + s * .999; v += s) { o.push(+v.toFixed(6)); if (v >= b) break; } return o; };

/* ---------- Verlaufskurve mit Bereich, Schnitt und Fingerzeiger ---------- */
F.kurve = (el, o) => {
  const w = Math.max(240, el.clientWidth), h = o.h || 200, L = 40, R = 14, T = 14, U = 26, P = o.r, da = P.map((x, i) => ({ i, ...x })).filter(x => x.v !== null);
  if (!da.length) { el.innerHTML = ''; return; }
  let v = da.map(x => x.v); if (o.basis) v = v.concat([o.basis.u, o.basis.o]); if (o.schnitt) v = v.concat(o.schnitt.filter(x => x !== null));
  let lo = Math.min(...v), hi = Math.max(...v); const pad = (hi - lo) * .08 || 1; lo -= pad; hi += pad; if (o.min !== undefined) lo = Math.max(o.min, lo); if (o.max !== undefined) hi = Math.min(o.max, hi);
  const te = o.teil || 1, f = o.f || (x => F.z(x)), eng = q => { const m = (lo + hi) / 2; lo = m - q / 2; hi = m + q / 2; if (o.min !== undefined && lo < o.min) { hi += o.min - lo; lo = o.min; } if (o.max !== undefined && hi > o.max) { lo -= hi - o.max; hi = o.max; } };
  if (o.spanne && hi - lo < o.spanne) eng(o.spanne); let st = stufen(lo / te, hi / te, 3).map(x => x * te);
  for (let i = 0; i < 6 && new Set(st.map(f)).size < st.length; i++) { eng((hi - lo) * 1.6); st = stufen(lo / te, hi / te, 3).map(x => x * te); } /* nie zweimal dieselbe Zahl an der Achse */
  lo = st[0]; hi = st[st.length - 1];
  const X = i => L + (P.length === 1 ? (w - L - R) / 2 : i * (w - L - R) / (P.length - 1)), Y = y => T + (hi - y) / (hi - lo) * (h - T - U);
  const linie = da.map((x, j) => (j && x.i - da[j - 1].i <= (o.luecke || 4) ? 'L' : 'M') + X(x.i).toFixed(1) + ' ' + Y(x.v).toFixed(1)).join('');
  const sch = o.schnitt ? o.schnitt.map((y, i) => y === null ? null : [i, y]).filter(Boolean) : [], z = da[da.length - 1], n = P.length, mt = n > 2 ? [0, Math.floor((n - 1) / 2), n - 1] : [0, n - 1];
  const pk = da.length <= 14 ? da.map(x => `<circle class="pkt" cx="${X(x.i).toFixed(1)}" cy="${Y(x.v).toFixed(1)}" r="${x === z ? 5.5 : 4}"/>`).join('') : `<circle class="pkt" cx="${X(z.i)}" cy="${Y(z.v)}" r="5.500"/>`;
  el.innerHTML = `<svg height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${F.esc(o.titel || '')}">${st.map(y => `<line class="netz" x1="${L}" x2="${w - R}" y1="${Y(y).toFixed(1)}" y2="${Y(y).toFixed(1)}"/><text x="${L - 8}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${f(y)}</text>`).join('')}${o.basis ? `<rect class="bereich" x="${L}" width="${w - L - R}" y="${Y(Math.min(hi, o.basis.o)).toFixed(1)}" height="${Math.max(0, Y(Math.max(lo, o.basis.u)) - Y(Math.min(hi, o.basis.o))).toFixed(1)}" rx="5"/>` : ''}${sch.length > 1 ? `<polyline class="schnitt" points="${sch.map(([i, y]) => X(i).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}"/>` : ''}<path class="kurve" d="${linie}"/>${pk}${mt.map((i, j) => `<text x="${X(i).toFixed(1)}" y="${h - 5}" text-anchor="${j === 0 ? 'start' : j === mt.length - 1 ? 'end' : 'middle'}">${F.esc(P[i].t || F.dkurz(P[i].d))}</text>`).join('')}<g class="zg" visibility="hidden"><line class="zeiger" y1="${T}" y2="${h - U}"/><circle class="pkt" r="6.500"/></g></svg><div class="blase" hidden></div>`;
  const zg = el.querySelector('.zg'), bl = el.querySelector('.blase'), zeig = cx => {
    const r = el.getBoundingClientRect(), q = (cx - r.left) * w / r.width; let b = da[0]; da.forEach(x => { if (Math.abs(X(x.i) - q) < Math.abs(X(b.i) - q)) b = x; });
    zg.setAttribute('visibility', 'visible'); zg.children[0].setAttribute('x1', X(b.i)); zg.children[0].setAttribute('x2', X(b.i)); zg.children[1].setAttribute('cx', X(b.i)); zg.children[1].setAttribute('cy', Y(b.v));
    bl.hidden = false; bl.innerHTML = F.esc((o.fb || f)(b.v)) + '<small>' + F.esc(b.t || F.dmittel(b.d)) + '</small>'; const bw = bl.offsetWidth / 2 + 4; bl.style.left = F.klemm(X(b.i) * r.width / w, bw, r.width - bw) + 'px';
  }, aus = () => { zg.setAttribute('visibility', 'hidden'); bl.hidden = true; };
  el.onpointerdown = e => zeig(e.clientX); el.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) zeig(e.clientX); }; el.onpointerleave = aus; el.onpointercancel = aus; el.onpointerup = e => { if (e.pointerType !== 'mouse') setTimeout(aus, 1600); };
};

/* ---------- Gestapelte Säulen je Woche ---------- */
F.saeulen = (el, o) => {
  const w = Math.max(240, el.clientWidth), h = o.h || 190, L = 40, R = 6, T = 18, U = 26, S = o.s, mx = Math.max(1, ...S.map(x => Math.max(x.soll || 0, x.t.reduce((a, b) => a + b[1], 0)))), st = stufen(0, mx, 3), hi = st[st.length - 1];
  const bw = (w - L - R) / S.length, b = Math.min(24, bw * .6), Y = y => T + (hi - y) / hi * (h - T - U);
  el.innerHTML = `<svg height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${F.esc(o.titel || '')}">${st.map(y => `<line class="netz" x1="${L}" x2="${w - R}" y1="${Y(y).toFixed(1)}" y2="${Y(y).toFixed(1)}"/><text x="${L - 8}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${F.z(y)}</text>`).join('')}${S.map((x, i) => {
    const cx = L + bw * (i + .5); let y0 = Y(0), oben = x.t.filter(t => t[1] > 0).length, j = 0;
    const teile = x.t.filter(t => t[1] > 0).map(([a, v]) => { const hh = v / hi * (h - T - U), top = ++j === oben, y1 = y0 - hh, g = j > 1 ? 2 : 0, H = Math.max(1, hh - g), r = top ? Math.min(5, H) : 0; y0 = y1; return `<path d="M${(cx - b / 2).toFixed(1)} ${(y1 + H).toFixed(1)}v${(-(H - r)).toFixed(1)}q0 ${-r} ${r} ${-r}h${(b - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}v${(H - r).toFixed(1)}z" fill="var(--${a})"/>`; }).join('');
    const soll = x.soll ? `<line x1="${(cx - b / 2 - 4).toFixed(1)}" x2="${(cx + b / 2 + 4).toFixed(1)}" y1="${Y(x.soll).toFixed(1)}" y2="${Y(x.soll).toFixed(1)}" stroke="var(--tinte)" stroke-width="2" stroke-linecap="round" opacity=".55"/>` : '';
    return `<g data-i="${i}"><rect x="${L + bw * i}" y="0" width="${bw}" height="${h}" fill="transparent"/>${teile}${soll}<text x="${cx.toFixed(1)}" y="${h - 5}" text-anchor="middle"${x.jetzt ? ' style="fill:var(--at);font-weight:740"' : ''}>${F.esc(x.n)}</text></g>`;
  }).join('')}${o.achse ? `<text x="${L - 8}" y="${h - 5}" text-anchor="end">${o.achse === 'Woche' ? 'Wo.' : o.achse}</text>` : ''}</svg><div class="blase" hidden></div>`;
  const bl = el.querySelector('.blase'); el.onpointerleave = () => bl.hidden = true;
  const zeig = e => { const g = e.target.closest('g[data-i]'); if (!g) return; const i = +g.dataset.i, x = S[i], r = el.getBoundingClientRect(); bl.hidden = false; bl.innerHTML = F.esc(x.info) + (x.info2 ? '<small>' + F.esc(x.info2) + '</small>' : ''); const q = bl.offsetWidth / 2 + 4; bl.style.left = F.klemm((L + bw * (i + .5)) * r.width / w, q, r.width - q) + 'px'; };
  el.onpointerdown = zeig; el.onpointermove = e => e.pointerType === 'mouse' && zeig(e);
};

/* ---------- Belastungsprofil einer Einheit ---------- */
F.profil = bl => { const g = bl.reduce((s, b) => s + b.s, 0), mx = Math.max(...bl.map(b => b.z)) >= 3 ? 1 : 1.5; return `<div class="profil${bl.length > 16 ? ' dicht' : ''}" role="img" aria-label="Ablauf der Einheit">${bl.map(b => `<i class="z${b.z}" style="flex:${(b.s / g * 100).toFixed(2)} 1 0;height:${[0, 34, 62, 100, 100, 100][b.z] * mx}%"></i>`).join('')}</div>`; };
F.legendeArten = (S, a) => `<div class="legende">${a.map(k => `<span><i class="punkt s-${F.ARTEN[k].c}"></i>${k === 'gehen' ? 'Zügiges Gehen' : F.ARTEN[k].n}</span>`).join('')}</div>`;

/* ---------- Bewegte Figuren aus Bildbögen ---------- */
const laden = {}; F.fig = { a: new Set() };
const hole = u => laden[u] || (laden[u] = new Promise((ja, nein) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ja(i)); i.onerror = () => { delete laden[u]; nein(new Error(u)); }; i.src = u; }));
F.bildVorladen = u => hole(u).catch(() => {});
/* Zellen eines Bildbogens in der aktuellen Trikotfarbe. Gefärbte Zellen bleiben, bis die Figur geht. */
const bogen = (b, m) => { let f = '', l = []; return { neu() { const t = F.trikot(); if (t === f) return false; this.weg(); f = t; return true; }, male(c, n, x, y, w, h) { const sx = n % m.c * m.w, sy = Math.floor(n / m.c) * m.h; if (f) c.drawImage(l[n] || (l[n] = F.gefaerbt(b, sx, sy, m.w, m.h, f)), x, y, w, h); else c.drawImage(b, sx, sy, m.w, m.h, x, y, w, h); }, weg() { l.forEach(c => { c.width = c.height = 0; }); l = []; } }; };
class Figur {
  constructor(cv, u, m, segs, o = {}) { Object.assign(this, { cv, m, segs, o, i: 0, seite: 0, laeuft: false, will: false }); cv.width = m.w; cv.height = m.h; this.c = cv.getContext('2d'); F.fig.a.add(this); if (o.schatten) hole(o.schatten).then(b => { this.s = b; this.key = null; if (!this.laeuft && !this.tot) this.male(this.p || 0); }).catch(() => {}); hole(u).then(b => { if (this.tot) return; this.b = bogen(b, m); this.male(o.start || 0); cv.classList.add('da'); if (this.will) this.los(); }).catch(() => { cv.closest('.bild,.buehne3,.buehne')?.classList.add('ohne'); }); }
  zelle(n, a) { this.c.globalAlpha = a; this.b.male(this.c, n, 0, 0, this.m.w, this.m.h); }
  boden(n, a) { const { w, h, c } = this.m, k = w / 8, l = h / 8; this.c.globalAlpha = a; this.c.drawImage(this.s, n % c * k, Math.floor(n / c) * l, k, l, 0, 0, w, h); }
  male(p) {
    this.p = p; if (!this.b) return; if (this.b.neu()) this.key = null; const { n, k } = this.m, s = this.o.schleife, x = s ? ((p % 1) + 1) % 1 * n : F.klemm(p, 0, 1) * (k - 1), a = Math.floor(x + 1e-6), f = x - a, id = j => s ? j % n : this.seite && j > 0 && n > k ? k - 1 + j : j, c = this.c, w = s ? this.o.misch : n < 12 ? .35 : 0, g = w ? F.klemm((f - 1 + w) / w, 0, 1) : f > .5 ? 1 : 0, m = g > .02 && (s || a < k - 1);
    const key = id(a) + (m ? Math.round(g * 40) / 41 : 0); if (key === this.key) return; this.key = key;
    c.globalCompositeOperation = 'copy'; if (m && g > .98) this.zelle(id(a + 1), 1); else { this.zelle(id(a), m ? 1 - g : 1); if (m) { c.globalCompositeOperation = 'lighter'; this.zelle(id(a + 1), g); } }
    if (this.s) { c.globalCompositeOperation = 'destination-over'; const v = m ? g > .98 ? 1 : g : 0; if (v < 1) this.boden(id(a), 1 - v); if (v > 0) this.boden(id(a + 1), v); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
  los() { this.will = true; if (!this.b || this.laeuft || F.still()) return; this.laeuft = true; this.t0 = performance.now(); const go = t => { if (!this.laeuft) return; if (!this.cv.isConnected) { this.ende(); return; } this.schritt(t); this.r = requestAnimationFrame(go); }; this.r = requestAnimationFrame(go); }
  halt() { this.will = false; this.laeuft = false; cancelAnimationFrame(this.r); }
  schritt(t) {
    if ((this.o.misch ?? 1) > 0) { if (t - (this.tz || 0) < 27) return; this.tz = t; } // rund 30 Bilder je Sekunde reichen und sparen Akku
    if (this.o.schleife) { this.male((t - this.t0) / 1000 / this.o.schleife); return; }
    let s = this.segs[this.i], e = (t - this.t0) / 1000, g = 0;
    while (e >= s.d && g++ < 9) { e -= s.d; this.t0 += s.d * 1000; this.i = (this.i + 1) % this.segs.length; if (this.i === 0 && this.m.n > this.m.k) this.seite ^= 1; s = this.segs[this.i]; }
    if (e > 1.5 * s.d) { this.t0 = t; e = 0; }
    const u = s.d ? e / s.d : 1, z = s.x ? 1 - Math.pow(1 - u, 2.2) : u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; this.male(s.a + (s.b - s.a) * z); this.o.takt && this.o.takt(s.n, u);
  }
  ende() { this.halt(); this.tot = true; if (this.b) this.b.weg(); F.fig.a.delete(this); }
}
document.addEventListener('visibilitychange', () => F.figurenOrdnen());
F.schleife = (cv, art, v) => { const n = { gehen: 'geh', laufen: 'lauf', rad: 'rad', schwimmen: 'schwimm' }[art], m = F.SCHLEIFE[n]; return m ? new Figur(cv, `bilder/${n}_${v}.webp`, m, null, { schatten: `bilder/${n}_s.webp`, schleife: m.s, misch: { laufen: 0, rad: .12, gehen: 0 }[art] ?? .5 }) : null; };
/* Tempo "1-0-2-0" als Bewegungsphasen */
F.phasen = (U, tempo) => {
  let v, x = false; if (tempo && /^[X\d]-\d-\d-\d$/.test(tempo)) { const q = tempo.split('-'); x = q[0] === 'X'; v = q.map((c, i) => c === 'X' ? .6 : +c || (i % 2 ? .22 : 0)); } else v = U.td || [1, .3, 1.4, .3];
  const s = [{ a: 0, b: 1, d: v[0], n: 0, x }, { a: 1, b: 1, d: v[1], n: 1 }, { a: 1, b: 0, d: v[2], n: 2 }, { a: 0, b: 0, d: v[3], n: 3 }]; return U.ab ? [s[2], s[3], s[0], s[1]] : s;
};
F.uebfigur = (cv, S, k, tempo, takt) => { const v = F.variante(S), m = F.BILD[k], U = F.UEB[S.profil.plan][k]; return m ? new Figur(cv, `bilder/ue/${k}_${v}.webp`, m, F.phasen(U, tempo), { schatten: `bilder/ue/${k}_s.webp`, start: U.ab ? 1 : 0, takt }) : null; };

/* ---------- Bildfläche einer Sportart: eigenes Foto oder Figur ---------- */
const STARK = { haupt: 'goblet', zusatz: 'row2', erhalt: 'thrust', aktiv: 'bridge', entlastet: 'curl', athletik: 'bound' };
F.bild = (S, pid, art, o = {}) => {
  const e = F.eigen.url(pid, art === 'gehen' || art === 'ruhe' ? 'erholung' : art), v = F.variante(S), a = art === 'ruhe' ? '' : ` data-figur="${art}"`;
  if (e) return `<img class="foto" src="${e}" alt="">`;
  if (art === 'schwimmen') return `<canvas class="wasser" data-wasser${o.ruhig ? ' data-ruhig' : ''}${o.tief ? ' data-tief' : ''} aria-hidden="true"></canvas>`;
  if (art === 'kraft') { const k = STARK[o.k] || 'goblet'; return o.ruhig ? F.figurbild(`bilder/ue/${k}_${v}_t.webp`, 'class="figur" loading="lazy"') : `<canvas class="figur" data-ueb="${k}" aria-hidden="true"></canvas>`; }
  if (art === 'ruhe') return F.figurbild(`bilder/ro_${v}.webp`, 'class="figur"');
  if (F.SCHLEIFE[{ gehen: 'geh', laufen: 'lauf', rad: 'rad' }[art]]) return o.ruhig ? F.figurbild(`bilder/${art}_${v}_t.webp`, 'class="figur" loading="lazy"') : `<canvas class="figur"${a} aria-hidden="true"></canvas>`;
  return '';
};
F.kleinbild = (S, pid, art, k) => {
  if (k === 'testtag') art = 'laufen';
  const e = F.eigen.url(pid, art === 'gehen' || art === 'ruhe' ? 'erholung' : art), v = F.variante(S); if (e) return `<img class="foto" src="${e}" alt="">`;
  const q = art === 'kraft' ? `bilder/ue/${STARK[k] || 'goblet'}_${v}_t.webp` : art === 'ruhe' ? `bilder/ro_${v}.webp` : ['rad', 'laufen', 'schwimmen', 'gehen'].includes(art) ? `bilder/${art}_${v}_t.webp` : ''; return q ? F.figurbild(q, 'loading="lazy"') : F.ic(art);
};
/* Schwimmerin mit gezeichnetem Wasser */
const wasser = (cv, S) => {
  const v = F.variante(S), m = F.SCHLEIFE.schwimm, ruhig = 'ruhig' in cv.dataset; let r = 0, w = 0, h = 0; const d = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d');
  const o = { tot: false, war: false, laeuft: false, cv, halt() { cancelAnimationFrame(r); this.laeuft = false; }, los() { if (this.laeuft || ruhig || !bild || F.still()) return; this.laeuft = true; r = requestAnimationFrame(go); }, ende() { this.halt(); this.tot = true; if (bild) bild.weg(); F.fig.a.delete(this); } };
  const welle = (y, a, l, s, t, f) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6 * d) c.lineTo(x, y + Math.sin(x / (l * d) + t * s) * a * d + Math.sin(x / (l * .43 * d) - t * s * 1.3) * a * .35 * d); c.lineTo(w, h); c.closePath(); c.fillStyle = f; c.fill(); };
  const male = (b, t) => {
    const W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (!W || !H) return; if (W !== w || H !== h) { cv.width = w = W; cv.height = h = H; }
    const dk = document.documentElement.dataset.modus === 'dunkel', y = h * ('tief' in cv.dataset ? .67 : .54), bb = Math.min(w * (w > 520 * d ? .62 : .80), h * 1.95), bh = bb * m.h / m.w, x0 = w - bb * .985; c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, y, 0, h); if (dk) { g.addColorStop(0, 'rgba(96,160,224,.55)'); g.addColorStop(1, 'rgba(38,92,150,.85)'); } else { g.addColorStop(0, 'rgba(150,199,238,.80)'); g.addColorStop(1, 'rgba(84,146,205,.92)'); }
    welle(y - 7 * d, 2.6, 46, .9, t, dk ? 'rgba(120,180,235,.30)' : 'rgba(178,214,244,.75)'); welle(y, 2.4, 38, 1.2, t, g);
    const p = t / m.s % 1 * m.n, i = Math.floor(p), f = p - i, z = (n, al) => { c.globalAlpha = al; b.male(c, n % m.n, x0, y - bh * .335, bb, bh); }; b.neu(); z(i, 1); if (f > .66 && !ruhig) z(i + 1, (f - .66) / .34); c.globalAlpha = 1;
    welle(y + bh * .13, 2.2, 52, 1.5, t, dk ? 'rgba(60,120,180,.26)' : 'rgba(96,160,220,.24)'); welle(y + bh * .46, 2.4, 60, 1.1, t, dk ? 'rgba(30,80,130,.30)' : 'rgba(70,134,198,.26)');
  };
  let bild = null, vor = 0; const go = t => { if (!o.laeuft) return; if (!cv.isConnected) { o.ende(); return; } if (t - vor > 30) { vor = t; male(bild, t / 1000); } r = requestAnimationFrame(go); };
  hole('bilder/schwimm_' + v + '.webp').then(b => { if (o.tot) return; bild = bogen(b, m); male(bild, .6); F.figurenOrdnen(); }).catch(() => {}); F.fig.a.add(o); return o;
};
/* Alle Bilder, Diagramme und Figuren in einem Bereich zum Leben erwecken */
F.beleben = (r, S) => {
  const v = F.variante(S); r.querySelectorAll('canvas[data-figur]').forEach(c => { if (c.dataset.an) return; c.dataset.an = 1; const f = F.schleife(c, c.dataset.figur, v); f && f.los(); F.schau(c); });
  r.querySelectorAll('canvas[data-ueb]').forEach(c => { if (c.dataset.an) return; c.dataset.an = 1; const f = F.uebfigur(c, S, c.dataset.ueb, c.dataset.tempo); f && f.los(); F.schau(c); });
  if (F.schlenzfilm) r.querySelectorAll('[data-schlenz]').forEach(e => { if (e.dataset.an) return; e.dataset.an = 1; F.schlenzfilm(e, S, e.dataset.schlenz); });
  r.querySelectorAll('canvas[data-wasser]').forEach(c => { if (c.dataset.an) return; c.dataset.an = 1; wasser(c, S); F.schau(c); });
};
const blick = globalThis.IntersectionObserver ? new IntersectionObserver(l => { l.forEach(e => { e.target.fern = !e.isIntersecting; }); F.figurenOrdnen(); }, { rootMargin: '60px' }) : null;
F.figurenOrdnen = () => { const top = F.stapel && F.stapel[F.stapel.length - 1]; F.fig.a.forEach(f => { if (!f.cv.isConnected) return; const da = !document.hidden && !f.cv.fern && (!top || top.h.contains(f.cv)); if (da) f.los(); else if (f.laeuft) { f.halt(); f.will = true; } }); };
F.schau = c => { if (blick) blick.observe(c); };
F.aufraeumen = () => F.fig.a.forEach(a => { if (!a.cv.isConnected) a.ende(); });
})();
