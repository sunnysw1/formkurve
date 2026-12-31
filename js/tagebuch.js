/* Tagebuch: was man antippen kann, was Studien dazu zeigen und die eigene Auswertung. Rechnet ohne Oberfläche. */
(() => {
'use strict';
const F = globalThis.F;

/* ---------- Quellen: Name, Kennung, worum es ging. 1 = ganz gelesen, 0 = nur die Kurzfassung ---------- */
const Q = F.QUELLEN = {
  aristotelous: ['Aristotelous 2018', '10.1111/jsr.12662', '12 Männer, Schlaflabor', 0],
  sekiguchi: ['Sekiguchi 2025', '10.1519/JSC.0000000000005225', '8 trainierte Männer', 0],
  armstrong: ['Armstrong 2012', '10.3945/jn.111.142000', '25 junge Frauen', 0],
  clayton: ['Clayton 2015', '10.1249/MSS.0000000000000702', '10 Männer', 0],
  mathew: ['Mathew 2022', '10.1186/s12966-022-01265-5', '590 Jugendliche', 1],
  craven: ['Craven 2021', '10.1186/s40798-020-00297-0', 'Übersicht mit Auswertung', 1],
  saidi: ['Saidi 2024', '10.3390/nu16050609', '42 Rugbyspieler um 16', 0],
  boege: ['Boege 2025', '10.1016/j.sleh.2025.05.003', '34 junge Erwachsene', 1],
  gu: ['Gu 2020', '10.1210/clinem/dgaa354', '20 junge Erwachsene, Schlaflabor', 1],
  iao: ['Iao 2021', '10.1017/S0007114521003597', 'große Umfrage in den USA', 1],
  chung: ['Chung 2020', '10.3390/ijerph17082677', 'Umfrage, 793 junge Erwachsene', 1],
  lunsford: ['Lunsford-Avery 2022', '10.5664/jcsm.9736', '98 Jugendliche, daheim gemessen', 1],
  gardiner: ['Gardiner 2024', '10.1093/sleep/zsae230', '23 Männer, Mengen und Uhrzeiten', 1],
  gardiner0: ['Gardiner 2023', '10.1016/j.smrv.2023.101764', 'Übersicht, 24 Studien', 0],
  bourke: ['Bourke 2027', '10.1016/j.sleep.2026.109289', '1.175 Kinder und Jugendliche', 0],
  bisson: ['Sullivan Bisson 2019', '10.1016/j.sleh.2019.06.003', '59 Erwachsene', 1],
  yao: ['Yao 2021', '10.3389/fpubh.2021.758457', 'Übersicht, 20 Studien', 1],
  hunterN: ['Hunter 2019', '10.3389/fpsyg.2019.00722', '36 Erwachsene in der Stadt', 1],
  anderson: ['Anderson 2024', '10.1177/13591053241262643', '103 Erwachsene, bis zu 70 Tage', 0],
  herbert: ['Herbert 2011', '10.1002/14651858.CD004577.pub3', 'Übersicht, 12 Studien', 0],
  afonso: ['Afonso 2021', '10.3389/fphys.2021.677581', 'Übersicht, 11 Studien', 1],
  dupuy: ['Dupuy 2018', '10.3389/fphys.2018.00403', 'Übersicht, 99 Studien', 1],
  wiewelhove: ['Wiewelhove 2019', '10.3389/fphys.2019.00376', 'Übersicht, 21 Studien', 1],
  skorski: ['Skorski 2020', '10.1123/ijspp.2019-0333', '20 Schwimmer und Triathleten um 17', 1],
  ahokas: ['Ahokas 2023', '10.5114/biolsport.2023.119289', '16 Basketballer, Infrarot', 1],
  ahokasR: ['Ahokas 2025', '10.1186/s40798-025-00910-0', 'Übersicht, 14 Studien', 1],
  mesas: ['Mesas 2023', '10.1136/bjsports-2022-106355', 'Übersicht, 22 Versuche', 0],
  rea: ['Rea 2025', '10.1016/j.sleh.2025.03.003', '99 Jugendliche mit wenig Schlaf', 1],
  gale: ['Gale 2024', '10.1136/bmjsem-2023-001774', '28 Erwachsene', 1],
  leota: ['Leota 2025', '10.1038/s41467-025-58271-x', '14.689 Menschen, 4 Mio. Nächte', 1],
  stutz: ['Stutz 2018', '10.1007/s40279-018-1015-0', 'Übersicht, 23 Studien', 0],
  bartel: ['Bartel 2018', '10.1080/10410236.2017.1422099', '63 Jugendliche von 14 bis 18', 0],
  brosnan: ['Brosnan 2024', '10.1001/jamapediatrics.2024.2914', '79 Jugendliche, mit Kamera', 1],
  hartstein: ['Hartstein 2024', '10.1016/j.sleh.2024.05.001', 'Urteil einer Fachgruppe', 1],
  faust: ['Faust 2020', '10.1038/s41746-020-0250-6', '557 Studierende, 255.736 Nächte', 1],
  sletten: ['Sletten 2023', '10.1016/j.sleh.2023.07.016', 'Urteil einer Fachgruppe', 0],
  haghayegh: ['Haghayegh 2019', '10.1016/j.smrv.2019.04.008', 'Übersicht, 17 Studien', 0],
  whitworth: ['Whitworth-Turner 2017', '10.1080/17461391.2017.1346147', '11 junge Fußballer', 1],
  finucane: ['Finucane 2021', '10.1186/s13063-021-05831-3', 'Online-Versuch, 991 Menschen', 1],
  laborde: ['Laborde 2019', '10.3390/jcm8020193', '64 junge Erwachsene', 1],
  you: ['You 2021', '10.3390/ijerph182312478', '59 junge Erwachsene, EKG', 1],
  labordeR: ['Laborde 2022', '10.1016/j.neubiorev.2022.104711', 'Übersicht, 223 Studien', 0],
  fincham: ['Fincham 2023', '10.1038/s41598-022-27247-y', 'Übersicht, 12 Versuche', 1],
  ding: ['Ding 2022', '10.1016/j.sleep.2021.12.007', 'Übersicht, 53 Studien', 0],
  yap: ['Yap 2019', '10.1093/sleep/zsz250', '326 junge Erwachsene', 1],
  stults: ['Stults-Kolehmainen 2014', '10.1519/JSC.0000000000000335', '31 Studierende', 0],
  kim: ['Kim 2018', '10.30773/pi.2017.08.17', 'Übersicht, 37 Arbeiten', 0],
  dewald: ['Dewald 2014', '10.1080/15402002.2012.670675', '175 Jugendliche um 15', 1],
  zunhammer: ['Zunhammer 2014', '10.1371/journal.pone.0109490', '150 Studierende', 1],
  mann: ['Mann 2016', '10.1519/JSC.0000000000001055', '101 Footballspieler', 0],
  clancy: ['Clancy 2020', '10.1080/17437199.2019.1700819', 'Übersicht, 55 Arbeiten', 1],
  zhang: ['Zhang 2018', '10.1016/j.sleep.2018.02.012', '11.831 Jugendliche', 0],
  kent: ['Kent de Grey 2018', '10.1037/hea0000628', 'Übersicht, 61 Studien', 0],
  pieh: ['Pieh 2025', '10.1186/s12916-025-03944-z', '111 Studierende', 1],
  renteria: ['Rentería 2023', '10.1177/19417381231183709', '14 Sportlerinnen, Corona', 1],
  hunterK: ['Hunter 2023', '10.2196/41050', 'Uhrwerte bei Grippe', 1],
  abboud: ['Abboud 2022', '10.3390/nu14051076', 'Übersicht', 1],
  schuster: ['Schuster 2025', '10.2147/NSS.S524348', '155 Menschen mit schlechtem Schlaf', 1],
  gallagher: ['Gallagher 2024', '10.3390/nu16020251', '16 trainierte Männer, mit Zink', 1],
  dai: ['Dai 2020', '10.1093/nutrit/nuaa103', 'Übersicht, 20 Studien', 0],
  shimizu: ['Shimizu 2024', '10.3164/jcbn.24-36', 'Übersicht', 1],
  grosicki: ['Grosicki 2026', '10.1371/journal.pdig.0001284', '20.968 Menschen, 5 Mio. Tage', 1],
  gardinerA: ['Gardiner 2025', '10.1016/j.smrv.2024.102030', 'Übersicht, 27 Studien', 0],
  chan: ['Chan 2013', '10.1111/acer.12141', '24 Menschen von 18 bis 21, Schlaflabor', 1],
  parr: ['Parr 2014', '10.1371/journal.pone.0088384', '8 aktive Männer', 1],
  alves: ['Alves Ferreira 2026', '10.3390/healthcare14223896', 'Übersicht zu Stresswerten von Uhren', 0]
};

/* ---------- Die Auswahl. st: was Studien zeigen, je Messwert [Richtung, Stärke]
   Richtung 1 = besser, -1 = schlechter, 0 = kein Effekt, 'x' = uneinheitlich. Stärke 2 = gut belegt, 1 = erste Hinweise.
   h = kurzer Hinweis zur Auswahl, abend = wirkt erst nach dem Abend, privat = sieht der Trainer nie ---------- */
F.GRUPPEN = [['essen', 'Essen und Trinken'], ['bewegung', 'Bewegung und Erholung'], ['abend', 'Abend und Schlaf'], ['alltag', 'Alltag'], ['supp', 'Supplemente'], ['eigen', 'Eigene Punkte']];
const P = [
  ['essen', 'Genug getrunken', { st: { schlaf: [0, 1], erholung: [0, 1] }, q: ['aristotelous', 'sekiguchi', 'armstrong'],
    t: 'Zu wenig trinken änderte in zwei kleinen Versuchen weder Schlaf noch HFV. Junge Frauen machte es aber müde und schlecht gelaunt, und sie bekamen Kopfweh.' }],
  ['essen', 'Frühstück gegessen', { st: {}, q: ['clayton', 'mathew'],
    t: 'Ohne Frühstück war die Leistung am Abend in einem kleinen Versuch 4,5 Prozent schwächer. Jugendliche lassen es nach schlechten oder kurzen Nächten öfter aus. Ob es umgekehrt auf den Schlaf wirkt, ist offen.' }],
  ['essen', 'Rund ums Training gegessen', { st: { schlaf: [1, 1], erholung: [1, 2] }, q: ['craven', 'saidi'],
    t: 'Kohlenhydrate nach dem Training füllen die Speicher im Muskel schneller auf. Junge Rugbyspieler, die insgesamt zu wenig aßen, schliefen schlechter.' }],
  ['essen', 'Viel Obst und Gemüse', { st: { schlaf: [1, 1] }, q: ['boege'],
    t: 'Nach Tagen mit viel Obst und Gemüse schliefen 34 Erwachsene etwas ruhiger. Das ist ein schwacher Hinweis, kein Beweis.' }],
  ['essen', 'Koffein am Nachmittag', { h: 'Auch Cola, Eistee und Energydrinks', st: { schlaf: [-1, 2] }, q: ['lunsford', 'gardiner', 'gardiner0'],
    t: 'Bei Jugendlichen dauerte das Einschlafen mit Koffein am Nachmittag oder Abend rund 17 Minuten länger. Die Menge zählt: Eine Tasse Kaffee störte in einem Versuch nicht messbar, vier Tassen noch acht Stunden später.' }],

  ['bewegung', 'Spaziergang', { st: { schlaf: [1, 1] }, q: ['bourke', 'bisson'],
    t: 'An Tagen mit mehr Bewegung schliefen Kinder und Jugendliche früher ein und länger. Ein Gehprogramm verbesserte den Schlaf von Erwachsenen in einem Versuch aber nicht.' }],
  ['bewegung', 'Viel Zeit draußen', { st: { schlaf: [1, 1], stress: [1, 1] }, q: ['yao', 'hunterN', 'anderson'],
    t: 'Zeit in der Natur hebt die Stimmung. Das Stresshormon Cortisol sank in einem kleinen Versuch nach 20 bis 30 Minuten am schnellsten. Morgensonne hing mit besserem Schlaf zusammen.' }],
  ['bewegung', 'Gedehnt oder mobilisiert', { st: { erholung: [0, 2] }, q: ['herbert', 'afonso'],
    t: 'Dehnen hilft fast nicht gegen Muskelkater, und die Kraft kommt dadurch nicht schneller zurück. Für die Beweglichkeit ist es trotzdem gut.' }],
  ['bewegung', 'Massage oder Faszienrolle', { st: { erholung: [1, 2] }, q: ['dupuy', 'wiewelhove'],
    t: 'Massage half von allen Methoden am besten gegen Muskelkater und Müdigkeit. Rollen hilft nur ein wenig: rund 6 Prozent weniger Muskelschmerz.' }],
  ['bewegung', 'Sauna', { st: { erholung: ['x', 1], stress: [-1, 1] }, q: ['skorski', 'ahokas', 'ahokasR'],
    t: 'Nach hartem Training und Sauna waren junge Schwimmer am nächsten Morgen langsamer und gestresster. Andere Versuche fanden weniger Muskelkater und keinen Nachteil für die HFV. Am Tag vor einem Spiel lieber weglassen.' }],
  ['bewegung', 'Mittagsschlaf', { st: { schlaf: [-1, 1], erholung: [1, 2] }, q: ['mesas', 'rea'],
    t: '30 bis 60 Minuten am frühen Nachmittag machten Sportler in 22 Versuchen wacher und leistungsfähiger. Bei Jugendlichen, die wenig schlafen, war die nächste Nacht danach aber 27 Minuten kürzer.' }],
  ['bewegung', 'Lange gesessen', { st: { schlaf: [-1, 1] }, q: ['gale'],
    t: 'Wer abends jede halbe Stunde für drei Minuten aufstand und sich bewegte, schlief in einem Versuch 28 Minuten länger.' }],
  ['bewegung', 'Nach 20 Uhr trainiert', { abend: 1, st: { schlaf: [-1, 2], erholung: [-1, 2] }, q: ['leota', 'stutz'],
    t: 'Endete sehr hartes Training zwei Stunden vor dem Schlafen, schliefen Menschen 36 Minuten später ein und 22 Minuten kürzer als nach lockerem. Die HFV war 14 Prozent niedriger. Vier Stunden Abstand reichen, und locker geht auch später.' }],

  ['abend', 'Lange am Handy vor dem Schlafen', { k: 'Lange am Handy', abend: 1, st: { schlaf: [-1, 2] }, q: ['bartel', 'brosnan', 'hartstein'],
    t: '63 Jugendliche legten das Handy eine Woche lang eine Stunde vor dem Schlafen weg und schliefen nach eigener Angabe 21 Minuten länger. Am meisten stört es im Bett, vor allem beim Spielen.' }],
  ['abend', 'Kurz vor dem Schlafen gegessen', { abend: 1, st: { schlaf: ['x', 1] }, q: ['gu', 'iao', 'chung'],
    t: 'Abendessen eine Stunde vor dem Schlafen änderte den Schlaf im Labor nicht. In Umfragen wachen Menschen danach öfter auf, schlafen aber nicht kürzer. Nach spätem Training also trotzdem essen.' }],
  ['abend', 'Alkohol getrunken', { k: 'Alkohol', privat: 1, abend: 1, st: { schlaf: [-1, 2], erholung: [-1, 2] }, q: ['grosicki', 'gardinerA', 'chan', 'parr'],
    t: 'Je mehr Alkohol, desto höher ist nachts der Ruhepuls und desto niedriger die HFV, bei Jüngeren am stärksten. 18- bis 21-Jährige lagen danach in der zweiten Nachthälfte 13 Minuten länger wach. Viel Alkohol nach dem Training bremst auch den Muskelaufbau.' }],
  ['abend', 'Gleiche Schlafenszeit', { h: 'Höchstens 30 Minuten Unterschied', abend: 1, st: { schlaf: [1, 1], erholung: [1, 2] }, q: ['faust', 'sletten'],
    t: 'Wer später als gewohnt ins Bett ging, hatte in der Nacht und am nächsten Tag einen höheren Ruhepuls, bei ein bis zwei Stunden rund einen Schlag. Am Wochenende Schlaf nachholen ist trotzdem in Ordnung.' }],
  ['abend', 'Abends warm geduscht oder gebadet', { k: 'Warm geduscht oder gebadet', abend: 1, st: { schlaf: [1, 2] }, q: ['haghayegh', 'whitworth'],
    t: 'Zehn Minuten warmes Wasser ein bis zwei Stunden vor dem Schlafen hilft beim Einschlafen. Junge Fußballer schliefen nach einer warmen Dusche 7 Minuten schneller ein.' }],
  ['abend', 'Vor dem Schlafen gelesen', { k: 'Gelesen', abend: 1, st: { schlaf: [1, 1] }, q: ['finucane'],
    t: 'In einem Online-Versuch schliefen mit Buch 42 von 100 Menschen besser, ohne Buch 28 von 100. Das ist ihre eigene Einschätzung, gemessen wurde nicht.' }],
  ['abend', 'Atemübung oder Entspannung', { abend: 1, st: { schlaf: [1, 1], erholung: [1, 2], stress: [1, 2] }, q: ['laborde', 'you', 'labordeR', 'fincham'],
    t: '15 Minuten langsam atmen am Abend brachte nach 30 Tagen besseren Schlaf und eine höhere HFV in der Nacht als Zeit am Handy. Zwölf Versuche zeigen etwas weniger Stress. Solange man so atmet, steigt die HFV, nach 5 Minuten so gut wie nach 20.' }],
  ['abend', 'Woanders geschlafen', { abend: 1, st: { schlaf: [-1, 2] }, q: ['ding'],
    t: 'In der ersten Nacht an einem fremden Ort schläft man kürzer und unruhiger. Ab der zweiten Nacht ist es fast wie sonst.' }],

  ['alltag', 'Stressiger Tag in Schule oder Verein', { k: 'Stressiger Tag', st: { schlaf: [-1, 2], erholung: [-1, 2], stress: [-1, 1] }, q: ['yap', 'stults', 'kim', 'alves'],
    t: 'Nach stressigen Abenden war der Schlaf ein paar Minuten kürzer, und nach kurzen Nächten war der nächste Tag stressiger. Mit viel Stress im Leben kommt die Kraft nach hartem Training langsamer zurück. Die Uhr bemerkt gefühlten Stress nur schwach.' }],
  ['alltag', 'Prüfung oder Test', { st: { schlaf: [-1, 1], erholung: [-1, 1], stress: [-1, 1] }, q: ['dewald', 'zunhammer', 'mann'],
    t: 'In der Prüfungswoche schliefen Jugendliche etwas unruhiger, aber gleich lang. Footballspieler fielen in solchen Wochen fast doppelt so oft verletzt aus.' }],
  ['alltag', 'Streit oder Ärger', { privat: 1, st: { schlaf: [-1, 2] }, q: ['clancy', 'zhang'],
    t: 'Wer viel grübelt, schläft schlechter und kürzer und braucht länger zum Einschlafen. Was zuerst da war, können die Studien nicht sagen.' }],
  ['alltag', 'Zeit mit Freunden oder Familie', { st: { schlaf: [1, 1] }, q: ['kent'],
    t: 'Wer sich gut unterstützt fühlt, schläft etwas besser. Das zeigen 61 Studien, der Zusammenhang ist aber klein.' }],
  ['alltag', 'Auszeit ohne Handy', { st: { schlaf: [1, 1], stress: [1, 1] }, q: ['pieh'],
    t: 'Drei Wochen mit höchstens zwei Stunden Handy am Tag brachten Studierenden weniger Stress und besseren Schlaf. Danach verschwand der Effekt wieder.' }],
  ['alltag', 'Krank oder angeschlagen', { h: 'Trag es auch beim Check-in ein', st: { schlaf: [-1, 1], erholung: [-1, 2] }, q: ['renteria', 'hunterK'],
    t: 'Schon am Tag vor dem positiven Test war bei Sportlerinnen der Ruhepuls höher und die HFV niedriger. Bei Grippe schläft man länger, aber schlechter.' }],

  ['supp', 'Vitamin D', { st: { schlaf: [1, 1] }, q: ['abboud'],
    t: 'Eine Übersicht sieht etwas bessere Schlafqualität, aber nur aus wenigen kleinen Studien. Ob dir Vitamin D fehlt, zeigt nur ein Bluttest.' }],
  ['supp', 'Magnesium', { st: { schlaf: ['x', 1] }, q: ['schuster', 'gallagher'],
    t: 'Menschen mit schlechtem Schlaf half es ein wenig. Trainierten Männern brachte eine Mischung mit Zink nichts.' }],
  ['supp', 'Omega-3', { st: { schlaf: [0, 1] }, q: ['dai', 'shimizu'],
    t: 'Bei Erwachsenen und gesunden Kindern zeigte sich fast kein Effekt auf den Schlaf.' }]
];
F.PUNKTE = P.map(([g, n, o]) => ({ g, n, ...o }));
const nach = F.PUNKT = Object.fromEntries(F.PUNKTE.map(p => [p.n, p]));
F.kurz = n => (nach[n] && nach[n].k) || n;
F.GEW = F.PUNKTE.filter(p => p.g !== 'supp').map(p => p.n); F.SUPP = F.PUNKTE.filter(p => p.g === 'supp').map(p => p.n);
F.STUDIENSTAND = 'Dezember 2026';

/* ---------- Auswahl im Profil ---------- */
F.GEWV = 3;
/* Punkte aus der ersten Fassung: Bei ihnen zählen auch die alten Einträge */
const ALT = ['Genug getrunken', 'Rund ums Training gegessen', 'Gedehnt oder mobilisiert', 'Koffein am Nachmittag', 'Lange am Handy vor dem Schlafen'];
/* bringt eine ältere Auswahl auf den neuen Stand. Neue Punkte zählen erst ab jetzt: Vorher wurde nicht danach gefragt. */
F.auswahlHeilen = (e, war) => {
  e.gewab = e.gewab && typeof e.gewab === 'object' && !Array.isArray(e.gewab) ? e.gewab : {}; if (war === F.GEWV) return e;
  const weg = ['Viel Gemüse gegessen', 'Süßes oder Fast Food', 'Spät gegessen (nach 20 Uhr)', 'Sauna oder warmes Bad'], da = e.gew.filter(n => !weg.includes(n)), eigene = da.filter(n => !nach[n]), t = F.jetzt();
  F.GEW.forEach(n => { if (!da.includes(n) || !ALT.includes(n)) e.gewab[n] = t; });
  e.gew = [...F.GEW, ...eigene]; e.gewv = F.GEWV; return e;
};
/* Punkt zeigen oder ausblenden. Kommt er nach einer Pause zurück, zählen erst die Einträge danach. */
F.punktSetzen = (S, n, an) => {
  const e = S.einst, g = nach[n] && nach[n].g === 'supp' || !nach[n] && e.supp.includes(n) ? 'supp' : 'gew', t = F.jetzt(), fest = g === 'supp' ? F.SUPP : F.GEW, aus = e.gewaus = { ...(e.gewaus || {}) }, ab = e.gewab = { ...e.gewab };
  if (!an) { if (!e[g].includes(n)) return; aus[n] = [t, ab[n] || 0]; e[g] = e[g].filter(x => x !== n); }
  else if (!e[g].includes(n)) { const a = aus[n], seit = a && !Object.values(S.tage).some(x => (x.frag || 0) > a[0] || (x.fragA || 0) > a[0]) ? a[1] : t; if (seit) ab[n] = seit; else delete ab[n]; delete aus[n]; const L = [...e[g], n]; e[g] = [...fest.filter(x => L.includes(x)), ...L.filter(x => !fest.includes(x))]; }
  e.z = t;
};
/* alle Punkte einer Gruppe, die gerade zur Auswahl stehen */
F.punkteIn = (S, g) => g === 'supp' ? S.einst.supp : S.einst.gew.filter(n => (nach[n] ? nach[n].g : 'eigen') === g);

/* ---------- Was an einem Tag zutraf: 1 ja, 0 nein, null unbekannt ---------- */
/* übliche Einschlafzeit aus den vier Wochen davor, in Minuten ab Mitternacht */
const mitte = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2 : null; };
F.gleicheZeit = (S, d) => {
  const m = S.tage[F.plus(d, 1)]; if (!m) return null; if (m.gl === 0 || m.gl === 1) return m.gl; if (typeof m.ein !== 'number') return null;
  const a = []; for (let i = 0; i < 28; i++) { const t = S.tage[F.plus(d, -i)]; if (t && typeof t.ein === 'number') a.push(t.ein); }
  return a.length < 7 ? null : Math.abs(m.ein - mitte(a)) <= 30 ? 1 : 0;
};
/* aus Aktivitäten mit echter Uhrzeit: endete eine nach 20 Uhr? */
const spaetEnde = e => { if (!e.start || !e.min || e.quelle === 'hand') return null; const x = new Date(e.start), m = x.getHours() * 60 + x.getMinutes() + e.min; return m > 1200 ? 1 : 0; };
F.spaet = (S, d) => { const L = F.einheitenAm(S, d).map(spaetEnde).filter(x => x !== null); return L.length ? Math.max(...L) : null; };
/* was die App schon weiß, wenn das Tagebuch aufgeht */
F.vorgewaehlt = (S, d) => {
  const t = S.tage[d] || {}, o = []; if (F.einheitenAm(S, d).some(e => e.art === 'gehen')) o.push('Spaziergang'); if (F.spaet(S, d) === 1) o.push('Nach 20 Uhr trainiert'); if ((t.warn || []).includes('krank')) o.push('Krank oder angeschlagen');
  return o.filter(n => S.einst.gew.includes(n));
};
/* wann zuletzt nach den Punkten gefragt wurde. Ältere Einträge zählen nur, wenn wirklich etwas angetippt oder geschrieben wurde. */
const gefragt = F.gefragt = t => t.frag || (t.buch && ((t.gew || []).length || (t.supp || []).length || t.notiz) ? t.buch : 0);
F.tat = (S, d, n) => {
  if (n === 'Gleiche Schlafenszeit') { const m = F.gleicheZeit(S, d); if (m !== null) return m; }
  const t = S.tage[d], p = nach[n]; if (!t) return null; if ((t.gew || []).includes(n) || (t.supp || []).includes(n)) return 1;
  const z = Math.max(gefragt(t), p && p.g === 'abend' ? t.fragA || 0 : 0); return z && z >= (S.einst.gewab[n] || 0) ? 0 : null;
};
/* misst die Uhr die Einschlafzeit, braucht es dafür kein Häkchen */
F.misstEinschlafen = S => { let n = 0; const h = F.heute(); for (let i = 0; i < 28; i++) { const t = S.tage[F.plus(h, -i)]; if (t && (typeof t.ein === 'number' || t.gl === 0 || t.gl === 1)) n++; } return n >= 8; };
/* wurde der Abend dieses Tages schon abgefragt? */
F.abendDa = (S, d) => { const t = S.tage[d] || {}; return !!(gefragt(t) || t.fragA); };
F.krankTag = (S, d) => { const a = S.tage[d] || {}, b = S.tage[F.plus(d, 1)] || {}; return (a.gew || []).includes('Krank oder angeschlagen') || (a.warn || []).includes('krank') || (b.warn || []).includes('krank'); };

/* ---------- Statistik ---------- */
const lnG = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -5.395239384953e-6]; let y = x, s = 1.000000000190015; const t = x + 5.5 - (x + .5) * Math.log(x + 5.5); c.forEach(k => { s += k / ++y; }); return -t + Math.log(2.5066282746310005 * s / x); };
const kette = (a, b, x) => { let c = 1, d = 1 - (a + b) * x / (a + 1); d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); let h = d; for (let m = 1; m <= 300; m++) { const q = f => { d = 1 + f * d; d = 1 / (Math.abs(d) < 1e-30 ? 1e-30 : d); c = 1 + f / c; if (Math.abs(c) < 1e-30) c = 1e-30; h *= d * c; return d * c; }; q(m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m))); if (Math.abs(q(-(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))) - 1) < 3e-12) break; } return h; };
const beta = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const v = Math.exp(lnG(a + b) - lnG(a) - lnG(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? v * kette(a, b, x) / a : 1 - v * kette(b, a, 1 - x) / b; };
/* zweiseitige Wahrscheinlichkeit der t-Verteilung und der zugehörige Grenzwert */
F.tWahr = (t, df) => beta(df / 2, .5, df / (df + t * t));
F.tGrenze = (p, df) => { let a = 0, b = 100; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (F.tWahr(m, df) > p) a = m; else b = m; } return (a + b) / 2; };
/* kleinste Quadrate; gibt den Wert der zweiten Spalte mit Standardfehler zurück */
const regression = (X, y) => {
  const n = y.length, k = X[0].length, A = Array.from({ length: k }, (_, i) => [...Array.from({ length: k }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0)), ...Array.from({ length: k }, (_, j) => +(i === j))]);
  for (let i = 0; i < k; i++) { let p = i; for (let j = i + 1; j < k; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; const v = A[i][i]; if (Math.abs(v) < 1e-9) return null; A[i] = A[i].map(x => x / v); for (let j = 0; j < k; j++) if (j !== i) { const f = A[j][i]; if (f) A[j] = A[j].map((x, q) => x - f * A[i][q]); } }
  const inv = A.map(r => r.slice(k)), Xy = Array.from({ length: k }, (_, i) => X.reduce((s, r, q) => s + r[i] * y[q], 0)), b = inv.map(r => r.reduce((s, x, i) => s + x * Xy[i], 0)), df = n - k, s2 = X.reduce((s, r, q) => s + (y[q] - r.reduce((a, x, i) => a + x * b[i], 0)) ** 2, 0) / df;
  return { b: b[1], se: Math.sqrt(s2 * inv[1][1]), df };
};
const norm = a => { const m = F.mittel(a), s = F.streu(a) || 1; return a.map(x => (x - m) / s); };

/* ---------- Die drei Messwerte ---------- */
F.MESS = [['schlaf', 'Schlaf'], ['erholung', 'Erholung'], ['stress', 'Stress']];
const TEILE = [['hfv', 1], ['rp', -1], ['bb', 1]];
/* Reihen über den Zeitraum: Schlafpunkte (sonst Schlafdauer), Erholung aus HFV, Ruhepuls und Body Battery, Stress */
const reihen = (S, von, bis) => {
  const T = []; for (let d = von; d <= bis; d = F.plus(d, 1)) T.push(d); const w = k => T.map(d => F.wert(S, k, d)), sp = w('sp'), sd = w('schlaf'), da = a => a.filter(x => x !== null).length, art = da(sp) >= da(sd) * .6 ? 'sp' : 'schlaf';
  const teile = TEILE.map(([k, r]) => { const a = w(k), v = a.filter(x => x !== null); if (v.length < 10) return null; const m = F.mittel(v), s = F.streu(v); return s ? { k, r, roh: a, z: a.map(x => x === null ? null : r * (x - m) / s) } : null; }).filter(Boolean);
  const er = T.map((_, i) => { const v = teile.map(t => t.z[i]).filter(x => x !== null); return v.length && v.length >= teile.length / 2 ? F.mittel(v) : null; });
  return { T, art, schlaf: art === 'sp' ? sp : sd, erholung: er, stress: w('stress'), teile };
};

/* ---------- Auswertung ----------
   Verglichen werden Tage mit und ohne Eintrag. Herausgerechnet: Training, Wochenende, der Wert vom Tag davor und der Verlauf über die Wochen.
   Kranke Tage zählen nur beim Punkt „Krank“. Weil viele Vergleiche auf einmal laufen, gilt als klar nur, was die Korrektur nach Benjamini und Hochberg übersteht.
   Was Studien erwarten lassen, bekommt dabei mehr Gewicht, alles andere weniger. Erste Hinweise dürfen Zufall sein, sie heißen auch so.
   stand: klar, hinweis, nichts (genug Tage, kein Unterschied zu sehen), offen (zu wenige Tage) */
F.EINFLUSS = { tage: 120, je: 5, klar: 7, gesamt: 14, q: .05, passt: .03, sonst: .005, breit: .6, eng: .5 };
const rechne = (S, bis) => {
  const E = F.EINFLUSS, von = F.plus(bis, -E.tage), R = reihen(S, von, bis), n = R.T.length, last = norm(R.T.map(d => F.tagLast(S, d) || 0)), krank = R.T.map(d => F.krankTag(S, d)), punkte = {}, tests = [];
  const schaetze = (X, wert, ab) => { /* X: 1, 0 oder null je Tag. ab: 0 = Wert vom selben Tag, 1 = vom Tag danach */
    const Z = []; for (let i = 0; i + ab < n; i++) { if (X[i] === null || wert[i + ab] === null) continue; const vor = i + ab ? wert[i + ab - 1] : null, wt = F.wt(R.T[i]); Z.push({ x: X[i], y: wert[i + ab], v: vor, l: last[i], w: ab ? +(wt === 4 || wt === 5) : +(wt > 4), t: i / n * 2 - 1 }); }
    const m = Z.filter(z => z.x).length, o = Z.length - m; if (m < E.je || o < E.je || Z.length < E.gesamt) return { m, o };
    const vm = F.mittel(Z.map(z => z.v).filter(v => v !== null)) || 0, spalten = [() => 1, z => z.x, z => z.l, z => z.w, z => (z.v === null ? vm : z.v) - vm, z => z.t, z => z.t * z.t].filter((f, i) => i < 2 || new Set(Z.map(f)).size > 1);
    const r = regression(Z.map(z => spalten.map(f => f(z))), Z.map(z => z.y)); if (!r || !(r.se > 0) || r.df < 6) return { m, o };
    return { m, o, d: r.b, se: r.se, df: r.df, p: F.tWahr(r.b / r.se, r.df), s: F.streu(Z.map(z => z.y)), ohne: F.mittel(Z.filter(z => !z.x).map(z => z.y)) };
  };
  [...S.einst.gew, ...S.einst.supp].forEach(name => {
    const p = nach[name] || {}, X = R.T.map((d, i) => krank[i] && name !== 'Krank oder angeschlagen' ? null : F.tat(S, d, name)), o = punkte[name] = { name, ja: X.filter(x => x === 1).length, nein: X.filter(x => x === 0).length, w: {} };
    F.MESS.forEach(([k]) => {
      const ab = k === 'stress' && !p.abend ? 0 : 1, r = o.w[k] = schaetze(X, R[k], ab), st = (p.st || {})[k] || []; r.stand = 'offen'; if (r.p === undefined) return;
      r.gut = (r.d > 0) === (k !== 'stress'); r.passt = Math.abs(st[0]) === 1 ? (st[0] > 0) === r.gut : null; r.g = Math.abs(st[0]) === 1 ? st[1] === 2 ? 3 : 2 : .5; tests.push(r);
      if (k === 'erholung') r.teile = R.teile.map(t => ({ k: t.k, ...schaetze(X, t.roh, ab) })).filter(t => t.p !== undefined);
    });
  });
  const gm = F.mittel(tests.map(r => r.g)) || 1, L = tests.map(r => [Math.min(1, r.p * gm / r.g), r]).sort((a, b) => a[0] - b[0]); let q = 1; for (let i = L.length - 1; i >= 0; i--) { q = Math.min(q, L[i][0] * L.length / (i + 1)); L[i][1].q = q; }
  tests.forEach(r => { const h = r.se * F.tGrenze(.1, r.df); r.max = Math.abs(r.d) + h; r.stand = r.q <= E.q && Math.min(r.m, r.o) >= E.klar ? 'klar' : r.p <= (r.passt ? E.passt : E.sonst) ? 'hinweis' : h <= E.breit * r.s ? 'nichts' : 'offen'; r.fest = r.max <= E.eng * r.s; });
  const tage = R.T.filter(d => { const t = S.tage[d]; return t && gefragt(t); }).length, rang = r => r.stand === 'klar' ? 0 : 1;
  return { punkte, art: R.art, tests: tests.length, tage, von, bis, funde: Object.values(punkte).flatMap(o => F.MESS.filter(([k]) => ['klar', 'hinweis'].includes(o.w[k].stand)).map(([k, n]) => ({ name: o.name, k, n, r: o.w[k] }))).sort((a, b) => rang(a.r) - rang(b.r) || a.r.p - b.r.p) };
};
/* rechnet nur neu, wenn sich etwas geändert hat */
const merk = new WeakMap();
F.einfluss = (S, bis = F.heute()) => {
  let z = 0, n = 0; [S.tage, S.einheiten].forEach(o => Object.values(o).forEach(x => { n++; if (x.z > z) z = x.z; })); const k = [bis, n, z, S.einst.gew.length, S.einst.supp.length, S.einst.z].join('|'), a = merk.get(S); if (a && a.k === k) return a.w; const w = rechne(S, bis); merk.set(S, { k, w }); return w;
};
/* treten zwei Punkte fast immer zusammen auf, lässt sich der Grund nicht trennen */
F.zusammen = (S, a, b, bis = F.heute()) => { let n = 0, sa = 0, sb = 0, ab = 0; for (let i = 0; i <= F.EINFLUSS.tage; i++) { const d = F.plus(bis, -i), x = F.tat(S, d, a), y = F.tat(S, d, b); if (x === null || y === null) continue; n++; sa += x; sb += y; ab += x * y; } const v = Math.sqrt(sa * (n - sa) * sb * (n - sb)); return v ? (n * ab - sa * sb) / v : 0; };
})();
