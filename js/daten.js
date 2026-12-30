/* Übungen, Kraftpläne und Bildmaße. Erzeugt von bau_daten.py aus den Trainingsplänen. */
(() => {
const F = globalThis.F = globalThis.F || {};
F.KRAFT = {
 "bein": {
  "haupt": {
   "min": "50–55",
   "reserve": "3–4",
   "warm": {
    "min": 6,
    "schritte": [
     {
      "n": "2 Min.",
      "t": "locker Rad",
      "h": "Mittelfuß auf dem Pedal",
      "k": ""
     },
     {
      "n": "5×",
      "t": "90/90-Hüftwechsel",
      "h": "je Seite",
      "k": "n90"
     },
     {
      "n": "8×",
      "t": "Glute Bridges",
      "h": "",
      "k": "bridge"
     },
     {
      "n": "6×",
      "t": "Hüftbeugen",
      "h": "",
      "k": "hinge"
     },
     {
      "n": "5×",
      "t": "leichte Box Squats",
      "h": "",
      "k": "boxsquat"
     }
    ],
    "immer": "Flache Füße, Fersen fest am Boden. Ab Schmerz 3 von 10 beendest du die Übung und nimmst eine Alternative (Knopf „Zwickt?“)."
   },
   "ueb": [
    {
     "k": "goblet",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "12 kg",
     "zus": "",
     "tempo": "1-0-2-0",
     "tut": "60 s",
     "pause": 90,
     "tipp": "Tiefe leistenfreundlich, Fersen fest, Box leise antippen.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "rdl",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "2×6 kg",
     "zus": "je Hantel",
     "tempo": "1-0-2-0",
     "tut": "60 s",
     "pause": 90,
     "tipp": "Hüfte weit zurück, Hanteln dicht am Bein.",
     "vorsicht": "",
     "kg": true,
     "einheit": "je Hantel",
     "bein": true
    },
    {
     "k": "thrust",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "50 kg",
     "zus": "Richtwert",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 90,
     "tipp": "Füße flach, oben 1 s fest anspannen.",
     "vorsicht": "EGYM belegt? Dann Bodenbrücke ohne Last, nur bei schmerzfreiem Fußdruck.",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "row1",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "15 kg",
     "zus": "je Arm",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Oberkörper bleibt ruhig, nicht verdrehen.",
     "vorsicht": "",
     "kg": true,
     "einheit": "je Arm",
     "bein": false
    },
    {
     "k": "curl",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "30 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Knie auf die Drehachse, langsam ablassen.",
     "vorsicht": "Bei Zwicken in der Leiste weglassen.",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "chop",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "10,5 kg",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Oben lang in die Dehnung, dann mit leichtem Eindrehen nach unten.",
     "vorsicht": "Hinteres Gesäß leicht anspannen, kein Hohlkreuz. Kein Druck auf Spann oder Schienbein, sonst sitzend oder stehend.",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "dips",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Nicht nach hinten ausweichen – Hüfte bleibt vorne in einer geraden Linie.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "crunch",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Nur die Schulterblätter lösen sich, der untere Rücken bleibt liegen.",
     "vorsicht": "Füße flach, nicht am Kopf ziehen. Bei Zwicken in der Leiste weglassen.",
     "kg": false,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": []
  },
  "aktiv": {
   "min": "15",
   "reserve": "5+",
   "warm": {
    "min": 5,
    "schritte": [
     {
      "n": "2 Min.",
      "t": "locker Rad",
      "h": "Mittelfuß auf dem Pedal",
      "k": ""
     },
     {
      "n": "4×",
      "t": "90/90-Hüftwechsel",
      "h": "je Seite",
      "k": "n90"
     },
     {
      "n": "4×",
      "t": "leichte Box Squats",
      "h": "",
      "k": "boxsquat"
     }
    ],
    "immer": "",
    "danach": {
     "t": "Danach Hüftaktivierung",
     "h": "",
     "schnell": false,
     "schritte": [
      {
       "n": "10×",
       "t": "Wandabduktion",
       "h": "je Seite",
       "k": "wall"
      },
      {
       "n": "10×",
       "t": "Clamshells",
       "h": "je Seite",
       "k": "clam"
      }
     ]
    }
   },
   "ueb": [
    {
     "k": "boxsquat",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 30,
     "tipp": "Leistenfreundliche Tiefe, Fersen fest.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "bridge",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 30,
     "tipp": "Füße flach, Becken gerade nach oben heben.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "bug",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": true,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 30,
     "tipp": "Unterer Rücken bleibt am Boden, ruhig weiteratmen.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "open",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": true,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 0,
     "tipp": "Oberkörper öffnen, Knie bleiben zusammen, 1 s halten.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": [
    {
     "t": "Das Ziel heute",
     "x": "Du gehst frischer raus, als du reingekommen bist. Nichts darf schwer werden, keine Extrasätze."
    },
    {
     "t": "Wann du sie weglässt",
     "x": "Bei zwei Spielen oder sehr schweren Beinen lässt du die Einheit weg."
    }
   ]
  },
  "zusatz": {
   "min": "45–50",
   "reserve": "3–4",
   "warm": {
    "min": 6,
    "schritte": [
     {
      "n": "2 Min.",
      "t": "locker Rad",
      "h": "Mittelfuß auf dem Pedal",
      "k": ""
     },
     {
      "n": "5×",
      "t": "90/90-Hüftwechsel",
      "h": "je Seite",
      "k": "n90"
     },
     {
      "n": "6×",
      "t": "Hüftbeugen",
      "h": "",
      "k": "hinge"
     },
     {
      "n": "8×",
      "t": "sehr leichte Wdh. Beinpresse",
      "h": "",
      "k": "press"
     },
     {
      "n": "kurz",
      "t": "B-Stance Glute Bridges und Clamshells",
      "h": "",
      "k": "bridge"
     }
    ],
    "immer": "Flache Füße, Fersen fest am Boden. Ab Schmerz 3 von 10 beendest du die Übung und nimmst eine Alternative (Knopf „Zwickt?“)."
   },
   "ueb": [
    {
     "k": "press",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "40–50 kg",
     "zus": "",
     "tempo": "1-0-2-0",
     "tut": "60 s",
     "pause": 90,
     "tipp": "Fersen fest, kein Vorfußdruck, Becken am Sitz, leistenfreundliche Tiefe.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "slrdl",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "0–4 kg",
     "zus": "1 Hantel gesamt",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 75,
     "tipp": "Hinteres Bein gebeugt. Becken bleibt gerade, nicht aufdrehen.",
     "vorsicht": "Hinterer Fuß flach, kein Vorfußdruck. Nur bei schmerzfreiem, stabilem Stand, sonst beidbeiniger RDL.",
     "kg": true,
     "einheit": "gesamt",
     "bein": true
    },
    {
     "k": "row2",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "30 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Schultern tief, Schulterblätter zusammen, 1 s halten.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "pallof",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "10,5 kg",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Füße fest, Becken und Rippen bleiben ruhig.",
     "vorsicht": "Geht auch sitzend oder kniend.",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "abd",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "20–25 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Ruhig öffnen, außen 1 s halten, kein Schwung.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "cop",
     "s": 2,
     "w": "20 s",
     "seite": true,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "halten",
     "tut": "20 s",
     "pause": 60,
     "tipp": "Oberes Knie sicher auf der Bank, Körper in einer Linie.",
     "vorsicht": "Bei Druck an Knie oder Schienbein: Kissen-Drücken in Rückenlage, 2×20 s, 45 s Pause.",
     "kg": false,
     "einheit": "",
     "bein": true
    },
    {
     "k": "crunch_box",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Waden liegen locker auf der Box. Nur die Schulterblätter lösen sich.",
     "vorsicht": "Bei Zwicken in der Leiste weglassen.",
     "kg": false,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": [
    {
     "t": "Optional heißt optional",
     "x": "Schwere Beine vom Dienstag oder eine harte Hockeywoche? Dann lass die Einheit weg und hol nichts nach."
    }
   ]
  },
  "entlastet": {
   "min": "",
   "reserve": "3–4",
   "warm": null,
   "ueb": [
    {
     "k": "curl",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "30 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Knie auf die Drehachse, langsam ablassen.",
     "vorsicht": "Bei Zwicken in der Leiste weglassen.",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "row2",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "30 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Schultern tief, Schulterblätter zusammen, 1 s halten.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "bug",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": true,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Unterer Rücken bleibt am Boden, ruhig weiteratmen.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": []
  },
  "achtung": [
   "Flache Füße, Fersen fest am Boden, kein Druck auf den Vorfuß.",
   "Leiste: nur so tief, wie es sich gut anfühlt.",
   "Schmerz höchstens 2 von 10, und am nächsten Tag nicht stärker."
  ]
 },
 "schulter": {
  "haupt": {
   "min": "50–55",
   "reserve": "3",
   "warm": {
    "min": 6,
    "schritte": [
     {
      "n": "2 Min.",
      "t": "locker Rad",
      "h": "",
      "k": ""
     },
     {
      "n": "5×",
      "t": "90/90-Hüftwechsel",
      "h": "je Seite",
      "k": "n90"
     },
     {
      "n": "8×",
      "t": "Glute Bridges",
      "h": "",
      "k": "bridge"
     },
     {
      "n": "6×",
      "t": "Hüftbeugen",
      "h": "",
      "k": "hinge"
     },
     {
      "n": "5×",
      "t": "leichte Goblet Box Squats",
      "h": "",
      "k": "goblet"
     }
    ],
    "immer": "",
    "danach": {
     "t": "Danach 2×3 Snap Downs",
     "h": "Volle Bewegungsweite: ganz lang machen, dann explosiv tief in die Hockeyhaltung. 2 s ruhig halten, 60 s Pause.",
     "schnell": true,
     "schritte": [
      {
       "n": "3×",
       "t": "Snap Downs",
       "h": "1. Runde",
       "k": "snap"
      },
      {
       "n": "3×",
       "t": "Snap Downs",
       "h": "2. Runde",
       "k": "snap"
      }
     ]
    }
   },
   "ueb": [
    {
     "k": "goblet",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "16 kg",
     "zus": "",
     "tempo": "X-0-2-0",
     "tut": "60 s",
     "pause": 90,
     "tipp": "Fersen fest, Box leise antippen, explosiv hoch.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "split",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "0 bis 2×6–8 kg",
     "zus": "",
     "tempo": "X-0-1-0",
     "tut": "40 s",
     "pause": 90,
     "tipp": "Vordere Ferse fest, explosiv hoch.",
     "vorsicht": "Mit Handstütze höchstens 1 Hantel.",
     "kg": true,
     "einheit": "je Hantel",
     "bein": true
    },
    {
     "k": "thrust",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "70 kg",
     "zus": "Richtwert",
     "tempo": "X-1-2-0",
     "tut": "80 s",
     "pause": 90,
     "tipp": "Explosiv strecken, oben 1 s halten.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "row1",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "20 kg",
     "zus": "je Arm",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Oberkörper bleibt ruhig, nicht verdrehen.",
     "vorsicht": "",
     "kg": true,
     "einheit": "je Arm",
     "bein": false
    },
    {
     "k": "curl",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "35 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Knie auf die Drehachse, 2 s langsam ablassen.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "chop",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "10,5 kg",
     "zus": "",
     "tempo": "X-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Oben lang in die Dehnung, dann explosiv mit leichtem Eindrehen nach unten. Ruhig zurück.",
     "vorsicht": "Schulter kontrollieren, oben nicht ruckartig ankommen.",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "dips",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Hüfte bleibt in einer geraden Linie.",
     "vorsicht": "Bei Druck auf dem rechten Unterarm früher beenden.",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "crunch_g",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "0–5 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Nur die Schulterblätter lösen sich, der untere Rücken bleibt liegen.",
     "vorsicht": "Rechte Schulter zwickt? Dann ohne Gewicht.",
     "kg": true,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": []
  },
  "aktiv": {
   "min": "15",
   "reserve": "5+",
   "warm": {
    "min": 5,
    "schritte": [
     {
      "n": "2 Min.",
      "t": "locker Rad",
      "h": "",
      "k": ""
     },
     {
      "n": "4×",
      "t": "90/90-Hüftwechsel",
      "h": "je Seite",
      "k": "n90"
     },
     {
      "n": "4×",
      "t": "leichte Box Squats",
      "h": "",
      "k": "boxsquat"
     }
    ],
    "immer": "",
    "danach": {
     "t": "Danach 1 Runde",
     "h": "Jede Landung 2 s ruhig halten.",
     "schnell": true,
     "schritte": [
      {
       "n": "3×",
       "t": "Snap Downs",
       "h": "",
       "k": "snap"
      },
      {
       "n": "2×",
       "t": "Seitstopps",
       "h": "je Seite",
       "k": "stop"
      }
     ]
    }
   },
   "ueb": [
    {
     "k": "boxsquat",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "X-0-1-0",
     "tut": "40 s",
     "pause": 30,
     "tipp": "Zügig hoch, locker bleiben.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "bridge",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "X-0-1-0",
     "tut": "40 s",
     "pause": 30,
     "tipp": "Füße flach, Becken gerade nach oben heben.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "bug",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": true,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 30,
     "tipp": "Unterer Rücken bleibt am Boden, ruhig weiteratmen.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    },
    {
     "k": "open",
     "s": 1,
     "w": "20",
     "seite": false,
     "ges": true,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 0,
     "tipp": "Oberkörper öffnen, Knie bleiben zusammen, 1 s halten.",
     "vorsicht": "",
     "kg": false,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": [
    {
     "t": "Das Ziel heute",
     "x": "Du gehst frischer raus, als du reingekommen bist. Nichts darf schwer werden, keine Extrasätze."
    },
    {
     "t": "Wann du sie weglässt",
     "x": "Bei zwei Spielen oder sehr schweren Beinen lässt du die Einheit weg."
    }
   ]
  },
  "zusatz": {
   "min": "45–50",
   "reserve": "3",
   "warm": {
    "min": 6,
    "schritte": [
     {
      "n": "2 Min.",
      "t": "locker Rad",
      "h": "",
      "k": ""
     },
     {
      "n": "5×",
      "t": "90/90-Hüftwechsel",
      "h": "je Seite",
      "k": "n90"
     },
     {
      "n": "6×",
      "t": "Hüftbeugen",
      "h": "",
      "k": "hinge"
     },
     {
      "n": "4×",
      "t": "leichte Ausfallschritte rückwärts",
      "h": "je Bein",
      "k": "lunge"
     }
    ],
    "immer": "",
    "danach": {
     "t": "Danach 2 Runden",
     "h": "Leise einbeinig landen, 2 s halten. 60 s Pause.",
     "schnell": true,
     "schritte": [
      {
       "n": "3×",
       "t": "Snap Downs",
       "h": "je Runde",
       "k": "snap"
      },
      {
       "n": "2×",
       "t": "Lateral Bounds",
       "h": "je Seite und Runde",
       "k": "bound"
      }
     ]
    }
   },
   "ueb": [
    {
     "k": "lunge",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "0 bis 2×4 kg",
     "zus": "",
     "tempo": "X-0-1-0",
     "tut": "40 s",
     "pause": 90,
     "tipp": "Kontrolliert zurück, explosiv über die vordere Ferse hoch.",
     "vorsicht": "",
     "kg": true,
     "einheit": "je Hantel",
     "bein": true
    },
    {
     "k": "slrdl",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "6–8 kg",
     "zus": "1 Hantel gesamt",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 75,
     "tipp": "Hinteres Bein gebeugt, vorderes stabil. Becken bleibt gerade, nicht aufdrehen.",
     "vorsicht": "",
     "kg": true,
     "einheit": "gesamt",
     "bein": true
    },
    {
     "k": "row2",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "35 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Schultern tief, Schulterblätter zusammen, 1 s halten.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "pallof",
     "s": 2,
     "w": "20",
     "seite": true,
     "ges": false,
     "last": "10,5 kg",
     "zus": "",
     "tempo": "1-0-1-0",
     "tut": "40 s",
     "pause": 60,
     "tipp": "Füße fest, Becken und Rippen bleiben ruhig.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": false
    },
    {
     "k": "abd",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "25–30 kg",
     "zus": "",
     "tempo": "1-1-2-0",
     "tut": "80 s",
     "pause": 60,
     "tipp": "Ruhig öffnen, außen 1 s halten, kein Schwung.",
     "vorsicht": "",
     "kg": true,
     "einheit": "",
     "bein": true
    },
    {
     "k": "cop",
     "s": 2,
     "w": "20 s",
     "seite": true,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "halten",
     "tut": "20 s",
     "pause": 60,
     "tipp": "Hüfte hochhalten.",
     "vorsicht": "Auf den rechten Unterarm achten, Schulterblatt stabil. Bei Druck früher beenden.",
     "kg": false,
     "einheit": "",
     "bein": true
    },
    {
     "k": "revcrunch",
     "s": 2,
     "w": "20",
     "seite": false,
     "ges": false,
     "last": "ohne Last",
     "zus": "",
     "tempo": "1-0-2-0",
     "tut": "60 s",
     "pause": 60,
     "tipp": "Becken langsam einrollen, kein Schwung.",
     "vorsicht": "Arme liegen neben dem Körper, nicht über Kopf festhalten.",
     "kg": false,
     "einheit": "",
     "bein": false
    }
   ],
   "notiz": [
    {
     "t": "Tauschen möglich, keine Extrasätze",
     "x": "RDL mit 2×8–10 kg (je Hantel) statt RDL im B-Stand. Russian Twist bis 6 kg statt Pallof Press oder Woodchop; lässt die Spannung nach, 10 je Seite oder ohne Last."
    },
    {
     "t": "Optional heißt optional",
     "x": "Schwere Beine vom Dienstag oder eine harte Hockeywoche? Dann lass die Einheit weg und hol nichts nach."
    }
   ]
  },
  "achtung": [
   "Beim Ziehen, Drehen und Stützen das Schulterblatt stabil halten.",
   "Nichts ruckartig bis ganz über den Kopf.",
   "Druck auf dem rechten Unterarm: Satz beenden, Seite wechseln."
  ]
 }
};
F.UEB = {
 "bein": {
  "goblet": {
   "n": "Goblet Box Squat",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß, Rumpf",
   "start": "Hantel vor der Brust, Füße etwa schulterbreit, Box hinter dir.",
   "bew": "Hüfte nach hinten und unten, Box leise antippen, wieder hoch.",
   "achte": "Fersen fest, Knie zeigen in Richtung Fußspitzen.",
   "fehler": "Auf die Box plumpsen oder die Knie nach innen fallen lassen.",
   "tipp": "Tiefe leistenfreundlich, Fersen fest, Box leise antippen.",
   "vorsicht": "",
   "mus": "abs-glute-quad",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Box antippen"
   ],
   "ab": 1,
   "td": null
  },
  "boxsquat": {
   "n": "Box Squat ohne Last",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß",
   "start": "Füße etwa schulterbreit, Arme nach vorn, Box hinter dir.",
   "bew": "Ruhig zur Box absenken und wieder aufstehen.",
   "achte": "Fersen fest, Oberkörper lang.",
   "fehler": "Mit Schwung nach vorn aufstehen.",
   "tipp": "Leistenfreundliche Tiefe, Fersen fest.",
   "vorsicht": "",
   "mus": "glute-quad",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Box antippen"
   ],
   "ab": 1,
   "td": null
  },
  "rdl": {
   "n": "Rumänisches Kreuzheben (RDL)",
   "g": "Beine und Gesäß",
   "mu": "Beinrückseite, Gesäß, Rücken",
   "start": "Aufrecht stehen, Hanteln vor den Oberschenkeln, Knie leicht gebeugt.",
   "bew": "Hüfte weit nach hinten schieben, Hanteln dicht am Bein nach unten, dann Hüfte wieder strecken.",
   "achte": "Rücken lang, Spannung in der Beinrückseite.",
   "fehler": "Den Rücken rund machen oder eine Kniebeuge daraus machen.",
   "tipp": "Hüfte weit zurück, Hanteln dicht am Bein.",
   "vorsicht": "",
   "mus": "glute-ham-low",
   "ph": [
    "Aufrichten",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": [
    1,
    0,
    2,
    0.2
   ]
  },
  "thrust": {
   "n": "Hip Thrust am EGYM",
   "g": "Beine und Gesäß",
   "mu": "Gesäß, Beinrückseite",
   "start": "Oberer Rücken am Polster, Füße flach, Gerät nach deinen Einstellungen.",
   "bew": "Hüfte strecken, oben 1 s halten, langsam senken.",
   "achte": "Oben Gesäß fest, Rippen unten.",
   "fehler": "Oben ins Hohlkreuz ausweichen.",
   "tipp": "Füße flach, oben 1 s fest anspannen.",
   "vorsicht": "EGYM belegt? Dann Bodenbrücke ohne Last, nur bei schmerzfreiem Fußdruck.",
   "mus": "glute-ham",
   "ph": [
    "Hüfte hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": null
  },
  "bridge": {
   "n": "Glute Bridge",
   "g": "Beine und Gesäß",
   "mu": "Gesäß, Beinrückseite",
   "start": "Rückenlage, Füße flach und nah am Gesäß.",
   "bew": "Becken gerade nach oben heben und kontrolliert senken.",
   "achte": "Über die Fersen drücken.",
   "fehler": "Aus dem unteren Rücken hochdrücken.",
   "tipp": "Füße flach, Becken gerade nach oben heben.",
   "vorsicht": "",
   "mus": "glute-ham",
   "ph": [
    "Hüfte hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": null
  },
  "curl": {
   "n": "Beinbeuger (Maschine)",
   "g": "Beine und Gesäß",
   "mu": "Beinrückseite",
   "start": "Knie auf der Drehachse, Polster knapp über der Ferse.",
   "bew": "Beine beugen, 1 s halten, 2 s ablassen.",
   "achte": "Becken bleibt ruhig.",
   "fehler": "Das Gewicht zurückfallen lassen.",
   "tipp": "Knie auf die Drehachse, langsam ablassen.",
   "vorsicht": "Bei Zwicken in der Leiste weglassen.",
   "mus": "ham",
   "ph": [
    "Beugen",
    "Halten",
    "Ablassen",
    "Lang"
   ],
   "ab": 0,
   "td": null
  },
  "press": {
   "n": "Beinpresse (klassisch)",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß",
   "start": "Becken fest am Sitz, ganzer Fuß auf der Platte.",
   "bew": "Kontrolliert beugen, dann über die Fersen wegdrücken.",
   "achte": "Fersen fest, nur so tief, wie es in der Leiste angenehm ist.",
   "fehler": "Becken rollt ein oder Druck geht auf den Vorfuß.",
   "tipp": "Fersen fest, kein Vorfußdruck, Becken am Sitz, leistenfreundliche Tiefe.",
   "vorsicht": "",
   "mus": "glute-quad",
   "ph": [
    "Drücken",
    "Oben",
    "Beugen",
    "Unten"
   ],
   "ab": 1,
   "td": null
  },
  "slrdl": {
   "n": "RDL im B-Stand ohne Stütze",
   "g": "Beine und Gesäß",
   "mu": "Beinrückseite, Gesäß, Balance",
   "start": "Ein Fuß vorn, der andere knapp dahinter, beide flach am Boden. Hinteres Knie beugen, das Gewicht steht auf dem vorderen Bein. Eine Hantel mit beiden Händen halten.",
   "bew": "Hüfte gerade nach hinten schieben, Oberkörper nach vorn neigen, dann wieder aufrichten.",
   "achte": "Beide Hüftseiten bleiben auf einer Höhe, das Becken dreht nicht auf. Rücken lang.",
   "fehler": "Das Becken zur Seite aufdrehen oder das hintere Bein belasten.",
   "tipp": "Hinteres Bein gebeugt. Becken bleibt gerade, nicht aufdrehen.",
   "vorsicht": "Hinterer Fuß flach, kein Vorfußdruck. Nur bei schmerzfreiem, stabilem Stand, sonst beidbeiniger RDL.",
   "mus": "glute-ham",
   "ph": [
    "Aufrichten",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": null
  },
  "abd": {
   "n": "Abduktoren (Maschine)",
   "g": "Beine und Gesäß",
   "mu": "Seitliche Hüfte",
   "start": "Aufrecht sitzen, Polster außen an den Knien.",
   "bew": "Ruhig öffnen, außen 1 s halten, langsam zurück.",
   "achte": "Oberkörper bleibt still.",
   "fehler": "Mit Schwung aus dem Rücken arbeiten.",
   "tipp": "Ruhig öffnen, außen 1 s halten, kein Schwung.",
   "vorsicht": "",
   "mus": "gmed",
   "ph": [
    "Öffnen",
    "Halten",
    "Zurück",
    "Zu"
   ],
   "ab": 0,
   "td": null
  },
  "row1": {
   "n": "Einarmiges Rudern (Maschine)",
   "g": "Rücken",
   "mu": "Oberer Rücken, Rumpf",
   "start": "Aufrecht an die Maschine setzen, Brust ans Polster. Ein Arm lang am Griff, die andere Hand liegt auf dem Oberschenkel.",
   "bew": "Ellbogen nah am Körper nach hinten ziehen, langsam zurück.",
   "achte": "Schulterblatt nach hinten unten, Oberkörper dreht nicht mit.",
   "fehler": "Die Schulter zum Ohr ziehen.",
   "tipp": "Oberkörper bleibt ruhig, nicht verdrehen.",
   "vorsicht": "",
   "mus": "up",
   "ph": [
    "Ziehen",
    "Halten",
    "Zurück",
    "Lang"
   ],
   "ab": 0,
   "td": null
  },
  "row2": {
   "n": "Sitzendes Rudern, neutral (Maschine)",
   "g": "Rücken",
   "mu": "Oberer Rücken",
   "start": "Aufrecht an die Maschine setzen, Brust ans Polster, Handflächen zueinander.",
   "bew": "Ellbogen nach hinten, 1 s halten, 2 s zurück.",
   "achte": "Schultern tief, Schulterblätter zusammen.",
   "fehler": "Die Brust vom Polster lösen und mit Schwung ziehen.",
   "tipp": "Schultern tief, Schulterblätter zusammen, 1 s halten.",
   "vorsicht": "",
   "mus": "up",
   "ph": [
    "Ziehen",
    "Halten",
    "Zurück",
    "Lang"
   ],
   "ab": 0,
   "td": null
  },
  "chop": {
   "n": "Woodchop halb kniend",
   "g": "Rumpf",
   "mu": "Schräge Bauchmuskeln, Hüfte",
   "start": "Kabel auf maximale Höhe stellen. Hinteres Knie auf ein Kissen, anderer Fuß vorn, beide Hände am Griff.",
   "bew": "Arme lang nach oben, bis du die Dehnung spürst. Dann schräg nach unten ziehen, der Brustkorb dreht leicht mit. Ruhig zurück.",
   "achte": "Hinteres Gesäß leicht anspannen, Becken bleibt ruhig.",
   "fehler": "Ins Hohlkreuz fallen oder nur mit den Armen ziehen.",
   "tipp": "Oben lang in die Dehnung, dann mit leichtem Eindrehen nach unten.",
   "vorsicht": "Hinteres Gesäß leicht anspannen, kein Hohlkreuz. Kein Druck auf Spann oder Schienbein, sonst sitzend oder stehend.",
   "mus": "gmed-obl",
   "ph": [
    "Ziehen",
    "Unten",
    "Zurück",
    "Dehnung"
   ],
   "ab": 0,
   "td": null
  },
  "pallof": {
   "n": "Pallof Press am Seilzug",
   "g": "Rumpf",
   "mu": "Rumpf gegen Verdrehung",
   "start": "Seitlich zum Seilzug, Griff vor der Brust.",
   "bew": "Arme gerade nach vorn drücken und wieder zurückholen.",
   "achte": "Becken und Rippen bleiben ruhig.",
   "fehler": "Sich zum Seilzug drehen lassen.",
   "tipp": "Füße fest, Becken und Rippen bleiben ruhig.",
   "vorsicht": "Geht auch sitzend oder kniend.",
   "mus": "abs-obl",
   "ph": [
    "Drücken",
    "Halten",
    "Zurück",
    "Brust"
   ],
   "ab": 0,
   "td": null
  },
  "dips": {
   "n": "Side Plank Hip Dips (auf Knien)",
   "g": "Rumpf",
   "mu": "Seitlicher Rumpf, Hüfte",
   "start": "Seitlage auf dem Unterarm, Ellbogen unter der Schulter, Knie am Boden.",
   "bew": "Hüfte tief absenken und seitlich wieder hochdrücken.",
   "achte": "Nicht nach hinten ausweichen – Hüfte bleibt vorne in einer geraden Linie.",
   "fehler": "In die Schulter einsinken.",
   "tipp": "Nicht nach hinten ausweichen – Hüfte bleibt vorne in einer geraden Linie.",
   "vorsicht": "",
   "mus": "gmed-obl",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": null
  },
  "cop": {
   "n": "Kurzer Copenhagen Plank",
   "g": "Rumpf",
   "mu": "Adduktoren, seitlicher Rumpf",
   "start": "Unterarm am Boden, oberes Knie sicher auf der Bank.",
   "bew": "Hüfte heben und 20 s halten, dann Seite wechseln.",
   "achte": "Körper in einer Linie, weiteratmen.",
   "fehler": "Die Hüfte absinken lassen.",
   "tipp": "Oberes Knie sicher auf der Bank, Körper in einer Linie.",
   "vorsicht": "Bei Druck an Knie oder Schienbein: Kissen-Drücken in Rückenlage, 2×20 s, 45 s Pause.",
   "mus": "add-obl",
   "ph": [
    "Hüfte hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": [
    1,
    5,
    1,
    0.6
   ]
  },
  "bug": {
   "n": "Dead Bug diagonal",
   "g": "Rumpf",
   "mu": "Tiefe Bauchmuskeln",
   "start": "Rückenlage, Arme hoch, Knie über der Hüfte.",
   "bew": "Gegenüberliegenden Arm und Bein strecken, zurück, Seite wechseln.",
   "achte": "Der untere Rücken bleibt am Boden.",
   "fehler": "Das Bein tiefer senken, als du den Rücken halten kannst.",
   "tipp": "Unterer Rücken bleibt am Boden, ruhig weiteratmen.",
   "vorsicht": "",
   "mus": "abs",
   "ph": [
    "Strecken",
    "Lang",
    "Zurück",
    "Mitte"
   ],
   "ab": 0,
   "td": null
  },
  "open": {
   "n": "Aufdrehen in Seitenlage",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Brustwirbelsäule",
   "start": "Seitenlage, Knie gebeugt übereinander, Arme nach vorn.",
   "bew": "Oberen Arm öffnen, 1 s halten, langsam zurück.",
   "achte": "Knie bleiben zusammen, Blick folgt der Hand.",
   "fehler": "Das Becken mitdrehen.",
   "tipp": "Oberkörper öffnen, Knie bleiben zusammen, 1 s halten.",
   "vorsicht": "",
   "mus": "spine",
   "ph": [
    "Öffnen",
    "Halten",
    "Zurück",
    "Zu"
   ],
   "ab": 0,
   "td": null
  },
  "hinge": {
   "n": "Hüftbeugen ohne Last",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Bewegungsmuster Hüfte",
   "start": "Aufrecht stehen, Knie leicht gebeugt.",
   "bew": "Hüfte nach hinten schieben und wieder strecken.",
   "achte": "Rücken lang.",
   "fehler": "Nur den Oberkörper nach vorn klappen.",
   "tipp": "",
   "vorsicht": "",
   "mus": "glute-ham",
   "ph": [
    "Aufrichten",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": [
    1,
    0,
    2,
    0.3
   ]
  },
  "n90": {
   "n": "90/90-Hüftwechsel",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Hüftbeweglichkeit",
   "start": "Am Boden sitzen, beide Knie etwa im rechten Winkel, Hände hinten abstützen.",
   "bew": "Beide Knie langsam von einer Seite zur anderen kippen.",
   "achte": "Nur so weit, wie es sich angenehm anfühlt.",
   "fehler": "Mit Schwung in die Endposition fallen.",
   "tipp": "",
   "vorsicht": "",
   "mus": "gmed",
   "ph": [
    "Kippen",
    "Halten",
    "Kippen",
    "Halten"
   ],
   "ab": 0,
   "td": [
    1.6,
    0.3,
    1.6,
    0.3
   ]
  },
  "clam": {
   "n": "Clamshells",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Seitliches Gesäß",
   "start": "Seitenlage, Knie gebeugt, Füße zusammen.",
   "bew": "Oberes Knie öffnen und langsam senken.",
   "achte": "Becken bleibt stehen.",
   "fehler": "Nach hinten wegrollen.",
   "tipp": "",
   "vorsicht": "",
   "mus": "gmed",
   "ph": [
    "Öffnen",
    "Halten",
    "Schließen",
    "Zu"
   ],
   "ab": 0,
   "td": [
    1,
    0.6,
    1.6,
    0.3
   ]
  },
  "wall": {
   "n": "Wandabduktion",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Seitliches Gesäß",
   "start": "Seitenlage vor der Wand, obere Ferse an der Wand.",
   "bew": "Ferse langsam an der Wand hochgleiten lassen und senken.",
   "achte": "Bein lang, Becken gerade.",
   "fehler": "Das Bein nach vorn schieben.",
   "tipp": "",
   "vorsicht": "",
   "mus": "gmed",
   "ph": [
    "Hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": [
    1.2,
    0.6,
    1.8,
    0.3
   ]
  },
  "pillow": {
   "n": "Kissen-Drücken in Rückenlage",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Adduktoren",
   "start": "Rückenlage, Füße flach, Kissen zwischen den Knien.",
   "bew": "Kissen 20 s gleichmäßig zusammendrücken, 45 s Pause.",
   "achte": "Ruhig weiteratmen, schmerzfrei bleiben.",
   "fehler": "Die Luft anhalten.",
   "tipp": "",
   "vorsicht": "",
   "mus": "add",
   "ph": [
    "Drücken",
    "Halten",
    "Lösen",
    "Locker"
   ],
   "ab": 0,
   "td": [
    0.8,
    4,
    0.8,
    0.8
   ]
  },
  "crunch": {
   "n": "Crunch am Boden",
   "g": "Rumpf",
   "mu": "Gerade Bauchmuskeln",
   "start": "Rückenlage, Füße flach und hüftbreit. Hände auf den Oberschenkeln.",
   "bew": "Kopf und Schulterblätter langsam heben, die Hände gleiten Richtung Knie. Oben 1 s halten, 2 s ablassen.",
   "achte": "Der untere Rücken bleibt am Boden, zwischen Kinn und Brust ist etwas Platz.",
   "fehler": "Ganz aufsetzen, Schwung holen oder am Kopf ziehen.",
   "tipp": "Nur die Schulterblätter lösen sich, der untere Rücken bleibt liegen.",
   "vorsicht": "Füße flach, nicht am Kopf ziehen. Bei Zwicken in der Leiste weglassen.",
   "mus": "abs",
   "ph": [
    "Hoch",
    "Halten",
    "Ablassen",
    "Unten"
   ],
   "ab": 0,
   "td": null
  },
  "crunch_box": {
   "n": "Crunch, Beine auf der Box",
   "g": "Rumpf",
   "mu": "Gerade Bauchmuskeln",
   "start": "Rückenlage, Waden auf der Box, Hüfte und Knie etwa im rechten Winkel. Arme lang neben dem Körper.",
   "bew": "Kopf und Schulterblätter langsam heben, die Hände schieben nach vorn. Oben 1 s halten, 2 s ablassen.",
   "achte": "Die Beine bleiben schwer auf der Box liegen, die Hüfte ist locker.",
   "fehler": "Mit den Beinen ziehen oder ganz hochkommen.",
   "tipp": "Waden liegen locker auf der Box. Nur die Schulterblätter lösen sich.",
   "vorsicht": "Bei Zwicken in der Leiste weglassen.",
   "mus": "abs",
   "ph": [
    "Hoch",
    "Halten",
    "Ablassen",
    "Unten"
   ],
   "ab": 0,
   "td": null
  }
 },
 "schulter": {
  "goblet": {
   "n": "Goblet Box Squat",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß, Rumpf",
   "start": "Hantel vor der Brust, Füße etwa schulterbreit, Box hinter dir.",
   "bew": "Hüfte nach hinten und unten, Box leise antippen, wieder hoch.",
   "achte": "Fersen fest, Knie zeigen in Richtung Fußspitzen.",
   "fehler": "Auf die Box plumpsen oder die Knie nach innen fallen lassen.",
   "tipp": "Fersen fest, Box leise antippen, explosiv hoch.",
   "vorsicht": "",
   "mus": "abs-glute-quad",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Box antippen"
   ],
   "ab": 1,
   "td": null
  },
  "boxsquat": {
   "n": "Box Squat ohne Last",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß",
   "start": "Füße etwa schulterbreit, Arme nach vorn, Box hinter dir.",
   "bew": "Ruhig zur Box absenken und wieder aufstehen.",
   "achte": "Fersen fest, Oberkörper lang.",
   "fehler": "Mit Schwung nach vorn aufstehen.",
   "tipp": "Zügig hoch, locker bleiben.",
   "vorsicht": "",
   "mus": "glute-quad",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Box antippen"
   ],
   "ab": 1,
   "td": null
  },
  "rdl": {
   "n": "Rumänisches Kreuzheben (RDL)",
   "g": "Beine und Gesäß",
   "mu": "Beinrückseite, Gesäß, Rücken",
   "start": "Aufrecht stehen, Hanteln vor den Oberschenkeln, Knie leicht gebeugt.",
   "bew": "Hüfte weit nach hinten schieben, Hanteln dicht am Bein nach unten, dann Hüfte wieder strecken.",
   "achte": "Rücken lang, Spannung in der Beinrückseite.",
   "fehler": "Den Rücken rund machen oder eine Kniebeuge daraus machen.",
   "tipp": "",
   "vorsicht": "Tauschübung: 2×8–10 kg (je Hantel) statt RDL im B-Stand. Keine Extrasätze.",
   "mus": "glute-ham-low",
   "ph": [
    "Aufrichten",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": [
    1,
    0,
    2,
    0.2
   ]
  },
  "split": {
   "n": "Split Squat zur Box",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß, Stabilität",
   "start": "Schrittstellung, Hanteln seitlich oder eine Hand an der Stütze.",
   "bew": "Senkrecht nach unten bis zur Box, dann explosiv hoch.",
   "achte": "Vordere Ferse fest, Knie über dem Fuß.",
   "fehler": "Vom hinteren Bein abdrücken.",
   "tipp": "Vordere Ferse fest, explosiv hoch.",
   "vorsicht": "Mit Handstütze höchstens 1 Hantel.",
   "mus": "glute-quad",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": null
  },
  "lunge": {
   "n": "Reverse Lunge",
   "g": "Beine und Gesäß",
   "mu": "Oberschenkel, Gesäß, Bremskraft",
   "start": "Aufrecht stehen, Füße hüftbreit.",
   "bew": "Einen Schritt zurück, kontrolliert absenken, explosiv über die vordere Ferse hoch.",
   "achte": "Becken gerade, vorderes Knie stabil.",
   "fehler": "Zu kurzer Schritt oder Knie kippt nach innen.",
   "tipp": "Kontrolliert zurück, explosiv über die vordere Ferse hoch.",
   "vorsicht": "",
   "mus": "glute-quad",
   "ph": [
    "Hoch",
    "Oben",
    "Schritt zurück",
    "Unten"
   ],
   "ab": 1,
   "td": [
    0.8,
    0.3,
    1.4,
    0.1
   ]
  },
  "thrust": {
   "n": "Hip Thrust am EGYM",
   "g": "Beine und Gesäß",
   "mu": "Gesäß, Beinrückseite",
   "start": "Oberer Rücken am Polster, Füße flach, Gerät nach deinen Einstellungen.",
   "bew": "Hüfte strecken, oben 1 s halten, langsam senken.",
   "achte": "Oben Gesäß fest, Rippen unten.",
   "fehler": "Oben ins Hohlkreuz ausweichen.",
   "tipp": "Explosiv strecken, oben 1 s halten.",
   "vorsicht": "",
   "mus": "glute-ham",
   "ph": [
    "Hüfte hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": null
  },
  "bridge": {
   "n": "Glute Bridge",
   "g": "Beine und Gesäß",
   "mu": "Gesäß, Beinrückseite",
   "start": "Rückenlage, Füße flach und nah am Gesäß.",
   "bew": "Becken gerade nach oben heben und kontrolliert senken.",
   "achte": "Über die Fersen drücken.",
   "fehler": "Aus dem unteren Rücken hochdrücken.",
   "tipp": "Füße flach, Becken gerade nach oben heben.",
   "vorsicht": "",
   "mus": "glute-ham",
   "ph": [
    "Hüfte hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": null
  },
  "curl": {
   "n": "Beinbeuger (Maschine)",
   "g": "Beine und Gesäß",
   "mu": "Beinrückseite",
   "start": "Knie auf der Drehachse, Polster knapp über der Ferse.",
   "bew": "Beine beugen, 1 s halten, 2 s ablassen.",
   "achte": "Becken bleibt ruhig.",
   "fehler": "Das Gewicht zurückfallen lassen.",
   "tipp": "Knie auf die Drehachse, 2 s langsam ablassen.",
   "vorsicht": "",
   "mus": "ham",
   "ph": [
    "Beugen",
    "Halten",
    "Ablassen",
    "Lang"
   ],
   "ab": 0,
   "td": null
  },
  "slrdl": {
   "n": "RDL im B-Stand ohne Stütze",
   "g": "Beine und Gesäß",
   "mu": "Beinrückseite, Gesäß, Balance",
   "start": "Ein Fuß vorn, der andere knapp dahinter auf dem Fußballen. Hinteres Knie beugen, das Gewicht steht auf dem vorderen Bein. Eine Hantel mit beiden Händen halten.",
   "bew": "Hüfte gerade nach hinten schieben, Oberkörper nach vorn neigen, dann wieder aufrichten.",
   "achte": "Beide Hüftseiten bleiben auf einer Höhe, das Becken dreht nicht auf. Rücken lang.",
   "fehler": "Das Becken zur Seite aufdrehen oder das hintere Bein belasten.",
   "tipp": "Hinteres Bein gebeugt, vorderes stabil. Becken bleibt gerade, nicht aufdrehen.",
   "vorsicht": "",
   "mus": "glute-ham",
   "ph": [
    "Aufrichten",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": null
  },
  "abd": {
   "n": "Abduktoren (Maschine)",
   "g": "Beine und Gesäß",
   "mu": "Seitliche Hüfte",
   "start": "Aufrecht sitzen, Polster außen an den Knien.",
   "bew": "Ruhig öffnen, außen 1 s halten, langsam zurück.",
   "achte": "Oberkörper bleibt still.",
   "fehler": "Mit Schwung aus dem Rücken arbeiten.",
   "tipp": "Ruhig öffnen, außen 1 s halten, kein Schwung.",
   "vorsicht": "",
   "mus": "gmed",
   "ph": [
    "Öffnen",
    "Halten",
    "Zurück",
    "Zu"
   ],
   "ab": 0,
   "td": null
  },
  "row1": {
   "n": "Einarmiges Rudern (Maschine)",
   "g": "Rücken",
   "mu": "Oberer Rücken, Rumpf",
   "start": "Aufrecht an die Maschine setzen, Brust ans Polster. Ein Arm lang am Griff, die andere Hand liegt auf dem Oberschenkel.",
   "bew": "Ellbogen nah am Körper nach hinten ziehen, langsam zurück.",
   "achte": "Schulterblatt nach hinten unten, Oberkörper dreht nicht mit.",
   "fehler": "Die Schulter zum Ohr ziehen.",
   "tipp": "Oberkörper bleibt ruhig, nicht verdrehen.",
   "vorsicht": "",
   "mus": "up",
   "ph": [
    "Ziehen",
    "Halten",
    "Zurück",
    "Lang"
   ],
   "ab": 0,
   "td": null
  },
  "row2": {
   "n": "Sitzendes Rudern, neutral (Maschine)",
   "g": "Rücken",
   "mu": "Oberer Rücken",
   "start": "Aufrecht an die Maschine setzen, Brust ans Polster, Handflächen zueinander.",
   "bew": "Ellbogen nach hinten, 1 s halten, 2 s zurück.",
   "achte": "Schultern tief, Schulterblätter zusammen.",
   "fehler": "Die Brust vom Polster lösen und mit Schwung ziehen.",
   "tipp": "Schultern tief, Schulterblätter zusammen, 1 s halten.",
   "vorsicht": "",
   "mus": "up",
   "ph": [
    "Ziehen",
    "Halten",
    "Zurück",
    "Lang"
   ],
   "ab": 0,
   "td": null
  },
  "chop": {
   "n": "Woodchop halb kniend",
   "g": "Rumpf",
   "mu": "Schräge Bauchmuskeln, Hüfte",
   "start": "Kabel auf maximale Höhe stellen. Hinteres Knie auf ein Kissen, anderer Fuß vorn, beide Hände am Griff.",
   "bew": "Arme lang nach oben, bis du die Dehnung spürst. Dann schräg nach unten ziehen, der Brustkorb dreht leicht mit. Ruhig zurück.",
   "achte": "Hinteres Gesäß leicht anspannen, Becken bleibt ruhig.",
   "fehler": "Ins Hohlkreuz fallen oder nur mit den Armen ziehen.",
   "tipp": "Oben lang in die Dehnung, dann explosiv mit leichtem Eindrehen nach unten. Ruhig zurück.",
   "vorsicht": "Schulter kontrollieren, oben nicht ruckartig ankommen.",
   "mus": "gmed-obl",
   "ph": [
    "Ziehen",
    "Unten",
    "Zurück",
    "Dehnung"
   ],
   "ab": 0,
   "td": null
  },
  "pallof": {
   "n": "Pallof Press am Seilzug",
   "g": "Rumpf",
   "mu": "Rumpf gegen Verdrehung",
   "start": "Seitlich zum Seilzug, Griff vor der Brust.",
   "bew": "Arme gerade nach vorn drücken und wieder zurückholen.",
   "achte": "Becken und Rippen bleiben ruhig.",
   "fehler": "Sich zum Seilzug drehen lassen.",
   "tipp": "Füße fest, Becken und Rippen bleiben ruhig.",
   "vorsicht": "",
   "mus": "abs-obl",
   "ph": [
    "Drücken",
    "Halten",
    "Zurück",
    "Brust"
   ],
   "ab": 0,
   "td": null
  },
  "dips": {
   "n": "Side Plank Hip Dips (auf Knien)",
   "g": "Rumpf",
   "mu": "Seitlicher Rumpf, Hüfte",
   "start": "Seitlage auf dem Unterarm, Ellbogen unter der Schulter, Knie am Boden.",
   "bew": "Hüfte tief absenken und seitlich wieder hochdrücken.",
   "achte": "Nicht nach hinten ausweichen – Hüfte bleibt vorne in einer geraden Linie.",
   "fehler": "In die Schulter einsinken.",
   "tipp": "Hüfte bleibt in einer geraden Linie.",
   "vorsicht": "Bei Druck auf dem rechten Unterarm früher beenden.",
   "mus": "gmed-obl",
   "ph": [
    "Hoch",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": null
  },
  "cop": {
   "n": "Kurzer Copenhagen Plank",
   "g": "Rumpf",
   "mu": "Adduktoren, seitlicher Rumpf",
   "start": "Unterarm am Boden, oberes Knie sicher auf der Bank.",
   "bew": "Hüfte heben und 20 s halten, dann Seite wechseln.",
   "achte": "Körper in einer Linie, weiteratmen.",
   "fehler": "Die Hüfte absinken lassen.",
   "tipp": "Hüfte hochhalten.",
   "vorsicht": "Auf den rechten Unterarm achten, Schulterblatt stabil. Bei Druck früher beenden.",
   "mus": "add-obl",
   "ph": [
    "Hüfte hoch",
    "Halten",
    "Runter",
    "Unten"
   ],
   "ab": 0,
   "td": [
    1,
    5,
    1,
    0.6
   ]
  },
  "bug": {
   "n": "Dead Bug diagonal",
   "g": "Rumpf",
   "mu": "Tiefe Bauchmuskeln",
   "start": "Rückenlage, Arme hoch, Knie über der Hüfte.",
   "bew": "Gegenüberliegenden Arm und Bein strecken, zurück, Seite wechseln.",
   "achte": "Der untere Rücken bleibt am Boden.",
   "fehler": "Das Bein tiefer senken, als du den Rücken halten kannst.",
   "tipp": "Unterer Rücken bleibt am Boden, ruhig weiteratmen.",
   "vorsicht": "",
   "mus": "abs",
   "ph": [
    "Strecken",
    "Lang",
    "Zurück",
    "Mitte"
   ],
   "ab": 0,
   "td": null
  },
  "open": {
   "n": "Aufdrehen in Seitenlage",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Brustwirbelsäule",
   "start": "Seitenlage, Knie gebeugt übereinander, Arme nach vorn.",
   "bew": "Oberen Arm öffnen, 1 s halten, langsam zurück.",
   "achte": "Knie bleiben zusammen, Blick folgt der Hand.",
   "fehler": "Das Becken mitdrehen.",
   "tipp": "Oberkörper öffnen, Knie bleiben zusammen, 1 s halten.",
   "vorsicht": "",
   "mus": "spine",
   "ph": [
    "Öffnen",
    "Halten",
    "Zurück",
    "Zu"
   ],
   "ab": 0,
   "td": null
  },
  "hinge": {
   "n": "Hüftbeugen ohne Last",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Bewegungsmuster Hüfte",
   "start": "Aufrecht stehen, Knie leicht gebeugt.",
   "bew": "Hüfte nach hinten schieben und wieder strecken.",
   "achte": "Rücken lang.",
   "fehler": "Nur den Oberkörper nach vorn klappen.",
   "tipp": "",
   "vorsicht": "",
   "mus": "glute-ham",
   "ph": [
    "Aufrichten",
    "Oben",
    "Runter",
    "Unten"
   ],
   "ab": 1,
   "td": [
    1,
    0,
    2,
    0.3
   ]
  },
  "n90": {
   "n": "90/90-Hüftwechsel",
   "g": "Beweglichkeit und Aktivierung",
   "mu": "Hüftbeweglichkeit",
   "start": "Am Boden sitzen, beide Knie etwa im rechten Winkel, Hände hinten abstützen.",
   "bew": "Beide Knie langsam von einer Seite zur anderen kippen.",
   "achte": "Nur so weit, wie es sich angenehm anfühlt.",
   "fehler": "Mit Schwung in die Endposition fallen.",
   "tipp": "",
   "vorsicht": "",
   "mus": "gmed",
   "ph": [
    "Kippen",
    "Halten",
    "Kippen",
    "Halten"
   ],
   "ab": 0,
   "td": [
    1.6,
    0.3,
    1.6,
    0.3
   ]
  },
  "snap": {
   "n": "Snap Downs",
   "g": "Explosiv und Bremsen",
   "mu": "Landung, Bremskraft",
   "start": "Auf den Fußballen ganz lang machen, Arme gestreckt über den Kopf.",
   "bew": "Aus der vollen Streckung schnell tief in die Hockeyhaltung, 2 s ruhig halten.",
   "achte": "Knie stabil, Hüfte hinten, leise landen.",
   "fehler": "Nach der Landung nachwackeln.",
   "tipp": "",
   "vorsicht": "Volle Bewegungsweite. Die Arme ruhig nach oben führen, nicht ruckartig.",
   "mus": "glute-quad",
   "ph": [
    "Runter",
    "Ruhig halten",
    "Aufrichten",
    "Ganz lang"
   ],
   "ab": 0,
   "td": [
    0.42,
    2,
    1.5,
    0.7
   ]
  },
  "bound": {
   "n": "Lateral Bounds",
   "g": "Explosiv und Bremsen",
   "mu": "Seitlicher Antritt, Landung",
   "start": "Auf einem Bein, leicht gebeugt.",
   "bew": "Zur Seite springen, leise auf dem anderen Bein landen, 2 s halten.",
   "achte": "Knie über dem Fuß, erst stehen, dann weiter.",
   "fehler": "Weite vor sauberer Landung.",
   "tipp": "",
   "vorsicht": "",
   "mus": "gmed-quad",
   "ph": [
    "Sprung",
    "Ruhig halten",
    "Sprung",
    "Ruhig halten"
   ],
   "ab": 0,
   "td": [
    0.95,
    2,
    0.95,
    2
   ]
  },
  "stop": {
   "n": "Seitstopps",
   "g": "Explosiv und Bremsen",
   "mu": "Bremsen, Richtungswechsel",
   "start": "Tiefe Hockeyhaltung.",
   "bew": "Einen schnellen Schritt zur Seite, sofort stoppen, 2 s ruhig halten.",
   "achte": "Knie über dem Fuß, Oberkörper über der Hüfte.",
   "fehler": "Oberkörper kippt über den Fuß hinaus.",
   "tipp": "",
   "vorsicht": "",
   "mus": "gmed-quad",
   "ph": [
    "Schritt",
    "Ruhig halten",
    "Zurück",
    "Bereit"
   ],
   "ab": 0,
   "td": [
    0.5,
    2,
    0.9,
    0.6
   ]
  },
  "twist": {
   "n": "Russian Twist",
   "g": "Rumpf",
   "mu": "Schräge Bauchmuskeln",
   "start": "Sitzen, Oberkörper leicht zurück, Rücken lang.",
   "bew": "Brustkorb ruhig von Seite zu Seite drehen.",
   "achte": "Drehe den Brustkorb, nicht nur die Arme.",
   "fehler": "Rund werden oder Schwung holen.",
   "tipp": "",
   "vorsicht": "Tauschübung: bis 6 kg statt Pallof Press oder Woodchop. Keine Extrasätze.",
   "mus": "obl",
   "ph": [
    "Drehen",
    "Halten",
    "Drehen",
    "Halten"
   ],
   "ab": 0,
   "td": [
    1,
    0.1,
    1,
    0.1
   ]
  },
  "crunch_g": {
   "n": "Crunch mit Gewicht",
   "g": "Rumpf",
   "mu": "Gerade Bauchmuskeln",
   "start": "Rückenlage, Füße flach. Scheibe oder Hantel auf der Brust halten, mit beiden Händen.",
   "bew": "Kopf und Schulterblätter langsam heben, oben 1 s halten, 2 s ablassen.",
   "achte": "Der untere Rücken bleibt am Boden, das Gewicht bleibt auf der Brust.",
   "fehler": "Ganz aufsetzen oder das Gewicht mit den Armen wegdrücken.",
   "tipp": "Nur die Schulterblätter lösen sich, der untere Rücken bleibt liegen.",
   "vorsicht": "Rechte Schulter zwickt? Dann ohne Gewicht.",
   "mus": "abs",
   "ph": [
    "Hoch",
    "Halten",
    "Ablassen",
    "Unten"
   ],
   "ab": 0,
   "td": null
  },
  "revcrunch": {
   "n": "Reverse Crunch",
   "g": "Rumpf",
   "mu": "Gerade Bauchmuskeln",
   "start": "Rückenlage, Knie über der Hüfte, Arme locker neben dem Körper.",
   "bew": "Becken einrollen und ein Stück vom Boden heben, die Knie kommen Richtung Brust. 2 s ablassen.",
   "achte": "Die Schultern bleiben liegen, der Nacken ist entspannt.",
   "fehler": "Mit den Beinen Schwung holen oder ins Hohlkreuz fallen.",
   "tipp": "Becken langsam einrollen, kein Schwung.",
   "vorsicht": "Arme liegen neben dem Körper, nicht über Kopf festhalten.",
   "mus": "abs",
   "ph": [
    "Einrollen",
    "Oben",
    "Ablassen",
    "Unten"
   ],
   "ab": 0,
   "td": null
  }
 }
};
F.BILD = {"abd": {"w": 528, "h": 624, "c": 8, "n": 23, "k": 23}, "bound": {"w": 536, "h": 616, "c": 7, "n": 43, "k": 43}, "boxsquat": {"w": 528, "h": 624, "c": 8, "n": 31, "k": 31}, "bridge": {"w": 680, "h": 480, "c": 5, "n": 23, "k": 23}, "bug": {"w": 680, "h": 480, "c": 5, "n": 45, "k": 23}, "chop": {"w": 528, "h": 624, "c": 8, "n": 35, "k": 35}, "clam": {"w": 680, "h": 480, "c": 5, "n": 19, "k": 19}, "cop": {"w": 680, "h": 480, "c": 5, "n": 23, "k": 23}, "crunch": {"w": 680, "h": 480, "c": 5, "n": 25, "k": 25}, "crunch_box": {"w": 680, "h": 480, "c": 5, "n": 25, "k": 25}, "crunch_g": {"w": 680, "h": 480, "c": 5, "n": 25, "k": 25}, "curl": {"w": 528, "h": 624, "c": 8, "n": 27, "k": 27}, "dips": {"w": 680, "h": 480, "c": 5, "n": 23, "k": 23}, "goblet": {"w": 528, "h": 624, "c": 8, "n": 31, "k": 31}, "hinge": {"w": 528, "h": 624, "c": 8, "n": 31, "k": 31}, "lunge": {"w": 528, "h": 624, "c": 8, "n": 35, "k": 35}, "n90": {"w": 632, "h": 528, "c": 5, "n": 6, "k": 6}, "open": {"w": 680, "h": 480, "c": 5, "n": 35, "k": 35}, "pallof": {"w": 528, "h": 624, "c": 8, "n": 19, "k": 19}, "pillow": {"w": 680, "h": 480, "c": 5, "n": 11, "k": 11}, "press": {"w": 680, "h": 480, "c": 5, "n": 27, "k": 27}, "rdl": {"w": 528, "h": 624, "c": 8, "n": 31, "k": 31}, "revcrunch": {"w": 680, "h": 480, "c": 5, "n": 31, "k": 31}, "row1": {"w": 536, "h": 616, "c": 7, "n": 27, "k": 27}, "row2": {"w": 536, "h": 616, "c": 7, "n": 27, "k": 27}, "slrdl": {"w": 528, "h": 624, "c": 8, "n": 31, "k": 31}, "snap": {"w": 528, "h": 624, "c": 6, "n": 6, "k": 6}, "split": {"w": 528, "h": 624, "c": 8, "n": 31, "k": 31}, "stop": {"w": 528, "h": 624, "c": 8, "n": 27, "k": 27}, "thrust": {"w": 688, "h": 488, "c": 5, "n": 27, "k": 27}, "twist": {"w": 624, "h": 536, "c": 5, "n": 6, "k": 6}, "wall": {"w": 680, "h": 480, "c": 5, "n": 23, "k": 23}};
F.SCHLEIFE = {"lauf": {"w": 368, "h": 616, "c": 5, "n": 20, "s": 0.74}, "geh": {"w": 368, "h": 616, "c": 6, "n": 9, "s": 1.12}, "schwimm": {"w": 912, "h": 344, "c": 3, "n": 12, "s": 2.5}, "rad": {"w": 568, "h": 584, "c": 5, "n": 10, "s": 1.0}};
/* Athletik ohne Geräte: für beide Pläne dieselben Übungen. Sauber landen ist der Kern, danach Beine und Rumpf. */
['snap', 'bound', 'stop'].forEach(k => { F.UEB.bein[k] = { ...F.UEB.schulter[k], vorsicht: k === 'snap' ? 'Volle Bewegungsweite, weich in die Knie.' : '' }; });
{
  const L = (k, s, w, pause, tipp, o = {}) => ({ k, s, w, seite: false, ges: false, last: 'ohne Last', zus: '', tempo: '', tut: '', pause, tipp, vorsicht: '', kg: false, einheit: '', bein: true, ...o });
  for (const p of ['bein', 'schulter']) F.KRAFT[p].athletik = {
    min: '25–30', reserve: '5+',
    warm: { min: 5, schritte: [{ n: '2 Min.', t: 'locker laufen oder Seil springen', h: '', k: '' }, { n: '5×', t: '90/90-Hüftwechsel', h: 'je Seite', k: 'n90' }, { n: '6×', t: 'Hüftbeugen', h: '', k: 'hinge' }, { n: '5×', t: 'leichte Box Squats', h: 'ein Stuhl genügt', k: 'boxsquat' }], immer: '' },
    ueb: [
      L('snap', 3, '3', 45, 'Schnell in die Hockeyhaltung, dann 2 s ruhig halten.'), L('stop', 2, '4', 45, 'Ein schneller Schritt zur Seite, sofort stoppen.', { seite: true }), L('bound', 2, '4', 60, 'Leise landen, 2 s stehen, dann weiter.', { seite: true }),
      L('boxsquat', 2, '20', 45, 'Ein Stuhl oder eine Bank genügt.', { tempo: '1-0-1-0' }), L('bridge', 2, '20', 45, 'Füße flach, oben kurz anspannen.', { tempo: '1-1-2-0' }),
      L('dips', 2, '20', 45, 'Nicht nach hinten ausweichen – Hüfte bleibt vorne in einer geraden Linie.', { seite: true, tempo: '1-0-1-0', bein: false, vorsicht: p === 'schulter' ? 'Bei Druck auf dem rechten Unterarm früher beenden.' : '' }), L('bug', 2, '20', 30, 'Unterer Rücken bleibt am Boden, ruhig weiteratmen.', { ges: true, tempo: '1-0-1-0', bein: false })
    ], notiz: [{ t: 'Wenig, aber sauber', x: 'Wackelt die Landung, mach eine Pause. Du kannst jederzeit einzelne Übungen auslassen.' }]
  };
}
})();
