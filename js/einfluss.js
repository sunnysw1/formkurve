/* Was dich beeinflusst: Übersicht im Logbuch, Seite zu jedem Punkt, Auswahl der Punkte. Gerechnet wird in tagebuch.js */
(() => {
'use strict';
const F = globalThis.F, { ic, esc, z } = F, A = F.A, { schalter } = F.form, { titel } = F.teile, { kopf, oben } = F.kopfzeilen, auf = F.auf;
const wer = (du, sie) => A.nur ? sie : du, st = n => F.PUNKT[n] && F.PUNKT[n].st || {};

/* ---------- Zeichen: + besser, − schlechter, = kein Unterschied, Punkt offen. Voll heißt sicher, hell heißt erster Hinweis ---------- */
const zeichen = (art, gut, text) => `<span class="marke ${art}${art === 'voll' || art === 'hell' ? gut ? ' gut' : ' schlecht' : ''}" role="img" aria-label="${esc(text)}">${{ voll: gut ? '+' : '−', hell: gut ? '+' : '−', gleich: '=', misch: '?', leer: '' }[art]}</span>`;
const ART = { klar: 'voll', hinweis: 'hell', nichts: 'gleich', offen: 'leer' };
const eigen = (r, n) => zeichen(ART[r.stand], r.gut, n + ': ' + { klar: r.gut ? 'klar besser' : 'klar schlechter', hinweis: r.gut ? 'vielleicht besser' : 'vielleicht schlechter', nichts: 'kein Unterschied zu sehen', offen: 'noch offen' }[r.stand]);
const studie = (s, n) => !s ? zeichen('leer', 0, n + ': nichts gefunden') : s[0] === 0 ? zeichen('gleich', 0, n + ': kein Effekt') : s[0] === 'x' ? zeichen('misch', 0, n + ': uneinheitlich') : zeichen(s[1] === 2 ? 'voll' : 'hell', s[0] > 0, n + ': ' + (s[0] > 0 ? 'besser' : 'schlechter') + (s[1] === 2 ? ', gut belegt' : ', erste Hinweise'));

/* ---------- Unterschiede in Worten ---------- */
const TN = { hfv: ['HFV', () => ' ms'], rp: ['Ruhepuls', n => n === 1 ? ' Schlag' : ' Schläge'], bb: ['Body Battery', n => n === 1 ? ' Punkt' : ' Punkte'] };
const teilText = t => { const v = Math.max(1, Math.round(Math.abs(t.d))); return `${TN[t.k][0]} rund ${z(v)}${TN[t.k][1](v)} ${t.d > 0 ? 'höher' : 'niedriger'}`; };
/* gerundet so, dass beide Zahlen zum genannten Unterschied passen */
const paar = r => { const o = Math.round(r.ohne); return [o + Math.round(r.d), o]; };
/* der Uhrwert, an dem man es am deutlichsten sieht */
const staerkster = r => (r.teile || []).filter(t => ((t.k === 'rp' ? -t.d : t.d) > 0) === r.gut && Math.abs(t.d) >= .5).sort((a, b) => Math.abs(b.d / b.s) - Math.abs(a.d / a.s))[0];
const kurzText = (k, r, art) => {
  if (k === 'schlaf') return art === 'sp' ? `Schlaf rund ${z(Math.max(1, Math.abs(r.d)))} ${Math.round(Math.abs(r.d)) === 1 ? 'Punkt' : 'Punkte'} ${r.gut ? 'besser' : 'schlechter'}` : `Schlaf rund ${F.dauer(Math.max(1, Math.abs(r.d)))} ${r.gut ? 'länger' : 'kürzer'}`;
  if (k === 'stress') return `Stress rund ${z(Math.max(1, Math.abs(r.d)))} ${Math.round(Math.abs(r.d)) === 1 ? 'Punkt' : 'Punkte'} ${r.gut ? 'niedriger' : 'höher'}`;
  const t = staerkster(r); return `Erholung ${r.gut ? 'besser' : 'schlechter'}${t ? ', ' + teilText(t) : ''}`;
};
const statt = (k, r, art) => {
  if (k === 'erholung') return (r.teile || []).map(t => { const [m, o] = paar(t); return `${TN[t.k][0]} ${m === o ? 'gleich bei ' + z(o) : z(m) + ' statt ' + z(o)}${t.k === 'hfv' ? ' ms' : ''}`; }).join(', ');
  const [m, o] = paar(r); return k === 'schlaf' && art !== 'sp' ? `${F.dauer(m)} statt ${F.dauer(o)}` : `${z(m)} statt ${z(o)} Punkte`;
};
const hoechstens = (k, r, art) => { if (k === 'erholung') { const t = (r.teile || []).find(x => x.k === 'hfv') || (r.teile || [])[0]; if (!t) return 'einen kleinen Wert'; const v = Math.max(1, Math.round(Math.abs(t.d) + t.se * 1.7)); return `rund ${z(v)}${TN[t.k][1](v)}${t.k === 'hfv' ? ' HFV' : ''}`; } return k === 'schlaf' && art !== 'sp' ? 'rund ' + F.dauer(r.max) : `rund ${z(Math.max(1, r.max))} Punkte`; };
const fehlt = r => { const E = F.EINFLUSS, a = Math.max(0, E.je - r.m), b = Math.max(0, E.je - r.o), t = n => n === 1 ? '1 Tag' : n + ' Tage'; if (!a && !b) return `Es fehlen noch ${t(Math.max(1, E.gesamt - r.m - r.o))}.`; return `Es ${a + b === 1 ? 'fehlt' : 'fehlen'} noch ${[a ? t(a) + ' mit' : '', b ? t(b) + ' ohne' : ''].filter(Boolean).join(' und ')} Häkchen.`; };

/* ---------- Übersicht im Logbuch ---------- */
const fund = (f, art) => `<button type="button" class="zeile" data-a="punkt" data-x="${esc(f.name)}">${eigen(f.r, f.n)}<span class="haupt"><b>${esc(F.kurz(f.name))}</b><small>${kurzText(f.k, f.r, art)}</small></span>${ic('weiter', 'k leise')}</button>`;
const schluss = (S, M) => {
  const klar = M.funde.filter(f => f.r.stand === 'klar'), hin = M.funde.filter(f => f.r.stand === 'hinweis'), E = F.EINFLUSS;
  if (M.tage < E.gesamt && !M.funde.length) return `<section class="karte stapel">${titel(wer('Was dich beeinflusst', 'Was sie beeinflusst')).replace('class="titelzeile"', 'class="titelzeile" style="margin:0"')}<p class="klein">${wer('Trag abends ein, was zutraf. Nach zwei Wochen vergleicht die App deine Tage zum ersten Mal, richtig aussagekräftig wird es nach etwa acht Wochen.', 'Nach zwei Wochen Tagebuch vergleicht die App ihre Tage zum ersten Mal. Richtig aussagekräftig wird es nach etwa acht Wochen.')}</p><div class="stapel eng"><div class="reihe weit klein"><span>Tagebuch</span><b>${M.tage} von ${E.gesamt} Tagen</b></div><div class="fort"><i class="verlauf" style="width:${M.tage / E.gesamt * 100}%"></i></div></div>${A.nur ? '' : `<button type="button" class="taste ruhig schmal" data-a="eintragHeute" style="justify-self:start">${ic('stift', 'k')}Tagebuch öffnen</button>`}</section>`;
  return `<section class="karte">${titel(wer('Was dich beeinflusst', 'Was sie beeinflusst'), `<span class="mini leise">aus ${M.tage} Tagen</span>`)}${klar.length ? `<div class="liste">${klar.slice(0, 6).map(f => fund(f, M.art)).join('')}</div>` : `<p class="klein">Bisher zeigt kein Punkt einen klaren Unterschied. Das ist normal: Kleine Einflüsse sieht man erst nach vielen Wochen.</p>`}${hin.length ? `<h3 style="margin:${klar.length ? 14 : 12}px 0 2px">Erste Hinweise</h3><p class="klein leise">Das kann noch Zufall sein.</p><div class="liste">${hin.slice(0, 4).map(f => fund(f, M.art)).join('')}</div>` : ''}</section>`;
};
const tafel = (S, M, sicht) => F.GRUPPEN.map(([g, n]) => {
  const L = F.punkteIn(S, g).filter(p => sicht === 'du' || F.PUNKT[p]); if (!L.length) return '';
  return `<section class="karte etab"><div class="ekopf"><h2>${n}</h2>${F.MESS.map(([, m]) => `<span>${m}</span>`).join('')}</div>${L.map(p => `<button type="button" data-a="punkt" data-x="${esc(p)}"><span class="n">${esc(F.kurz(p))}</span>${F.MESS.map(([k, m]) => sicht === 'du' ? eigen((M.punkte[p] || { w: {} }).w[k] || { stand: 'offen' }, m) : studie(st(p)[k], m)).join('')}</button>`).join('')}</section>`;
}).join('');
const legende = sicht => `<div class="legende elegende">${(sicht === 'du' ? [['voll', 1, 'klar'], ['hell', 1, 'erster Hinweis'], ['gleich', 0, 'kein Unterschied zu sehen'], ['leer', 0, 'noch offen']] : [['voll', 1, 'gut belegt'], ['hell', 1, 'erste Hinweise'], ['gleich', 0, 'kein Effekt'], ['misch', 0, 'uneinheitlich'], ['leer', 0, 'nichts gefunden']]).map(([a, g, t]) => `<span>${zeichen(a, g, t).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"')}${t}</span>`).join('')}</div>`;
const WIE = `<p>Die App vergleicht Tage mit und ohne Häkchen. Schlaf und Erholung zählen am Morgen danach. Stress zählt am selben Tag, bei allem am Abend am Tag danach.</p><p>Training, Wochenende, der Wert vom Vortag und der Verlauf über die Wochen sind herausgerechnet. Kranke Tage zählen nicht mit.</p><p>Klar heißt: sehr wahrscheinlich kein Zufall, obwohl die App so viele Punkte auf einmal vergleicht. Was zu den Studien passt, zeigt sie etwas früher.</p><p>Ein Zusammenhang ist noch keine Ursache. Wer Stress hat, greift vielleicht auch öfter zum Handy.</p><p>Den Stress misst die Uhr am Körper. Wie gestresst man sich fühlt, zeigt sie nur schwach.</p>`;
F.einflussSeite = S => {
  const M = F.einfluss(S), sicht = A.einSicht === 'st' ? 'st' : 'du';
  return `${schluss(S, M)}<div class="seg" role="group" aria-label="Woher">${[['du', wer('Bei dir', 'Bei ihr')], ['st', 'In Studien']].map(([k, n]) => `<button type="button" data-a="einSicht" data-x="${k}" aria-pressed="${sicht === k}">${n}</button>`).join('')}</div>${legende(sicht)}${tafel(S, M, sicht)}
<section class="karte">${sicht === 'du' ? `<details><summary class="textknopf">So wird verglichen</summary><div class="stapel klein" style="margin-top:4px">${WIE}</div></details>` : `<p class="klein">Tippe auf einen Punkt, dann siehst du, was die Studien zeigen und woher es stammt. Gesucht wurde über PubMed, Stand ${F.STUDIENSTAND}. Die meisten Studien liefen mit Erwachsenen, nur wenige mit Jugendlichen.</p>`}${A.nur ? '' : `<button type="button" class="textknopf" data-a="auswahl">Punkte auswählen</button>`}</section>`;
};
F.akt.studienSeite = () => { F.alleZu(); A.logSicht = 'einfluss'; A.einSicht = 'st'; F.gehe('logbuch'); };
F.akt.einSicht = (el, k) => { A.einSicht = k; F.zeige(); };
/* kurze Fassung für die Wochenseite */
F.einflussKurz = S => { const M = F.einfluss(S), L = M.funde.filter(f => f.r.stand === 'klar').slice(0, 3); return `<section class="karte">${titel(wer('Was dich beeinflusst', 'Was sie beeinflusst'))}${L.length ? `<div class="liste">${L.map(f => fund(f, M.art)).join('')}</div>` : `<p class="klein leise">Bisher zeigt kein Punkt einen klaren Unterschied.</p>`}<button type="button" class="textknopf" data-a="logSicht" data-x="einfluss" style="margin-bottom:-8px">Alle Punkte ansehen</button></section>`; };

/* ---------- Ein Punkt im Einzelnen ---------- */
const reiheDu = (k, n, r, art, S, name, M) => {
  const o = eigen(r, n), zeile = (b, s) => `<div class="zeile">${o}<span class="haupt"><b>${b}</b><small>${s}</small></span></div>`;
  if (r.stand === 'klar' || r.stand === 'hinweis') {
    const mit = M.funde.filter(f => f.k === k && f.name !== name && Math.abs(F.zusammen(S, name, f.name)) >= .6).map(f => '„' + esc(F.kurz(f.name)) + '“');
    return zeile(kurzText(k, { ...r, teile: [] }, art), [statt(k, r, art) + '.', r.stand === 'klar' ? 'Klarer Unterschied.' : 'Erster Hinweis, kann noch Zufall sein.', r.passt === true ? 'Passt zu den Studien.' : r.passt === false ? 'In Studien war es umgekehrt.' : '', mit.length ? `Fällt oft mit ${mit.join(' und ')} zusammen. Was davon wirkt, lässt sich nicht trennen.` : ''].filter(Boolean).join(' '));
  }
  if (r.stand === 'nichts') return zeile(n + ': kein Unterschied zu sehen', r.fest ? `Wenn es einen gibt, ist er klein: höchstens ${hoechstens(k, r, art)}.` : `Möglich ist noch ein Einfluss bis ${hoechstens(k, r, art)}.`);
  return zeile(n + ': noch offen', r.p === undefined ? fehlt(r) : 'Die Werte schwanken noch zu stark. Es braucht mehr Tage.');
};
auf.punkt = name => {
  const S = A.S, p = F.PUNKT[name], M = F.einfluss(S), o = M.punkte[name], s = st(name), Q = p ? p.q.map(k => F.QUELLEN[k]) : [], misst = name === 'Gleiche Schlafenszeit' && F.misstEinschlafen(S);
  F.blatt(`${kopf(esc(name), o ? misst ? 'Das misst die Uhr' : `An ${o.ja} von ${o.ja + o.nein} Tagen angetippt` : '')}
${o ? `<div class="karte">${titel(wer('Bei dir', 'Bei ihr'))}<div class="liste">${F.MESS.map(([k, n]) => reiheDu(k, n, o.w[k], M.art, S, name, M)).join('')}</div></div>` : ''}
${p ? `<div class="karte stapel">${titel('In Studien').replace('class="titelzeile"', 'class="titelzeile" style="margin:0"')}${Object.keys(s).length ? `<div class="estudie">${F.MESS.filter(([k]) => s[k]).map(([k, n]) => `<span>${studie(s[k], n)}<span><b>${n}</b> ${s[k][0] === 'x' ? 'uneinheitlich' : s[k][0] === 0 ? 'kaum Effekt' : (k === 'stress' ? s[k][0] > 0 ? 'weniger' : 'mehr' : s[k][0] > 0 ? 'besser' : 'schlechter') + (s[k][1] === 2 ? ', gut belegt' : ', erste Hinweise')}</span></span>`).join('')}</div>` : ''}<p>${esc(p.t)}</p><div class="stapel eng"><p class="klein fett">Quellen</p>${Q.map(q => `<a class="equelle" href="https://doi.org/${q[1]}" target="_blank" rel="noopener noreferrer"><span><b>${esc(q[0])}${q[3] ? '' : '*'}</b> ${esc(q[2])}</span>${ic('weiter', 'k leise')}</a>`).join('')}${Q.some(q => !q[3]) ? '<p class="mini leise">* Hier lag nur die Kurzfassung vor.</p>' : ''}</div></div>` : '<p class="hinweis">Zu eigenen Punkten gibt es hier keine Studien.</p>'}
${name === F.ATEMPUNKT && !A.nur && !F.stapel.some(l => l.o.name === 'atem') ? '<button type="button" class="taste zweit" data-a="atem">Atemübung starten</button>' : ''}<p class="klein leise">Ein Zusammenhang ist noch keine Ursache.</p>`, { name: 'punkt' });
};
F.akt.punkt = (el, n) => auf.punkt(n);

/* ---------- Welche Punkte im Tagebuch stehen ---------- */
const auswahlSeite = () => {
  const S = A.S, e = S.einst, liste = g => g === 'eigen' ? [...e.gew, ...e.supp].filter(n => !F.PUNKT[n]) : F.PUNKTE.filter(p => p.g === g).map(p => p.n);
  F.ebene(`${oben('Punkte auswählen')}<p class="leise" style="padding:0 4px">Im Tagebuch steht nur, was hier eingeschaltet ist. Weniger Punkte sind schneller ausgefüllt.</p>${F.GRUPPEN.map(([g, n]) => { const L = liste(g); return L.length ? `<section class="karte">${titel(n)}${L.map(x => g === 'eigen' ? `<div class="zeile"><span class="haupt"><b>${esc(x)}</b></span><button type="button" class="rund" data-a="punktWeg" data-x="${esc(x)}" aria-label="${esc(x)} löschen">${ic('weg', 'k')}</button></div>` : schalter('punktAn', esc(F.kurz(x)), F.PUNKT[x].h || (F.PUNKT[x].privat ? 'Das sieht dein Trainer nie' : ''), e[g === 'supp' ? 'supp' : 'gew'].includes(x), esc(x))).join('')}</section>` : ''; }).join('')}`, { name: 'auswahl', wieder: () => auswahlSeite(), beimZu: () => F.tagebuchNeu && F.tagebuchNeu() });
};
F.akt.auswahl = () => auswahlSeite();
F.akt.punktAn = (el, n) => { F.punktSetzen(A.S, n, el.getAttribute('aria-checked') !== 'true'); F.sichern(); F.neu(); };
F.akt.punktWeg = (el, n) => { const e = A.S.einst, alt = [e.gew, e.supp]; e.gew = e.gew.filter(x => x !== n); e.supp = e.supp.filter(x => x !== n); e.z = F.jetzt(); F.sichern(); F.neu(); F.meldung('Gelöscht', 'Rückgängig', () => { [e.gew, e.supp] = alt; e.z = F.jetzt(); F.sichern(); F.neu(); }); };
})();
