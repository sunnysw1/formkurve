/* Anzeige zu schlaf.js: Balken mit dem üblichen Bereich, Schlafuhr, Schlafbilanz und das Blatt zum Schlafbedarf */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { $ } = F.form, { titel } = F.teile, { kopf } = F.kopfzeilen;
const wer = (du, sie) => A.nur ? sie : du, kurz = v => F.dauer(v).replace(' min', ''), wort = v => F.dauer(v).replace(' h', ' Stunden').replace(' min', ' Minuten').replace(/^1 Stunden/, '1 Stunde');
const stunden = b => z(b / 60, b % 60 ? 1 : 0) + ' Stunden';

/* ================= ÜBLICHER BEREICH ================= */
/* Stress zählt erst, wenn der Tag vorbei ist. Darum steht dort der Wert von gestern. */
const WERTE = [['schlaf', 0], ['rp', 0], ['hfv', 0], ['bb', 0], ['stress', 1]], LAGE = { in: 'im üblichen Bereich', unter: 'unter dem üblichen Bereich', 'über': 'über dem üblichen Bereich' };
const balken = (S, d, k, vor) => {
  const B = F.bereich(S, k, F.plus(d, -vor)), W = F.WERTE[k], w = v => W.dauer ? kurz(v) : z(v), n = W.n + (vor ? ' gestern' : ''), e = W.e && !W.dauer && !/^von/.test(W.e) ? W.e : '', fertig = B.u !== undefined;
  const sagt = `${n}: ${B.v === null ? 'noch kein Wert' : W.dauer ? wort(B.v) : w(B.v) + (e ? ' ' + e : '')}${B.lage ? ', ' + LAGE[B.lage] : ''}${fertig ? `. Üblich ${W.dauer ? wort(B.u) + ' bis ' + wort(B.o) : w(B.u) + ' bis ' + w(B.o)}` : ''}${B.m === null ? '' : `. Schnitt der 7 Tage davor ${W.dauer ? wort(B.m) : w(B.m)}`}`;
  return `<button type="button" class="bzeile" data-a="wert" data-x="${k}"><span class="vorlesen">${esc(sagt)}</span><span class="reihe weit" aria-hidden="true"><span class="n">${n}</span><b>${B.v === null ? '–' : w(B.v)}${e && B.v !== null ? `<small>${e}</small>` : ''}</b></span><span class="balken" aria-hidden="true">${fertig ? `<i style="left:${B.xu.toFixed(1)}%;width:${(B.xo - B.xu).toFixed(1)}%"></i>${B.xm === null ? '' : `<s style="left:${B.xm.toFixed(1)}%"></s>`}${B.xv === null ? '' : `<u style="left:${B.xv.toFixed(1)}%"></u>`}` : ''}</span><span class="reihe weit unter" aria-hidden="true"><span>${fertig ? `üblich ${w(B.u)} bis ${w(B.o)}` : `noch ${B.fehlt} ${B.fehlt === 1 ? 'Tag' : 'Tage'} bis zu ${wer('deinem', 'ihrem')} Bereich`}</span><span>${B.m === null ? '' : 'Schnitt ' + w(Math.round(B.m))}</span></span></button>`;
};
/* nur Werte, die sie auch misst. Ohne Uhr bleiben so keine leeren Zeilen stehen. */
F.bereichKarte = (S, d) => {
  const L = WERTE.map(([k, vor]) => ({ k, vor, B: F.bereich(S, k, F.plus(d, -vor)) })).filter(x => x.B.n || x.B.v !== null); if (!L.length) return '';
  return `<section class="karte">${titel(wer('Dein üblicher Bereich', 'Ihr üblicher Bereich'))}<div class="bliste">${L.map(x => balken(S, d, x.k, x.vor)).join('')}</div>${L.some(x => x.B.u !== undefined) ? LEGENDE() : `<p class="mini leise" style="margin-top:10px">Nach 7 Tagen mit Werten siehst du hier, was bei ${wer('dir', 'ihr')} normal ist.</p>`}</section>`;
};
/* ein Satz zur Schlafdauer, passend zum eingestellten Bedarf */
F.schlafSatz = (S, v) => { const b = F.schlafbedarf(S); return v >= b ? wer('Dein', 'Ihr') + ' Bedarf ist gedeckt.' : v >= 420 ? `Etwas unter ${wer('deinem', 'ihrem')} Bedarf von ${stunden(b)}.` : 'Das ist wenig.' + wer(' Versuch heute früher ins Bett zu gehen.', ''); };
const LEGENDE = () => `<div class="legende"><span><i class="lpunkt"></i>heute</span><span><i class="lstrich"></i>Schnitt 7 Tage</span><span><i class="lband"></i>üblich, 28 Tage</span></div><p class="mini leise" style="margin-top:8px">An rund zwei von drei Tagen ${wer('liegst du', 'liegt sie')} im Bereich. Ein Wert daneben ist also normal.</p>`;

/* ================= SCHLAFUHR ================= */
/* 24 Stunden, Mitternacht oben, 15 Grad je Stunde */
const punkt = (r, m) => { const g = (m / 4 - 90) * Math.PI / 180; return (80 + r * Math.cos(g)).toFixed(1) + ' ' + (80 + r * Math.sin(g)).toFixed(1); }, bogen = (r, a, b) => `M${punkt(r, a)}A${r} ${r} 0 ${b - a > 720 ? 1 : 0} 1 ${punkt(r, b)}`;
const uhr = Z => `<svg viewBox="0 0 160 160" role="img" aria-label="${esc(`Uhr mit 24 Stunden, Mitternacht oben. Geschlafen von ${F.minUhr(Z.ein)} bis ${F.minUhr(Z.auf)} Uhr${Z.ueblich ? `, üblich von ${F.minUhr(Z.ueblich.ein)} bis ${F.minUhr(Z.ueblich.auf)} Uhr` : ''}`)}"><circle cx="80" cy="80" r="61" class="rand"/>${[180, 540, 900, 1260].map(m => `<path class="rand" d="M${punkt(61, m)}L${punkt(57, m)}"/>`).join('')}${[[0, 80, 13], [360, 153, 84.5], [720, 80, 157], [1080, 7, 84.5]].map(([m, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle">${m / 60}</text>`).join('')}${Z.ueblich ? `<path class="ueblich" d="${bogen(36, Z.ueblich.ein, Z.ueblich.auf)}"/>` : ''}<path class="nacht1" d="${bogen(49, Z.ein, Z.auf)}"/></svg>`;
F.schlafuhrKarte = (S, d) => {
  const Z = F.schlafzeiten(S, d); if (!Z) return A.nur || S.demo || !F.garmin || F.garmin.an() || !F.garmin.geht() ? '' : `<section class="karte" style="padding:6px 16px"><button type="button" class="zeile" data-a="garminKonto"><span class="rund flach">${ic('uhr', 'k')}</span><span class="haupt"><b>Schlafzeiten</b><small>Verbinde Garmin, dann siehst du hier, wann du schläfst</small></span>${ic('weiter', 'k leise')}</button></section>`;
  const u = Z.ueblich, a = Math.abs(Z.spaeter || 0), zeit = (n, x, c) => `<div><p class="klein leise reihe" style="gap:7px"><i class="${c}"></i>${n}</p><p class="fett nb">${F.minUhr(x.ein)} bis ${F.minUhr(x.auf)}</p></div>`;
  return `<section class="karte suhrkarte">${titel('Schlafzeiten', '<span class="mini leise">Einschlafen bis Aufwachen</span>')}<div class="reihe" style="gap:16px"><div class="suhr">${uhr(Z)}</div><div class="waechst stapel eng">${zeit(Z.d === d ? 'Letzte Nacht' : 'Nacht auf ' + F.WT[F.wt(Z.d)], Z, 'lnacht')}${u ? zeit('Üblich', u, 'lueblich') : `<p class="klein leise">Die übliche Zeit erscheint nach ${Z.fehlt === 1 ? 'einer weiteren Nacht' : Z.fehlt + ' weiteren Nächten'}.</p>`}</div></div>${u ? `<p class="klein" style="margin-top:10px">${a <= 15 ? 'Eingeschlafen fast genau wie sonst.' : `${F.dauer(a)} ${Z.spaeter > 0 ? 'später' : 'früher'} eingeschlafen als sonst.`}</p>` : ''}</section>`;
};

/* ================= SCHLAFBILANZ ================= */
const satz = B => B.schnitt === null ? `Noch ${B.fehlt} ${B.fehlt === 1 ? 'Nacht' : 'Nächte'}, dann erscheint ${wer('dein', 'ihr')} Schnitt.` : Math.abs(B.schnitt) < 10 ? `Im Schnitt genau ${wer('dein', 'ihr')} Bedarf.` : '';
F.bilanzKarte = (S, d) => {
  const B = F.schlafbilanz(S, d), b = stunden(B.bedarf), s = satz(B); if (!B.n) return ''; A.bilanz = B;
  return `<section class="karte">${titel('Schlafbilanz', '<span class="mini leise">letzte 14 Nächte</span>')}${s ? `<p>${s}</p>` : `<p class="zahl">${F.dauer(Math.abs(B.schnitt))}</p><p class="klein leise" style="margin-top:5px">im Schnitt ${B.schnitt < 0 ? 'unter' : 'über'} ${b}</p>`}<div class="dia" data-dia="bilanz" style="margin-top:12px"></div><button type="button" class="textknopf" data-a="bedarf" style="margin-bottom:-8px">Schlafbedarf: ${b}${ic('weiter', 'k')}</button></section>`;
};
/* Säulen nach unten: weniger als der Bedarf. Nach oben: mehr. Ein Tipp zeigt die Nacht. */
F.bilanzBild = (el, B) => {
  const w = Math.max(240, el.clientWidth), n = B.N.length, bw = w / n, sb = Math.min(18, bw * .7), df = B.N.map(x => x.df || 0), rauf = Math.max(20, ...df), runter = Math.max(40, ...df.map(x => -x)), T = 6, U = 24, h = 128, f = (h - T - U) / (rauf + runter), nul = T + rauf * f, r1 = x => x.toFixed(1), heute = F.heute();
  const saeule = (x, i) => { const cx = bw * (i + .5); if (x.v === null) return `<text x="${r1(cx)}" y="${r1(nul + 15)}" text-anchor="middle">–</text>`; const l = Math.max(2, Math.abs(x.df) * f), r = Math.min(4, l), m = x.df < 0, y0 = nul + (m ? 1 : -1), y1 = y0 + (m ? l : -l), k = m ? -r : r; return `<path class="${m ? 'wenig' : 'viel'}" d="M${r1(cx - sb / 2)} ${r1(y0)}V${r1(y1 + k)}q0 ${r1(-k)} ${r1(r)} ${r1(-k)}h${r1(sb - 2 * r)}q${r1(r)} 0 ${r1(r)} ${r1(k)}V${r1(y0)}z"/>`; };
  const tage = B.N.map((x, i) => i === n - 1 ? `<text x="${w}" y="${h - 4}" text-anchor="end">${x.d === heute ? 'heute' : F.WK[F.wt(x.d)]}</text>` : F.wt(x.d) === 0 && i < n - 3 ? `<text x="${r1(bw * (i + .5))}" y="${h - 4}" text-anchor="middle">Mo</text>` : '').join('');
  /* die Linie ist der Bedarf: beschriftet über zwei Nächten ohne Säule nach oben */
  let frei = -1; for (let i = n - 2; i >= 0 && frei < 0; i--) if (df[i] <= 0 && df[i + 1] <= 0) frei = i;
  const linie = frei < 0 ? '' : `<text x="${r1(bw * (frei + 1))}" y="${r1(nul - 5)}" text-anchor="middle">${z(B.bedarf / 60, B.bedarf % 60 ? 1 : 0)} h</text>`;
  el.innerHTML = `<svg height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(`Schlaf gegen ${stunden(B.bedarf)} Bedarf, ${B.N.map(x => F.WT[F.wt(x.d)] + ' ' + (x.v === null ? 'keine Messung' : wort(x.v))).join(', ')}`)}">${B.N.map((x, i) => `<g data-i="${i}"><rect x="${r1(bw * i)}" y="0" width="${r1(bw)}" height="${h}" fill="transparent"/>${saeule(x, i)}</g>`).join('')}<line class="null" x1="0" x2="${w}" y1="${r1(nul)}" y2="${r1(nul)}"/>${linie}${tage}</svg><div class="blase" hidden></div>`;
  const bl = $('.blase', el), aus = () => { bl.hidden = true; }, zeig = e => { const g = e.target.closest('g[data-i]'); if (!g) return; const i = +g.dataset.i, x = B.N[i], r = el.getBoundingClientRect(); bl.hidden = false; bl.innerHTML = `${x.v === null ? 'Keine Messung' : esc(F.dauer(x.v))}<small>${esc('Nacht auf ' + F.WT[F.wt(x.d)] + ', ' + F.dkurz(x.d))}</small>`; const q = bl.offsetWidth / 2 + 4; bl.style.left = F.klemm(bw * (i + .5) * r.width / w, q, r.width - q) + 'px'; };
  el.onpointerdown = zeig; el.onpointermove = e => { if (e.pointerType === 'mouse') zeig(e); }; el.onpointerleave = aus; el.onpointercancel = aus; el.onpointerup = e => { if (e.pointerType !== 'mouse') setTimeout(aus, 1800); };
};

/* ---------- Blatt: Wie viel Schlaf ist richtig? ---------- */
const QUELLEN = [['Hirshkowitz 2015', '10.1016/j.sleh.2015.10.004', 'Fachgruppe in den USA', 0], ['Lo 2022', '10.1093/sleep/zsac023', 'Jugendliche von 15 bis 19', 1]];
F.akt.bedarf = () => {
  const S = A.S, b = F.schlafbedarf(S);
  F.blatt(`${kopf('Schlafbedarf')}<div class="karte stapel"><p>Fachleute empfehlen Jugendlichen 8 bis 10 Stunden, jungen Erwachsenen 7 bis 9.</p>${A.nur ? `<p class="fett">Eingestellt sind ${stunden(b)}.</p>` : `<div class="umbruch" role="group" aria-label="Schlafbedarf">${F.BEDARF.map(m => `<button type="button" class="wahl" data-a="bedarfSetz" data-x="${m}" aria-pressed="${m === b}">${z(m / 60, m % 60 ? 1 : 0)} h</button>`).join('')}</div><p class="klein leise">Besprich mit deinem Trainer, welcher Wert für dich gilt. Im Zweifel bleib bei 8 Stunden.</p>`}</div>
<div class="karte stapel"><h2 style="margin:0">So wird gerechnet</h2><p>Jede Nacht wird mit dem Bedarf verglichen, dann kommt der Schnitt aus 14 Nächten. Eine einzelne kurze Nacht fällt kaum ins Gewicht. Mittagsschlaf ist nicht dabei.</p></div>
<div class="karte stapel"><h2 style="margin:0">Was eine Studie zeigt</h2><p>Jugendliche lagen zwei Wochen lang an Schultagen 9, 8, 6,5 oder 5 Stunden im Bett. Mit 8 und 9 Stunden blieben sie aufmerksam. Mit weniger ließen sie nach, in der zweiten Woche noch mehr. Zwei lange Nächte am Wochenende reichten nicht zum Ausgleich.</p><div class="stapel eng"><p class="klein fett">Quellen</p>${QUELLEN.map(q => `<a class="equelle" href="https://doi.org/${q[1]}" target="_blank" rel="noopener noreferrer"><span><b>${q[0]}${q[3] ? '' : '*'}</b> ${q[2]}</span>${ic('weiter', 'k leise')}</a>`).join('')}<p class="mini leise">* Hier lag nur die Kurzfassung vor.</p></div></div>`, { name: 'bedarf', wieder: () => F.akt.bedarf() });
};
F.akt.bedarfSetz = (el, m) => { Object.assign(A.S.einst, { bedarf: +m, z: F.jetzt() }); F.sichern(); F.neu(); };
})();
