// Houdingen als data en gewrichtsgrenzen. Hoeken in graden.
export const GRENS = {
  hals: { yaw: 66, pitch: 30, roll: 24 },   // de ringen en de kogel samen
  lijf: { yaw: 14, pitch: 4, roll: 3 },
  juk: [-55, 172], heffen: [-10, 104], draai: [-75, 75],            // schouder: naar voren, opzij, om de eigen as
  elleboog: 142, onderarm: 80, pols: { buig: 58, strek: 62, duim: 28, pink: 17 },
  vinger: [92, 104, 74], duim: [58, 56, 66],
  camera: { yaw: 4, pitch: 4 }, lens: 12,
};
export const VEER = { hoofd: [38, 9.5], lijf: [30, 11], lens: [170, 24], scherp: [95, 8], oog: [210, 27], arm: [46, 11.5], vinger: [90, 16], heup: [24, 8] };

// boven, onder: oogleden van 1 (open) naar beneden. hoek: helling naar het midden. boog: bolling onder.
// scheef: verschil tussen links en rechts. kop: draaien, knikken, kantelen.
const basis = { boven: 1.05, onder: -1.05, hoek: 0, boog: 0, scheef: 0, pupil: 1, maat: 1, licht: 1, ruis: 0, kop: [0, 0, 0], weg: null, mini: 0 };
const s = o => ({ ...basis, ...o });
export const STEMMING = {
  rustig:       s({ boven: 0.72 }),
  blij:         s({ onder: -0.72, boog: 0.56, pupil: 1.15, maat: 1.04, kop: [0, -5, 5], mini: 3 }),
  nieuwsgierig: s({ boven: 1.1, scheef: 0.28, pupil: 1.3, maat: 1.08, kop: [0, 5, 13], mini: 1 }),
  denken:       s({ boven: 0.42, onder: -0.7, pupil: 0.85, kop: [16, -9, -6], weg: [0.75, 0.6], mini: 2 }),
  twijfel:      s({ boven: 0.38, onder: -0.6, hoek: 0.32, scheef: -0.42, pupil: 0.85, kop: [-6, 3, -11], mini: 2 }),
  verrast:      s({ boven: 1.3, onder: -1.3, pupil: 0.5, maat: 1.16, licht: 1.1, kop: [0, -10, 0], mini: 1 }),
  moe:          s({ boven: 0.2, hoek: -0.2, pupil: 0.95, licht: 0.6, kop: [4, 15, 5] }),
  storing:      s({ boven: 0.85, ruis: 1, pupil: 0.8, kop: [-5, 6, 9], mini: 4 }),
};

// Vingervorm: buiging van 0 (recht) tot 1 (vuist) voor duim, wijs, midden, ring, pink. spreid: vingers uit elkaar.
export const VINGERS = {
  los:   { b: [0.25, 0.2, 0.24, 0.3, 0.36], spreid: 0.3 },
  open:  { b: [0, 0.03, 0.02, 0.03, 0.05], spreid: 1 },
  wijs:  { b: [0.75, 0, 0.88, 0.92, 0.95], spreid: 0 },
  vuist: { b: [0.85, 0.95, 0.95, 0.95, 0.95], spreid: 0 },
  plat: { b: [0.05, 0.06, 0.06, 0.08, 0.1], spreid: 0.8 },
  schaal: { b: [0.1, 0.16, 0.18, 0.2, 0.24], spreid: 0.6 },
  greep: { b: [0.46, 0.6, 0.63, 0.66, 0.7], spreid: 0.12 },   // vingers om een kast van anderhalve eenheid breed
  duim: { b: [0.04, 0.6, 0.63, 0.66, 0.7], spreid: 0.1 },     // dezelfde greep, maar met de duim gestrekt om te drukken
};
// Gebaren als data, per arm. pols: [buiten, y, z] in beeldpunten vanaf het midden. elleboog: richting waar hij heen wijst.
// vingers en palm: richtingen [buiten, omhoog, voren]. beweeg: golf op de pols of de hand [as, maat, snelheid, fase].
const beide = o => ({ L: o, R: o });
export const GEBAAR = {
  rust: {},
  zwaaien: { R: { pols: [985, 800, 170], elleboog: [0.7, -0.7, -0.1], vingers: [0.12, 1, 0.1], palm: [0, 0, 1], vorm: 'open', beweeg: [['x', 62, 8.4, 0], ['kantel', 0.3, 8.4, 0.5]] }, stem: 'blij', kop: [0, -2, 6] },
  wijzen: { R: { naar: 0.93, elleboog: [0.5, -0.8, -0.2], palm: [-0.35, -1, 0], vorm: 'wijs' } },
  uitleggen: {
    L: { pols: [690, 1640, 400], elleboog: [0.5, -0.8, -0.4], vingers: [0.35, 0.3, 0.9], palm: [-0.35, 1, 0.1], vorm: 'schaal', beweeg: [['y', 34, 2.6, 0], ['x', 30, 1.7, 1]] },
    R: { pols: [720, 1590, 410], elleboog: [0.5, -0.8, -0.4], vingers: [0.4, 0.35, 0.9], palm: [-0.35, 1, 0.1], vorm: 'schaal', beweeg: [['y', 40, 2.6, 2.2], ['x', 34, 1.9, 0]] },
  },
  schouders: { ...beide({ pols: [860, 1600, 330], elleboog: [0.6, -0.6, -0.6], vingers: [0.8, 0.15, 0.6], palm: [-0.1, 1, 0.1], vorm: 'schaal' }), hef: 1, stem: 'twijfel', kop: [0, 2, 10] },
  landen: { R: { pols: [735, 1545, 400], elleboog: [0.5, -0.8, -0.4], vingers: [0.45, 0.12, 0.9], palm: [-0.05, 1, 0], vorm: 'plat' }, kop: [0, 4, 0] }, // open hand voor het maatje
  // kraanbediening: reiken, vasthouden en met de linkerwijsvinger indrukken
  knopreik: { R: { naar: 0.97, elleboog: [0.8, -0.5, -0.05], palm: [-0.15, -0.3, 0.94], vorm: 'open' }, kop: [0, -4, 5], stem: 'nieuwsgierig' },
  knopvast: { R: { pols: [500, 1160, 560], elleboog: [0.58, -0.74, -0.3], vingers: [0.1, 0.4, 0.91], palm: [-0.35, 0.25, 0.9], vorm: 'greep' }, kop: [0, 10, -4] },
  knopdruk: { R: { pols: [500, 1160, 560], elleboog: [0.58, -0.74, -0.3], vingers: [0.1, 0.4, 0.91], palm: [-0.35, 0.25, 0.9], vorm: 'duim', beweeg: [['y', 15, 2.4, 0]] }, kop: [0, 13, -2], stem: 'nieuwsgierig' },
  juichen: { ...beide({ pols: [1010, 640, 60], elleboog: [1, -0.4, 0], vingers: [0.25, 1, 0], palm: [-0.4, 0, 1], vorm: 'vuist', beweeg: [['y', 46, 9, 0]] }), stem: 'blij', kop: [0, -8, 0] },
};
