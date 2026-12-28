// Houdingen als data en gewrichtsgrenzen. Hoeken in graden.
export const GRENS = {
  hals: { yaw: 68, pitch: 32, roll: 25 },
  lijf: { yaw: 28, pitch: 12, roll: 9 },
  juk: [-55, 172], heffen: [-10, 104], draai: [-75, 75],
  elleboog: 142, onderarm: 80, pols: { buig: 58, strek: 62, duim: 28, pink: 17 },
  vinger: [92, 104, 74], duim: [58, 56, 66],
  camera: { yaw: 4, pitch: 4 }, lens: 12,
};
export const VEER = { hoofd: [38, 9.5], lijf: [30, 11], lens: [170, 24], scherp: [95, 8], oog: [210, 27], arm: [46, 11.5], vinger: [90, 16], heup: [26, 8.2] };

const basis = { boven: 1.05, onder: -1.05, hoek: 0, boog: 0, scheef: 0, pupil: 1, maat: 1, licht: 1, ruis: 0, kop: [0, 0, 0], weg: null, mini: 0 };
const s = o => ({ ...basis, ...o });
export const STEMMING = {
  rustig:       s({ boven: 0.9, onder: -0.92, boog: 0.14, pupil: 1.14, maat: 1.06 }),
  blij:         s({ onder: -0.72, boog: 0.56, pupil: 1.15, maat: 1.04, kop: [0, -5, 5], mini: 3 }),
  nieuwsgierig: s({ boven: 1.1, scheef: 0.28, pupil: 1.3, maat: 1.08, kop: [0, 5, 13], mini: 1 }),
  denken:       s({ boven: 0.42, onder: -0.7, pupil: 0.85, kop: [16, -9, -6], weg: [0.75, 0.6], mini: 2 }),
  twijfel:      s({ boven: 0.38, onder: -0.6, hoek: 0.32, scheef: -0.42, pupil: 0.85, kop: [-6, 3, -11], mini: 2 }),
  verrast:      s({ boven: 1.3, onder: -1.3, pupil: 0.5, maat: 1.16, licht: 1.1, kop: [0, -10, 0], mini: 1 }),
  moe:          s({ boven: 0.2, hoek: -0.2, pupil: 0.95, licht: 0.6, kop: [4, 15, 5] }),
  storing:      s({ boven: 0.85, ruis: 1, pupil: 0.8, kop: [-5, 6, 9], mini: 4 }),
};

export const VINGERS = {
  los:   { b: [0.25, 0.2, 0.24, 0.3, 0.36], spreid: 0.3 },
  open:  { b: [0, 0.03, 0.02, 0.03, 0.05], spreid: 1 },
  wijs:  { b: [0.75, 0, 0.88, 0.92, 0.95], spreid: 0 },
  vuist: { b: [0.85, 0.95, 0.95, 0.95, 0.95], spreid: 0 },
  plat:  { b: [0.05, 0.06, 0.06, 0.08, 0.1], spreid: 0.8 },
  schaal:{ b: [0.1, 0.16, 0.18, 0.2, 0.24], spreid: 0.6 },
  greep: { b: [0.46, 0.6, 0.63, 0.66, 0.7], spreid: 0.12 },
  duim:  { b: [0.04, 0.6, 0.63, 0.66, 0.7], spreid: 0.1 },
};

const beide = o => ({ L: o, R: o });
export const GEBAAR = {
  rust: {},
  zwaaien: { R: { pols: [985, 800, -160], elleboog: [0.7, -0.7, -0.1], vingers: [0.12, 1, 0.1], palm: [0, 0, 1], vorm: 'open', beweeg: [['x', 62, 8.4, 0], ['kantel', 0.3, 8.4, 0.5]] }, stem: 'blij', kop: [0, -2, 6] },
  wijzen: { R: { naar: 0.93, elleboog: [0.5, -0.8, -0.2], palm: [-0.35, -1, 0], vorm: 'wijs' } },
  uitleggen: {
    L: { pols: [690, 1640, 400], elleboog: [0.5, -0.8, -0.4], vingers: [0.35, 0.3, 0.9], palm: [-0.35, 1, 0.1], vorm: 'schaal', beweeg: [['y', 34, 2.6, 0], ['x', 30, 1.7, 1]] },
    R: { pols: [720, 1590, 410], elleboog: [0.5, -0.8, -0.4], vingers: [0.4, 0.35, 0.9], palm: [-0.35, 1, 0.1], vorm: 'schaal', beweeg: [['y', 40, 2.6, 2.2], ['x', 34, 1.9, 0]] },
  },
  schouders: { ...beide({ pols: [860, 1600, 330], elleboog: [0.6, -0.6, -0.6], vingers: [0.8, 0.15, 0.6], palm: [-0.1, 1, 0.1], vorm: 'schaal' }), hef: 1, stem: 'twijfel', kop: [0, 2, 10] },
  landen: { R: { pols: [735, 1545, 400], elleboog: [0.5, -0.8, -0.4], vingers: [0.45, 0.12, 0.9], palm: [-0.05, 1, 0], vorm: 'plat' }, kop: [0, 4, 0] },
  knopreik: { R: { naar: 0.97, elleboog: [0.8, -0.5, -0.05], palm: [-0.15, -0.3, 0.94], vorm: 'open' }, kop: [0, -4, 5], stem: 'nieuwsgierig' },
  knopvast: { R: { pols: [460, 1100, 480], elleboog: [0.58, -0.74, -0.3], vingers: [0.73, 0.1, -0.68], palm: [0.68, 0, 0.73], vorm: 'greep' }, kop: [0, 10, -4] },
  knopdruk: { R: { pols: [460, 1100, 480], elleboog: [0.58, -0.74, -0.3], vingers: [0.73, 0.1, -0.68], palm: [0.68, 0, 0.73], vorm: 'duim' }, kop: [0, 13, -2], stem: 'nieuwsgierig' },
  juichen: { ...beide({ pols: [1010, 640, 60], elleboog: [1, -0.4, 0], vingers: [0.25, 1, 0], palm: [-0.4, 0, 1], vorm: 'vuist', beweeg: [['y', 46, 9, 0]] }), stem: 'blij', kop: [0, -8, 0] },
  // Nieuwe komische & sociale gebaren
  buigen: {
    R: { pols: [180, 1740, 340], elleboog: [0.65, -0.65, -0.2], vingers: [-0.95, 0.08, 0.2], palm: [0.1, 0.2, -0.95], vorm: 'plat', beweeg: [['x', 42, 2.4, 0]] },
    L: { pols: [820, 1840, -120], elleboog: [0.8, -0.5, -0.4], vingers: [0.6, -0.6, -0.4], palm: [-0.4, 0.2, 0.85], vorm: 'open' },
    buig: 1, stem: 'blij', kop: [0, 18, 0],
  },
  handenOpHeup: {
    ...beide({ pols: [450, 1840, 90], elleboog: [0.98, -0.25, -0.25], vingers: [-0.65, -0.65, 0.35], palm: [-0.85, 0.15, 0.45], vorm: 'vuist' }),
    stem: 'blij', kop: [0, -4, 8],
  },
  applaus: {
    L: { pols: [240, 1460, 450], elleboog: [0.75, -0.65, -0.25], vingers: [-0.15, 0.88, 0.4], palm: [-0.95, 0.15, 0.2], vorm: 'plat', beweeg: [['x', 74, 13, 0]] },
    R: { pols: [240, 1460, 450], elleboog: [0.75, -0.65, -0.25], vingers: [-0.15, 0.88, 0.4], palm: [-0.95, 0.15, 0.2], vorm: 'plat', beweeg: [['x', 74, 13, 0]] },
    stem: 'blij', kop: [0, -5, 4],
  },
  kijken: {
    R: { pols: [430, 810, 320], elleboog: [0.8, -0.4, 0.3], vingers: [-0.85, 0.1, 0.5], palm: [0.1, -0.95, 0.25], vorm: 'plat', beweeg: [['y', 18, 2.2, 0]] },
    stem: 'nieuwsgierig', kop: [0, 7, -9],
  },
};
