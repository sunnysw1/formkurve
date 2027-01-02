/* Spieltag: der Ablauf vom Essen bis zur Erholung und ein geführtes Aufwärmen.
   Der obere Teil rechnet nur und läuft auch ohne Browser. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* ---------- Uhrzeiten ---------- */
const minuten = t => { const m = /^(\d{1,2}):(\d\d)$/.exec(t || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const uhr = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
F.uhrMin = minuten; F.minUhr = uhr;
F.spieleAm = (S, d) => F.termineAm(S, d).filter(t => t.spiel).sort((a, b) => (minuten(a.uhr) ?? 9999) - (minuten(b.uhr) ?? 9999));

/* ---------- Aufwärmen: drei Teile wie im Hockey-Programm von Barboza 2019: in Gang kommen, bewegen und stabilisieren, Hockey ---------- */
const X = F.WARM = {
  los: ['Locker laufen', 'Ruhig anfangen, gern mit dem Ball am Schläger.', 'laufen'],
  huefte: ['Knie heben, Hüfte öffnen', 'Im Gehen: Knie hoch, nach außen drehen, absetzen. Im Wechsel.', 'gehen'],
  hinge: ['Hüftbeugen', 'Po nach hinten, Rücken bleibt lang.', 'hinge'],
  boxsquat: ['Kniebeugen', 'Auf dem Platz ohne Kasten, Fersen bleiben unten.', 'boxsquat'],
  lunge: ['Ausfallschritte', 'Langsam im Wechsel, Oberkörper aufrecht.', 'lunge'],
  arme: ['Arme kreisen', 'Erst klein, dann groß. Vor und zurück, nur so weit es sich gut anfühlt.', ''],
  snap: ['Snap Downs', '3 bis 5 Mal. Lang machen, schnell tief gehen, 2 Sekunden halten.', 'snap'],
  stop: ['Seitstopps', 'Ein schneller Schritt zur Seite, sofort stehen. Im Wechsel.', 'stop'],
  steig: ['Steigerungen', '3 Mal 20 Meter, jedes Mal schneller. Zurück gehen.', 'laufen'],
  antritt: ['Antritt und Stopp', '5 Meter antreten, stoppen, zur Seite weg. 4 Mal.', 'laufen'],
  ball: ['Ball führen', 'Erst locker, dann schneller. Oft die Richtung wechseln.', 'ball'],
  pass: ['Passen und annehmen', 'Zu zweit oder an der Bande. Bleib in Bewegung.', 'ball'],
  schuss: ['Schießen und schlagen', 'Erst schieben, dann schlenzen, dann schlagen. Langsam steigern.', 'ball'],
  sprint: ['Zwei kurze Sprints', '2 Mal 10 Meter mit vollem Tempo, dazwischen gehen.', 'laufen'],
  ende: ['Trinken und durchatmen', 'Jacke an, kurz trinken. Gleich geht es los.', '']
};
const LANG = { bein: [['los', 120, 1], ['huefte', 40, 2], ['hinge', 40, 2], ['boxsquat', 40, 2], ['arme', 30, 2], ['snap', 30, 2], ['stop', 40, 2], ['steig', 90, 2], ['antritt', 90, 3], ['ball', 120, 3], ['pass', 180, 3], ['schuss', 120, 3], ['sprint', 60, 3], ['ende', 60, 3]] };
LANG.schulter = LANG.bein.map(x => x[0] === 'boxsquat' ? ['lunge', 40, 2] : x);
const KURZ = [['los', 90, 1], ['hinge', 30, 2], ['stop', 30, 2], ['steig', 90, 2], ['pass', 150, 3], ['sprint', 60, 3], ['ende', 30, 3]], TEIL = { 1: 'In Gang kommen', 2: 'Beweglich und stabil', 3: 'Mit Tempo und Ball' };
F.aufwaermen = (S, kurz) => { const L = kurz ? KURZ : LANG[S.profil.plan] || LANG.bein, bl = L.map(([k, s, g]) => ({ n: X[k][0], t: X[k][1], f: X[k][2], s, z: 1, w: TEIL[g], g: { i: g, n: TEIL[g], t: TEIL[g] }, sag: X[k][0] + '. ' + X[k][1] })), s = bl.reduce((a, b) => a + b.s, 0); return { k: 'warm', art: 'mobil', n: kurz ? 'Kurz aufwärmen' : 'Aufwärmen', min: Math.round(s / 60), kurz: !!kurz, bl, x: {} }; };

/* ---------- Ablauf des Tages. Mit Anpfiff stehen Uhrzeiten da, ohne nur die Reihenfolge. ---------- */
const VORHER = 30, VORKURZ = 15;
F.spielplan = (S, d) => {
  const L = F.spieleAm(S, d); if (!L.length) return null; const a = minuten(L[0].uhr), da = a !== null, P = [];
  const dazu = (k, m, vor, t, x, mehr) => P.push({ k, m: da && m !== null ? m : null, wann: da && m !== null ? uhr(m) : vor, t, x, ...mehr });
  const w = F.aufwaermen(S), q = F.aufwaermen(S, 1), essen = da ? Math.min(a - 90, Math.max(a - 180, 420)) : null;
  if (da && a - essen < 150) dazu('essen', essen, '', 'Frühstücken', 'Haferflocken, Brot oder Banane, nicht zu schwer. Dazu trinken.'); else dazu('essen', essen, '3 Stunden vorher', 'Gut essen', 'Iss dich satt: Nudeln, Reis, Brot oder Haferflocken. Dazu trinken.');
  if (!da || a - essen > 120) dazu('snack', da ? a - 60 : null, '1 Stunde vorher', 'Kleiner Snack', 'Banane, Brot mit Honig oder Reiswaffeln.');
  dazu('warm', da ? a - VORHER : null, '30 Minuten vorher', 'Aufwärmen', w.min + ' Minuten, kurz ' + q.min + '. Mit Figur und Ansage.', { start: 'lang' });
  L.forEach((t, i) => {
    const m = minuten(t.uhr), T = t.art === 'turnier', vor = i ? L[i - 1] : null, ve = vor && minuten(vor.uhr) !== null ? minuten(vor.uhr) + (vor.min || 70) : null;
    if (i) {
      const luft = m !== null && ve !== null ? m - ve : null;
      dazu('pause', ve, 'Dazwischen', 'Zwischen den Spielen', 'Gleich trinken und etwas essen: Banane, Brot oder Reiswaffeln. Trocken und warm anziehen.');
      dazu('warm2', luft !== null && luft < 15 ? null : m === null ? null : m - VORKURZ, 'Kurz vorher', 'Kurz aufwärmen', q.min + ' Minuten, damit die Beine wieder warm sind.', { start: 'kurz' });
    }
    dazu('spiel', m, i ? 'Danach' : 'Anpfiff', t.n === 'Hockeyspiel' && L.length > 1 ? i + 1 + '. Spiel' : t.n, T ? 'Zwischen den Spielen: trinken, etwas essen, warm anziehen. Kurz vor jedem Spiel wieder aufwärmen.' : 'In der Halbzeit trinken und warm anziehen. Vor dem Wiederanpfiff kurz lostraben.', { id: t.id, ...(T ? { start: 'kurz' } : {}) });
  });
  const z = L[L.length - 1], ze = minuten(z.uhr) === null ? null : minuten(z.uhr) + (z.min || 70);
  dazu('danach', ze, 'Gleich danach', 'Auftanken', 'Trinken und etwas essen, zum Beispiel Kakao und ein belegtes Brot. Trockene Sachen an. Auslaufen ist freiwillig.');
  dazu('abend', null, 'Abends', 'Warm essen, früh schlafen', 'Zum Beispiel Nudeln oder Reis mit Fleisch, Fisch oder Linsen.');
  return P;
};
/* welcher Schritt jetzt dran ist: der letzte, dessen Zeit gekommen ist; davor der erste */
F.spielJetzt = (P, m) => { let i = -1; P.forEach((x, j) => { if (x.m !== null && x.m <= m) i = j; }); return i; };
/* Beginn des Aufwärmens für alle Spiele der nächsten Tage, für die Erinnerung: [Tag, Minute] */
F.warmZeiten = (S, ab, n = 14) => { const r = []; for (let i = 0; i < n; i++) { const d = F.plus(ab, i), P = F.spielplan(S, d); if (P) P.filter(x => (x.k === 'warm' || x.k === 'warm2') && x.m !== null).forEach(x => r.push([d, x.m])); } return r; };

/* ================= ANZEIGE ================= */
F.anpfiff = (S, d) => { const L = F.spieleAm(S, d), u = L.length && L[0].uhr; return u ? 'Anpfiff ' + uhr(minuten(u)) + ' Uhr' : ''; };
F.spielplanHTML = (S, d) => {
  const P = F.spielplan(S, d); if (!P) return ''; const { esc, A } = F, heute = d === F.heute(), h = new Date(F.jetzt()), i = heute ? F.spielJetzt(P, h.getHours() * 60 + h.getMinutes()) : -1, warm = (S.tage[d] || {}).warm, ohne = P[0].m === null, L = F.spieleAm(S, d);
  return `<div class="zeitplan">${P.map((x, j) => `<div class="zeitpunkt${j === i ? ' jetzt' : i > j ? ' vorbei' : ''}"><i aria-hidden="true"></i><div class="waechst"><small>${esc(x.wann)}</small><b>${esc(x.t)}</b><p>${esc(x.x)}</p></div>${x.start && !A.nur && heute && !S.live ? `<button type="button" class="wahl" data-a="warmStart" data-x="${x.start}" aria-label="${x.k === 'warm' && warm ? 'Nochmal aufwärmen' : x.start === 'kurz' ? 'Starten: kurzes Aufwärmen' : 'Starten: Aufwärmen'}">${F.ic(x.k === 'warm' && warm ? 'ok' : 'start', 'k')}${x.k === 'warm' && warm ? 'Nochmal' : 'Starten'}</button>` : ''}</div>`).join('')}</div>${ohne && !A.nur ? `<button type="button" class="textknopf" data-a="terminForm" data-x="${esc(L[0].id)}" style="justify-self:start">Anpfiff eintragen, dann stehen hier Uhrzeiten</button>` : ''}`;
};
/* Liste zum Ansehen: aus der Bibliothek und vor dem Start */
const kleines = (S, f) => ['laufen', 'gehen'].includes(f) ? F.kleinbild(S, F.A.pid, f) : f && f !== 'ball' ? F.figurbild(`bilder/ue/${f}_${F.variante(S)}_t.webp`, 'loading="lazy"') : F.ic(f ? 'hockey' : 'mobil');
F.warmSeite = () => {
  const S = F.A.S, u = F.aufwaermen(S), q = F.aufwaermen(S, 1), { esc, ic } = F, zeit = s => s < 60 ? s + ' s' : (s % 60 ? F.uhr(s) : s / 60) + ' min', kn = F.kopfzeilen;
  F.ebene(`${kn.oben('Aufwärmen')}<p class="leise" style="padding:0 4px">Drei Teile: erst in Gang kommen, dann beweglich und stabil, am Ende mit Tempo und Ball.</p>${[1, 2, 3].map(g => `<section class="karte">${F.teile.titel(TEIL[g], `<span class="mini leise">${Math.round(u.bl.filter(b => b.g.i === g).reduce((a, b) => a + b.s, 0) / 60)} min</span>`)}<div class="liste">${u.bl.filter(b => b.g.i === g).map(b => { const i = b.f && !['laufen', 'gehen', 'ball'].includes(b.f), h = `<span class="winzig bild s-${['laufen', 'gehen'].includes(b.f) ? b.f : i ? 'kraft' : 'ruhe'}">${kleines(S, b.f)}</span><span class="haupt"><b>${esc(b.n)}</b><small>${esc(b.t)}</small></span><span class="klein nb leise">${zeit(b.s)}</span>`; return i ? `<button type="button" class="zeile" data-a="uebung" data-x="${b.f}">${h}</button>` : `<div class="zeile">${h}</div>`; }).join('')}</div></section>`).join('')}${F.A.nur || S.live ? '' : `<button type="button" class="taste" data-a="warmStart" data-x="lang" data-fest="1">${ic('start')}Ganz, ${u.min} Minuten</button><button type="button" class="taste zweit" data-a="warmStart" data-x="kurz">Kurz, ${q.min} Minuten</button>`}`, { name: 'warm' });
};
})();
