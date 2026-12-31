/* Schlaf und üblicher Bereich: Bilanz über 14 Nächte, Schlafzeiten, eigene Spanne je Messwert.
   Rechnet nur, läuft ohne Browser. Verglichen wird immer nur mit den eigenen Werten. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};
const mitte = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2 : null; };

/* ---------- Schlafbedarf ----------
   Empfohlen sind 8 bis 10 Stunden für Jugendliche und 7 bis 9 für junge Erwachsene (Hirshkowitz 2015).
   8 Stunden passen für beide, darum gelten sie, bis etwas anderes eingestellt ist. */
F.BEDARF = [420, 450, 480, 510, 540, 570, 600];
F.schlafbedarf = S => { const b = S.einst && S.einst.bedarf; return F.BEDARF.includes(b) ? b : 480; };

/* ---------- Schlafbilanz: jede der letzten 14 Nächte gegen den Bedarf, dazu der Schnitt ----------
   Bewusst nur ein Schnitt und kein „Schlafkonto“: Wie viel sich nachholen lässt, ist nicht genau bekannt. Fehlende Nächte zählen nicht als null. */
const NAECHTE = 14, AB = 4;
F.schlafbilanz = (S, d) => {
  const b = F.schlafbedarf(S), da = x => typeof x === 'number' && x > 0, bis = da(F.wert(S, 'schlaf', d)) ? d : F.plus(d, -1);
  const N = F.reihe(S, 'schlaf', bis, NAECHTE).map(x => ({ d: x.d, v: da(x.v) ? x.v : null, df: da(x.v) ? x.v - b : null })), L = N.filter(x => x.v !== null);
  return { bedarf: b, N, n: L.length, schnitt: L.length >= AB ? Math.round(F.mittel(L.map(x => x.df))) : null, fehlt: Math.max(0, AB - L.length) };
};

/* ---------- Schlafzeiten: letzte Nacht gegen die übliche Zeit der 28 Tage davor. Minuten ab Mitternacht, davor negativ. ---------- */
const zeiten = t => t && typeof t.ein === 'number' && typeof t.auf === 'number' && t.auf > t.ein && t.auf - t.ein < 1080 ? t : null;
F.schlafzeiten = (S, d) => {
  let am = '', t = null; for (let i = 0; i < 3 && !t; i++) { am = F.plus(d, -i); t = zeiten(S.tage[am]); } if (!t) return null;
  const A = Array.from({ length: 28 }, (_, i) => zeiten(S.tage[F.plus(am, -1 - i)])).filter(Boolean), u = A.length >= 7 ? { ein: Math.round(mitte(A.map(x => x.ein))), auf: Math.round(mitte(A.map(x => x.auf))), n: A.length } : null;
  return { d: am, ein: t.ein, auf: t.auf, dauer: t.schlaf > 0 ? t.schlaf : t.auf - t.ein, ueblich: u, spaeter: u ? t.ein - u.ein : null, fehlt: Math.max(0, 7 - A.length) };
};

/* ---------- Üblicher Bereich je Messwert ---------- */
F.bereich = (S, k, d) => {
  const v = F.wert(S, k, d), b = F.basis(S, k, d), m = F.m7(S, k, d), L = F.reihe(S, k, F.plus(d, -1), 28).map(x => x.v).filter(x => x !== null);
  if (!b) return { k, v, m, n: L.length, fehlt: Math.max(1, 7 - L.length) };
  const [u, o] = F.grenzen(b), alle = [...L, b.u, b.o, ...(v === null ? [] : [v])], a = Math.min(...alle), z = Math.max(...alle), luft = (z - a) * .06 || 1, X = q => F.klemm((q - a + luft) / (z - a + 2 * luft) * 100, 0, 100);
  return { k, v, m, n: L.length, u, o, lage: v === null ? '' : v < u ? 'unter' : v > o ? 'über' : 'in', xu: X(b.u), xo: X(b.o), xv: v === null ? null : X(v), xm: m === null ? null : X(m) };
};
})();
