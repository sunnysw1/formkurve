/* Start der App: Seiten zeichnen, Gestaltung, Speichern, Abgleich */
(() => {
'use strict';
const F = globalThis.F, A = F.A, { $, $$ } = F.form, auf = F.auf;

F.STAND = 'Probeversion 12 vom 2.1.2027';
/* ---------- Gestaltung ---------- */
F.thema = () => {
  const E = A.S ? A.S.einst : { farbe: 'rosa', modus: 'hell' }, r = document.documentElement; r.dataset.farbe = F.FARBEN[E.farbe] ? E.farbe : 'rosa'; r.dataset.modus = F.MODI[E.modus] && E.modus !== 'hell' ? 'dunkel' : 'hell'; if (E.modus === 'studio') r.dataset.look = 'studio'; else delete r.dataset.look; F.hintergrund(); F.umkleiden();
  const m = $('meta[name=theme-color]'); if (m) m.content = getComputedStyle(r).getPropertyValue('--b1').trim();
};

/* ---------- Seite zeichnen ---------- */
const diagramme = r => $$('[data-dia]', r).forEach(e => { const k = e.dataset.dia; if (k === 'kurve' && A.kurve) F.kurve(e, A.kurve); if (k === 'acht') F.saeulen(e, A.saeulen); if (k === 'last' && A.last) F.saeulen(e, A.last); if (k === 'tag' && A.tagk) F.tagkurve(e, A.tagk); if (k === 'eff' && A.eff) F.kurve(e, A.eff[e.dataset.x]); });
let tag = '';
/* die laufende Planwoche festhalten, damit Änderungen nie die Vergangenheit umschreiben */
const planen = () => { if (A.S && !A.nur && F.planMerken(A.S)) F.sichern(true); };
F.zeige = () => {
  const s = $('#seite'), l = $('#leiste'), y = scrollY, h = s.offsetHeight; document.body.classList.toggle('ohne', !A.S); l.hidden = !A.S; tag = F.heute();
  if (A.S && !A.nur) planen(); if (!A.S) { s.className = ''; s.innerHTML = F.willkommen(); F.beleben(s, { profil: { plan: 'bein' } }); F.pille(); F.aufraeumen(); return; }
  const { klasse, html } = F.seiten[A.tab](); s.style.minHeight = h + 'px'; s.className = klasse; s.innerHTML = html; diagramme(s); s.style.minHeight = ''; const wo = $('.wochen.viele [aria-pressed=true]', s); if (wo) wo.parentElement.scrollLeft = wo.offsetLeft - (wo.parentElement.clientWidth - wo.offsetWidth) / 2;
  $$('button', l).forEach(b => b.dataset.x === A.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (Math.abs(scrollY - y) > 1) scrollTo(0, y); const w = $('.rutsche [aria-pressed=true]', s); if (w && A.tab === 'verlauf') { const p = w.parentElement; p.scrollLeft = w.offsetLeft - (p.clientWidth - w.offsetWidth) / 2; }
  F.beleben(s, A.S); F.pille(); F.aufraeumen();
};
F.gehe = t => { if (!F.seiten[t]) return; A.tab = t; F.zeige(); scrollTo(0, 0); if (t !== 'heute') F.wachen(); };
let rz = 0, breite = innerWidth; addEventListener('resize', () => { if (innerWidth === breite) return; breite = innerWidth; clearTimeout(rz); rz = setTimeout(() => { if (A.S) diagramme($('#seite')); }, 150); });

/* ---------- Knöpfe der Hauptseiten ---------- */
const heute = () => F.heute();
Object.assign(F.akt, {
  tab: (el, t) => { if (t === A.tab) { scrollTo({ top: 0, behavior: F.still() ? 'auto' : 'smooth' }); if (t === 'plan') { A.wo = null; A.planSicht = 'woche'; } if (t === 'logbuch') { A.logTag = null; A.logSicht = 'tage'; A.logWochen = 3; A.logFilter = ''; A.logSuche = ''; A.logSucht = false; } } F.gehe(t); },
  checkin: (el, d) => auf.checkin(d || heute()), einheit: (el, d) => auf.einheit(d), heuteEinheit: () => auf.einheit(heute()), eintrag: (el, d) => auf.eintrag(d || heute()), eintragHeute: () => auf.eintrag(heute()),
  nachtragen: (el, d) => auf.nachtragen(d || heute(), !!el.dataset.frei), wert: (el, k) => { A.wert = k; A.gewaehlt = true; F.alleZu(); F.gehe('verlauf'); }, wertwahl: (el, k) => { A.wert = k; A.gewaehlt = true; F.zeige(); }, spanne: (el, n) => { A.spanne = +n; F.zeige(); },
  planSicht: (el, k) => { A.planSicht = k; F.zeige(); }, planwoche: (el, n) => { A.wo = +n; A.planSicht = 'woche'; F.zeige(); }, bibAmpel: (el, v) => { A.bibAmpel = v; F.zeige(); }, bibArt: (el, v) => { A.bibArt = v; F.zeige(); },
  logSicht: (el, k) => { A.logSicht = k; A.logWochen = 3; F.zeige(); }, pulstag: (el, d) => { A.pulsTag = d; A.wert = 'puls'; A.gewaehlt = true; if (A.tab !== 'verlauf') F.gehe('verlauf'); else F.zeige(); }, logtag: (el, d) => { A.logTag = d > heute() ? heute() : d; F.zeige(); }, logmonat: (el, m) => { A.logMonat = m; F.zeige(); }
});

/* ---------- Speichern und Abgleich ---------- */
F.sichern = nur => { if (A.nur || !A.S || !A.pid) return; const ok = F.geraet.sichern(A.pid, A.S); if (!ok && !A.gewarnt) { A.gewarnt = true; if (F.geraet.fest()) F.meldung('Der Speicher ist voll. Bitte leg eine Sicherung an.'); } if (!nur) F.abgleichBald(); F.kalenderBald(); F.erinBald(); };
let az = 0, laeuft = false, nochmal = false, zuletzt = 0;
F.abgleichBald = (ms = 4000) => { clearTimeout(az); az = setTimeout(() => F.abgleichJetzt(false), ms); };
F.abgleichJetzt = async laut => {
  const pid = A.pid, n = pid && F.netz.lade(pid); if (!n || !n.code || A.nur || !A.S || A.S.demo) return false; if (laeuft) { nochmal = true; return false; } laeuft = true; zuletzt = F.jetzt();
  try {
    const M = await F.abgleichen(A.S, n.code); if (A.pid !== pid || A.nur) return false;
    const vorher = F.kern(A.S), neu = F.verschmelzen(A.S, M), L = A.S.live; if (F.kern(neu) !== vorher) { Object.assign(A.S, neu, { live: L }); F.geraet.sichern(pid, A.S); F.thema(); if (!F.stapel.length) F.zeige(); }
    F.netz.setz(pid, { ...n, zuletzt: F.jetzt(), fehler: null }); return true;
  } catch (e) { if (F.netz.lade(pid)) F.netz.setz(pid, { ...n, fehler: e.message || 'Kein Netz' }); if (laut) F.meldung(e.message || 'Abgleich ging nicht'); return false; }
  finally { laeuft = false; if (nochmal) { nochmal = false; F.abgleichBald(1500); } }
};
addEventListener('online', () => F.abgleichBald(800));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (az) { clearTimeout(az); F.abgleichJetzt(false); } return; }
  if (A.S && tag !== heute()) { if (A.S.demo) { neuesBeispiel(); } if (!F.stapel.length) F.zeige(); }
  if (F.jetzt() - zuletzt > 120000) F.abgleichBald(600);
});
/* auch wenn die App über Mitternacht offen bleibt, stimmt der Tag */
setInterval(() => { if (!document.hidden && A.S && tag !== heute() && !F.stapel.length) F.zeige(); }, 30000);
/* zwei offene Fenster überschreiben sich nicht */
addEventListener('storage', e => { if (e.key === 'form.p.' + A.pid && e.newValue && !A.nur) try { const f = F.heil(JSON.parse(e.newValue)); Object.assign(A.S, F.verschmelzen(A.S, f), { live: f.live }); if (!F.stapel.length) F.zeige(); } catch (x) {} });

/* ---------- Start ---------- */
[['heute', 'Heute'], ['plan', 'Plan'], ['verlauf', 'Verlauf'], ['logbuch', 'Logbuch']].forEach(([k, n]) => { $('#leiste [data-x=' + k + ']').innerHTML = F.ic(k) + n; });
const neuesBeispiel = () => { const alt = A.S; A.S = F.beispiel(alt.profil.plan, { farbe: alt.einst.farbe, modus: alt.einst.modus, ton: alt.einst.ton, kacheln: alt.einst.kacheln }, alt.profil.ziel === (alt.profil.plan === 'bein' ? 'laufen' : 'triathlon') ? undefined : alt.profil.ziel || 'feld'); F.sichern(true); };
/* Offline-Dienst: nur in der eigenständigen App. Neue Fassungen werden angeboten, nie mitten im Training geladen. */
const dienst = () => {
  if (!F.eigenstaendig || !('serviceWorker' in navigator) || !$('link[rel=manifest]')) return; const D = navigator.serviceWorker; let neu = false, reg = null;
  const biete = w => F.meldung('Neue Fassung ist da', 'Laden', () => { neu = true; ((reg && reg.waiting) || w).postMessage('los'); setTimeout(() => location.reload(), 5000); }, 25000);
  D.register('sw.js').then(r => { reg = r; if (r.waiting && D.controller) biete(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && D.controller) biete(w); }); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
  D.addEventListener('controllerchange', () => { if (neu) location.reload(); }); D.ready.then(() => setTimeout(vorrat, 5000)).catch(() => {});
};
/* Bewegungsbilder des eigenen Plans nach und nach holen, damit sie auch im Keller ohne Netz laufen */
const vorrat = async () => { const c = navigator.connection; if (!A.S || (c && c.saveData) || !navigator.onLine) return; const v = F.variante(A.S), l = [...Object.keys(F.SCHLEIFE), ...Object.keys(F.UEB[A.S.profil.plan]).filter(k => F.BILD[k]).map(k => 'ue/' + k), ...(F.schlenzAn(A.S) ? Object.keys(F.SZBILD || {}).map(k => 'sz/' + k) : [])]; for (const k of l) { try { await fetch(`bilder/${k}_${v}.webp`); } catch (e) { return; } await new Promise(r => setTimeout(r, 120)); } };
/* In Claude lädt eine neue Fassung offene Seiten neu: angefangene Eingaben kommen danach wieder */
const merken = () => {
  const l = F.stapel[F.stapel.length - 1], o = { tab: A.tab }; if (!F.geraet.fest() && A.S && !A.nur) { const { freigabe, ...r } = A.S; Object.assign(o, { S: r, pid: A.pid, profile: F.geraet.profile() }); }
  if (l && l.o.hot && l.neuwert) o.form = { a: l.o.hot, w: Object.fromEntries($$('input[id],textarea[id]', l.b).map(i => [i.id, i.value])), g: [...new Set($$('[data-gruppe]', l.b).map(g => g.dataset.gruppe))].map(n => [n, $$(`[data-gruppe="${n}"] [aria-pressed=true]`, l.b).map(b => b.dataset.x)]) }; return o;
};
const zurueck = f => { auf[f.a[0]](f.a[1]); const b = F.stapel[F.stapel.length - 1].b; Object.entries(f.w).forEach(([i, v]) => { const e = document.getElementById(i); if (e && e.value !== v) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } }); f.g.forEach(([n, l]) => $$('[data-gruppe="' + n + '"] .wahl', b).forEach(x => x.setAttribute('aria-pressed', String(l.includes(x.dataset.x))))); };
F.start = alt => {
  alt = alt && typeof alt === 'object' ? alt : {}; if (alt.S && !F.geraet.fest()) { F.geraet.setzProfile(alt.profile || []); F.geraet.setzAktiv(alt.pid); F.geraet.sichern(alt.pid, alt.S); }
  let id = F.geraet.aktiv(); if (id && !F.geraet.profile().some(p => p.id === id)) id = null; if (!id) { const p = F.geraet.profile()[0]; id = p ? p.id : null; }
  A.pid = id; A.S = id ? F.geraet.laden(id) : null; if (id && !A.S) A.pid = null; if (A.S && A.S.demo && A.S.demo !== heute()) neuesBeispiel(); if (A.S && F.seiten[alt.tab]) A.tab = alt.tab;
  planen(); F.thema(); F.zeige(); document.documentElement.classList.add('bereit'); if (A.S && alt.form) try { zurueck(alt.form); } catch (e) {}
  if (A.S) { F.liveWieder(); F.eigen.laden(A.pid).then(() => { if (F.eigen.liste(A.pid).length) F.neu(); }); F.abgleichBald(1200); F.garmin.anstossen(2500); setTimeout(F.erinStart, 3500); }
  /* aus einer Mitteilung geöffnet: ?auf=checkin, tagebuch, spieltag, trainer oder wochenbericht */
  try { const u = new URL(location.href), w = u.searchParams.get('auf'); if (w && F.eigenstaendig) { u.searchParams.delete('auf'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); if (A.S || w === 'wochenbericht') setTimeout(() => F.oeffne(w), 250); } } catch (e) {}
  setTimeout(F.trErinStart, 4500); dienst(); try { navigator.storage && navigator.storage.persist && F.eigenstaendig && navigator.storage.persist(); } catch (e) {}
};
const hot = globalThis.claude && globalThis.claude.hot; if (hot && hot.snapshot) try { hot.snapshot(merken); } catch (e) {}
let an = false; const los = d => { if (!an) { an = true; F.start(d); } }; if (hot && hot.ready) { try { hot.ready(los); } catch (e) { los(); } setTimeout(los, 3000); } else los(hot && hot.data);
})();
