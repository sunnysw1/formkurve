/* Grundgerüst: Blätter und Ebenen über der Seite, Meldungen, Tippen, Zurück-Geste */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
F.akt = {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stapel = F.stapel = []; let ersetze = null;

/* ---------- Zurück-Geste: ein Wächter im Browser-Verlauf genügt. Im Rahmen von Claude bleibt der Verlauf unberührt. ---------- */
F.eigenstaendig = (() => { try { return window.top === window.self; } catch (e) { return false; } })();
let wache = false;
const wachen = () => { if (F.eigenstaendig && !wache) try { history.pushState({ form: 1 }, ''); wache = true; } catch (e) {} };
addEventListener('popstate', () => {
  wache = false;
  if (stapel.length) { F.schliessen(); if (stapel.length || F.A.tab !== 'heute') wachen(); }
  else if (F.A.S && F.A.tab !== 'heute') F.gehe('heute');
});
F.wachen = wachen;

/* ---------- Ebenen ----------
   Was zuletzt aufgeht, liegt oben, auch wenn eine Seite aus einem Blatt heraus aufgeht. Alles darunter ist gesperrt (inert). */
const ordnen = () => {
  const n = stapel.length; document.documentElement.classList.toggle('offen', n > 0);
  ['#seite', '#leiste', '#laeuft'].forEach(s => { const e = $(s); if (e) e.inert = n > 0; });
  stapel.forEach((l, i) => { l.h.inert = i < n - 1; });
  F.figurenOrdnen();
};
const einblenden = h => { let an = false; const los = () => { if (!an) { an = true; h.classList.add('da'); } }; requestAnimationFrame(() => requestAnimationFrame(los)); setTimeout(los, 80); };
const oeffnen = (art, html, o = {}) => {
  const beschriften = b => { const t = $('h1', b); b.setAttribute('aria-label', t ? t.textContent.trim() : 'Fenster'); };
  if (ersetze) { const l = ersetze, y = l.rolle.scrollTop; l.b.innerHTML = html; Object.assign(l.o, o); beschriften(l.b); l.rolle.scrollTop = y; if (F.A.S) F.beleben(l.b, F.A.S); return l.b; }
  const h = document.createElement('div'), b = document.createElement('div'); h.className = art === 'blatt' ? 'schatten' : 'ebene ' + (o.klasse || ''); b.className = art === 'blatt' ? 'blatt' : 'innen'; b.innerHTML = html;
  b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.tabIndex = -1; beschriften(b); if (o.daten) b.daten = o.daten; h.append(b); document.body.append(h);
  const l = { h, b, o, art, rolle: art === 'blatt' ? b : h, zurueck: document.activeElement, neuwert: false }; stapel.push(l); h.style.zIndex = 40 + stapel.length; ordnen(); einblenden(h); wachen();
  if (art === 'blatt') { h.addEventListener('click', e => { if (e.target === h) F.schliessen(); }); ziehen(l); }
  b.focus({ preventScroll: true }); if (F.A.S) F.beleben(b, F.A.S); return b;
};
F.blatt = (html, o) => oeffnen('blatt', html, o);
F.ebene = (html, o) => oeffnen('ebene', html, o);
F.oben = name => { const l = stapel[stapel.length - 1]; return l && (!name || l.o.name === name) ? l : null; };
/* schließt ohne Rückfrage */
F.zu = sofort => {
  const l = stapel.pop(); if (!l) return; l.o.beimZu && l.o.beimZu(); l.h.classList.remove('da'); l.h.style.pointerEvents = 'none'; l.h.inert = true;
  const weg = () => { l.h.remove(); F.aufraeumen(); }; sofort || F.still() ? weg() : setTimeout(weg, 240);
  ordnen(); if (l.zurueck && l.zurueck.isConnected && !l.zurueck.closest('[inert]')) try { l.zurueck.focus({ preventScroll: true }); } catch (e) {}
};
F.alleZu = () => { while (stapel.length) F.zu(true); };
/* schließt mit Rückfrage, wenn etwas eingetippt und noch nicht gespeichert wurde */
const FORMULAR = ['checkin', 'eintrag', 'aktiv', 'formular'];
F.schliessen = () => {
  const l = stapel[stapel.length - 1]; if (!l) return;
  if (l.neuwert && FORMULAR.includes(l.o.name)) { F.meldung('Noch nicht gespeichert', 'Verwerfen', () => { if (stapel[stapel.length - 1] === l) F.zu(); }); return; }
  F.zu();
};
/* Blatt am Griff nach unten ziehen */
const ziehen = l => {
  let y0 = null, y = 0; const b = l.b;
  b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || b.scrollTop > 0 || !e.target.closest('.griff,.oben') || e.target.closest('button')) return; y0 = e.clientY; y = 0; b.style.transition = 'none'; });
  b.addEventListener('pointermove', e => { if (y0 === null) return; y = Math.max(0, e.clientY - y0); b.style.transform = `translateY(${y}px)`; });
  const los = () => { if (y0 === null) return; y0 = null; b.style.transition = ''; b.style.transform = ''; if (y > 90) F.schliessen(); }; b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los);
};
/* Seite und offene Ebenen mit den neuen Daten zeichnen */
F.neu = F.neuAlles = () => { F.zeige(); stapel.slice().forEach(l => { if (!l.o.wieder) return; ersetze = l; try { l.o.wieder(); } finally { ersetze = null; } }); };

/* ---------- Meldung ---------- */
let mz = 0;
F.meldung = (t, knopf, f, dauer) => {
  const m = $('#meldung'); clearTimeout(mz); m.innerHTML = `<span>${F.esc(t)}</span>${knopf ? `<button type="button">${F.esc(knopf)}</button>` : ''}`; m.classList.add('da');
  if (knopf) m.querySelector('button').onclick = () => { m.classList.remove('da'); f(); }; mz = setTimeout(() => m.classList.remove('da'), dauer || (knopf ? 6500 : 2800));
};

/* ---------- Tippen und Eingaben ---------- */
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; const f = F.akt[el.dataset.a]; if (f) f(el, el.dataset.x, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && stapel.length) { e.preventDefault(); F.schliessen(); }
  if (e.key === 'Enter' && e.target.matches && e.target.matches('.ebene input[type=text]')) { const f = $$('input[type=text]', e.target.closest('.ebene')), n = f[f.indexOf(e.target) + 1], w = $('.fuss2 .taste', e.target.closest('.ebene')); e.preventDefault(); if (n) n.focus(); else { e.target.blur(); if (w && F.oben('neu')) w.click(); } }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr[data-a]')) { e.preventDefault(); e.target.click(); }
});
const merken = el => { const l = stapel[stapel.length - 1]; if (l && l.b.contains(el)) l.neuwert = true; };
F.akt.zu = () => F.schliessen();
F.akt.um = el => { el.setAttribute('aria-checked', el.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); merken(el); };
F.akt.waehl = el => {
  const g = el.closest('[data-gruppe]'), an = el.getAttribute('aria-pressed') === 'true'; if (!g.dataset.mehr) $$('[data-a=waehl]', g).forEach(b => b.setAttribute('aria-pressed', 'false'));
  /* „Nichts davon“ und alles andere schließen sich aus */
  else if (g.dataset.nix && !an) $$('[data-a=waehl][aria-pressed=true]', g).forEach(b => { if ((b.dataset.x === g.dataset.nix) !== (el.dataset.x === g.dataset.nix)) b.setAttribute('aria-pressed', 'false'); });
  el.setAttribute('aria-pressed', g.dataset.pflicht ? 'true' : String(!an)); merken(el); g.dispatchEvent(new CustomEvent('gewaehlt', { detail: g.dataset.gruppe, bubbles: true }));
};
const regeln = el => { delete el.dataset.leer; el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%'); const r = el.closest('.regler'); if (r) $('output', r).innerHTML = F.reglerText(r.dataset.regler, +el.value); };
document.addEventListener('input', e => { if (e.target.type === 'range') regeln(e.target); merken(e.target); });
document.addEventListener('pointerup', e => { if (e.target.type === 'range' && e.target.dataset.leer) { regeln(e.target); merken(e.target); e.target.dispatchEvent(new Event('input', { bubbles: true })); } });
/* iPhone: Feld nicht unter der Tastatur verstecken */
document.addEventListener('focusin', e => { if (e.target.matches('input:not([type=range]):not([type=file]),textarea') && e.target.closest('.blatt')) setTimeout(() => { if (document.activeElement === e.target) e.target.scrollIntoView({ block: 'center', behavior: F.still() ? 'auto' : 'smooth' }); }, 320); });
})();
