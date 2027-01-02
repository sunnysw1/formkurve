/* Speicher: alles liegt auf dem Gerät. Wer will, gleicht verschlüsselt mit einem Speicher im Netz ab.
   Der Speicher sieht nur Zeichensalat: Verschlüsselt und entschlüsselt wird nur hier auf dem Gerät. */
(() => {
'use strict';
const F = globalThis.F = globalThis.F || {};

/* ---------- Gerät ---------- */
const mem = {}; let ls = null;
try { const x = globalThis.localStorage; x.setItem('form.test', '1'); x.removeItem('form.test'); ls = x; } catch (e) { ls = null; }
const hol = k => { try { return ls ? ls.getItem(k) : mem[k] ?? null; } catch (e) { return mem[k] ?? null; } };
const leg = (k, v) => { mem[k] = v; try { if (ls) ls.setItem(k, v); return !!ls; } catch (e) { return false; } };
const weg = k => { delete mem[k]; try { if (ls) ls.removeItem(k); } catch (e) {} };
const js = (k, d) => { try { return JSON.parse(hol(k)) ?? d; } catch (e) { return d; } };
F.geraet = {
  fest: () => !!ls, hol, leg, weg, js,
  profile: () => { const l = js('form.profile', []); return Array.isArray(l) ? l.filter(p => p && p.id) : []; },
  setzProfile: l => leg('form.profile', JSON.stringify(l)),
  aktiv: () => hol('form.aktiv'), setzAktiv: id => id ? leg('form.aktiv', id) : weg('form.aktiv'),
  laden: id => { const r = js('form.p.' + id, null); return r ? F.heil(r) : null; },
  sichern: (id, S) => leg('form.p.' + id, JSON.stringify(S)),
  loeschen: id => { weg('form.p.' + id); weg('form.netz.' + id); weg('form.garmin.' + id); weg('form.kal.' + id); weg('form.sich.' + id); F.geraet.setzProfile(F.geraet.profile().filter(p => p.id !== id)); if (hol('form.aktiv') === id) weg('form.aktiv'); }
};

/* ---------- Eigene Bilder: nur auf diesem Gerät, in IndexedDB ---------- */
let idb = null; const urls = {}, blobs = {};
const db = () => idb || (idb = new Promise((ja, nein) => { try { const r = indexedDB.open('form', 1); r.onupgradeneeded = () => r.result.createObjectStore('bilder'); r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); } catch (e) { nein(e); } }));
const tx = async (m, f) => { const d = await db(); return new Promise((ja, nein) => { const t = d.transaction('bilder', m), r = f(t.objectStore('bilder')); t.oncomplete = () => ja(r && r.result); t.onerror = () => nein(t.error); t.onabort = () => nein(t.error); }); };
const merk = (k, b) => { if (urls[k]) URL.revokeObjectURL(urls[k]); if (b) { blobs[k] = b; urls[k] = URL.createObjectURL(b); } else { delete urls[k]; delete blobs[k]; } };
F.eigen = {
  url: (pid, art) => urls[pid + '/' + art] || null,
  laden: async pid => { try { const l = await tx('readonly', s => s.getAllKeys()); for (const k of l || []) if (String(k).startsWith(pid + '/')) { const v = await tx('readonly', s => s.get(k)); if (v) merk(k, v instanceof Blob ? v : new Blob([v.b], { type: v.t })); } } catch (e) { /* dann ohne eigene Bilder */ } },
  setzen: async (pid, art, blob) => { merk(pid + '/' + art, blob); try { await tx('readwrite', s => s.put(blob, pid + '/' + art)); return true; } catch (e) { try { const b = await blob.arrayBuffer(); await tx('readwrite', s => s.put({ b, t: blob.type }, pid + '/' + art)); return true; } catch (x) { return false; } } },
  weg: async (pid, art) => { merk(pid + '/' + art, null); try { await tx('readwrite', s => s.delete(pid + '/' + art)); } catch (e) {} },
  alleWeg: async pid => { for (const k of Object.keys(urls)) if (k.startsWith(pid + '/')) await F.eigen.weg(pid, k.slice(pid.length + 1)); },
  liste: pid => Object.keys(blobs).filter(k => k.startsWith(pid + '/')).map(k => [k.slice(pid.length + 1), blobs[k]])
};
/* Foto aus der Galerie verkleinern, damit es schnell lädt und wenig Platz braucht */
F.verkleinern = async (file, max = 1400) => {
  let q; try { q = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { q = await new Promise((ja, nein) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); ja(i); }; i.onerror = () => { URL.revokeObjectURL(u); nein(new Error('Dieses Bild kann der Browser nicht lesen.')); }; i.src = u; }); }
  const w = q.width || q.naturalWidth, h = q.height || q.naturalHeight, f = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * f)); c.height = Math.max(1, Math.round(h * f)); c.getContext('2d').drawImage(q, 0, 0, c.width, c.height);
  return new Promise((ja, nein) => c.toBlob(b => b ? ja(b) : nein(new Error('Bild konnte nicht gespeichert werden.')), 'image/jpeg', .86));
};
const alsText = b => new Promise((ja, nein) => { const r = new FileReader(); r.onload = () => ja(r.result); r.onerror = nein; r.readAsDataURL(b); });
const alsBlob = u => { const [k, d] = u.split(','), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: (k.match(/data:([^;]+)/) || [])[1] || 'image/jpeg' }); };

/* ---------- Zusammenführen zweier Stände: je Eintrag gewinnt der neuere ---------- */
F.verschmelzen = (a, b) => {
  const r = { ...a };
  ['tage', 'einheiten', 'tausch', 'tests', 'kurven', 'termine', 'steig', 'wochen', 'komm', 'pausen', 'stufen', 'schlenz'].forEach(k => { const x = a[k] || {}, y = b[k] || {}, o = { ...x }; Object.keys(y).forEach(i => { if (!o[i] || (y[i].z || 0) > (o[i].z || 0)) o[i] = k === 'kurven' ? { ...o[i], ...y[i] } : y[i]; else if (k === 'kurven') o[i] = { ...y[i], ...o[i] }; }); r[k] = o; });
  ['profil', 'einst', 'freigabe', 'kalender', 'zyklus'].forEach(k => { if (b[k] && (!a[k] || (b[k].z || 0) > (a[k].z || 0))) r[k] = b[k]; });
  return r;
};
const ordne = o => Array.isArray(o) ? o.map(ordne) : o && typeof o === 'object' ? Object.keys(o).sort().reduce((r, k) => { if (o[k] !== undefined) r[k] = ordne(o[k]); return r; }, {}) : o;
F.kern = S => { const { live, ...r } = S; return JSON.stringify(ordne(r)); };

/* ---------- Sicherung als Datei ---------- */
F.sicherung = async (S, pid) => { const bilder = {}; for (const [k, b] of F.eigen.liste(pid)) bilder[k] = await alsText(b); const { live, ...stand } = S; return JSON.stringify({ app: 'formkurve', fassung: F.FASSUNG, erstellt: new Date(F.jetzt()).toISOString(), stand, bilder }); };
F.sicherungLesen = t => { let o; try { o = JSON.parse(t); } catch (e) { throw new Error('Das ist keine Sicherung dieser App.'); } if (!o || o.app !== 'formkurve' || !o.stand) throw new Error('Das ist keine Sicherung dieser App.'); return { S: F.heil(o.stand), bilder: o.bilder || {}, erstellt: o.erstellt }; };
F.bilderAusSicherung = async (pid, b) => { for (const [k, u] of Object.entries(b)) if (/^data:image\//.test(u)) await F.eigen.setzen(pid, k, alsBlob(u)); };

/* ---------- Codes: 20 Zeichen, gut lesbar, mit Prüfzeichen ---------- */
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', te = new TextEncoder(), td = new TextDecoder();
const pruef = s => { let n = 7; for (const c of s) n = (n * 31 + ABC.indexOf(c)) % 1021; return ABC[n % 32]; };
F.neuerCode = art => { const z = crypto.getRandomValues(new Uint8Array(18)), s = art + [...z].map(x => ABC[x & 31]).join(''); return F.codeForm(s + pruef(s)); };
F.codeNorm = t => String(t || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
F.codeForm = t => F.codeNorm(t).replace(/(.{5})(?=.)/g, '$1-');
F.codeArt = t => { const s = F.codeNorm(t); return s.length === 20 && [...s].every(c => ABC.includes(c)) && pruef(s.slice(0, 19)) === s[19] && 'ST'.includes(s[0]) ? s[0] : null; };

/* ---------- Verschlüsselung: AES-GCM 256, Schlüssel aus dem Code (HKDF) ---------- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, unb = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
F.krypto = () => !!(globalThis.crypto && crypto.subtle);
const leit = async (code, info, bits) => { const k = await crypto.subtle.importKey('raw', te.encode(F.codeNorm(code)), 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('formkurve-ablage-v1'), info: te.encode(info) }, k, bits)); };
F.schluessel = async code => ({ id: hex(await leit(code, 'kennung', 128)), k: await crypto.subtle.importKey('raw', await leit(code, 'schluessel', 256), 'AES-GCM', false, ['encrypt', 'decrypt']) });
F.schreibrecht = async (code, teil) => hex(await leit(code, 'schreiben-' + teil, 256));
const strom = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
F.packen = async (o, k) => { let u = te.encode(JSON.stringify(o)), c = 0; if (globalThis.CompressionStream) try { u = await strom(u, new CompressionStream('gzip')); c = 1; } catch (e) { c = 0; } const iv = crypto.getRandomValues(new Uint8Array(12)); return { v: 1, c, iv: b64(iv), d: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, u))) }; };
F.entpacken = async (p, k) => { let u; try { u = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb(p.iv) }, k, unb(p.d))); } catch (e) { throw new Error('Der Code passt nicht zu diesen Daten.'); } if (p.c) u = await strom(u, new DecompressionStream('gzip')); return JSON.parse(td.decode(u)); };

/* ---------- Ablage im Netz: eigener Server oder, in Claude, der private Speicher deines Kontos ---------- */
const frist = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('Keine Antwort vom Speicher.')), ms))]);
const server = url => {
  const u = id => url.replace(/\/+$/, '') + '/v1/' + id, stand = {};
  return {
    art: 'server',
    lesen: async id => { const r = await frist(fetch(u(id), { cache: 'no-store' }), 15000); if (r.status === 404) { stand[id] = '0'; return null; } if (!r.ok) throw new Error('Speicher antwortet mit Fehler ' + r.status + '.'); stand[id] = r.headers.get('X-Stand'); return r.json(); },
    schreiben: async (id, p, recht) => { const r = await frist(fetch(u(id), { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Schreibrecht': recht, ...(stand[id] ? { 'X-Stand': stand[id] } : {}) }, body: JSON.stringify(p) }), 20000); if (r.status === 409) { delete stand[id]; throw Object.assign(new Error('Gerade speichert ein anderes Gerät.'), { nochmal: 1 }); } if (r.status === 403) throw new Error('Für diese Ablage fehlt das Schreibrecht.'); if (!r.ok) throw new Error('Speichern im Netz ging nicht (' + r.status + ').'); stand[id] = r.headers.get('X-Stand'); },
    loeschen: async (id, recht) => { const r = await frist(fetch(u(id), { method: 'DELETE', headers: { 'X-Schreibrecht': recht } }), 15000); if (!r.ok && r.status !== 404) throw new Error('Löschen im Netz ging nicht (' + r.status + ').'); }
  };
};
const konto = async () => {
  const C = globalThis.claude; if (!C || typeof C.use !== 'function') return null;
  const [d, u] = await Promise.all([C.use('db'), C.use('user')]); if (!d || !u) return null; const id = await u.id(); if (!id) return null; const col = d.collection('data/users/' + id);
  const klar = e => { throw new Error(e && e.code === 'quota_exceeded' ? 'Der Speicher ist voll.' : e && e.code === 'invalid_argument' ? 'Hier darf nicht gespeichert werden.' : 'Der Speicher ist gerade nicht erreichbar.'); };
  return { art: 'konto', lesen: async i => { const s = await frist(col.doc(i).get(), 15000).catch(klar); if (!s.exists && s.metadata && s.metadata.fromCache) klar(); return s.exists ? s.data() : null; }, schreiben: (i, p) => frist(col.doc(i).set({ ...p }), 20000).catch(klar), loeschen: i => frist(col.doc(i).delete(), 15000).catch(klar) };
};
let abl = null;
F.ablage = () => abl || (abl = (async () => { if (!F.krypto()) return null; if (globalThis.FORM_SERVER) return server(globalThis.FORM_SERVER); try { return await konto(); } catch (e) { return null; } })().then(x => { if (!x) abl = null; return x; }));

/* ---------- Abgleich ---------- */
F.netz = { lade: pid => F.geraet.js('form.netz.' + pid, null), setz: (pid, n) => n ? F.geraet.leg('form.netz.' + pid, JSON.stringify(n)) : F.geraet.weg('form.netz.' + pid) };
/* Was der Trainer sieht: Training, Kennwerte, Tagebuch und Ampel. Nie Größe, Gewicht, Bilder oder private Punkte; Notizen nur, wenn erlaubt. */
F.auszug = (S, notizen) => {
  const frei = n => !(F.PUNKT[n] && F.PUNKT[n].privat), o = x => { const { notiz, g, ein, auf, ...r } = x; if (r.gew) { r.gew = r.gew.filter(frei); if (!r.gew.length) delete r.gew; } return notizen && notiz ? { ...r, notiz } : r; }, zeit = (d, r) => { const gl = typeof (S.tage[d] || {}).ein === 'number' ? F.gleicheZeit(S, F.plus(d, -1)) : null; return gl === null ? r : { ...r, gl }; }, P = S.profil, m = F.maxpuls(S), offen = !!(S.zyklus && S.zyklus.an && S.zyklus.teilen);
  return { profil: { name: P.name, plan: P.plan, fall: P.fall, lauf: P.lauf, laufAb: P.laufAb, v: P.v, start: P.start, seit: P.seit, ziel: P.ziel, zielD: P.zielD, zielS: P.zielS, basis: P.basis, tage: P.tage, basisD: P.basisD, ...(F.zyklus.ausgeblieben(S, F.heute()) ? { stopp: 1 } : {}), maxpuls: m ? m.w : null, z: P.z }, einst: { farbe: S.einst.farbe, figur: S.einst.figur, gew: S.einst.gew.filter(frei), supp: S.einst.supp, gewab: Object.fromEntries(Object.entries(S.einst.gewab || {}).filter(([n]) => frei(n))), gewv: S.einst.gewv, bedarf: S.einst.bedarf }, tage: Object.fromEntries(Object.entries(S.tage).map(([k, v]) => [k, F.zyklus.neutral(S, k, zeit(k, o(v)))])), einheiten: Object.fromEntries(Object.entries(S.einheiten).filter(([, e]) => !e.weg).map(([k, v]) => [k, o(v)])), tausch: S.tausch, tests: S.tests, termine: S.termine, steig: S.steig, wochen: S.wochen, komm: S.komm, pausen: S.pausen || {}, stufen: S.stufen || {}, schlenz: S.schlenz || {}, ...(offen ? { zyklus: S.zyklus } : {}), erstellt: F.jetzt() };
};
/* Rückweg vom Trainer: ein eigenes Paket, aus dem Trainer-Code abgeleitet. Darin stehen nur Hinweise, Entscheidungen, Termine, geänderte Tage, Pausen, Wochenstufen und die Tage fürs Schlenzen. */
const RUECK = ['komm', 'steig', 'termine', 'tausch', 'pausen', 'stufen', 'schlenz'], leerRueck = () => Object.fromEntries(RUECK.map(k => [k, {}]));
const rueck = async T => ({ id: hex(await leit(T, 'kennung-rueck', 128)), k: await crypto.subtle.importKey('raw', await leit(T, 'schluessel-rueck', 256), 'AES-GCM', false, ['encrypt', 'decrypt']), recht: hex(await leit(T, 'schreiben-rueck', 256)) });
/* Was von außen kommt, wird streng geprüft: nur bekannte Felder, kurze Texte, Zahlen im Rahmen */
F.rueckSauber = o => {
  const r = leerRueck(), zahl = (v, a, b) => typeof v === 'number' && v >= a && v <= b, zeit = v => zahl(v, 1, F.jetzt() + 864e5) ? v : 0; o = o && typeof o === 'object' ? o : {};
  Object.entries(o.komm || {}).slice(-60).forEach(([id, k]) => { if (!/^[\w-]{1,24}$/.test(id) || !k || !zeit(k.z)) return; if (k.weg) r.komm[id] = { weg: 1, z: k.z }; else if (F.gueltig(k.d || '') && typeof k.t === 'string' && k.t.trim()) r.komm[id] = { d: k.d, t: k.t.trim().slice(0, 240), z: k.z }; });
  Object.entries(o.steig || {}).slice(0, 60).forEach(([k, s]) => { if (!s || !zeit(s.z)) return; if (k === 'lauf') { if (s.weg) r.steig.lauf = { weg: 1, z: s.z }; else if (zahl(s.halt, 0, 30)) r.steig.lauf = { halt: s.halt, z: s.z }; else if (zahl(s.ok, 0, 30)) r.steig.lauf = { ok: s.ok, z: s.z }; } else if (k === 'frei') r.steig.frei = { ja: s.ja === true, z: s.z }; else if (/^[a-z0-9_]{1,16}$/.test(k) && zahl(s.von, 0, 400) && zahl(s.auf, 0, 400) && s.auf <= s.von * 1.11 + 2 && F.gueltig(s.d || '')) r.steig[k] = { von: s.von, auf: s.auf, ja: s.ja === true, d: s.d, z: s.z }; });
  const tag = d => typeof d === 'string' && F.gueltig(d), ID = { test: i => /^[a-zA-Z0-9][\w-]{0,23}$/.test(i) }, TEIL = ['an', 'tage', 'woche'], je = (k, max, f) => Object.entries(o[k] || {}).sort((a, b) => ((b[1] || {}).z || 0) - ((a[1] || {}).z || 0)).slice(0, max).forEach(([i, x]) => { if (!x || !zeit(x.z) || !(k === 'tausch' || k === 'stufen' ? tag(i) : k === 'schlenz' ? TEIL.includes(i) || tag(i) : ID.test(i))) return; const v = x.weg ? { weg: 1 } : f(x, i); if (v) r[k][i] = { ...v, ...(x.tr ? { tr: 1 } : {}), z: x.z }; });
  je('termine', 80, (t, i) => { if (!F.TERMINE[t.art]) return null; const wt = Array.isArray(t.wt) ? [...new Set(t.wt.filter(n => Number.isInteger(n) && n >= 0 && n < 7))].sort() : [], v = { art: t.art, min: zahl(t.min, 0, 600) ? Math.round(t.min) : F.TERMINE[t.art].min, rpe: zahl(t.rpe, 0, 10) ? t.rpe : F.TERMINE[t.art].rpe }; if (wt.length) v.wt = wt; else if (tag(t.d)) v.d = t.d; else return null; if (/^([01]\d|2[0-3]):[0-5]\d$/.test(t.uhr || '')) v.uhr = t.uhr; if (typeof t.n === 'string' && t.n.trim()) v.n = t.n.trim().slice(0, 40); if (tag(t.von)) v.von = t.von; if (tag(t.bis)) v.bis = t.bis; if (Array.isArray(t.ohne)) v.ohne = t.ohne.filter(tag).slice(-60); return v; });
  je('tausch', 60, t => { if (t.o === 1) return { o: 1 }; if (!F.TYP[t.k] || t.k === 'rennen' || !zahl(t.m, 0, 300)) return null; const x = t.x && typeof t.x === 'object' ? t.x : {}, v = {}; if (Array.isArray(x.r) && x.r.length < 5 && x.r.every(n => zahl(n, 1, 30))) v.r = x.r.map(Math.round); if (['kurz', 'lang'].includes(x.form)) v.form = x.form; ['tempo', 'steig', 'lauf'].forEach(k => { if (zahl(x[k], 1, 120)) v[k] = Math.round(x[k]); }); if (x.test) v.test = 1; if (typeof x.p === 'string' && /^[a-z]{1,12}$/.test(x.p)) v.p = x.p; return { ...(t.o === 2 || t.o === 0 ? { o: t.o } : {}), k: t.k, m: Math.round(t.m), x: t.k === 'ruhe' && t.o === 0 ? { nicht: 1 } : v }; });
  je('pausen', 20, p => F.PAUSEN[p.art] && tag(p.von) && (!p.bis || (tag(p.bis) && p.bis >= p.von)) && (p.bis || F.PAUSEN[p.art].offen) ? { art: p.art, von: p.von, bis: p.bis || '' } : null);
  je('stufen', 30, (q, mo) => F.montag(mo) === mo && F.WSTUFE[q.s] ? { s: q.s } : null);
  je('schlenz', 40, (q, i) => i === 'an' ? { ja: q.ja === true } : i === 'tage' ? (Array.isArray(q.wt) && q.wt.length && q.wt.length < 8 && q.wt.every(n => Number.isInteger(n) && n >= 0 && n < 7) ? { wt: [...new Set(q.wt)].sort() } : null) : i === 'woche' ? (Number.isInteger(q.w) && zahl(q.w, 1, 12) && tag(q.mo) && F.montag(q.mo) === q.mo ? { w: q.w, mo: q.mo } : null) : q.aus ? { aus: 1 } : tag(q.nach) && F.montag(q.nach) === F.montag(i) ? { nach: q.nach } : null);
  return r;
};
/* übernimmt nur diese Teile, alles andere bleibt unberührt. Hat sie danach selbst etwas geändert, gilt das Neuere. */
F.rueckEin = (S, r) => { const nur = o => Object.fromEntries(RUECK.map(k => [k, o[k] || {}])), v = F.verschmelzen(nur(S), nur(r)), m = { ...S, ...nur(v) }, f = m.steig.frei; if (f && f.ja && f.z > (m.profil.laufZ || 0) && m.profil.plan === 'bein') m.profil = { ...m.profil, lauf: true, laufZ: f.z, z: Math.max(m.profil.z || 0, f.z) }; return m; };
F.rueckLesen = async T => { const A = await F.ablage(); if (!A) return null; const r = await rueck(T), p = await A.lesen(r.id); return p ? F.rueckSauber(await F.entpacken(p, r.k)) : null; };
F.rueckSchreiben = async (T, neu) => {
  for (let n = 0; ; n++) try {
    const A = await F.ablage(); if (!A) throw new Error('Kein Speicher verbunden.'); const r = await rueck(T), p = await A.lesen(r.id), alt = p ? F.rueckSauber(await F.entpacken(p, r.k)) : leerRueck(), m = F.verschmelzen(alt, F.rueckSauber(neu)), grenze = F.plus(F.heute(), -30), alt60 = F.jetzt() - 60 * 864e5, raus = (k, f) => Object.keys(m[k]).forEach(i => { if (f(m[k][i], i) || (m[k][i].weg && m[k][i].z < alt60)) delete m[k][i]; });
    raus('komm', x => x.d && x.d < grenze); raus('tausch', (x, d) => d < grenze); raus('stufen', (x, mo) => mo < grenze); raus('schlenz', (x, d) => F.gueltig(d) && d < grenze); raus('termine', x => x.d && x.d < grenze); raus('pausen', x => x.bis && x.bis < F.plus(grenze, -30));
    const g = Object.fromEntries(RUECK.map(k => [k, m[k]])); await A.schreiben(r.id, await F.packen(g, r.k), r.recht); return g;
  } catch (e) { if (!e.nochmal || n > 3) throw e; await new Promise(x => setTimeout(x, 150 + Math.random() * 400)); }
};
/* Kennung, unter der ihr Handy geklingelt wird, wenn der Trainer etwas geändert hat. Nur wer den Code hat, kennt sie. */
F.klingelId = async T => hex(await leit(T, 'klingel', 128));
const rueckWeg = async (A, T) => { try { const r = await rueck(T); await A.loeschen(r.id, r.recht); } catch (e) { /* gab es nie */ } };
/* gibt den zusammengeführten Stand zurück; ändert nichts am Gerät */
let auszugAlt = {};
F.abgleichen = async (S, code) => { for (let n = 0; ; n++) try { return await einmal(S, code); } catch (e) { if (!e.nochmal || n > 3) throw e; await new Promise(r => setTimeout(r, 150 + Math.random() * 500)); } };
const einmal = async (S, code) => {
  const A = await F.ablage(); if (!A) throw new Error('Kein Speicher verbunden.');
  const s = await F.schluessel(code), fern = await A.lesen(s.id); let M = S, alt = null;
  if (fern) { alt = F.heil(await F.entpacken(fern, s.k)); M = { ...F.verschmelzen(S, alt), live: S.live }; }
  if (M.freigabe && M.freigabe.code) try { const r = await F.rueckLesen(M.freigabe.code); if (r) M = F.rueckEin(M, r); } catch (e) { if (e.nochmal) throw e; /* dann diesmal ohne Hinweise */ }
  const neu = F.kern(M); if (!alt || F.kern(alt) !== neu) { const { live, ...r } = M; await A.schreiben(s.id, await F.packen(r, s.k), await F.schreibrecht(code, 'sicherung')); }
  if (M.freigabe && M.freigabe.code) { const t = await F.schluessel(M.freigabe.code), a = F.auszug(M, M.freigabe.notizen), { erstellt, ...inhalt } = a, j = JSON.stringify(ordne(inhalt)); if (auszugAlt[t.id] !== j) { await A.schreiben(t.id, await F.packen(a, t.k), await F.schreibrecht(code, 'trainer')); auszugAlt[t.id] = j; } }
  return M;
};
F.netzLoeschen = async (code, freigabe) => { const A = await F.ablage(); if (!A) return; const s = await F.schluessel(code); await A.loeschen(s.id, await F.schreibrecht(code, 'sicherung')); if (freigabe) { const t = await F.schluessel(freigabe); await A.loeschen(t.id, await F.schreibrecht(code, 'trainer')); await rueckWeg(A, freigabe); } };
F.freigabeLoeschen = async (code, freigabe) => { auszugAlt = {}; const A = await F.ablage(); if (!A || !freigabe) return; const t = await F.schluessel(freigabe); await A.loeschen(t.id, await F.schreibrecht(code, 'trainer')); await rueckWeg(A, freigabe); };
F.vomNetz = async code => { const A = await F.ablage(); if (!A) throw new Error('Kein Speicher verbunden.'); const s = await F.schluessel(code), p = await A.lesen(s.id); if (!p) throw new Error('Zu diesem Code gibt es keine Daten.'); return F.entpacken(p, s.k); };
})();
