/* Körperkarte: Wo tut es weh, wie stark, seit wann? Flächen für vorn und hinten, Verlauf und Zusammenfassung.
   Rechnet nur, läuft ohne Browser. Festgehalten wird, was sie angibt. Die App deutet nichts. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
/* Umrisse im Feld 240 × 516. Paare sind rechts vom Betrachter gezeichnet und werden gespiegelt. Nur M, C, L und Z, damit sie auch im PDF gehen. */
const ARM = { oberarm: 'M162 119 C165 126 170 132 177 133 C181 146 185 160 186 172 C180 176 173 176 168 174 C164 158 161 138 162 119 Z', ellbogen: 'M168 177 C174 179 181 179 187 175 C189 181 190 187 190 193 C184 196 177 196 171 195 C169 189 168 183 168 177 Z', unterarm: 'M171 198 C178 199 185 199 191 196 C196 208 199 224 201 240 C197 243 192 243 188 242 C181 229 174 213 171 198 Z', hand: 'M188 245 C193 246 198 245 202 243 C208 250 210 262 209 272 C207 281 200 282 196 276 C191 268 187 256 188 245 Z' };
const KOPF = 'M120 8 C135 8 143 20 143 35 C143 52 133 66 120 66 C107 66 97 52 97 35 C97 20 105 8 120 8 Z', HALS = 'M110 69 C116 72 124 72 130 69 L131 79 C134 83 139 85 144 87 C130 91 110 91 96 87 C101 85 106 83 109 79 Z', DELTA = 'M148 89 C161 90 172 96 176 110 C177 118 177 124 176 130 C169 128 163 122 161 114 C159 104 154 96 148 89 Z';
const VORN = {
  kopf: [KOPF, 0], hals: [HALS, 0], brust: ['M95 90 C108 95 132 95 145 90 C152 98 157 107 158 117 C158 128 155 137 152 145 C138 151 102 151 88 145 C85 137 82 128 82 117 C83 107 88 98 95 90 Z', 0], bauch: ['M89 148 C104 154 136 154 151 148 C148 160 147 170 148 180 C149 188 151 194 153 200 C138 206 102 206 87 200 C89 194 91 188 92 180 C93 170 92 160 89 148 Z', 0],
  schulter: [DELTA, 1], ...Object.fromEntries(Object.entries(ARM).map(([k, p]) => [k, [p, 1]])), leiste: ['M121.5 207 C133 207 144 206 154 203 C159 212 161 222 161 232 C150 236 139 243 131 251 C126 247 122 243 121.5 239 Z', 1],
  oberschenkel_v: ['M132 254 C141 246 151 239 161 235 C164 252 164 274 160 296 C157 313 154 326 152 338 C145 342 135 342 128 338 C124 318 121.5 296 121.5 276 C121.5 266 121.5 254 121.5 244 C125 249 128 252 132 254 Z', 1], knie: ['M128 341 C135 345 145 345 152 341 C155 350 155 361 153 370 C146 374 136 374 129 370 C126 361 126 350 128 341 Z', 1],
  schienbein: ['M129 373 C136 377 146 377 153 373 C159 388 159 406 156 422 C154 434 152 446 151 456 C146 459 138 459 133 456 C131 444 129 432 127 418 C124 402 125 386 129 373 Z', 1], knoechel: ['M133 459 C138 462 146 462 151 459 C153 464 154 470 154 475 C148 479 138 479 131 475 C131 470 132 464 133 459 Z', 1], vorfuss: ['M131 478 C138 482 148 482 154 478 C160 484 166 492 167 499 C167 506 160 508 151 508 C142 508 133 507 130 501 C128 494 129 485 131 478 Z', 1]
};
const HINTEN = {
  hinterkopf: [KOPF, 0], nacken: [HALS, 0], ruecken_o: ['M111 91 C117 92.5 123 92.5 129 91 L130.5 142 C124 143 116 143 109.5 142 Z', 0], ruecken_u: ['M88 145 C104 147 136 147 152 145 C149 157 147 168 148 178 C149 186 151 192 153 198 C138 203 102 203 87 198 C89 192 91 186 92 178 C93 168 91 157 88 145 Z', 0],
  schulter: [DELTA, 1], blatt: ['M132 91 C138 91 142 90.5 146 89.5 C152 98 157 107 158.5 117 C158 127 156 134 154 142 C147 142.5 140 142.5 133.5 142 Z', 1], ...Object.fromEntries(Object.entries(ARM).map(([k, p]) => [k, [p, 1]])), gesaess: ['M121.5 204 C133 204 144 203 154 201 C160 211 163 224 162 238 C158 248 148 254 138 254 C130 254 124 251 121.5 246 Z', 1],
  oberschenkel_h: ['M121.5 250 C127 255 134 257 140 257 C149 256 157 251 162 245 C163 262 163 280 160 297 C157 313 154 326 152 336 C145 340 135 340 128 336 C124 318 121.5 296 121.5 276 C121.5 267 121.5 258 121.5 250 Z', 1], kniekehle: ['M128 339 C135 343 145 343 152 339 C154 349 154 359 153 367 C146 371 136 371 129 367 C126 359 126 349 128 339 Z', 1],
  wade: ['M129 370 C136 374 146 374 153 370 C161 386 162 404 157 420 C154 431 152 440 150 448 C145 451 139 451 134 448 C131 438 128 428 126 416 C122 400 123 384 129 370 Z', 1], ferse: ['M134 451 C139 454 145 454 150 451 C151 461 152 470 155 478 C156 486 150 490 142 490 C135 490 129 486 130 478 C132 470 133 461 134 451 Z', 1], sohle: ['M130 492 C138 495 147 495 155 492 C159 497 161 502 160 506 C150 511 138 511 127 506 C126 502 127 497 130 492 Z', 1]
};
const SEITLICH = ['innen', 'außen'];
/* Name, Ort für Ampel und Plan, genauere Stellen */
F.KOERPER = {
  kopf: ['Kopf', 'Anderswo'], hinterkopf: ['Hinterkopf', 'Anderswo'], hals: ['Hals', 'Anderswo'], nacken: ['Nacken', 'Rücken', ['links', 'rechts']], brust: ['Brust', 'Anderswo'], bauch: ['Bauch', 'Anderswo'], ruecken_o: ['Oberer Rücken', 'Rücken', ['links', 'Mitte', 'rechts']], ruecken_u: ['Unterer Rücken', 'Rücken', ['links', 'Mitte', 'rechts']], blatt: ['Schulterblatt', 'Rücken'],
  schulter: ['Schulter', 'Schulter', ['vorn', 'seitlich', 'hinten']], oberarm: ['Oberarm', 'Anderswo', ['vorn', 'hinten']], ellbogen: ['Ellbogen', 'Anderswo', SEITLICH], unterarm: ['Unterarm', 'Anderswo', SEITLICH], hand: ['Hand', 'Anderswo', ['Handgelenk', 'Daumen', 'Finger']], leiste: ['Leiste und Hüfte', 'Leiste', ['innen', 'vorn', 'außen']], gesaess: ['Gesäß', 'Bein', ['oben', 'unten', 'außen']],
  oberschenkel_v: ['Oberschenkel vorn', 'Bein', ['innen', 'außen', 'oben', 'unten']], oberschenkel_h: ['Oberschenkel hinten', 'Bein', ['innen', 'außen', 'oben', 'unten']], knie: ['Knie', 'Knie', ['innen', 'außen', 'Kniescheibe', 'darunter']], kniekehle: ['Kniekehle', 'Knie', SEITLICH],
  schienbein: ['Schienbein', 'Schienbein', ['innen', 'außen', 'oben', 'Mitte', 'unten']], wade: ['Wade', 'Schienbein', ['innen', 'außen', 'oben', 'unten']], knoechel: ['Sprunggelenk', 'Fuß', ['innen', 'außen', 'vorn']], ferse: ['Ferse', 'Fuß', ['Achillessehne', 'Knochen', 'innen', 'außen']], vorfuss: ['Vorfuß', 'Vorfuß', ['großer Zeh', 'Ballen', 'außen', 'Fußrücken']], sohle: ['Fußsohle', 'Fuß', ['vorn', 'Mitte', 'hinten']]
};
F.SCHMERZART = ['dumpf', 'stechend', 'ziehend', 'drückend', 'brennend', 'steif']; F.SCHMERZWANN = ['in Ruhe', 'nachts', 'morgens', 'beim Gehen', 'beim Laufen', 'beim Springen', 'nach dem Training'];
const spiegel = p => p.replace(/([-\d.]+) ([-\d.]+)/g, (_, x, y) => (+(240 - x).toFixed(1)) + ' ' + y);
/* alle Flächen einer Ansicht: links und rechts immer aus ihrer Sicht. Von vorn liegt ihre linke Seite rechts im Bild. */
const flaechen = {}; F.koerperFlaechen = sicht => flaechen[sicht] || (flaechen[sicht] = Object.entries(sicht === 'hinten' ? HINTEN : VORN).flatMap(([k, [p, paar]]) => paar ? [[k + (sicht === 'hinten' ? '_r' : '_l'), p], [k + (sicht === 'hinten' ? '_l' : '_r'), spiegel(p)]] : [[k, p]]).map(([k, p]) => { const Z = [...p.matchAll(/([-\d.]+) ([-\d.]+)/g)].map(m => [+m[1], +m[2]]), x = Z.map(q => q[0]), y = Z.map(q => q[1]); return { k, p, x: (Math.min(...x) + Math.max(...x)) / 2, y: (Math.min(...y) + Math.max(...y)) / 2 }; }));
F.koerperTeil = k => { const m = /^(.*)_([lr])$/.exec(k || ''), b = m && F.KOERPER[m[1]] && PAAR.has(m[1]) ? m[1] : k; return F.KOERPER[b] && !!(m && b === m[1]) === PAAR.has(b) ? { b, seite: m && b === m[1] ? m[2] : '', T: F.KOERPER[b] } : null; };
const PAAR = new Set([...Object.entries(VORN), ...Object.entries(HINTEN)].filter(([, x]) => x[1]).map(([k]) => k));
F.koerperName = k => { const t = F.koerperTeil(k); return t ? t.T[0] + (t.seite ? (t.seite === 'l' ? ' links' : ' rechts') : '') : ''; };
/* welcher Ort das für Ampel, Hinweise und zweite Option ist */
F.koerperOrt = k => { const t = F.koerperTeil(k); return !t ? 'Anderswo' : t.T[1] === 'Schulter' ? (t.seite === 'r' ? 'Rechte Schulter' : 'Anderswo') : t.T[1]; };
/* nur bekannte Stellen, Werte von 1 bis 10 */
F.kkSauber = o => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) Object.entries(o).slice(0, 40).forEach(([k, v]) => { const t = F.koerperTeil(k); if (!t || !v || typeof v !== 'object' || !(v.s >= 1 && v.s <= 10)) return; const nur = (L, a) => Array.isArray(a) ? L.filter(x => a.includes(x)) : [], g = nur(t.T[2] || [], v.g), a = nur(F.SCHMERZART, v.a), w = nur(F.SCHMERZWANN, v.w); r[k] = { s: Math.round(v.s), ...(g.length ? { g } : {}), ...(a.length ? { a } : {}), ...(w.length ? { w } : {}) }; }); return r; };
/* Schmerz und Ort des Tages aus der Karte: die stärkste Stelle zählt */
F.kkTag = kk => { const L = Object.entries(kk || {}).sort((a, b) => b[1].s - a[1].s); return L.length ? { schmerz: L[0][1].s, ort: F.koerperOrt(L[0][0]), kk } : { schmerz: 0, ort: null, kk: null }; };
/* Schmerzregler von Hand verstellt: Der neue Wert gilt für die stärkste Stelle, keine andere liegt darüber */
F.kkRegler = (kk, v) => { const r = F.kkSauber(kk), L = Object.values(r).sort((a, b) => b.s - a.s); if (!v) return {}; L.forEach((x, i) => { x.s = i ? Math.min(x.s, v) : v; }); return r; };
F.kkText = (kk, max = 3) => { const L = Object.entries(kk || {}).sort((a, b) => b[1].s - a[1].s); return L.slice(0, max).map(([k, v]) => F.koerperName(k) + ' ' + v.s).join(', ') + (L.length > max ? ' und ' + (L.length - max) + ' weitere' : ''); };
/* Verlauf: je Stelle Tage, stärkster Wert, zuletzt, dazu was sie angegeben hat. Älteres ohne Karte zählt unter dem Ort mit. */
F.koerperVerlauf = (S, von, bis) => {
  const L = {}, ohne = {}, tage = [], zaehl = (Z, a) => (a || []).forEach(x => { Z[x] = (Z[x] || 0) + 1; }); let gefragt = 0;
  for (let d = von; d <= bis; d = F.plus(d, 1)) {
    /* morgens aus dem Check-in, danach aus jeder Einheit. Dieselbe Stelle zählt am Tag nur einmal. */
    const t = S.tage[d] || {}, E = F.einheitenAm(S, d), Q = [t, ...E]; if (t.check || Q.some(q => typeof q.schmerz === 'number')) gefragt++; let hoch = 0;
    const merk = (Z, k, n, s, v = {}) => { hoch = Math.max(hoch, s); const x = Z[k] = Z[k] || { k, n, tage: 0, max: 0, erst: d, letzte: '', werte: {}, g: {}, a: {}, w: {} }; if (x.letzte !== d) { x.tage++; x.letzte = d; } x.max = Math.max(x.max, s); x.werte[d] = Math.max(x.werte[d] || 0, s); zaehl(x.g, v.g); zaehl(x.a, v.a); zaehl(x.w, v.w); };
    Q.forEach(q => { const kk = Object.entries(F.kkSauber(q.kk)); if (kk.length) kk.forEach(([k, v]) => merk(L, k, F.koerperName(k), v.s, v)); else if (q.schmerz > 0) merk(ohne, q.ort || 'Ohne Ort', q.ort || 'Ohne Ort', q.schmerz); }); if (hoch) tage.push({ d, s: hoch });
  }
  const sort = o => Object.values(o).sort((a, b) => b.tage * b.max - a.tage * a.max || (a.letzte < b.letzte ? 1 : -1)); return { von, bis, stellen: sort(L), ohne: sort(ohne), tage, gefragt, leer: !tage.length };
};
/* häufigste Angaben in Worten */
F.koerperWorte = x => { const oft = Z => Object.entries(Z || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map(q => q[0]); return [oft(x.g).join(' und '), oft(x.a).join(' und '), oft(x.w).join(' und ')].filter(Boolean).join(', '); };
/* Hinweise, die man nicht übersehen sollte. Keine Diagnose. */
F.koerperHinweis = kk => { const V = Object.values(kk || {}); if (V.some(v => (v.w || []).some(w => w === 'in Ruhe' || w === 'nachts') && v.s >= 2)) return ['rot', 'Schmerz in Ruhe oder nachts gehört ärztlich abgeklärt. Sag heute noch deinem Trainer Bescheid.']; if (V.some(v => v.s >= 5)) return ['rot', 'Das ist viel. Mach heute Pause und sag deinem Trainer Bescheid.']; if (V.some(v => v.s >= 3)) return ['gelb', 'Ab 3 von 10 nimmst du besser etwas, das die Stelle nicht belastet.']; return null; };
})();
