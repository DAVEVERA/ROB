// Camera, sensor, koelblok, oren, halsringen en kraag.
import { P, plek, zet, doos, draai, cil, buis, moer, ring, plaat, rondVak, veelhoek, slang, langs, k } from './vorm.js';
import { HALS, KLEMMEN } from './figuur.js';
import * as THREE from 'three';

const H = Math.PI / 2;

export function hoofdMechaniek(v) {
  camera(v.camera, v.scherpstel, v.hoofd);
  sensor(v.hoofd);
  koelblok(v.hoofd);
  oren(v.hoofd);
  kleinGoed(v.hoofd);
}

function camera(c, s, hoofd) {
  const m = plek(213, 146, 128, { yaw: -5, pitch: 2 });
  c.voeg(doos(124, 118, 150, 9, 3), 'staal', zet(m, 2, 0, -80));
  c.voeg(plaat(rondVak(126, 120, 12), 16, 4), 'staal', zet(m, 2, 0, 6));
  c.voeg(doos(92, 20, 110, 6), 'staal', zet(m, 2, 62, -70), { tint: 0.9 });
  c.voeg(doos(44, 12, 60, 4), 'staal', zet(m, -2, 72, -64), { tint: 0.8 });
  c.voeg(doos(100, 14, 120, 5), 'donker', zet(m, 2, -60, -76));
  for (const [x, y] of [[-49, 47], [51, 47], [-49, -47], [51, -47]]) {
    c.voeg(draai([[13, 0], [13, 3], [9, 4], [9, 0]], 20, 0.8), 'staal', zet(m, x, y, 6, H), { tint: 0.7 });
    c.punt('schroef', m, x, y, 7, 0.95);
  }
  for (const [x, y] of [[57, -10], [57, 4], [57, 20], [-55, -14], [14, 54]]) c.punt('gat', m, x, y, 6, 0.5);
  // zijknop en slangaansluiting
  c.voeg(cil(20, 12, 24), 'donker', zet(m, -70, 8, -50, 0, 0, H));
  c.voeg(cil(14, 22, 20), 'staal', zet(m, -70, 8, -50, 0, 0, H), { tint: 0.7 });
  c.voeg(doos(10, 50, 60, 3), 'donker', zet(m, -64, -30, -60));
  c.voeg(cil(13, 9, 20), 'donker', zet(m, 0, 80, -46));
  c.voeg(cil(8, 26, 16), 'gietsel', zet(m, 0, 92, -46), { tint: 1.6 });
  hoofd.voeg(cil(12.5, 32, 20), 'rubber', langs(P(220, 62, 90), new THREE.Vector3(1, 0.16, 0)), { tint: 1.4 });
  // lens
  c.voeg(draai([[45, 0], [45, 16], [42, 26], [39, 26], [37, 20], [34, 20], [33, 6], [30, 4], [30, 0]], 48, 1), 'gietsel', zet(m, 8, -1, 6, H), { tint: 1.9 });
  c.voeg(buis(46.5, 40, 5, 48, 1), 'donker', zet(m, 8, -1, 10, H), { tint: 0.8 });
  s.voeg(draai([[20, 2], [31, 4], [30, 13], [27, 14.5], [25, 9], [22, 9], [21, 4]], 40, 0.8), 'gietsel', zet(m, 8, -1, 6, H), { tint: 2.2 });
  s.voeg(buis(24.5, 23, 2, 40, 0.5), 'donker', zet(m, 8, -1, 16.5, H), { tint: 0.7 });
  s.voeg(new THREE.SphereGeometry(30, 28, 10, 0, 6.2832, 0, 0.82), 'spiegel', zet(m, 8, -1, -9, H), { rand: 'geen' });
  s.voeg(buis(13, 11, 1.4, 28, 0.3), 'donker', zet(m, 8, -1, 18.4, H), { tint: 0.35 });
  s.voeg(buis(6.4, 5, 1, 22, 0.2), 'chroom', zet(m, 8, -1, 20.6, H), { tint: 0.3 });
  for (let i = 0; i < 14; i++) { const t = i * 0.4488; s.voeg(doos(3.4, 3, 6, 0.8, 1), 'donker', zet(zet(m, 8, -1, 0, 0, 0, t), 0, 29.6, 16.5), { tint: 0.7 }); }
  // voet
  const v = plek(211, 214, 74);
  hoofd.voeg(doos(226, 40, 76, 8), 'gietsel', plek(226, 257, 84), { tint: 0.7 }); hoofd.voeg(doos(190, 16, 60, 6), 'gietsel', plek(226, 235, 84), { tint: 0.9 });
  hoofd.voeg(moer(19, 24), 'chroom', zet(v, 0, -6, 0, 0, 0.3), { tint: 0.7 });
  hoofd.voeg(cil(20, 6), 'chroom', zet(v, 0, 6, 0), { tint: 0.6 });
  hoofd.voeg(cil(13.5, 24), 'chroom', zet(v, 0, -28, 0), { tint: 0.6 });
  hoofd.voeg(cil(17, 14), 'donker', zet(v, 0, 16, 0));
  for (const [x, y, r, h] of [[136, 246, 17, 18], [168, 252, 12, 16], [206, 252, 24, 12], [324, 250, 16, 18], [262, 218, 12, 24], [298, 220, 14, 14], [154, 218, 15, 22], [154, 236, 21, 16], [252, 222, 20, 20], [258, 240, 26, 14], [286, 236, 10, 26], [180, 240, 22, 14], [238, 236, 14, 22]]) {
    const q = plek(x, y, 112); hoofd.voeg(cil(r, h), 'gietsel', q, { tint: 2.6 }); hoofd.voeg(cil(r + 2, 4), 'gietsel', zet(q, 0, h / 2, 0), { tint: 3 });
  }
}

function sensor(h) {
  const m = plek(361, 168, 126, { yaw: 2 });
  h.voeg(doos(130, 62, 74, 8, 3), 'gietsel', zet(m, 0, 0, -46), { tint: 1.6 });
  h.voeg(plaat(rondVak(142, 68, 11), 20, 4, [rondVak(106, 45, 17, 0, 0, THREE.Path)]), 'staal', zet(m, 0, 0, 6));
  h.voeg(plaat(rondVak(114, 52, 20), 4, 1.5, [rondVak(105, 44, 17, 0, 0, THREE.Path)]), 'chroom', zet(m, 0, 0, 8), { tint: 0.8 });
  h.voeg(plaat(rondVak(110, 50, 18), 3, 0), 'gietsel', zet(m, 0, 0, -7), { tint: 0.6 });
  for (const [x, r] of [[-30, 15], [31, 15], [0, 11]]) {
    h.voeg(draai([[r, 0], [r, 8], [r * 0.82, 9], [r * 0.7, 4], [r * 0.7, 0]], 30, 0.6), 'gietsel', zet(m, x, 0, -7, H), { tint: r > 12 ? 2.6 : 1.6 });
    h.voeg(new THREE.SphereGeometry(r * 0.8, 20, 8, 0, 6.2832, 0, 1.1), 'spiegel', zet(m, x, 0, -7 + r * 0.12, H), { rand: 'geen' });
    if (r > 12) h.voeg(buis(r * 0.42, r * 0.34, 1, 20, 0.2), 'chroom', zet(m, x, 0, 5.6, H), { tint: 0.25 });
  }
  for (const [x, y] of [[-59, 24], [59, 24], [-59, -24], [59, -24]]) h.punt('schroef', m, x, y, 6, 0.82);
  h.voeg(doos(118, 14, 60, 4), 'gietsel', zet(m, 0, -40, -40), { tint: 1.4 });
  h.voeg(cil(12, 18), 'gietsel', plek(314, 126, 100), { tint: 2 });
  h.voeg(cil(9, 26, 20), 'donker', plek(287, 152, 104), { tint: 0.6 });
  for (const [x, y, r, q] of [[312, 212, 18, 18], [312, 230, 13, 20], [340, 236, 18, 12]]) h.voeg(cil(r, q), 'gietsel', plek(x, y, 80), { tint: 1.6 });
  h.voeg(doos(92, 13, 60, 4), 'gietsel', plek(398, 219, 90), { tint: 2 });
  h.voeg(doos(60, 12, 50, 4), 'gietsel', plek(300, 248, 90), { tint: 1.6 });
  h.voeg(cil(17, 10), 'gietsel', plek(378, 130, 70), { tint: 1.4 });
}

function koelblok(h) {
  const m = plek(612, 146, 136, { yaw: 1.5 }), sl = [];
  for (let x = -66; x <= 82; x += 14.2) sl.push(rondVak(7, 50, 3.5, x, 0, THREE.Path));
  h.voeg(plaat(rondVak(250, 95, 7), 9, 1.8, sl), 'lak', m, { tint: 0.7 });
  h.voeg(doos(246, 91, 150, 6), 'lak', zet(m, 0, 0, -83), { tint: 0.7 });
  h.voeg(plaat(rondVak(200, 62, 4), 2, 0), 'zwart', zet(m, 0, 0, -7.4));
  for (const [x, y] of [[-109, 34], [111, 35], [-109, -34], [111, -34]]) h.punt('schroef', m, x, y, 0, 1);
  for (const s of [-1, 1]) {
    h.voeg(cil(20, 14, 24), 'gietsel', zet(m, s * 130, 14, -60, 0, 0, H), { tint: 2 });
    h.voeg(doos(16, 56, 60, 5), 'gietsel', zet(m, s * 130, -16, -70), { tint: 1.5 });
  }
  h.voeg(doos(270, 14, 130, 5), 'gietsel', plek(616, 212, 128), { tint: 1.8 });
  h.voeg(doos(80, 12, 50, 4), 'gietsel', plek(516, 214, 170), { tint: 2.2 });
  h.voeg(doos(46, 12, 40, 5), 'gietsel', plek(722, 208, 160), { tint: 2.4 });
  h.voeg(doos(74, 12, 50, 3), 'lak', plek(592, 223, 178), { tint: 2 });
  h.voeg(cil(13, 10, 24), 'donker', plek(652, 97, 104)); h.voeg(cil(12, 12, 24), 'donker', plek(652, 88, 104), { tint: 1.4 });
  // koppelingen
  const a = plek(573, 215, 174);
  h.voeg(draai([[0, 0], [13, 0], [13, 8], [11.5, 10], [11.5, 34], [13.5, 36], [13.5, 48], [12, 50], [12, 58], [10, 60], [10, 72], [0, 72]], 28, 1), 'chroom', a, { tint: 0.75 });
  const b = plek(609, 215, 178);
  h.voeg(draai([[0, 0], [10, 0], [10, 6], [14, 7], [14, 22], [11.5, 24], [11.5, 34], [0, 34]], 28, 1), 'chroom', b, { tint: 0.75 });
}

function oren(h) {
  const stang = (x, y0, y1, r, dik, z, soort, tint) => {
    const m = plek(x, (y0 + y1) / 2, z);
    h.voeg(plaat(rondVak(r * 2, y1 - y0, r), dik, 2.5), soort, zet(m, dik / 2, 0, 0, 0, H, 0), { tint });
  };
  const schijf = (x, y, r, dik, z, soort = 'donker', tint = 1) =>
    h.voeg(draai([[0, -dik / 2], [r, -dik / 2], [r, dik / 2], [r * 0.72, dik / 2], [r * 0.66, dik / 2 - 3], [0, dik / 2 - 3]], 36, 2), soort, zet(plek(x, y, z), 0, 0, 0, 0, 0, x < 561 ? H : -H), { tint });
  // links
  stang(76, 303, 441, 20, 13, 40, 'donker', 0.8); stang(55, 371, 562, 20, 15, 40, 'donker', 0.75);
  schijf(94, 322, 19, 15, 40); schijf(36, 407, 32, 19, 40, 'donker', 1.5); schijf(86, 408, 17, 14, 40, 'gietsel', 1.6);
  schijf(47, 407, 28, 6, 40, 'gietsel', 1); schijf(66, 533, 28, 16, 40); schijf(80, 535, 24, 10, 40, 'gietsel', 2);
  schijf(65, 407, 24, 8, 40, 'gietsel', 1); h.voeg(cil(9, 70, 16), 'donker', zet(plek(100, 408, 40), 0, 0, 0, 0, 0, H));
  h.voeg(cil(9, 60, 16), 'donker', zet(plek(110, 322, 40), 0, 0, 0, 0, 0, H)); h.voeg(cil(9, 30, 16), 'donker', zet(plek(84, 535, 40), 0, 0, 0, 0, 0, H));
  h.voeg(doos(12, 40, 34, 5), 'gietsel', plek(82, 640, 50), { tint: 2 });
  // rechts
  stang(1045, 307, 443, 20, 13, 40, 'donker', 0.8); stang(1064, 373, 567, 20, 15, 40, 'donker', 0.75);
  schijf(1085, 410, 32, 21, 40, 'donker', 1.5); schijf(1073, 410, 28, 6, 40, 'gietsel', 1); schijf(1034, 412, 17, 14, 40, 'gietsel', 1.6);
  schijf(1048, 536, 29, 18, 40, 'donker', 1.2); schijf(1034, 536, 22, 10, 40, 'gietsel', 2); schijf(1024, 538, 31, 10, 40); schijf(1012, 538, 27, 8, 40, 'gietsel', 1.4);
  for (const [x, y, l] of [[1020, 322, 60], [1020, 410, 70], [1000, 536, 80]]) h.voeg(cil(9, l, 16), 'donker', zet(plek(x, y, 40), 0, 0, 0, 0, 0, H));
}

function kleinGoed(h) {
  // onderkant: verdeelblokken waar de slangen in steken
  for (const [x, y, b, g, z, d, t] of [[262, 702, 330, 38, 156, 90, 0.8], [330, 726, 170, 30, 110, 120, 0.9], [862, 698, 214, 42, 156, 90, 0.8], [806, 724, 150, 30, 110, 120, 0.9], [204, 714, 64, 16, 172, 60, 2.4], [152, 700, 34, 20, 168, 50, 2], [250, 696, 26, 24, 166, 40, 2.6], [928, 710, 44, 18, 172, 60, 2.4], [880, 700, 30, 26, 166, 50, 2], [772, 708, 34, 18, 168, 50, 2.6], [372, 712, 60, 18, 172, 60, 2.2], [418, 700, 26, 26, 166, 40, 2]])
    h.voeg(doos(b, g, d, 7), 'gietsel', plek(x, y, z - d / 2), { tint: t });
  const plaatje = (x, y, b, g, z, n = 2) => {
    const m = plek(x, y, z);
    h.voeg(plaat(rondVak(b, g, 3), 7, 2), 'staal', m, { tint: 0.85 }); h.voeg(doos(b - 6, g - 4, 40, 2), 'gietsel', zet(m, 0, 0, -26));
    if (n > 1) { h.punt('schroef', m, -b / 2 + 9, 1, 0, 0.62); h.punt('schroef', m, b / 2 - 9, 1, 0, 0.62); } else h.punt('gat', m, 0, 0, 0, 0.8);
  };
  plaatje(227, 462, 67, 24, 170); plaatje(899, 463, 76, 24, 174); plaatje(289, 706, 51, 27, 176); plaatje(831, 705, 47, 29, 180);
  plaatje(433, 459, 24, 28, 180, 1); plaatje(703, 459, 24, 28, 180, 1); plaatje(435, 676, 24, 25, 180, 1); plaatje(715, 677, 24, 25, 180, 1);
  for (const x of [163, 962]) {
    const m = plek(x, x < 500 ? 467 : 471, 164);
    h.voeg(moer(14, 18), 'chroom', zet(m, 0, 5, 0), { tint: 0.7 }); h.voeg(cil(13, 12), 'chroom', zet(m, 0, -11, 0), { tint: 0.7 }); h.voeg(cil(9, 50), 'donker', m, { tint: 0.5 });
  }
  for (const x of [706, 718]) h.voeg(cil(14, 9, 26), 'donker', zet(plek(x, 607, 168), 0, 0, 0, 0, 0, H), { tint: 1.3 });
  h.voeg(doos(18, 32, 26, 7), 'donker', plek(972, 607, 172), { tint: 1.6 });
  for (const [x, y, r, q] of [[285, 470, 16, 18], [333, 466, 16, 12], [333, 480, 13, 14], [120, 470, 9, 20], [375, 474, 13, 16], [172, 690, 14, 10], [806, 530, 12, 12], [758, 506, 11, 12]])
    h.voeg(cil(r, q), 'gietsel', plek(x, y, 150), { tint: 2.4 });
}

export function hals(botten, v, borst) {
  const m0 = y => plek(HALS.x, y, 0), r = HALS.straal;
  HALS.ringen.forEach(([a, b], i) => {
    const h = b - a, m = m0((a + b) / 2), c = v[i];
    c.voeg(draai([[0, -h / 2], [r - 2, -h / 2], [r, -h / 2 + 2], [r, h / 2 - 2], [r - 2, h / 2], [0, h / 2]], 44, 1.6), 'staal', m, { tint: 0.95 });
    for (let j = 0; j < 6; j++) {
      const t = j * Math.PI / 3 + (i % 2 ? 0 : 0), q = zet(m, Math.sin(t) * r, 0, Math.cos(t) * r, 0, t, 0);
      c.punt('gat', q, 0, 0, 0, 0.62);
    }
    const n = HALS.ringen[i + 1]?.[0] ?? 1050, g = n - b;
    c.voeg(cil(HALS.kern, g + 6, 32, 1), 'gietsel', m0(b + g / 2), { tint: 1.6 });
    if (g > 14) c.voeg(cil(HALS.kern + 5, 5, 32, 1.4), 'donker', m0(b + g / 2), { tint: 0.7 });
  });
  // kogel onder het hoofd
  v[0].voeg(new THREE.SphereGeometry(40, 28, 18), 'donker', m0(742), { rand: 'geen' });
  for (const [y, r] of [[1048, 46], [1057, 52], [1066, 47], [1075, 55]]) borst.voeg(cil(r, 9, 36, 2.5), 'gietsel', m0(y), { tint: 2 });
  // kraag
  const K = HALS.kraag, m = m0(K.y), R = K.straal, G = K.glas;
  borst.voeg(draai([[0, 26], [66, 26], [66, 22], [R - 8, 22], [R, 15], [R, -4], [R - 3, -7], [G, -7]].reverse(), 64, 2), 'staal', m);
  borst.voeg(draai([[G, -62], [G, -2]], 64, 0), 'spiegel', m); borst.voeg(cil(G - 1, 70, 48), 'zwart', zet(m, 0, -32, 0));
  borst.voeg(draai([[G, -53], [R, -56], [R + 1, -58], [R + 1, -86], [R - 7, -94], [R - 12, -100], [0, -100]].reverse(), 64, 2), 'staal', m);
  borst.voeg(cil(62, 34, 40), 'gietsel', zet(m, 0, -112, 0), { tint: 1.5 }); borst.voeg(cil(74, 10, 40), 'gietsel', zet(m, 0, -128, 0), { tint: 1.8 });
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) * Math.PI / 4;
    borst.punt('bout', m, Math.sin(t) * 82, 22, Math.cos(t) * 82, 0.86, 'y');
  }
  for (const s of [-1, 1]) {
    const w = plek(561 + s * 130, 1128, 66, { yaw: s * 8 });
    borst.voeg(plaat(veelhoek([[-14 * s, 67], [14 * s, 67], [14 * s, -42], [-10 * s, -68], [-26 * s, -68], [-26 * s, -46], [-14 * s, -40]].reverse().map(p => p), 4), 11, 2.5), 'staal', w, { tint: 0.95 });
    borst.punt('schroef', w, 0, 52, 0, 0.85); borst.punt('schroef', w, 0, -23, 0, 0.85); borst.punt('gat', w, -14 * s, -56, 0, 0.6);
    borst.voeg(doos(20, 110, 60, 4), 'gietsel', zet(w, 0, 0, -42), { tint: 1.4 });
  }
}

export function klemmen(ringen) {
  for (const [x, y, b, z, s] of KLEMMEN) {
    const m = plek(x, y, z), v = ringen[HALS.ringen.reduce((a, r, i) => Math.abs((r[0] + r[1]) / 2 - y) < Math.abs((HALS.ringen[a][0] + HALS.ringen[a][1]) / 2 - y) ? i : a, 0)];
    v.voeg(doos(b, 16, 7, 3), 'staal', m);
    v.voeg(plaat(rondVak(b * 0.42, 5, 2), 2, 0.6), 'donker', zet(m, 0, 0, 5), { tint: 0.7 });
    for (const q of s ? [s] : [-1, 1]) {
      v.voeg(doos(22, 25, 12, 5), 'staal', zet(m, q * (b / 2 - 11), 0, 1)); v.punt('schroef', m, q * (b / 2 - 11), 0, 7.5, 0.62);
    }
    for (const q of [-1, 1]) v.voeg(doos(20, 22, 30, 6), 'donker', zet(m, q * (b / 2 - 11), 0, -14));
  }
}

/* ---------- beweging ---------- */

const G = Math.PI / 180, wereld = new THREE.Vector3(), lok = new THREE.Vector3();
export const veer = (s, doel, [k, d], dt) => { s.v += (k * (doel - s.x) - d * s.v) * dt; s.x += s.v * dt; return s.x; };
const V = (x = 0) => ({ x, v: 0 });

export function maakMechaniek(b) {
  const rust = b.scherpstel.position.clone(), plaat = b.plaat.position.clone();
  return { rust, plaat, lx: V(), ly: V(), scherp: V(), doel: 0, vorig: new THREE.Vector3(0, 7, 14), draai: 0, toeren: 5, wacht: 3 };
}
// De lens draait als eerste en zoekt scherpte. Rotor en borstplaat ademen mee.
export function beweegMechaniek(m, b, r, dt) {
  const { GRENS, VEER } = r.data, L = GRENS.lens, C = GRENS.camera;
  b.hoofd.worldToLocal(wereld.copy(r.punt)); lok.copy(wereld).sub(b.camera.position).sub(m.rust);
  const y = Math.max(-L - C.yaw, Math.min(L + C.yaw, Math.atan2(lok.x, Math.max(0.5, lok.z)) / G)), p = Math.max(-L - C.pitch, Math.min(L + C.pitch, -Math.atan2(lok.y, Math.max(0.5, lok.z)) / G));
  veer(m.lx, y, VEER.lens, dt); veer(m.ly, p, VEER.lens, dt);
  const cy = Math.max(-C.yaw, Math.min(C.yaw, m.lx.x * 0.3)), cp = Math.max(-C.pitch, Math.min(C.pitch, m.ly.x * 0.3));
  b.camera.rotation.set(cp * G, cy * G, 0, 'YXZ');
  if (r.punt.distanceTo(m.vorig) > 1.6 || (m.wacht -= dt) < 0) { // opnieuw scherpstellen
    m.vorig.copy(r.punt); m.wacht = 5 + r.kans() * 6; m.doel = (r.kans() - 0.5) * 1.6; m.scherp.v += (r.kans() < 0.5 ? -1 : 1) * 9;
  }
  const s = Math.max(-1, Math.min(1, veer(m.scherp, m.doel, VEER.scherp, dt)));
  b.scherpstel.rotation.set(Math.max(-L, Math.min(L, m.ly.x - cp)) * G, Math.max(-L, Math.min(L, m.lx.x - cy)) * G, s * 1.1, 'YXZ');
  b.scherpstel.position.copy(m.rust); b.scherpstel.position.z += s * 0.03;
  const vuil = r.maat?.klus.stof ?? 0; m.toeren += ((r.kalm ? 1.2 : 4 + r.spanning * 9) * (1 - 0.94 * vuil * vuil) - m.toeren) * Math.min(1, dt * 1.4); m.draai = (m.draai + m.toeren * dt) % (Math.PI * 2); b.rotor.rotation.z = -m.draai;
  const a = r.adem; b.plaat.position.copy(m.plaat); b.plaat.position.z += a * 0.022; b.plaat.position.y += a * 0.012; b.plaat.rotation.x = -a * 0.006;
  const hf = r.hef.x * 0.018; b.schouderL.rotation.z = -a * 0.0045 - hf; b.schouderR.rotation.z = a * 0.0045 + hf;
}
