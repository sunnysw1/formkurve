/* Ansagen im Training. Die Stimme kommt vom Handy selbst, es geht nichts ins Netz.
   Drei Stufen: Stimme und Töne, nur Töne, stumm. Im Training schaltet ein Tipp auf den Lautsprecher stumm. */
(() => {
'use strict';
const F = globalThis.F, A = F.A;
F.KLANG = { stimme: 'Stimme', toene: 'Nur Töne', stumm: 'Stumm' };
F.klang = S => !S || S.einst.ton === false ? 'stumm' : S.einst.stimme === false ? 'toene' : 'stimme';
F.klangSetz = (S, k) => { S.einst.ton = k !== 'stumm'; if (k !== 'stumm') S.einst.stimme = k === 'stimme'; S.einst.z = F.jetzt(); if (k !== 'stimme') F.schweig(); };

/* ---------- Stimme aussuchen: deutsch, keine Scherzstimmen, die besseren zuerst ---------- */
const da = () => typeof speechSynthesis === 'object' && !!speechSynthesis && typeof SpeechSynthesisUtterance === 'function';
const SCHERZ = /^(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley)\b/i, GUT = ['anna', 'petra', 'helena', 'katja', 'google deutsch', 'viktor', 'markus', 'martin', 'yannick'];
let stimme = null;
F.stimmeWahl = L => {
  const wert = v => { const n = (v.name || '').toLowerCase(), i = GUT.findIndex(g => n.includes(g)); return (i < 0 ? 20 : i) - (/enhanced|premium|erweitert|verbessert/i.test(n + ' ' + (v.voiceURI || '')) ? 40 : 0) + (v.localService === false ? 8 : 0); };
  return (L || []).filter(v => /^de([-_]|$)/i.test(v.lang || '') && !SCHERZ.test(v.name || '')).sort((a, b) => wert(a) - wert(b))[0] || null;
};
const suche = () => { if (!stimme && da()) try { stimme = F.stimmeWahl(speechSynthesis.getVoices()); } catch (e) {} return stimme; };
if (da()) try { speechSynthesis.addEventListener('voiceschanged', () => { stimme = null; suche(); }); suche(); } catch (e) {}
F.stimmeDa = da;

/* ---------- Schreibweise im Plan in gesprochene Sprache ---------- */
const eins = (n, w, m) => n === '1' ? 'eine ' + w : n + ' ' + m;
F.sprich = t => String(t || '').replace(/(\d)\s*[×x]\s*(?=\d)/g, '$1 mal ').replace(/(\d+)\s*\/\s*(\d+)/g, '$1 $2')
  .replace(/(\d+(?:,\d+)?)\s*min\b/g, (m, n) => eins(n, 'Minute', 'Minuten')).replace(/(\d+)\s*s\b/g, (m, n) => eins(n, 'Sekunde', 'Sekunden')).replace(/(\d+)\s*m\b/g, '$1 Meter')
  .replace(/(\d+(?:,\d+)?)\s*kg\b/g, '$1 Kilo').replace(/(\d+(?:,\d+)?)\s*km\b/g, '$1 Kilometer').replace(/[„“]/g, '').replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim();
/* 90 → „90 Sekunden“, 150 → „2 Minuten 30“ */
F.dauerwort = s => { s = Math.round(s); return s < 60 || (s < 120 && s % 60) ? eins(String(s), 'Sekunde', 'Sekunden') : eins(String(Math.floor(s / 60)), 'Minute', 'Minuten') + (s % 60 ? ' ' + s % 60 : ''); };

/* ---------- Sprechen ---------- */
let dran = 0, wach = false;
F.sag = (t, o = {}) => {
  t = F.sprich(t); if (!t || !da() || !A.S || A.nur || (F.klang(A.S) !== 'stimme' && !o.immer)) return false;
  const s = speechSynthesis, u = new SpeechSynthesisUtterance(t), v = suche(), n = ++dran; u.lang = 'de-DE'; try { if (v) u.voice = v; } catch (e) {} u.rate = 1.05; u.onend = u.onerror = () => { if (F.gesagt === u) F.gesagt = null; F.nachStimme && F.nachStimme(); };
  const los = () => { if (n !== dran) return; F.gesagt = u; try { s.speak(u); } catch (e) {} };
  /* der Verweis in F.gesagt hält die Ansage am Leben; manche Browser räumen sie sonst mitten im Satz weg */
  try { if (s.speaking || s.pending) { s.cancel(); setTimeout(los, 90); } else los(); } catch (e) {} wach = true; return true;
};
F.schweig = () => { dran++; if (da()) try { speechSynthesis.cancel(); } catch (e) {} };
/* iPhone: Die erste Ansage muss aus einem Tipp heraus kommen. Darum bei einem Tipp einmal lautlos sprechen. */
F.stimmeWecken = () => { if (wach || !da() || F.klang(A.S) !== 'stimme') return; wach = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'de-DE'; speechSynthesis.speak(u); } catch (e) {} };

/* ---------- Was gesagt wird, wenn ein Abschnitt beginnt ---------- */
const zaehlt = b => { const m = /(\d+) von (\d+)/.exec(b.t || ''); return m ? [+m[1], +m[2]] : null; }, ohneZahl = t => String(t || '').replace(/^(?:Runde )?\d+ von \d+\.?\s*/, '');
F.ansage = (bl, i) => {
  const b = bl[i]; if (!b) return 'Geschafft. Das war die ganze Einheit.'; if (b.sag) return b.sag;
  const q = zaehlt(b), letztes = q && q[1] > 2 && q[0] === q[1], t = ohneZahl(b.t), oft = bl.findIndex(x => x.n === b.n && x.s === b.s) < i;
  if (b.s < 60) return (letztes ? 'Letztes Mal. ' : '') + b.n;
  if (q) return b.n + ', ' + F.dauerwort(b.s) + (letztes ? ', zum letzten Mal' : ', ' + q[0] + ' von ' + q[1]) + '.' + (q[0] === 1 && t && t.length < 80 ? ' ' + t : '');
  return b.n + ', ' + F.dauerwort(b.s) + '.' + (!oft && b.s >= 120 && t && t.length < 90 ? ' ' + t : '');
};
/* beginnt mit dem nächsten Abschnitt eine neue Serie, wird sie kurz vorher angekündigt */
F.vorschau = (bl, i) => { const b = bl[i], n = bl[i + 1]; return b && n && n.g && (!b.g || b.g.i !== n.g.i) ? 'Gleich: ' + (/×/.test(n.g.n) ? n.g.n : n.g.t) : ''; };
})();
