/* Balltechnik für zu Hause: zehn Minuten mit Schläger und Ball, geführt mit Ansage.
   Zählt als freiwillige Aktivität, nie als Hockeytraining oder geplante Einheit. Der obere Teil läuft auch ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
/* Name, was zu tun ist, Bild. zahl = Zahlen auf dem Handy laut lesen, ruf = Kommandos folgen, 2 heißt nur links und rechts */
const U = {
  wechsel: ['Vorhand, Rückhand', 'Ball vor dir schnell hin und her, der Schläger dreht über den Ball.', 'wechsel'],
  weit: ['Weit ziehen', 'Von ganz rechts nach ganz links. Knie gebeugt, Ball bleibt am Schläger.', 'weit'],
  acht: ['Achter', 'Zwei Schuhe auf den Boden, der Ball läuft als Acht darum herum.', 'acht'],
  zug: ['Zurück und quer', 'Ball zu dir ziehen, quer legen, nach vorn weg. Dann zur anderen Seite.', 'zug'],
  slalom: ['Slalom', 'Fünf Dinge in einer Reihe, je ein Schritt Abstand. Leise durchführen.', 'slalom'],
  kreis: ['Kreis um einen Schuh', 'Eng herum. Nach der Hälfte die Richtung wechseln.', 'kreis'],
  frei: ['Frei führen', 'Durch den ganzen Platz, viele Richtungswechsel, jede Berührung weich.', 'slalom'],
  push: ['Schieben und stoppen', 'Drei Meter Abstand. Schieben, mit der Vorhand weich stoppen.', 'wand'],
  rueck: ['Annahme mit der Rückhand', 'Schieben, den Ball links neben dir mit der Rückhand stoppen.', 'wandquer'],
  quer: ['Links und rechts', 'Schräg an die Wand, auf der anderen Seite annehmen, zurück.', 'wandquer'],
  direkt: ['Direkt zurück', 'Ohne Stoppen weiterspielen. Schläger fest, kurze Bewegung.', 'wand'],
  dreh: ['Annehmen und drehen', 'Stoppen, mit dem Ball einmal um dich drehen, wieder schieben.', 'dreh'],
  fest: ['Fester schieben', 'Fünf Meter Abstand, kräftig aus den Beinen, sauber stoppen.', 'wand'],
  ziel: ['Ziel treffen', 'Kleb ein Blatt knapp über den Boden. Wie oft triffst du es?', 'wand'],
  balance: ['Balancieren', 'Ball auf die flache Seite legen und ein paar Schritte gehen.', 'balance'],
  tippen: ['Kleine Hüpfer', 'Ball auf dem Schläger tippen lassen, höchstens kniehoch.', 'luft'],
  weich: ['Hoch und weich', 'Einmal höher, dann mit nachgebendem Schläger lautlos auffangen.', 'luft'],
  lupfer: ['Lupfer', 'Ball über ein zusammengerolltes Handtuch heben und weiterführen.', 'lupfer'],
  boden: ['Vom Boden hoch', 'Ball mit einer Drehung auf den Schläger holen, dreimal tippen, ablegen.', 'luft'],
  gehen: ['Tippen im Gehen', 'Kleine Hüpfer, dabei langsam durch den Platz gehen.', 'luft'],
  rekord: ['Dein Rekord', 'Wie oft tippt der Ball, bevor er fällt? Neuer Versuch, so oft du magst.', 'luft'],
  zahl: ['Augen hoch, Zahl lesen', 'Vorhand und Rückhand im Wechsel. Lies jede Zahl laut vor.', 'zahl', { zahl: 1 }],
  zahlweit: ['Weit ziehen, Zahl lesen', 'Weit ziehen, Blick zum Handy. Lies jede Zahl laut vor.', 'zahl', { zahl: 1 }],
  ruf: ['Auf Kommando', 'Führ den Ball vor dir. Die Stimme sagt, wohin es geht.', 'ruf', { ruf: 1 }],
  finte: ['Links zeigen, rechts gehen', 'Körper und Schläger nach links, dann Ball schnell nach rechts und vorbei. Seite wechseln.', 'finte'],
  finteruf: ['Finte auf Kommando', 'Kommt „links“, täuschst du rechts an und gehst links vorbei. Und umgekehrt.', 'ruf', { ruf: 2 }]
};
F.BALL = {
  mix: { n: 'Gemischt', t: 'Jeden Tag andere Aufgaben in anderer Reihenfolge, so wie im Spiel.', L: null },
  nah: { n: 'Eng am Schläger', t: 'Ballführung auf kleinem Raum. Zwei Schuhe genügen.', L: ['wechsel', 'weit', 'kreis', 'acht', 'zug', 'slalom', 'wechsel', 'frei'] },
  augen: { n: 'Augen hoch', t: 'Führen, ohne auf den Ball zu schauen: Zahlen lesen, auf Kommandos reagieren, täuschen.', L: ['zahl', 'zahlweit', 'finte', 'ruf', 'zahl', 'finte', 'finteruf', 'frei'] },
  wand: { n: 'An der Wand', t: 'Passen und annehmen. Frag vorher, welche Wand du nehmen darfst.', L: ['push', 'rueck', 'quer', 'direkt', 'dreh', 'fest', 'quer', 'ziel'] },
  luft: { n: 'Ball in der Luft', t: 'Balancieren, tippen, lupfen. Für mehr Gefühl im Schläger.', L: ['balance', 'tippen', 'weich', 'boden', 'lupfer', 'gehen', 'tippen', 'rekord'] }
};
const zufall = saat => { let s = 0; for (const c of String(saat)) s = (s * 31 + c.charCodeAt(0)) % 2147483647; s = s || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; };
/* gemischt: aus jedem Bereich etwas, jeden Tag neu gemischt, nie zweimal dasselbe */
const mischung = d => { const z = zufall('ball' + d), nimm = (L, n) => { const q = L.slice(), r = []; while (r.length < n && q.length) r.push(q.splice(Math.floor(z() * q.length), 1)[0]); return r; }, L = [...nimm(['wechsel', 'weit', 'acht', 'zug', 'slalom', 'kreis'], 3), ...nimm(['zahl', 'zahlweit', 'ruf', 'finte', 'finteruf'], 3), ...nimm(['tippen', 'weich', 'lupfer', 'balance', 'boden'], 2)]; return nimm(L, 8); };
/* acht Aufgaben zu je 60 Sekunden, dazwischen 15 Sekunden zum Umbauen, dazu ein lockerer Anfang: zehn Minuten */
F.ballProgramm = (k, d = F.heute()) => {
  const P = F.BALL[k]; if (!P) return null; const L = P.L || mischung(d), bl = []; L.forEach((u, i) => { const [n, t, f, o] = U[u]; if (i) bl.push({ n: 'Umbauen', t: 'Gleich: ' + n, f: '', s: 15, z: 1, w: 'Kurz lockern', p: 1, sag: 'Gleich: ' + n }); bl.push({ n, t, f: 'b:' + f, s: 60, z: 1, w: (i + 1) + ' von ' + L.length, ...(o || {}), sag: n + '. ' + t }); });
  return { k: 'ball', art: 'ball', n: 'Balltechnik: ' + P.n, min: 10, bl, x: { p: k } };
};
/* Zahl, die gerade zu lesen ist, und das nächste Kommando: gleicher Moment, gleiche Zahl */
F.ballZahl = (saat, t) => { const z = zufall(saat); z(); let n = Math.floor(z() * 9); for (let i = Math.floor(t / 3.5); i > 0; i--) n += 1 + Math.floor(z() * 8); return 1 + n % 9; };
F.RUFE = ['Links', 'Rechts', 'Zurück', 'Drehen']; F.ballRuf = (saat, t, nur) => { const i = Math.floor((t - 4) / 5); if (t < 4) return null; const z = zufall(saat + 'r' + i); z(); return { i, t: F.RUFE[Math.floor(z() * (nur ? 2 : 4))] }; };
/* wann zuletzt, für die Übersicht. Keine Serien, keine Ranglisten. */
F.ballZuletzt = (S, p) => { const L = F.alleEinheiten(S).filter(e => e.k === 'ball' && (!p || e.prog === p)); return L.length ? L[0].d : ''; };

if (!F.form) return;
/* ================= ANZEIGE ================= */
const A = F.A, { ic, esc } = F, { titel } = F.teile, { oben } = F.kopfzeilen;
/* Bilder von oben: der Weg des Balls. Bei „Bewegung reduzieren“ steht er still. */
const huetchen = L => L.map(([x, y]) => `<path class="bh" d="M${x} ${y - 9}L${x + 9} ${y + 8}H${x - 9}Z"/>`).join(''), WAND = '<path class="bw" d="M262 24V176"/>';
const SZENE = {
  wechsel: { p: 'M105 110 C130 92 170 92 195 110 C170 98 130 98 105 110 Z', s: .9 }, weit: { p: 'M40 118 C110 86 190 86 260 118 C190 96 110 96 40 118 Z', s: 1.8 },
  acht: { p: 'M150 100 C150 50 70 50 70 100 C70 150 150 150 150 100 C150 50 230 50 230 100 C230 150 150 150 150 100 Z', s: 3.6, m: huetchen([[110, 100], [190, 100]]) }, kreis: { p: 'M150 50 C206 50 206 150 150 150 C94 150 94 50 150 50 Z', s: 2.6, m: huetchen([[150, 100]]) },
  zug: { p: 'M100 48 L100 140 L200 140 L200 48 L200 140 L100 140 Z', s: 3.2 }, slalom: { p: 'M20 100 C40 55 60 55 75 100 C90 145 110 145 125 100 C140 55 160 55 175 100 C190 145 210 145 225 100 C240 60 262 66 280 100', s: 3.2, m: huetchen([[50, 104], [100, 104], [150, 104], [200, 104], [250, 104]]), hin: 1 },
  wand: { p: 'M70 100 L252 100 L70 100 Z', s: 1.7, m: WAND }, wandquer: { p: 'M70 62 L252 100 L70 138 L252 100 Z', s: 3, m: WAND }, dreh: { p: 'M96 100 L252 100 L96 100 C96 62 40 62 40 100 C40 138 96 138 96 100 Z', s: 3.4, m: WAND },
  balance: { p: 'M70 104 L230 104 Z', s: 5, m: '<path class="bs" d="M44 116H256"/>' }, luft: { p: 'M150 122 L150 66 Z', s: .7, m: '<path class="bs" d="M88 134H212"/>', weich: 1 }, lupfer: { p: 'M50 134 C110 40 190 40 250 134', s: 1.6, m: '<path class="bb" d="M20 144H280"/><ellipse class="bh" cx="150" cy="136" rx="20" ry="8"/>', hin: 1 },
  finte: { p: 'M150 150 L118 104 L150 104 L206 82 L224 40', s: 1.9, m: huetchen([[150, 74]]), hin: 1 }
};
const szene = k => { const Z = SZENE[k]; if (!Z) return ''; const still = F.still(), a = still ? '' : `<animateMotion dur="${Z.s}s" repeatCount="indefinite" path="${Z.p}"${Z.weich ? ' calcMode="spline" keyTimes="0;.5;1" keyPoints="0;.5;1" keySplines=".2 .6 .4 1;.6 0 .8 .4"' : ''}/>`, m = /^M([\d.]+) ([\d.]+)/.exec(Z.p); return `<svg class="ballszene" viewBox="0 0 300 200" aria-hidden="true"><path class="bp" d="${Z.p}"/>${Z.m || ''}<g ${still ? `transform="translate(${m[1]} ${m[2]})"` : ''}><circle class="ba" r="9"/>${a}</g></svg>`; };
/* kleine Zeichen für die Liste */
const zeichen = (p, x, y, mehr = '') => `<svg class="ballszene klein" viewBox="0 0 60 44" aria-hidden="true"><path class="bp" d="${p}"/>${mehr}<circle class="ba" cx="${x}" cy="${y}" r="4.500"/></svg>`;
const ZEICHEN = { mix: zeichen('M10 30 C20 30 24 14 34 14 H48 M43 9 L48 14 L43 19 M10 14 C16 14 19 18 22 22 M32 28 C35 30 38 30 48 30 M43 25 L48 30 L43 35', 10, 30), nah: zeichen('M10 26 C22 16 38 16 50 26', 30, 18.5), augen: '<svg class="ballszene klein" viewBox="0 0 60 44" aria-hidden="true"><path class="bp" d="M10 22 C18 10 42 10 50 22 C42 34 18 34 10 22 Z"/><circle class="ba" cx="30" cy="22" r="5.500"/></svg>', wand: zeichen('M12 22 H42', 14, 22, '<path class="bw" d="M50 8V36"/>'), luft: zeichen('M30 28 V14', 30, 12, '<path class="bs" d="M16 34H44"/>') };
/* im Training: Bild, Zahl oder Kommando. Wird bei jedem Takt aufgerufen. */
let zuletzt = '';
F.ballBild = (e, L, B) => {
  const b = B.b, kenn = L.start + ':' + B.i; if (e.dataset.b !== String(B.i)) { e.dataset.b = B.i; zuletzt = ''; const k = b && b.f ? b.f.slice(2) : ''; e.innerHTML = !b ? `<span class="ballbild">${ic('ok')}</span>` : b.p ? `<span class="ballbild">${ic('hockey')}</span>` : k === 'zahl' || k === 'ruf' ? '<b class="ballzahl" aria-hidden="true"></b>' : szene(k); }
  if (!b || (!b.zahl && !b.ruf)) return; const x = e.querySelector('.ballzahl'); if (!x || !L.seit) return;
  if (b.zahl) { const n = String(F.ballZahl(kenn, B.um)); if (x.textContent !== n) x.textContent = n; }
  else { x.classList.add('wort'); const r = B.rest > 3 && F.ballRuf(kenn, B.um, b.ruf === 2), i = r ? kenn + r.i : ''; if (r && i !== zuletzt) { zuletzt = i; x.textContent = r.t; F.sag(r.t); F.geraeusch.brumm(60); } }
};
F.akt.ball = () => {
  const S = A.S, L = Object.entries(F.BALL), wann = p => { const d = F.ballZuletzt(S, p); return d ? 'Zuletzt ' + (d === F.heute() ? 'heute' : 'am ' + F.dtag(d)) : ''; };
  F.ebene(`${oben('Balltechnik')}<p class="leise" style="padding:0 4px">Zehn Minuten mit Schläger und Ball, mit Ansage. Freiwillig und zusätzlich, zu Hause oder auf dem Platz.</p><section class="karte"><div class="liste">${L.map(([k, P]) => `<button type="button" class="zeile" data-a="ballSeite" data-x="${k}"><span class="winzig bild s-sonst">${ZEICHEN[k]}</span><span class="haupt"><b>${P.n}</b><small>${esc(P.t)}</small>${wann(k) ? `<small class="dazu">${wann(k)}</small>` : ''}</span>${ic('weiter', 'k leise')}</button>`).join('')}</div></section><section class="karte stapel"><h2 style="margin:0">Das brauchst du</h2><p>Schläger, Ball und etwa 3 mal 3 Meter Platz. Drinnen nimmst du einen weichen Ball. Stell das Handy auf Augenhöhe hin, ein paar Schritte vor dir.</p></section>`, { name: 'ball', wieder: () => F.akt.ball() });
};
F.akt.ballSeite = (el, k) => { const u = F.ballProgramm(k); F.blatt(`${F.kopfzeilen.kopf(F.BALL[k].n)}<p>${esc(F.BALL[k].t)}</p><div class="karte">${titel('Ablauf', '<span class="klein leise">10 min</span>')}<ol class="stapel eng">${u.bl.filter(b => !b.p).map((b, i) => `<li class="reihe" style="align-items:flex-start;gap:12px"><b class="nb leise" style="width:16px">${i + 1}</b><span class="waechst"><b>${esc(b.n)}</b><br><span class="klein leise">${esc(b.t)}</span></span></li>`).join('')}</ol></div>${A.nur ? '' : `<button type="button" class="taste" data-a="ballStart" data-x="${k}">${ic('start')}Starten</button>`}`); };
})();
