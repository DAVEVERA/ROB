// Botten en alles wat stijf aan de romp hangt. Armen en handen volgen in stap 2 en 5.
import * as THREE from 'three';
import { P, W, stuk, zuiger, naar, plek, zet, doos, draai, cil, buis, moer, ring, plaat, rondVak, veelhoek, slang, langs, kans, k } from './vorm.js';
import { HALS, BORST, LIJF } from './figuur.js';
import { MERK } from './merk.js';
import { draadjeBotten, bouwDraadje } from './draadje.js';
import { tvBotten, bouwTvs } from './tvs.js';
import { rupsBotten, bouwRups } from './rups.js';
import { bouwGerei } from './klus.js';
import { VLIES, rand } from './kern.js';
import { benen } from './benen.js';
import { maatjeBotten, bouwMaatje } from './maatje.js';
import { garageBotten, bouwGarage } from './garage.js';
import { GRENS } from './gebaren.js';

const H = Math.PI / 2;

export const WERVELS = 5, ZUIGERS = 20;
export function botten() {
  const b = {}, wortel = new THREE.Group();
  const bot = (naam, ouder, p) => {
    const g = new THREE.Group(); g.name = naam;
    ouder.updateWorldMatrix(true, false); g.position.copy(ouder.worldToLocal(p.clone())); ouder.add(g); return (b[naam] = g);
  };
  b.wortel = wortel;
  // heup, wervels van onder naar boven, borst
  let rugg = bot('heup', wortel, W(561, LIJF.heup[1] - 40, 0)); const T = LIJF.taille;
  for (let i = WERVELS - 1; i >= 0; i--) rugg = bot('taille' + i, rugg, W(561, T.boven + (T.onder - T.boven) / WERVELS * (i + 0.5), 0));
  bot('borst', rugg, P(561, 1400, 0));
  bot('schouderL', b.borst, P(300, 1130, 0)); bot('schouderR', b.borst, P(820, 1130, 0));
  let ouder = b.borst;
  for (let i = HALS.ringen.length - 1; i >= 0; i--) ouder = bot('hals' + i, ouder, P(HALS.x, (HALS.ringen[i][0] + HALS.ringen[i][1]) / 2, 0));
  bot('hoofd', ouder, P(...HALS.spil));
  bot('camera', b.hoofd, P(211, 205, 74)); bot('scherpstel', b.camera, P(221, 147, 119));
  bot('plaat', b.borst, P(561, 1500, 120)); bot('rotor', b.schouderL, P(159, 1114, 108)); b.rotor.rotation.order = 'YXZ';
  for (const [n, t] of [['L', -1], ['R', 1]]) {
    const q = ([x, y, z]) => W(561 + t * x, y, z), sp = q(LIJF.schouder), ep = q(LIJF.elleboog), wp = q(LIJF.pols);
    bot('juk' + n, b['schouder' + n], sp); bot('armkop' + n, b['juk' + n], sp); bot('arm' + n, b['armkop' + n], sp);
    bot('onderarm' + n, b['arm' + n], ep); bot('draai' + n, b['onderarm' + n], ep); bot('hand' + n, b['draai' + n], wp);
    for (const { naam, ouder: o, plek: p } of vingerBotten(t, n)) bot(naam, b[o], p);
    bot('dij' + n, b.heup, q(LIJF.heup)); bot('scheen' + n, b['dij' + n], q(LIJF.knie)); bot('voet' + n, b['scheen' + n], q(LIJF.enkel));
  }
  maatjeBotten(bot, b); garageBotten(bot, b); draadjeBotten(bot, b); rupsBotten(bot, b); tvBotten(bot, b);
  for (let i = 0; i < ZUIGERS; i++) { bot('buis' + i, wortel, W(561, 1402)); bot('stang' + i, wortel, W(561, 1402)); }
  return b;
}

export function romp(v) { borst(v); rotor(v.rotor); links(v.schouderL); rechts(v.schouderR); taille(v); rug(v); arm(v, 'L', -1); arm(v, 'R', 1); benen(v); bouwMaatje(v); bouwGarage(v); bouwGerei(v); bouwDraadje(v); bouwTvs(v); bouwRups(v); }

// Borst: het beeldmerk als metalen schild in een frame, met roosters, beugels en ribbelslangen.
// Rand langs een gesloten omtrek. profiel: [afstand naar buiten, hoogte], van buiten naar binnen.
function krans(l, profiel) {
  const n = l.length, pos = [], nor = [], rnd = [], idx = [], nk = l.map((p, i) => { const q = l[(i + 1) % n], a = q[0] - p[0], b = q[1] - p[1], w = Math.hypot(a, b); return [b / w, -a / w]; });
  const mid = l.map((_, i) => { const a = nk[(i + n - 1) % n], b = nk[i], d = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / d, (a[1] + b[1]) / d, d]; });
  for (let j = 1; j < profiel.length; j++) {
    const [a0, z0] = profiel[j - 1], [a1, z1] = profiel[j], w = Math.hypot(a1 - a0, z1 - z0), nz = (a0 - a1) / w, no = (z1 - z0) / w, e = Math.min(1, Math.min(Math.abs(nz), Math.abs(no)) * 1.7);
    for (let i = 0; i < n; i++) {
      const b = pos.length / 3, i2 = (i + 1) % n;
      for (const [h, a, z] of [[i, a0, z0], [i2, a0, z0], [i, a1, z1], [i2, a1, z1]]) { const q = mid[h], v = q[2] > 1.87 ? [q[0] * q[2], q[1] * q[2]] : nk[i], s = Math.hypot(...v); pos.push(l[h][0] + q[0] * a, l[h][1] + q[1] * a, z); nor.push(v[0] / s * no, v[1] / s * no, nz); rnd.push(e); }
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('rnd', new THREE.Float32BufferAttribute(rnd, 1)); g.setIndex(idx); g.userData.rand = 'plaat'; return g;
}
function borst(v) {
  const p = v.plaat, m = naar(561, BORST.boven, 0, { pitch: -4 }), pad = (l, S = THREE.Shape) => { const s = new S(); l.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); s.closePath(); return s; };
  const gat = l => pad(l, THREE.Path);
  // vierkant frame achter het schild
  p.voeg(plaat(rondVak(404, 380, 14, 0, -192), 34, 5, [rondVak(352, 330, 8, 0, -192, THREE.Path)]), 'donker', zet(m, 0, 0, 138), { tint: 0.85 });
  p.voeg(plaat(rondVak(380, 356, 6, 0, -192), 8, 1), 'donker', zet(m, 0, 0, 116), { tint: 0.4 }); p.voeg(doos(372, 350, 60, 8), 'gietsel', zet(m, 0, -192, 78));
  for (const s of [-1, 1]) { p.punt('schroef', m, s * 188, -368, 138, 0.8); p.voeg(slang([[s * 96, -372], [s * 130, -352], [s * 158, -318], [s * 170, -270]].map(([x, y]) => new THREE.Vector3(x, y, 122).applyMatrix4(m)), 0.07), 'rubber', null, { tint: 1.2 }); }
  // bak in schildvorm: dikke rand, trede, verdiepte bodem
  p.voeg(krans(MERK.buiten, [[43, -44], [43, -10], [41, -4], [36.5, -0.6], [31, 0], [26, -1.6], [23.5, -5], [22.5, -12]]), 'donker', zet(m, 0, 0, 166), { tint: 1.25 });
  p.voeg(krans(MERK.buiten, [[22.8, -9], [10, -9], [7, -14]]), 'donker', zet(m, 0, 0, 166), { tint: 0.7 }); p.voeg(plaat(pad(MERK.buiten), 6, 0), 'staal', zet(m, 0, 0, 157), { tint: 0.3 }); p.voeg(krans(MERK.buiten, [[12, -1], [-4, 0]]), 'donker', zet(m, 0, 0, 154), { tint: 0.7 });
  for (const [x, y] of [[172, 31], [66, 32], [189, -88], [167, -192], [112, -276], [44, -338]]) for (const s of [-1, 1]) if (s < 0 || y < 31 || x < 100) p.punt('schroef', m, s * x, y, 166, 0.62);
  // gloed achter de letters: het schild klopt als een hart
  p.voeg(plaat(pad(MERK.buiten), 1, 0), 'gloed', zet(m, 0, 0, 158.4), { rand: 'geen' });
  // het merk zelf, geborsteld staal
  p.voeg(plaat(pad(MERK.buiten), 22, 3.2, [gat(MERK.binnen)]), 'merk', zet(m, 0, 0, 173)); for (const l of MERK.letters) p.voeg(plaat(pad(l.vorm), 20, 2.6, l.gaten.map(gat)), 'merk', zet(m, 0, 0, 171));
  // brug boven het schild met twee ribbelslangen naar de beugels
  p.voeg(doos(318, 20, 44, 5), 'donker', zet(m, 0, 50, 128), { tint: 1 });
  const V = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m), bus = (a, b, r, l, soort = 'chroom') => { const q = langs(a, b.clone().sub(a)); p.voeg(draai([[0, -6], [r, -6], [r, l * 0.3], [r * 0.86, l * 0.36], [r * 0.86, l * 0.72], [r, l * 0.78], [r, l], [0, l]], 22, 1.5), soort, q, { tint: 0.62 }); p.voeg(moer(r * 1.16, l * 0.2), soort, zet(q, 0, l * 0.12, 0), { tint: 0.5 }); };
  for (const s of [-1, 1]) {
    const a = V(s * 142, 56, 142), b = V(s * 160, 86, 156), c = V(s * 262, 12, 150), d = V(s * 256, 44, 154);
    p.voeg(slang([V(s * 156, 80, 153), V(s * 178, 112, 164), V(s * 206, 136, 168), V(s * 232, 126, 166), V(s * 246, 92, 160), V(s * 255, 46, 154)], 0.115, { rond: 10, ribbel: 0.16 }), 'staal', null, { tint: 0.75 });
    bus(a, b, 16.5, 40); bus(c, d, 16.5, 40); p.voeg(slang([V(s * 262, 14, 150), V(s * 266, -8, 146), V(s * 262, -34, 136)], 0.075), 'rubber', null, { tint: 1.3 });
    // beugel, zijbuis en rooster
    v.borst.voeg(doos(66, 34, 34, 5), 'staal', zet(m, s * 262, -46, 128), { tint: 0.85 }); v.borst.punt('schroef', m, s * 276, -46, 145, 0.8); v.borst.voeg(doos(22, 16, 8, 2), 'donker', zet(m, s * 248, -46, 146), { tint: 0.7 });
    v.borst.voeg(slang([V(s * 206, -30, 112), V(s * 252, -26, 116), V(s * 280, -36, 117), V(s * 292, -66, 117), V(s * 293, -130, 117), V(s * 290, -196, 117), V(s * 272, -238, 117), V(s * 240, -280, 116), V(s * 220, -322, 114), V(s * 208, -392, 108)], 0.15, { rond: 10, dicht: 1.4 }), 'donker', null, { tint: 1.7 });
    v.borst.voeg(doos(84, 200, 30, 6), 'gietsel', zet(m, s * 242, -140, 74), { tint: 1.3 });
    for (let i = 0; i < 6; i++) v.borst.voeg(doos(56, 7, 22, 2), 'donker', zet(m, s * 242, -84 - i * 21, 104, 0.45), { tint: 2.1 });
    v.borst.voeg(doos(20, 30, 40, 4), 'staal', zet(m, s * 214, -232, 98), { tint: 0.6 }); v.borst.punt('schroef', m, s * 214, -232, 118, 0.6);
  }
}

function rotor(v) { // los van de scheve kast, dus stijf
  const f = plek(159, 1114, 108);
  for (let i = 0; i < 7; i++) v.voeg(doos(27, 13, 2, 1), 'gietsel', zet(zet(f, 0, 0, 0, 0, 0, i * 0.8976), 21, 0, 0, 0.5), { tint: 2.6 });
  v.voeg(cil(11, 8, 24), 'gietsel', zet(f, 0, 0, 1, H), { tint: 2.6 });
}

function links(v) {
  // blok met sleuven
  let m = plek(141, 1030, 122, { yaw: -10, hel: 0.6, helZ: 0.12 }), sl = [];
  for (let i = 0; i < 9; i++) sl.push(rondVak(6, 40, 3, -46 + i * 11.6, 3, THREE.Path));
  v.voeg(plaat(rondVak(132, 78, 5), 9, 2.5, sl), 'staal', m); v.voeg(doos(128, 74, 104, 5), 'staal', zet(m, 0, 0, -61), { tint: 0.95 });
  v.voeg(plaat(rondVak(116, 60, 3), 2, 0), 'zwart', zet(m, 0, 0, -8.2));
  for (const [x, y] of [[-59, 32], [58, 32], [-59, -32], [58, -32]]) v.punt('schroef', m, x, y, 0, 0.46);
  // uitstekend deel rechts van het blok
  m = plek(226, 1006, 96, { yaw: 14, hel: -0.1 });
  v.voeg(doos(26, 74, 60, 4), 'donker', zet(m, -2, 10, -30)); v.voeg(doos(30, 9, 40, 3), 'donker', zet(m, 2, 12, 0), { tint: 0.7 });
  v.voeg(cil(9, 36, 18), 'donker', zet(m, 12, -10, 4, 0, 0, H)); v.voeg(doos(16, 30, 24, 3), 'staal', zet(m, -4, -10, 4), { tint: 0.7 });
  // achterste kast
  m = plek(296, 960, 10, { yaw: 24, hel: -0.2, helZ: 0.1 });
  v.voeg(doos(130, 62, 120, 7), 'donker', zet(m, 0, 0, -60), { tint: 0.8 }); v.voeg(doos(100, 10, 90, 5), 'gietsel', zet(m, 0, 34, -60), { tint: 2 });
  v.voeg(doos(56, 40, 90, 6), 'staal', plek(236, 956, 4, { yaw: -20, hel: 0.35 }), { tint: 0.75 });
  // taps toelopende strip met gaten
  m = plek(266, 1052, 138, { yaw: -8 });
  v.voeg(plaat(veelhoek([[-28, 86], [-2, 82], [26, -22], [24, -88], [16, -90], [-4, -36], [-12, 10], [-20, 74]].reverse(), 3), 9, 2.4), 'staal', m);
  for (const [x, y] of [[-8, 46], [0, 12], [4, -4], [8, -26], [20, -70], [2, -14]]) v.punt('gat', m, x, y, 0, 0.75);
  // ventilator
  m = plek(159, 1114, 118, { yaw: -12, hel: 0.46 });
  v.voeg(plaat(rondVak(90, 118, 8), 14, 3, [rondVak(78, 88, 39, 0, 0, THREE.Path)]), 'gietsel', m, { tint: 1.7 });
  v.voeg(doos(86, 112, 50, 6), 'gietsel', zet(m, 0, 0, -54), { tint: 0.7 });
  const f = m.clone().multiply(new THREE.Matrix4().makeScale(0.92, 1.06, 1));
  for (const r of [9, 17, 25, 33, 41]) v.voeg(ring(r, 1.35, 44), 'chroom', zet(f, 0, 0, 4), { tint: 0.8 });
  for (const a of [0.664, -0.664]) v.voeg(cil(1.7, 116, 8, 0), 'chroom', zet(m, 0, 0, 5.5, 0, 0, a), { tint: 0.9 });
  for (const [x, y] of [[-36, 46], [36, 46], [-36, -46], [36, -46]]) { v.voeg(cil(9, 8, 18), 'staal', zet(m, x, y, 2, H), { tint: 0.8 }); v.punt('schroef', m, x, y, 6, 0.62); }
  // strip naast de ventilator
  m = plek(234, 1114, 112, { yaw: 16, hel: -0.06 });
  v.voeg(plaat(rondVak(27, 142, 4), 8, 2.4), 'staal', m, { tint: 0.95 }); v.voeg(doos(12, 134, 40, 3), 'donker', zet(m, -14, 0, -24));
  for (const y of [58, 8, -28, -56]) v.punt('gat', m, 0, y, 0, 0.7);
  // koellichaam met ribben
  m = plek(207, 1246, 176, { yaw: -32, hel: 0.3, helZ: 0.12 });
  v.voeg(doos(146, 118, 14, 3), 'donker', zet(m, -75, 0, -30)); v.voeg(doos(140, 108, 40, 3), 'gietsel', zet(m, -75, 0, -60));
  for (let i = 0; i < 6; i++) v.voeg(doos(150, i % 5 ? 7 : 20, 34, 2.4), 'staal', zet(m, -75, i === 0 ? 50 : i === 5 ? -50 : 50 - i * 20, -16), { tint: 0.85 });
  for (const y of [50, -50]) { v.punt('gat', m, -140, y, 1.5, 0.8); v.punt('gat', m, -14, y, 1.5, 0.6); }
  m = plek(236, 1246, 152, { yaw: 36, hel: -0.16 });
  v.voeg(doos(72, 122, 60, 5), 'staal', zet(m, 0, 0, -30), { tint: 1 }); v.voeg(doos(2.5, 116, 4, 1), 'donker', zet(m, 6, 0, 0), { tint: 0.4 });
  v.punt('schroef', m, 22, 36, 0, 0.8); v.punt('schroef', m, 16, -40, 0, 0.72);
  // koppeling onder
  m = plek(183, 1334, 124);
  v.voeg(moer(24, 26), 'chroom', zet(m, 0, 8, 0, 0, 0.2), { tint: 0.75 }); v.voeg(cil(24, 5, 30), 'chroom', zet(m, 0, 23, 0), { tint: 0.6 }); v.voeg(cil(20, 16, 30), 'chroom', zet(m, 0, -14, 0), { tint: 0.7 });
  v.voeg(cil(21, 12, 30), 'donker', zet(m, 0, 30, 0)); v.voeg(cil(15, 14, 24), 'donker', zet(m, 0, -28, 0));
  // plaatje links buiten
  m = plek(71, 1110, 74, { yaw: -16, hel: 0.14 });
  v.voeg(plaat(rondVak(38, 92, 4), 9, 2.5), 'staal', m, { tint: 0.85 }); v.voeg(doos(30, 60, 40, 4), 'donker', zet(m, 12, -8, -30));
  v.punt('schroef', m, -7, 30, 0, 0.55); v.punt('gat', m, 0, -8, 0, 1.2); v.punt('gat', m, -6, -34, 0, 1);
  // donkere cilinder en strip
  v.voeg(draai([[0, -150], [36, -150], [36, 60], [30, 72], [0, 72]], 32, 2), 'gietsel', plek(80, 1330, 50, { roll: -7 }), { tint: 1.7 });
  v.voeg(buis(38, 34, 10, 32), 'gietsel', plek(74, 1376, 50, { roll: -7 }), { tint: 2.6 });
  m = plek(14, 1300, 30, { roll: -9 }); v.voeg(plaat(rondVak(18, 260, 8), 8, 2), 'gietsel', m, { tint: 2.4 });
}

function rechts(v) {
  // busje
  let m = plek(781, 1022, 96);
  v.voeg(draai([[0, -62], [22, -62], [31, -56], [34, -48], [34, 44], [31, 50], [31, 54], [34, 56], [34, 62], [28, 70], [16, 73], [0, 73]], 44, 1.5), 'glad', m, { tint: 0.95 });
  v.voeg(buis(42, 32, 23, 44, 3), 'glad', m, { tint: 1.15 }); v.voeg(doos(12, 25, 22, 3), 'staal', zet(m, 40, 0, 0)); v.voeg(doos(12, 25, 22, 3), 'staal', zet(m, -40, 0, 0)); v.punt('schroef', m, -40, 0, 11, 0.5); v.punt('schroef', m, 40, 0, 11, 0.5);
  v.voeg(cil(17, 8, 28), 'chroom', zet(m, 0, 76, 0), { tint: 0.6 }); v.voeg(cil(15, 24, 24), 'gietsel', zet(m, 0, 90, 0), { tint: 2.4 }); v.voeg(cil(13, 6, 24), 'gietsel', zet(m, 0, 101, 0), { tint: 2.8 });
  v.voeg(cil(8, 26, 16), 'chroom', zet(m, 20, 86, 0, 0, 0, H), { tint: 0.5 }); v.voeg(cil(14, 12, 24), 'chroom', zet(m, 0, -68, 0), { tint: 0.5 }); v.voeg(cil(11, 14, 20), 'donker', zet(m, 0, -78, 0));
  // koelblok met staande ribben
  m = plek(878, 1036, 84, { yaw: 16, hel: -0.13, helZ: 0.05 });
  v.voeg(doos(100, 104, 60, 3), 'gietsel', zet(m, 0, 0, -44), { tint: 1.1 });
  for (let i = 0; i < 11; i++) v.voeg(doos(4.4, 110, 74, 1.8), 'donker', zet(m, -48 + i * 9.8, 0, -34), { tint: 0.32 });
  v.voeg(doos(30, 104, 80, 3), 'gietsel', zet(m, -62, -2, -50), { tint: 1.6 });
  // donker ventielblok achter
  m = plek(938, 982, -10, { hel: -0.12 });
  v.voeg(doos(128, 40, 70, 6), 'gietsel', zet(m, 0, -6, -20), { tint: 1.8 });
  for (let i = 0; i < 4; i++) { v.voeg(doos(24, 30, 50, 5), 'gietsel', zet(m, -48 + i * 32, 14, -14), { tint: 2.2 }); if (i % 2) v.voeg(moer(9, 10), 'donker', zet(m, -48 + i * 32, 31, -14 + i * 6), { tint: 0.6 }); }
  v.voeg(cil(8, 110, 16), 'gietsel', zet(m, 4, 32, -40, 0, 0, H), { tint: 2.4 });
  // kast met gaatjes
  m = plek(1008, 1050, 118, { yaw: 9, hel: -0.2 });
  v.voeg(plaat(veelhoek([[-66, 34], [58, 34], [64, -30], [-52, -32]].reverse(), 5), 10, 2.8), 'staal', m); v.voeg(doos(112, 62, 90, 5), 'donker', zet(m, 0, 0, -54), { tint: 0.8 });
  for (let i = 0; i < 5; i++) { v.punt('gat', m, -34 + i * 17, 12 + (i % 2) * 2, 0, 0.8); v.punt('gat', m, -30 + i * 17, -9 - (i % 2) * 2, 0, 0.8); }
  for (const [x, y] of [[-56, 25], [51, 25], [-45, -22], [55, -21]]) v.punt('schroef', m, x, y, 0, 0.6);
  m = plek(944, 992, 66); v.voeg(cil(15, 14, 26), 'chroom', m, { tint: 0.65 }); v.voeg(cil(17, 8, 26), 'donker', zet(m, 0, -12, 0));
  // hoekbeugel
  m = plek(920, 1110, 156, { hel: -0.18, pitch: -6 });
  v.voeg(plaat(rondVak(142, 26, 4), 40, 2.8), 'staal', m, { tint: 1.05 }); v.punt('schroef', m, -56, 0, 0, 0.6); v.punt('schroef', m, 58, 0, 0, 0.55);
  // kast met ronde stekker
  m = plek(930, 1208, 164, { yaw: 14, hel: -0.15 });
  v.voeg(plaat(rondVak(138, 112, 7), 12, 3.5), 'staal', m, { tint: 1 }); v.voeg(doos(132, 106, 96, 7), 'staal', zet(m, -2, 0, -58), { tint: 0.72 });
  for (const [x, y] of [[-54, 41], [55, 41], [-54, -41], [55, -41]]) v.punt('schroef', m, x, y, 0, 0.85);
  const s = zet(m, -6, 2, 0, 0.02, 0.34, 0);
  v.voeg(draai([[0, 0], [36, 0], [36, 5], [32, 9], [29, 10], [29, 22], [32, 24], [32, 30], [27, 32], [27, 44], [31, 46], [31, 62], [28, 65], [23, 65], [21, 52], [0, 52]], 44, 1.2), 'donker', zet(s, 0, 0, 0, H), { tint: 1.25 });
  v.voeg(cil(20, 3, 30), 'zwart', zet(s, 0, 0, 53, H));
  for (let i = 0; i < 5; i++) v.voeg(cil(2.2, 9, 10, 0.6), 'chroom', zet(s, Math.sin(i * 1.2566) * 10, Math.cos(i * 1.2566) * 10, 57, H));
  v.voeg(cil(13, 22, 24), 'donker', zet(s, -2, -32, 34, 0, 0, 0), { tint: 1.5 });
  // kleine kast
  m = plek(1052, 1274, 140, { yaw: 16, hel: -0.1 });
  v.voeg(plaat(rondVak(70, 106, 7), 12, 3.5), 'staal', m, { tint: 0.95 }); v.voeg(doos(66, 102, 90, 7), 'staal', zet(m, 0, 0, -56), { tint: 0.62 });
  for (const [x, y] of [[-24, 42], [25, 42], [-24, -42], [25, -42]]) v.punt('schroef', m, x, y, 0, 0.62);
  v.voeg(buis(8, 5, 2, 20, 0.6), 'staal', zet(m, 0, 0, 0, H), { tint: 0.8 }); v.punt('gat', m, 0, 0, 0.6, 0.8);
  m = plek(990, 1326, 92, { hel: -0.16 }); v.voeg(plaat(rondVak(64, 80, 5), 10, 2.8), 'staal', m, { tint: 0.62 }); v.punt('schroef', m, -22, -26, 0, 0.6); v.punt('gat', m, 20, -30, 0, 0.6);
  // buitenste strip en geperforeerde strip
  m = plek(1078, 1138, 74, { yaw: 24, hel: -0.4 }); v.voeg(plaat(rondVak(32, 66, 5), 9, 2.6), 'staal', m, { tint: 0.75 }); v.punt('gat', m, 4, 14, 0, 0.9); v.punt('schroef', m, 4, -20, 0, 0.6);
  v.voeg(doos(32, 24, 30, 4), 'gietsel', plek(930, 1290, 110), { tint: 1.8 });
}

// Romp, zeven ringen en de kogel delen de hoeken. Hoeken in graden.
const G = Math.PI / 180;
export function houding(b, lijf, hals) {
  const N = HALS.ringen.length, g = GRENS.hals, kl = (x, m) => Math.max(-m, Math.min(m, x));
  const y = kl(hals.yaw, g.yaw) * G, p = kl(hals.pitch, g.pitch) * G, r = kl(hals.roll, g.roll) * G, w = G / (WERVELS + 1);
  for (let i = 0; i < WERVELS; i++) b['taille' + i].rotation.set(lijf.pitch * w, lijf.yaw * w, lijf.roll * w, 'YXZ');
  b.borst.rotation.set(lijf.pitch * w, lijf.yaw * w, lijf.roll * w, 'YXZ');
  for (let i = 0; i < N; i++) b['hals' + i].rotation.set(p * 0.6 / N, y * 0.76 / N, r * 0.6 / N, 'YXZ');
  b.hoofd.rotation.set(p * 0.4, y * 0.24, r * 0.4, 'YXZ');
}

/* ---------- taille en rug ---------- */

function taille(v) {
  const h = v.lijf.deel('heup'), T = LIJF.taille, R = T.straal, r = kans(61), hy = LIJF.heup[1], hx = LIJF.heup[0], m = (y, z = 0) => naar(561, y, z);
  // bodem van de borst
  v.borst.voeg(doos(600, 60, 270, 22, 3), 'gietsel', m(1618, -20), { tint: 1.8 });
  v.borst.voeg(plaat(rondVak(470, 46, 8), 12, 3), 'staal', m(1624, 122), { tint: 0.8 }); for (const x of [-215, -120, 0, 120, 215]) v.borst.punt('schroef', m(1624, 122), x, 0, 0, 0.9);
  for (const s of [-1, 1]) { v.borst.voeg(doos(70, 74, 180, 8), 'lak', naar(561 + s * 288, 1612, -20), { tint: 1.1 }); for (const z of [-60, 0, 60]) v.borst.punt('schroef', naar(561 + s * 323, 1612, -20 + z), 0, 0, 0, 0.8, 'x'); }
  // ribben om de zijkant
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const y = 1330 + i * 76, k_ = [470, 440, 392, 340][i], z = i * 6;
    const p = [W(561 + s * 180, y - 26, -262), W(561 + s * k_ * 0.82, y - 14, -222 + z), W(561 + s * (k_ + 14), y, -120), W(561 + s * (k_ + 16), y + 8, -10), W(561 + s * k_ * 0.9, y + 14, 84), W(561 + s * (k_ * 0.72), y + 18, 122)];
    v.borst.voeg(slang(p, 0.13, { rond: 10 }), i % 2 ? 'donker' : 'staal', null, { tint: 0.8 });
    v.borst.voeg(cil(20, 34, 20, 2), 'donker', naar(561 + s * (k_ * 0.72), y + 18, 122, { pitch: 90 }), { tint: 1.2 }); v.borst.punt('schroef', naar(561 + s * (k_ * 0.72), y + 18, 139), 0, 0, 0, 1);
    v.borst.voeg(doos(24, 46, 40, 5), 'staal', naar(561 + s * (k_ + 16), y + 3, -60), { tint: 0.8 }); v.borst.punt('schroef', naar(561 + s * (k_ + 28), y + 3, -60), 0, 0, 0, 0.9, 'x');
  }
  // wervels, zoals de hals maar zwaarder
  const n = WERVELS, st = (T.onder - T.boven) / n;
  for (let i = 0; i < n; i++) {
    const y = T.boven + st * (i + 0.5), w = v.lijf.deel('taille' + i);
    w.voeg(draai([[0, -13], [R - 3, -13], [R, -10], [R, 10], [R - 3, 13], [0, 13]], 48, 1.8), 'staal', m(y), { tint: 0.85 }); w.voeg(cil(R - 20, st - 6, 36, 1), 'gietsel', m(y + st / 2), { tint: 1.5 }); w.voeg(cil(R - 13, 5, 36, 1.4), 'donker', m(y + st / 2), { tint: 0.7 });
    for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4; w.punt('gat', zet(m(y), Math.sin(t) * R, 0, Math.cos(t) * R, 0, t, 0), 0, 0, 0, 0.9); }
  }
  h.voeg(cil(R - 14, 66, 36, 1.4), 'gietsel', m(T.onder + 32), { tint: 1.5 }); h.voeg(draai([[0, -8], [R + 6, -8], [R + 6, 8], [0, 8]], 44, 2), 'staal', m(1912), { tint: 0.7 });
  // twee zuigers achter het vlies
  for (const s of [-1, 1]) { zuiger(v, 'borst', 'heup', W(561 + s * 128, 1668, -172), W(561 + s * 128, 1940, -160), 20, 0.84); v.borst.voeg(doos(46, 34, 60, 5), 'donker', naar(561 + s * 128, 1656, -150), { tint: 1 }); h.voeg(doos(46, 34, 60, 5), 'donker', naar(561 + s * 128, 1950, -138), { tint: 1 }); }
  const nr = v.lijf.nr, hoog = [['heup', hy - 60], ...Array.from({ length: n }, (_, i) => ['taille' + (n - 1 - i), T.boven + st * (n - 0.5 - i)]), ['borst', 1630]].map(([q, y]) => [nr[q], W(0, y).y]);
  const opTaille = p => { let i = 0; if (p.y <= hoog[0][1]) return [hoog[0][0], hoog[0][0], 0]; while (i < hoog.length - 1 && p.y > hoog[i + 1][1]) i++; if (i === hoog.length - 1) return [hoog[i][0], hoog[i][0], 0]; const f = (p.y - hoog[i][1]) / (hoog[i + 1][1] - hoog[i][1]); return [hoog[i][0], hoog[i + 1][0], f * f * (3 - 2 * f)]; };
  // flenzen waar het vlies in klemt, boven aan de borst en onder op het bekken
  const om = f => Array.from({ length: 56 }, (_, i) => rand(i / 56 * 6.28318, f * 100)), fl = (doel, y, l, soort, t) => doel.voeg(krans(om(2.47), l), soort, naar(561, y, VLIES.z * 100, { pitch: -90 }), { tint: t });
  fl(v.borst, 1652, [[-6, -10], [9, -10], [12, -7], [12, 6], [4, 6]], 'staal', 0.75); fl(v.borst, 1642, [[2, -4], [18, -4], [20, 0], [20, 8]], 'donker', 1.2);
  fl(h, 1910, [[4, -6], [12, -6], [12, 7], [9, 10], [-6, 10]].reverse().map(([a, z]) => [a, z]).reverse(), 'staal', 0.75); fl(h, 1920, [[22, -10], [22, 0], [19, 4], [2, 4]], 'donker', 1.2);
  h.voeg(plaat(rondVak(470, 44, 8), 12, 3), 'staal', m(1932, 138), { tint: 0.8 }); for (const x of [-215, -120, 0, 120, 215]) h.punt('schroef', m(1932, 138), x, 0, 0, 0.9);
  // dikke slangen buiten het vlies, met klemmen en aftakking
  for (const s of [-1, 1]) {
    const q = (x, y, z) => W(561 + s * x, y, z), l = [q(188, 1650, 112), q(196, 1690, 119), q(222, 1744, 112), q(238, 1794, 101), q(243, 1850, 97), q(244, 1928, 92)], t_ = [q(236, 1788, 104), q(222, 1822, 119), q(194, 1864, 126), q(184, 1916, 120)], c = new THREE.CatmullRomCurve3(l, false, 'centripetal');
    h.voeg(slang(l, 0.185, { rond: 14 }), 'rubber', null, { tint: 1.1 }, opTaille); h.voeg(slang(t_, 0.095, { rond: 10 }), 'rubber', null, { tint: 1.3 }, opTaille);
    const bus = (f, R_, L, soort, tint, w, wat = h) => wat.voeg(buis(R_, R_ - 5, L, 26, 2), soort, langs(c.getPointAt(f), c.getTangentAt(f)), { tint }, w);
    bus(0.035, 27, 26, 'staal', 0.95, null, v.borst); bus(0.10, 23.5, 12, 'chroom', 0.6, null, v.borst); bus(0.5, 24, 16, 'staal', 0.95, opTaille); bus(0.565, 23, 11, 'chroom', 0.6, opTaille); bus(0.86, 23.5, 15, 'staal', 0.9, null);
    h.voeg(buis(17, 8, 16, 22, 2), 'staal', naar(561 + s * 184, 1904, 120), { tint: 0.95 }); h.voeg(buis(21, 8, 10, 22, 2), 'chroom', naar(561 + s * 184, 1914, 120), { tint: 0.6 });
  }
  // bekken
  const b = m(hy - 44);
  h.voeg(doos(hx * 2 - 60, 120, 230, 24, 3), 'gietsel', b, { tint: 2 }); h.voeg(doos(hx * 2 + 30, 34, 250, 12, 3), 'lak', zet(b, 0, 54, 0), { tint: 1.1 });
  h.voeg(plaat(veelhoek([[-hx * 0.86, 44], [hx * 0.86, 44], [hx * 0.8, -4], [66, -120], [-66, -120], [-hx * 0.8, -4]].reverse(), 12), 16, 4, [-1, 0, 1].map(i => rondVak(9, 58, 4, i * 22, -52, THREE.Path))), 'staal', zet(b, 0, 0, 136));
  h.voeg(doos(110, 120, 90, 12), 'gietsel', zet(b, 0, -46, 70), { tint: 1.2 });
  for (const [x, y] of [[-hx * 0.72, 26], [hx * 0.72, 26], [-48, -104], [48, -104], [-hx * 0.66, -4], [hx * 0.66, -4]]) h.punt('schroef', zet(b, 0, 0, 136), x, y, 0, 1);
  h.voeg(plaat(rondVak(150, 130, 10), 14, 4), 'lak', zet(b, 0, -20, -128, 0, Math.PI, 0)); for (const x of [-58, 58]) for (const y of [-68, 28]) h.punt('schroef', zet(b, 0, 0, -128, 0, Math.PI, 0), x, y, 0, 1);
}

function rug(v) {
  const b = v.borst, r = kans(77), m = naar(561, 1300, -250, { yaw: 180 });
  // ruggengraat en pak
  b.voeg(doos(430, 420, 130, 16, 3), 'lak', zet(m, 0, 0, -50), { tint: 0.9 });
  b.voeg(plaat(veelhoek([[-196, 190], [196, 190], [210, 160], [210, -150], [150, -200], [-150, -200], [-210, -150], [-210, 160]].reverse(), 10), 14, 3.5, [rondVak(196, 196, 98, -72, 62, THREE.Path), ...Array.from({ length: 9 }, (_, i) => rondVak(104, 9, 4.5, 112, 148 - i * 19, THREE.Path))]), 'staal', zet(m, 0, 0, 26), { tint: 0.85 });
  b.voeg(plaat(rondVak(380, 360, 6), 2, 0), 'zwart', zet(m, 0, 0, 16.5));
  { const f = zet(m, -72, 62, 18).multiply(new THREE.Matrix4().makeScale(1.42, 1.42, 1)); for (let i = 0; i < 9; i++) b.voeg(doos(44, 17, 2, 1), 'gietsel', zet(zet(f, 0, 0, -1, 0, 0, i * 0.698), 34, 0, 0, 0.5), { tint: 2.4 }); b.voeg(cil(17, 8, 24), 'gietsel', zet(f, 0, 0, 2, H), { tint: 2.4 });
    for (const q of [14, 27, 40, 53, 66]) b.voeg(ring(q, 1.8, 44), 'chroom', zet(f, 0, 0, 14), { tint: 0.8 }); for (const a of [0.785, -0.785]) b.voeg(cil(2.2, 142, 8, 0), 'chroom', zet(f, 0, 0, 16, 0, 0, a), { tint: 0.9 });
  }
  b.voeg(plaat(rondVak(250, 74, 8), 10, 3), 'lak', zet(m, -56, -112, 36), { tint: 1.2 }); for (const x of [-112, 112]) b.punt('schroef', zet(m, -56, -112, 36), x, 0, 0, 0.8); for (let i = 0; i < 4; i++) { b.voeg(moer(20, 14), 'chroom', zet(m, -128 + i * 48, -112, 42, H), { tint: 0.7 }); b.voeg(cil(9, 26, 16), 'gietsel', zet(m, -128 + i * 48, -112, 54, H), { tint: 1.6 }); b.voeg(slang([[-128 + i * 48, -112, 60], [-128 + i * 46, -130, 92], [-120 + i * 40, -196, 84], [-90 + i * 34, -250, 40], [-60 + i * 30, -290, 0]].map(q => new THREE.Vector3(...q).applyMatrix4(m)), 0.085, { rond: 9 }), 'rubber', null, { tint: 1.6 }); }
  b.voeg(draai([[0, 0], [46, 0], [46, 8], [40, 14], [34, 14], [34, 34], [40, 36], [40, 52], [30, 54], [27, 42], [0, 42]], 40, 1.4), 'donker', zet(m, 116, -104, 26, H), { tint: 1.2 }); b.voeg(cil(26, 3, 30), 'zwart', zet(m, 116, -104, 69, H)); for (let i = 0; i < 6; i++) b.voeg(cil(3, 9, 10, 0.6), 'chroom', zet(m, 116 + Math.sin(i * 1.047) * 15, -104 + Math.cos(i * 1.047) * 15, 73, H));
  for (const [x, y] of [[-186, 172], [186, 172], [-196, 0], [196, 0], [-186, -140], [186, -140], [0, 172], [-120, -182], [120, -182]]) b.punt('schroef', zet(m, 0, 0, 26), x, y, 0, 1.1);
  b.voeg(doos(96, 30, 60, 6), 'staal', naar(561, 1075, -190), { tint: 0.8 });
  for (let i = 0; i < 4; i++) { const y = 1545 + i * 34; b.voeg(doos(120, 24, 80, 8), 'staal', naar(561, y, -170 + i * 8), { tint: 0.8 }); b.punt('schroef', naar(561, y, -210 + i * 8, { yaw: 180 }), 0, 0, 0, 1); }
  // koelribben en busjes naast het pak
  for (const s of [-1, 1]) {
    const q = naar(561 + s * 300, 1250, -190, { yaw: 180 - s * 14 });
    for (let i = 0; i < 9; i++) b.voeg(doos(110, 7, 90, 2.4), 'donker', zet(q, 0, 90 - i * 22, 0), { tint: 0.6 }); b.voeg(doos(90, 200, 50, 5), 'gietsel', zet(q, 0, 0, -20), { tint: 1.6 });
    b.voeg(draai([[0, -120], [30, -120], [38, -108], [38, 96], [30, 110], [14, 118], [14, 134], [0, 134]], 32, 2), 'glad', naar(561 + s * 262, 1490, -180), { tint: 0.75 }); for (const y of [-60, 50]) b.voeg(buis(42, 36, 16, 32), 'donker', zet(naar(561 + s * 262, 1490, -180), 0, y, 0), { tint: 1.3 });
    b.voeg(slang([W(561 + s * 262, 1360, -180), W(561 + s * 258, 1310, -200), W(561 + s * 230, 1270, -240), W(561 + s * 190, 1262, -262)], 0.1), 'rubber', null, { tint: 1.6 });
    b.voeg(doos(150, 90, 90, 9), 'staal', naar(561 + s * 430, 1130, -150, { yaw: 180 - s * 24, hel: -s * 0.3 }), { tint: 0.7 });
    for (const [x, y] of [[-60, 32], [60, 32], [-60, -32], [60, -32]]) b.punt('schroef', naar(561 + s * 430, 1130, -150, { yaw: 180 - s * 24, hel: -s * 0.3 }), x, y, 45, 0.8);
    for (let i = 0; i < 4; i++) { const x = s * (40 + i * 34); v.huid.voeg(slang([W(561 + x * 1.1, 690, -90), W(561 + x * 1.12, 770, -150), W(561 + x * 1.15, 860, -196), W(561 + x * 1.2, 980, -230 - i * 6), W(561 + x * 1.15, 1070, -250), W(561 + x, 1130, -230)], (9 + r() * 4) / 100, { rond: 8 }), 'rubber', null, { tint: 1 + r() }, v.opHals); }
  }
  // achterkant van het hoofd
  const h = v.hoofd, a = naar(566, 480, -206, { yaw: 180 });
  h.voeg(plaat(rondVak(330, 220, 26), 16, 4, Array.from({ length: 8 }, (_, i) => rondVak(9, 96, 4.5, 20 + i * 17, 10, THREE.Path))), 'lak', a, { tint: 1.1 }); h.voeg(doos(310, 200, 60, 20, 3), 'gietsel', zet(a, 0, 0, -48), { tint: 0.9 }); h.voeg(plaat(rondVak(160, 110, 6), 2, 0), 'zwart', zet(a, 76, 10, -14));
  for (const [x, y] of [[-148, 92], [148, 92], [-148, -92], [148, -92]]) h.punt('schroef', a, x, y, 0, 1.1);
  h.voeg(draai([[0, 0], [52, 0], [52, 8], [46, 14], [40, 14], [40, 34], [46, 36], [46, 56], [34, 58], [30, 44], [0, 44]], 40, 1.4), 'donker', zet(a, -82, 10, 0, H), { tint: 1.2 }); h.voeg(cil(29, 3, 30), 'zwart', zet(a, -82, 10, 45, H));
  for (let i = 0; i < 7; i++) h.voeg(cil(3, 9, 10, 0.6), 'chroom', zet(a, -82 + Math.sin(i * 0.8976) * 17, 10 + Math.cos(i * 0.8976) * 17, 50, H));
}

/* ---------- arm en hand ---------- */

const V3 = THREE.Vector3;
// Rustpunten en assen van een arm, in wereldruimte. x: scharnieras van de elleboog.
export function armRust(s) {
  const q = ([x, y, z]) => W(561 + s * x, y, z), S = q(LIJF.schouder), E = q(LIJF.elleboog), P_ = q(LIJF.pols), u = E.clone().sub(S).normalize(), w = P_.clone().sub(E).normalize();
  const as = new V3().crossVectors(u, w).normalize(); if (as.x < 0) as.negate(); // positieve x
  const a = 38 * Math.PI / 180, d = s < 0 ? 1 : -1, neer = w.clone().negate(), t = new V3(-s * Math.sin(a), 0, Math.cos(a)).multiplyScalar(d); t.addScaledVector(neer, -t.dot(neer)).normalize();
  return { s, S, E, P: P_, u, w, as, d, t, neer, n: new V3().crossVectors(t, neer), buiging: Math.acos(Math.min(1, u.dot(w))) };
}
const handRuimte = r => { const f = LIJF.hand / 100; return new THREE.Matrix4().makeBasis(r.t, r.neer, r.n).scale(new V3(f, f, f)).setPosition(r.P); };
// duim, wijs, midden, ring, pink: plek, lengtes, rustbuiging, breedte
const VINGER = [[null, [54, 44, 36], [10, 14, 18], 25], [46, [62, 44, 34], [10, 14, 11.2], 21], [15.5, [69, 50, 36], [14, 18, 14.4], 21], [-15.5, [65, 46, 35], [19, 23, 18.4], 21], [-46, [52, 38, 31], [25, 30, 24], 21]];
function vingerRuimte(r) { // per vinger de ruimte van elk kootje in rust
  const G = Math.PI / 180, m = handRuimte(r), d = r.d;
  return VINGER.map(([x, l, b], i) => {
    let q = i ? zet(m, d * x, -160, 0, 0, 0, d * (i - 2.5) * -0.075) : zet(zet(m, d * 50, -62, -8), 0, 0, 0, 0.3, d * -0.7, d * 0.62);
    return l.map((lengte, j) => { q = zet(q, 0, j ? -l[j - 1] : 0, 0, b[j] * G, 0, 0); return q; });
  });
}
function vingerBotten(s, n) {
  return vingerRuimte(armRust(s)).flatMap((k_, i) => k_.map((m, j) => ({ naam: `v${n}${i}${j}`, ouder: j ? `v${n}${i}${j - 1}` : 'hand' + n, plek: new V3().setFromMatrixPosition(m) })));
}

function arm(v, n, s) {
  const S = v['schouder' + n], [J, K, A, O, D_, HA] = ['juk', 'armkop', 'arm', 'onderarm', 'draai', 'hand'].map(q => v.lijf.deel(q + n)), D = LIJF.dik, r = kans(s > 0 ? 81 : 82), R0 = armRust(s);
  const lk = (x, y, z, M) => new V3(x, y, z).applyMatrix4(M), nr = v.lijf.nr;
  const [m, L] = stuk(R0.S, R0.E, D, R0.as), Y = -L, c = naar(561 + s * LIJF.schouder[0], LIJF.schouder[1], LIJF.schouder[2]), dz = 52 * D + 26;
  // trommel aan de romp, juk draait om de x as, kop kantelt in het juk
  S.voeg(doos(96, 150, 150, 18, 2), 'gietsel', zet(c, -s * 164, 2, 0), { tint: 1.8 }); S.voeg(cil(84, 22, 40, 3), 'donker', zet(c, -s * 109, 0, 0, 0, 0, H), { tint: 0.8 });
  J.voeg(draai([[0, -9], [98, -9], [102, -5], [102, 5], [98, 9], [0, 9]], 44, 2.4), 'staal', zet(c, -s * 88, 0, 0, 0, 0, H), { tint: 0.85 });
  for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 + 0.3; J.punt('schroef', c, -s * 78.6, Math.cos(t) * 88, Math.sin(t) * 88, 0.9, 'x'); }
  for (const z of [1, -1]) {
    const q = zet(c, 0, 0, z * dz + (z > 0 ? 15 : 0)), sch = [[-90, 92], [-6, 96], [40, 58], [42, -28], [16, -56], [-90, -56]].map(([x, y]) => [x * s, y]);
    J.voeg(plaat(veelhoek(s > 0 ? sch.reverse() : sch, 14), 15, 4, [rondVak(76, 76, 38, -s * 6, 4, THREE.Path)]), 'lak', q, { tint: 1.1 });
    const f = z > 0 ? q : zet(zet(q, 0, 0, -15), 0, 0, 0, 0, Math.PI, 0);
    for (const [x, y] of [[-72, 74], [-12, 78], [-72, -38], [12, -42]]) J.punt('schroef', f, x * s * z, y, 0, 0.95);
    J.voeg(buis(47, 37, 5, 36, 1.4), 'staal', zet(f, -s * z * 6, 4, 2.4, H), { tint: 0.9 });
  }
  K.voeg(new THREE.SphereGeometry(58 * D, 26, 16), 'donker', c, { rand: 'geen' }); K.voeg(cil(17, 2 * dz - 4, 18), 'chroom', zet(c, 0, 0, 0, H), { tint: 0.7 });
  K.voeg(cil(34, 100, 26), 'gietsel', zet(m, 0, -80, 0), { tint: 1.8 }); K.voeg(draai([[0, -9], [56, -9], [58, -6], [58, 6], [56, 9], [0, 9]], 40, 2), 'donker', zet(m, 0, -126, 0), { tint: 1.4 });
  K.voeg(draai([[0, 0], [47, 0], [50, 4], [50, 17], [44, 23], [30, 24], [28, 19], [0, 19]], 36, 2), 'staal', zet(m, s * 40, -4, 0, 0, 0, -s * H), { tint: 0.95 }); K.voeg(moer(16, 12), 'chroom', zet(m, s * 63, -4, 0, 0, 0, H), { tint: 0.7 });
  for (const z of [1, -1]) { // hefzuigers, voor zichtbaar in het open juk
    const zz = z * (dz + 34); J.voeg(cil(9, 40, 14, 1), 'chroom', zet(c, -s * 70, 74, z * (dz + 26), H), { tint: 0.7 });
    K.voeg(doos(26, 22, dz + 40, 5), 'staal', zet(c, s * 74, -140, z * (dz + 40) / 2), { tint: 0.8 });
    zuiger(v, 'juk' + n, 'armkop' + n, lk(-s * 70, 74, zz, c), lk(s * 74, -140, zz, c), 14, 0.66);
  }
  // bovenarm: buitenframe
  const gaten = (l, b, q) => Array.from({ length: q }, (_, i) => rondVak(b, l / q - 22, b / 2, 0, l / 2 - (i + 0.5) * l / q, THREE.Path)), l1 = L - 212, ym = (-146 + Y + 66) / 2;
  for (const x of [-1, 1]) A.voeg(plaat(veelhoek([[-50, l1 / 2], [50, l1 / 2], [40, -l1 / 2], [-40, -l1 / 2]].reverse(), 10), 11, 3, gaten(l1 - 30, 30, 2)), 'staal', zet(m, x * 42 + (x > 0 ? 5.5 : -5.5), ym, 0, 0, x * H, 0), { tint: 0.85 });
  A.voeg(cil(26, l1, 20), 'donker', zet(m, 0, ym, 0), { tint: 0.6 }); for (const y of [-152, Y + 84]) A.voeg(doos(84, 24, 74, 5), 'gietsel', zet(m, 0, y, 0), { tint: 2 });
  const g = zet(m, s * 74, ym, 4, 0, s * H, 0); A.voeg(doos(92, 150, 46, 7), 'lak', zet(g, 0, 0, -16), { tint: 1.05 });
  A.voeg(plaat(rondVak(88, 146, 7), 8, 2.4, Array.from({ length: 6 }, (_, i) => rondVak(58, 7, 3.5, 0, 42 - i * 16, THREE.Path))), 'staal', zet(g, 0, 0, 14), { tint: 0.9 }); A.voeg(plaat(rondVak(72, 118, 4), 2, 0), 'zwart', zet(g, 0, 0, 7.6));
  for (const [x, y] of [[-34, 63], [34, 63], [-34, -63], [34, -63]]) A.punt('schroef', zet(g, 0, 0, 14), x, y, 0, 0.75);
  for (const [x, z, R] of [[-10, 62, 10], [20, 60, 10], [6, -66, 11], [-24, -62, 10]]) A.voeg(slang([lk(x * 0.7, -150, z * 0.8, m), lk(x * 1.2, -190, z * 1.1, m), lk(x, (Y - 170) / 2, z, m), lk(x * 1.2, Y + 100, z * 1.08, m), lk(x * 0.8, Y + 40, z * 0.7, m)], R * D / 100, { rond: 8 }), 'rubber', null, { tint: 1.2 + r() * 1.2 });
  // elleboog
  const [o, l2] = stuk(R0.E, R0.P, D, R0.as), Z = -l2;
  A.voeg(cil(44, 78, 32, 3), 'gietsel', zet(o, 0, 0, 0, 0, 0, H), { tint: 2 });
  for (const x of [-1, 1]) {
    O.voeg(draai([[0, 0], [50, 0], [50, 14], [43, 20], [26, 20], [24, 14], [0, 14]], 36, 2), 'staal', zet(o, x * 42, 0, 0, 0, 0, -x * H), { tint: 0.95 }); O.voeg(moer(18, 12), 'chroom', zet(o, x * 60, 0, 0, 0, 0, H), { tint: 0.7 });
    O.voeg(plaat(veelhoek([[-38, 6], [38, 6], [42, -104], [-42, -104]].reverse(), 8), 12, 3), 'lak', zet(o, x * 48, 0, 0, 0, x * H, 0), { tint: 1.2 });
  }
  O.voeg(draai([[0, -11], [62, -11], [64, -8], [64, 8], [62, 11], [0, 11]], 40, 2), 'donker', zet(o, 0, -112, 0), { tint: 1.3 }); for (let i = 0; i < 10; i++) { const t = i * 0.6283; O.punt('gat', zet(zet(o, 0, -112, 0), Math.sin(t) * 64, 0, Math.cos(t) * 64, 0, t, 0), 0, 0, 0, 0.8); }
  O.voeg(doos(24, 40, 26, 5), 'gietsel', zet(o, 0, -58, 48), { tint: 2 });
  zuiger(v, 'arm' + n, 'onderarm' + n, lk(0, -176, 78, m), lk(0, -46, 66, o), 13 * D, 0.62); // buigzuiger
  // onderarm voorbij de ring draait om zijn as
  D_.voeg(hoek8(58, 42, -Z - 74 - 126), 'staal', zet(o, 0, (-126 + Z + 74) / 2, 0, 0, 0.39, 0), { tint: 0.62 }); D_.voeg(cil(38, 34, 28), 'gietsel', zet(o, 0, Z + 64, 0), { tint: 2 });
  D_.voeg(draai([[0, -9], [48, -9], [50, -6], [50, 6], [48, 9], [0, 9]], 36, 2), 'donker', zet(o, 0, Z + 78, 0), { tint: 1.4 });
  const kast = zet(o, s * 53, (Z - 40) / 2, 0, 0, s * H, 0); D_.voeg(doos(62, 104, 28, 6), 'lak', zet(kast, 0, 0, -8), { tint: 1 }); D_.voeg(plaat(rondVak(56, 98, 6), 6, 2, Array.from({ length: 5 }, (_, i) => rondVak(6, 48, 3, -18 + i * 9, 8, THREE.Path))), 'donker', zet(kast, 0, 0, 12), { tint: 1.6 }); D_.voeg(plaat(rondVak(48, 66, 4), 2, 0), 'zwart', zet(kast, 0, 6, 7));
  for (const [x, y] of [[-21, 42], [21, 42], [-21, -42], [21, -42]]) D_.punt('schroef', zet(kast, 0, 0, 12), x, y, 0, 0.6);
  for (const z of [1, -1]) zuiger(v, 'draai' + n, 'hand' + n, lk(-s * 18, -142, z * 70, o), lk(-s * 14, Z - 4, z * 46, o), 9 * D, 0.7);
  const opOnder = p => { const y = p.clone().sub(R0.E).dot(R0.w) / (l2 / 100), f = Math.max(0, Math.min(1, (y - 0.05) / 0.6)); return [nr['onderarm' + n], nr['draai' + n], f]; };
  for (const [x, z, R] of [[30, 56, 8], [-34, 54, 8], [34, -54, 9], [-30, -58, 8]]) D_.voeg(slang([lk(x * 0.7, -30, z * 0.9, o), lk(x * 1.2, -96, z * 1.32, o), lk(x * 1.22, Z * 0.52, z * 1.12, o), lk(x * 0.9, Z + 84, z * 0.92, o), lk(x * 0.6, Z + 44, z * 0.55, o)], R * D / 100, { rond: 7 }), 'rubber', null, { tint: 1 + r() * 1.4 }, opOnder);
  hand(v, HA, n, R0);
}
export function hoek8(a, b, h) { // achtkantig taps huis
  const g = new THREE.CylinderGeometry(a, b, h, 8, 1).toNonIndexed(); g.computeVertexNormals(); g.userData = {}; return g;
}

function hand(v, w, n, R0) {
  const m = handRuimte(R0), d = R0.d;
  w.voeg(new THREE.SphereGeometry(28, 20, 14), 'donker', m, { rand: 'geen' }); w.voeg(cil(9, 82, 16), 'chroom', zet(m, 0, 0, 0, 0, 0, H), { tint: 0.7 });
  for (const x of [-1, 1]) w.voeg(plaat(veelhoek([[-18, 14], [18, 14], [24, -44], [-24, -44]].reverse(), 6), 9, 2.4), 'staal', zet(m, x * 36, 0, 0, 0, x * H, 0), { tint: 0.85 });
  w.voeg(doos(114, 116, 34, 8, 2), 'gietsel', zet(m, 0, -96, 0), { tint: 2 });
  w.voeg(plaat(veelhoek([[-48, 46], [48, 46], [57, 0], [55, -52], [-55, -52], [-57, 0]].reverse(), 8), 8, 2.6, [0, 1, 2].map(i => rondVak(7, 40, 3.5, -16 + i * 16, 12, THREE.Path))), 'staal', zet(m, 0, -96, 25)); w.voeg(plaat(rondVak(56, 56, 4), 1.5, 0), 'zwart', zet(m, 0, -84, 18));
  for (const [x, y] of [[-40, 36], [40, 36], [-42, -42], [42, -42]]) w.punt('schroef', zet(m, 0, -96, 25), x, y, 0, 0.62);
  w.voeg(doos(96, 34, 12, 5), 'rubber', zet(m, 0, -130, -18), { tint: 1.8 }); w.voeg(doos(44, 66, 14, 6), 'rubber', zet(m, -d * 24, -82, -19), { tint: 1.8 });
  w.voeg(cil(12, 122, 20), 'donker', zet(m, 0, -160, 0, 0, 0, H), { tint: 1.1 }); w.voeg(cil(18, 34, 22), 'gietsel', zet(vingerRuimte(R0)[0][0], 0, 0, 0, 0, 0, H), { tint: 2.4 });
  vingerRuimte(R0).forEach((k_, i) => k_.forEach((q, j) => {
    const f = v.lijf.deel(`v${n}${i}${j}`), l = VINGER[i][1][j], b = VINGER[i][3] - j * 1.6;
    f.voeg(cil(b * 0.62, b + 1.5, 16, 1.2), 'donker', zet(q, 0, 0, 0, 0, 0, H), { tint: 1.2 }); f.voeg(cil(b * 0.28, b + 4, 10, 0.8), 'chroom', zet(q, 0, 0, 0, 0, 0, H), { tint: 0.7 });
    f.voeg(doos(b, l - b * 0.9, b * 1.02, 3.5), 'staal', zet(q, 0, -l / 2, 1), { tint: 0.9 - j * 0.04 }); f.voeg(doos(b * 0.5, l * 0.5, 4, 1.4), 'lak', zet(q, 0, -l / 2, b * 0.55), { tint: 1.2 });
    f.voeg(doos(b * 0.8, l * 0.5, 7, 3), 'rubber', zet(q, 0, -l * 0.52, -b * 0.52), { tint: 1.8 });
    if (j < 2) for (const x of [-1, 1]) f.voeg(cil(1.7, l, 8, 0), 'chroom', zet(q, x * b * 0.3, -l / 2, b * 0.68), { tint: 0.6 });
    else f.voeg(draai([[0, -14], [6, -13], [b * 0.5, -5], [b * 0.55, 6], [b * 0.5, 14], [0, 14]], 16, 1), 'rubber', zet(q, 0, -l + 4, -1), { tint: 2 });
  }));
}

/* ---------- arm aansturen ---------- */

const X_ = new V3(-1, 0, 0), I3 = () => new THREE.Quaternion(), kl = (x, a, b) => Math.max(a, Math.min(b, x));
// Zeven hoeken: naar voren, opzij, bovenarm om zijn as, elleboog, onderarm om zijn as, pols buigen, pols zijwaarts. Nul is de rusthouding.
export class Arm {
  constructor(b, n, s) {
    const r = (this.r = armRust(s)); this.n = n; this.s = s; this.b = ['juk', 'armkop', 'arm', 'onderarm', 'draai', 'hand'].map(q => b[q + n]); this.schouder = b['schouder' + n];
    this.as = [X_.clone(), new V3(0, 0, s), r.u.clone().multiplyScalar(s), r.as.clone().negate(), r.w.clone().multiplyScalar(s), r.t.clone(), r.n.clone()];
    const g = GRENS, e = r.buiging / G, p = g.pols;
    this.min = [g.juk[0], g.heffen[0], g.draai[0], -e + 2, -g.onderarm - 38, -p.strek, r.d > 0 ? -p.pink : -p.duim].map(x => x * G);
    this.max = [g.juk[1], g.heffen[1], g.draai[1], g.elleboog - e, g.onderarm - 38, p.buig, r.d > 0 ? p.duim : p.pink].map(x => x * G);
    this.doel = new Float64Array(7); this.x = new Float64Array(7); this.v = new Float64Array(7);
    this.vb = [0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => b[`v${n}${i}${j}`])); this.vas = vingerRuimte(r).map(k_ => { const m = k_[0], x = new V3().setFromMatrixColumn(m, 0).normalize(), z = new V3().setFromMatrixColumn(m, 2).normalize(); return [x, z]; });
    this.rustHand = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r.t, r.neer, r.n)); this.vorm = [0.2, 0.2, 0.2, 0.2, 0.2, 0.3].map(x => ({ x, v: 0 })); this.fout = 0;
  }
  // assen en gewrichten bij hoeken q, in de rustruimte van de schouder
  fk(q) {
    const r = this.r, o = I3(), as = [], t = new THREE.Quaternion();
    for (const i of [0, 1, 2, 3, 4, 6, 5]) {
      as[i] = this.as[i].clone().applyQuaternion(o); o.multiply(t.setFromAxisAngle(this.as[i], q[i]));
      if (i === 2) this.E = r.E.clone().sub(r.S).applyQuaternion(o); if (i === 4) this.W = r.P.clone().sub(r.E).applyQuaternion(o).add(this.E);
    }
    this.H = o.multiply(this.rustHand); return as;
  }
  // Gedempte kleinste kwadraten, warm gestart. W: pols, H: stand van de hand, pool: kant van de elleboog.
  los(W_, H_, pool, rondes = 5) {
    const q = this.doel, J = Array.from({ length: 9 }, () => new Float64Array(7)), e = new Float64Array(9), dq = new THREE.Quaternion(), c = new V3(), L1 = this.r.E.distanceTo(this.r.S), L2 = this.r.P.distanceTo(this.r.E);
    const d = W_.length(), max = (L1 + L2) * 0.985; const doel = d > max ? W_.clone().multiplyScalar(max / d) : W_, l = Math.max(doel.length(), 0.6), cosA = kl((L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), -1, 1), ri = doel.clone().divideScalar(l);
    const kant = pool.clone().addScaledVector(ri, -pool.dot(ri)).normalize(), Ed = ri.clone().multiplyScalar(L1 * cosA).addScaledVector(kant, L1 * Math.sqrt(1 - cosA * cosA));
    for (let it = 0; it < rondes; it++) {
      const as = this.fk(q); dq.copy(H_).multiply(this.H.clone().invert()); if (dq.w < 0) dq.set(-dq.x, -dq.y, -dq.z, -dq.w); const hk = 2 * Math.acos(Math.min(1, dq.w)), sn = Math.sqrt(1 - dq.w * dq.w) || 1, wr = 0.7, we = 0.5;
      e.set([doel.x - this.W.x, doel.y - this.W.y, doel.z - this.W.z, dq.x / sn * hk * wr, dq.y / sn * hk * wr, dq.z / sn * hk * wr, (Ed.x - this.E.x) * we, (Ed.y - this.E.y) * we, (Ed.z - this.E.z) * we]);
      for (let i = 0; i < 7; i++) {
        const a = as[i]; if (i < 3) c.crossVectors(a, this.W); else if (i === 3) c.crossVectors(a, this.W.clone().sub(this.E)); else c.set(0, 0, 0); J[0][i] = c.x; J[1][i] = c.y; J[2][i] = c.z;
        J[3][i] = a.x * wr; J[4][i] = a.y * wr; J[5][i] = a.z * wr; if (i < 3) c.crossVectors(a, this.E); else c.set(0, 0, 0); J[6][i] = c.x * we; J[7][i] = c.y * we; J[8][i] = c.z * we;
      }
      const M = Array.from({ length: 7 }, (_, i) => { const rij = new Float64Array(8); for (let j = 0; j < 7; j++) { let s = i === j ? 0.25 : 0; for (let k_ = 0; k_ < 9; k_++) s += J[k_][i] * J[k_][j]; rij[j] = s; } for (let k_ = 0; k_ < 9; k_++) rij[7] += J[k_][i] * e[k_]; return rij; });
      for (let i = 0; i < 7; i++) for (let k_ = 0; k_ < 7; k_++) if (k_ !== i) { const f = M[k_][i] / M[i][i]; for (let j = i; j < 8; j++) M[k_][j] -= f * M[i][j]; }
      for (let i = 0; i < 7; i++) q[i] = kl(q[i] + kl(M[i][7] / M[i][i], -0.22, 0.22), this.min[i], this.max[i]);
    }
    this.fk(q); this.fout = this.W.distanceTo(doel); this.draaifout = 2 * Math.acos(Math.min(1, Math.abs(H_.dot(this.H)))) / G;
  }
  // Nieuw doel: probeer een paar beginhoudingen en neem de beste, met voorkeur voor de kortste weg.
  zoek(W_, H_, pool) {
    let best = Infinity, uit = null;
    for (const z of [null, [0, 10, 0, 30, -38, 0, 0], [60, 20, 0, 60, -38, 0, 0], [110, 25, 0, 60, -38, 0, 0], [150, 25, 0, 40, -38, 0, 0], [20, 80, 40, 70, -38, 0, 0], [20, 80, -40, 70, -38, 0, 0], [80, 60, 60, 90, -60, 0, 0], [60, 40, -60, 90, 0, 0, 0]]) {
      this.doel.set(z ? z.map((x, i) => kl(x * G, this.min[i], this.max[i])) : this.x); this.los(W_, H_, pool, 60);
      const weg = this.doel.reduce((q, x, i) => q + Math.abs(x - this.x[i]) * [1, 1, 0.6, 0.6, 0.3, 0.3, 0.3][i], 0), k_ = this.fout * 12 + Math.max(0, this.draaifout - 4) * 0.05 + weg * 0.35; if (k_ < best) { best = k_; uit = Array.from(this.doel); }
    }
    this.doel.set(uit); this.los(W_, H_, pool, 10);
  }
  stap(dt, [k_, d], vorm, vv) {
    for (let i = 0; i < 7; i++) { this.v[i] += (k_ * (this.doel[i] - this.x[i]) - d * this.v[i]) * dt; this.x[i] += this.v[i] * dt; if (this.x[i] < this.min[i]) { this.x[i] = this.min[i]; this.v[i] = 0; } if (this.x[i] > this.max[i]) { this.x[i] = this.max[i]; this.v[i] = 0; } }
    const t = new THREE.Quaternion(), b = this.b; for (let i = 0; i < 5; i++) b[i].quaternion.setFromAxisAngle(this.as[i], this.x[i]);
    b[5].quaternion.setFromAxisAngle(this.as[6], this.x[6]).multiply(t.setFromAxisAngle(this.as[5], this.x[5]));
    const doel = [...vorm.b, vorm.spreid]; this.vorm.forEach((o, i) => { o.v += (vv[0] * (doel[i] - o.x) - vv[1] * o.v) * dt; o.x = kl(o.x + o.v * dt, 0, 1); });
    this.vb.forEach((kj, i) => kj.forEach((bot, j) => { // buiging vanaf recht, min de rustbuiging die al in de vorm zit
      const g = (this.vorm[i].x * (i ? GRENS.vinger : GRENS.duim)[j] - VINGER[i][2][j]) * G; bot.quaternion.setFromAxisAngle(this.vas[i][0], g);
      if (!j && i) bot.quaternion.premultiply(t.setFromAxisAngle(this.vas[i][1], this.r.d * (i - 2.5) * -0.07 * (this.vorm[5].x - 0.4)));
    }));
  }
}

// Zuigers richten zich op elkaar, de stang schuift in de buis.
export function richtZuigers(b, lijst) {
  const A = new V3(), B = new V3(), q = new THREE.Quaternion(), nul = new V3();
  for (const z of lijst) {
    const r0 = z.r0 ??= z.b.clone().sub(z.a).normalize(), wa = (z.wa ??= z.a.clone().sub(b[z.na].userData.rust)), wb = (z.wb ??= z.b.clone().sub(b[z.nb].userData.rust));
    A.copy(wa).applyMatrix4(b[z.na].matrixWorld); B.copy(wb).applyMatrix4(b[z.nb].matrixWorld); z.nu = A.distanceTo(B);
    // draai mee met het bot waar de buis aan zit, richt daarna bij
    b[z.na].getWorldQuaternion(q); const r1 = r0.clone().applyQuaternion(q), bij = new THREE.Quaternion().setFromUnitVectors(r1, B.clone().sub(A).normalize()); q.premultiply(bij);
    const bu = b['buis' + z.i], st = b['stang' + z.i], o = bu.userData.rust;
    bu.quaternion.copy(q); st.quaternion.copy(q); bu.position.copy(o).sub(z.a).applyQuaternion(q).add(A); st.position.copy(o).sub(z.b).applyQuaternion(q).add(B); nul.set(0, 0, 0);
    bu.updateMatrixWorld(); st.updateMatrixWorld();
  }
}
