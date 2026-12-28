// Draadje: het onnozele robotje dat loopt. Eén scherm als oog, bolle voeten en een draadje los.
// Bouwmaten in beeldpunten van zijn afbeelding, x vanaf het midden, y omhoog vanaf de vloer.
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, moer, plaat, rondVak, veelhoek, slang, kans } from './vorm.js';
import { CAMERA, LIJF } from './figuur.js';
import { STEMMING } from './gebaren.js';
import { bouwSchermKop } from './schermkop.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, H = Math.PI / 2, kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); }, V = (x = 0) => ({ x, v: 0 });
const veer = (o, doel, k, d, dt) => { o.v += (k * (doel - o.x) - d * o.v) * dt; o.x += o.v * dt; return o.x; };
export const VLOER = CAMERA.cy / 50 - LIJF.zool / 100, S = 0.0045, PLEK = new V3(-30, 0, 0);
const B = new THREE.Matrix4().makeScale(S, S, S).setPosition(PLEK), pt = (x, y, z) => new V3(x, y, z).applyMatrix4(B);
const K = S / 0.0062; // maat ten opzichte van het eerste ontwerp
const NEK = [22, 655, 0], HEUP = [106, 318, 0], ENKEL = [126, 168, 0], SCH = [222, 558, 0], ELB = [222, 488, 0], POLS = [222, 340, 0], DR = [150, 676, 112], DN = 7, DL = 38;
export const LASPUNT = pt(DR[0], DR[1], DR[2] + 6);
const KANT = [['L', -1], ['R', 1]];

export function draadjeBotten(bot, b) {
  const w = b.wortel; bot('dRomp', w, pt(0, HEUP[1], 0)); bot('dHoofd', b.dRomp, pt(...NEK)); bot('dAnt', b.dHoofd, pt(22, 1130, 0)); bot('dSpriet', b.dHoofd, pt(-165, 1065, -40));
  for (const [n, s] of KANT) {
    bot('dDij' + n, w, pt(s * HEUP[0], HEUP[1], 0)); bot('dScheen' + n, w, pt(s * ENKEL[0], ENKEL[1], 0)); bot('dVoet' + n, w, pt(s * ENKEL[0], ENKEL[1], 0));
    bot('dArm' + n, b.dRomp, pt(s * SCH[0], SCH[1], 0)); bot('dOnder' + n, b['dArm' + n], pt(s * ELB[0], ELB[1], 0)); bot('dHand' + n, b['dOnder' + n], pt(s * POLS[0], POLS[1], 0));
    for (let i = 0; i < 4; i++) bot(`dVinger${n}${i}`, b['dHand' + n], i < 3 ? pt(s * SCH[0] + (i - 1) * 24, POLS[1] - 62, 14) : pt(s * (SCH[0] - 34), POLS[1] - 30, 16));
  }
  for (let i = 0; i < DN; i++) bot('dDraad' + i, w, pt(DR[0], DR[1] - i * DL, DR[2]));
}

export function bouwDraadje(v) {
  const D = n => { const d = v.lijf.deel(n); return { voeg: (g, q, m, o, w) => { g.userData.maal = 1.5; d.voeg(g, q, m, o, w); }, punt: (q, m, x, y, z, s = 1, as) => d.punt(q, m, x, y, z, s * 0.62, as) }; }, z = (...a) => zet(B, ...a), nr = v.lijf.nr;
  const lijn = (d, l, r, soort, t, o = {}, w) => d.voeg(slang(l.map(q => pt(...q)), r * S, { rond: 8, dicht: 0.6, ...o }), soort, null, { tint: t }, w), bol = (r, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b);
  // hoofd: kast met dikke lijst, scherm wordt los toegevoegd
  { const h = D('dHoofd'), y = 868, m = z(0, y, 0);
    h.voeg(doos(512, 364, 300, 44, 3), 'gietsel', zet(m, 0, 0, -26), { tint: 1.9 }); h.voeg(doos(538, 388, 74, 40, 3), 'lak', zet(m, 0, 0, 112), { tint: 0.75 }); for (const q of [38, -52, -128]) h.voeg(doos(526, 378, 16, 40, 2), 'donker', zet(m, 0, 0, q), { tint: 0.9 }); h.voeg(doos(430, 300, 60, 40, 2), 'gietsel', zet(m, 0, 0, -192), { tint: 1.5 }); h.voeg(plaat(rondVak(300, 170, 20, 0, 0), 10, 3, Array.from({ length: 7 }, (_, i) => rondVak(12, 110, 6, -84 + i * 28, 0, THREE.Path))), 'lak', zet(m, 0, 0, -226, 0, Math.PI, 0), { tint: 1.2 });
    h.voeg(plaat(rondVak(536, 386, 38), 36, 9, [rondVak(458, 306, 32, 0, 0, THREE.Path)]), 'staal', zet(m, 0, 0, 176), { tint: 0.95 }); h.voeg(plaat(rondVak(464, 312, 34), 26, 7, [rondVak(432, 280, 26, 0, 0, THREE.Path)]), 'gietsel', zet(m, 0, 0, 166), { tint: 1 });
    for (const x of [-1, 1]) for (const q of [-1, 1]) h.punt('schroef', zet(m, 0, 0, 176), x * 244, q * 169, 0, 2.1);
    // rechterkant: rooster, draaiknop, klem. linkerkant: ronde deksel
    const R = zet(m, 262, 0, -20, 0, H, 0), L = zet(m, -262, 0, -20, 0, -H, 0); h.voeg(plaat(rondVak(150, 130, 12), 14, 3.5, [-1.5, -0.5, 0.5, 1.5].map(i => rondVak(14, 82, 7, i * 30, 0, THREE.Path))), 'staal', zet(R, 10, 96, 12), { tint: 0.6 }); h.voeg(plaat(rondVak(120, 100, 6), 2, 0), 'zwart', zet(R, 10, 96, 1));
    const kn = zet(R, -4, -28, 0, H); h.voeg(draai([[0, 0], [70, 0], [70, 16], [62, 24], [62, 34], [48, 40], [48, 52], [32, 58], [32, 74], [26, 80], [0, 80]], 44, 2.5), 'staal', kn, { tint: 0.8 }); h.voeg(buis(18, 9, 4, 24, 1), 'donker', zet(kn, 0, 80, 0), { tint: 0.8 }); h.voeg(doos(90, 24, 16, 5), 'staal', zet(R, 40, -128, 8), { tint: 0.6 }); h.punt('schroef', zet(R, 40, -128, 16), -30, 0, 0, 0.9); h.punt('schroef', zet(R, 40, -128, 16), 30, 0, 0, 0.9);
    const dk = zet(L, 0, -10, 0, H); h.voeg(draai([[0, 0], [112, 0], [112, 12], [100, 20], [84, 22], [80, 30], [0, 38]], 48, 2.5), 'lak', dk, { tint: 1.2 }); h.voeg(buis(104, 92, 6, 44, 1.5), 'staal', zet(dk, 0, 20, 0), { tint: 0.7 }); for (let i = 0; i < 6; i++) h.punt('schroef', zet(dk, 0, 23, 0, -H), Math.cos(i * 1.047) * 98, Math.sin(i * 1.047) * 98, 0, 0.9);
    // bovenkant
    h.voeg(doos(250, 12, 190, 6), 'lak', zet(m, 30, 190, -30), { tint: 1.1 }); h.voeg(cil(40, 14, 30, 3), 'staal', z(22, 1070, 0), { tint: 0.75 }); h.voeg(cil(30, 34, 26, 2), 'donker', z(22, 1090, 0), { tint: 1.2 });
    { const q = z(-165, 1062, -40); h.voeg(moer(21, 26), 'donker', zet(q, 0, 6, 0), { tint: 1.1 }); h.voeg(cil(15, 12, 18, 2), 'staal', zet(q, 0, 24, 0), { tint: 0.7 }); }
    { const q = z(222, 1072, -70, 0, 0.5, 0); h.voeg(cil(17, 26, 18, 2), 'donker', q, { tint: 1.2 }); h.voeg(bol(17), 'staal', zet(q, 0, 24, 0), { tint: 0.7 }); h.voeg(cil(7, 60, 12, 1), 'chroom', zet(q, -22, 20, 0, 0, 0, 1.2), { tint: 0.7 }); h.voeg(bol(12), 'chroom', zet(q, 20, 40, 0), { tint: 0.8 }); }
    lijn(h, [[206, 1060, -80], [262, 1052, -90], [318, 1010, -96], [344, 950, -96], [342, 905, -92]], 13, 'rubber', 1.4, { ribbel: 0.14 }); lijn(h, [[330, 830, -96], [334, 770, -96], [312, 722, -90], [262, 706, -80]], 13, 'rubber', 1.4, { ribbel: 0.14 }); h.voeg(cil(18, 22, 20, 2), 'chroom', z(342, 896, -92), { tint: 0.7 }); h.voeg(doos(60, 90, 40, 8), 'gietsel', z(300, 865, -94), { tint: 1.6 });
    // hals en aansluiting van het draadje
    h.voeg(cil(62, 16, 34, 2.5), 'donker', z(22, 682, 0), { tint: 1.1 }); h.voeg(cil(17, 26, 18, 2), 'chroom', z(DR[0], DR[1] + 6, DR[2]), { tint: 0.7 }); h.voeg(moer(22, 12), 'donker', z(DR[0], DR[1] + 16, DR[2]), { tint: 1.2 }); }
  { const a = D('dAnt'), m = z(22, 1140, 0); a.voeg(bol(41, 30, 20), 'donker', m, { tint: 1.2 }); a.voeg(buis(43, 37, 7, 36, 1.5), 'staal', m, { tint: 0.7 }); a.voeg(cil(19, 3, 24, 0), 'zwart', zet(m, 0, 16, 32.5, H - 0.42)); a.voeg(buis(22, 18, 5, 26, 1), 'gietsel', zet(m, 0, 16, 32.5, H - 0.42), { tint: 1.6 }); a.voeg(cil(5.5, 82, 12, 0.8), 'chroom', zet(m, 0, 76, 0), { tint: 0.7 }); a.voeg(cil(9, 14, 14, 1), 'donker', zet(m, 0, 46, 0), { tint: 1 }); a.voeg(bol(13), 'staal', zet(m, 0, 122, 0), { tint: 0.8 });
    for (const s of [-1, 1]) { a.voeg(cil(5.5, 74, 12, 0.8), 'chroom', zet(m, s * 74, 2, 0, 0, 0, H), { tint: 0.7 }); a.voeg(cil(9, 12, 14, 1), 'donker', zet(m, s * 44, 1, 0, 0, 0, H), { tint: 1 }); a.voeg(bol(s < 0 ? 17 : 14), s < 0 ? 'staal' : 'donker', zet(m, s * 118, 3, 0), { tint: s < 0 ? 0.8 : 1.4 }); } a.voeg(cil(17, 10, 18, 1.5), 'staal', zet(m, 122, 3, 0, 0, 0, H), { tint: 0.8 }); }
  { const a = D('dSpriet'); lijn(a, [[-165, 1086, -40], [-166, 1108, -40], [-176, 1134, -40], [-192, 1152, -40]], 8.5, 'staal', 0.7); a.voeg(draai([[0, -16], [13, -14], [16, 0], [13, 15], [0, 19]], 20, 2), 'donker', z(-196, 1156, -40, 0, 0, 0.9), { tint: 1.3 }); }
  // romp
  { const r = D('dRomp'), m = z(4, 498, 0); r.voeg(doos(338, 256, 190, 26, 3), 'gietsel', m, { tint: 1.7 }); r.voeg(plaat(rondVak(346, 264, 28), 26, 6, [rondVak(302, 220, 16, 0, 0, THREE.Path)]), 'lak', zet(m, 0, 0, 108), { tint: 0.8 }); r.voeg(plaat(rondVak(306, 224, 16), 5, 0), 'gietsel', zet(m, 0, 0, 98), { tint: 1.2 });
    r.voeg(plaat(veelhoek([[-92, 98], [26, 98], [86, 42], [146, 42], [146, -86], [-90, -86]].reverse(), 9), 18, 4, [0, 1, 2, 3].map(i => rondVak(8, 44, 4, 14 + i * 16, 20, THREE.Path))), 'staal', zet(m, 0, 0, 116), { tint: 0.95 }); r.voeg(plaat(rondVak(72, 54, 4, 38, 20), 2, 0), 'zwart', zet(m, 0, 0, 100)); for (const [x, y] of [[-74, 82], [130, 26], [-74, -70], [130, -70]]) r.punt('schroef', zet(m, 0, 0, 116), x, y, 0, 1.45); r.punt('schroef', zet(m, 0, 0, 100), -142, -84, 0, 1.7);
    for (let i = 0; i < 8; i++) r.voeg(doos(58, 7, 14, 2.5), 'donker', zet(m, -121, 66 - i * 16.5, 102), { tint: 1.5 }); r.voeg(doos(18, 34, 20, 4), 'staal', zet(m, 156, 74, 104), { tint: 0.9 }); r.voeg(doos(180, 10, 120, 4), 'lak', zet(m, 20, 131, 0), { tint: 1.1 });
    r.voeg(plaat(rondVak(250, 180, 20), 34, 8, Array.from({ length: 5 }, (_, i) => rondVak(150, 10, 5, 0, 44 - i * 22, THREE.Path))), 'lak', zet(m, 0, 0, -118, 0, Math.PI, 0), { tint: 1.1 }); for (const x of [-104, 104]) for (const y of [-70, 70]) r.punt('schroef', zet(m, 0, 0, -118, 0, Math.PI, 0), x, y, 0, 1.2);
    r.voeg(cil(54, 14, 32, 2), 'staal', z(22, 632, 0), { tint: 0.7 }); r.voeg(cil(40, 30, 28, 2), 'gietsel', z(22, 648, 0), { tint: 1.8 }); for (const y of [646, 658]) r.voeg(cil(45, 5, 28, 1.4), 'donker', z(22, y, 0), { tint: 1 });
    for (let i = 0; i < 5; i++) { r.voeg(cil(64 - i * 2, 12, 34, 2.4), i % 2 ? 'gietsel' : 'donker', z(0, 364 - i * 17, 0), { tint: i % 2 ? 2 : 1 }); } r.voeg(cil(52, 90, 28, 2), 'gietsel', z(0, 330, 0), { tint: 1.4 }); r.voeg(draai([[0, 276], [40, 276], [52, 286], [52, 296], [0, 296]], 30, 2), 'donker', B, { tint: 0.9 });
    for (const [, s] of KANT) { r.voeg(cil(26, 40, 24, 2), 'donker', z(s * 176, SCH[1], 0, 0, 0, H), { tint: 1 }); r.voeg(cil(34, 12, 26, 2), 'gietsel', z(s * 180, SCH[1], 0, 0, 0, H), { tint: 1.8 }); r.voeg(doos(26, 60, 26, 5), 'staal', z(s * 76, 356, 34), { tint: 0.7 }); r.voeg(doos(46, 34, 40, 6), 'staal', z(s * 76, 318, 36), { tint: 0.95 }); r.punt('schroef', z(s * 76, 318, 56), 0, 0, 0, 0.9); r.voeg(cil(30, 34, 26, 2), 'gietsel', z(s * 80, HEUP[1], 0, 0, 0, H), { tint: 1.6 }); } }
  for (const [n, s] of KANT) {
    // been: dij aan de heup, scheen schuift in de dij
    const d = D('dDij' + n), c = D('dScheen' + n), f = D('dVoet' + n), hx = s * HEUP[0], ax = s * ENKEL[0], q = z(hx, HEUP[1] - 66, 0);
    d.voeg(bol(28), 'donker', z(hx, HEUP[1], 0), { tint: 1 }); d.voeg(cil(20, 46, 20, 2), 'gietsel', z(hx, HEUP[1] - 26, 0), { tint: 1.8 }); d.voeg(doos(68, 74, 62, 8), 'staal', q, { tint: 0.8 }); for (const x of [-22, 22]) for (const y of [-24, 24]) d.punt('schroef', zet(q, 0, 0, 32), x, y, 0, 1);
    for (const t of [-1, 1]) { d.voeg(cil(38, 20, 32, 3), 'donker', zet(q, t * 46, 0, 0, 0, 0, H), { tint: 1.1 }); d.voeg(buis(40, 26, 9, 32, 2), 'staal', zet(q, t * 56, 0, 0, 0, 0, H), { tint: 0.75 }); d.voeg(cil(17, 12, 22, 2), 'donker', zet(q, t * 58, 0, 0, 0, 0, H), { tint: 0.9 }); } lijn(d, [[hx - s * 16, HEUP[1] + 6, 22], [hx - s * 34, HEUP[1] - 14, 34], [hx - s * 30, HEUP[1] - 44, 38]], 9, 'rubber', 1.5); lijn(d, [[hx + s * 14, HEUP[1] + 4, 20], [hx + s * 40, HEUP[1] - 10, 26], [hx + s * 42, HEUP[1] - 36, 26]], 9, 'rubber', 1.5);
    c.voeg(cil(20, 96, 22, 2), 'chroom', z(ax, ENKEL[1] + 40, 0), { tint: 0.55 }); for (let i = 0; i < 3; i++) c.voeg(cil(28 + i * 3, 9, 26, 2), 'gietsel', z(ax, ENKEL[1] + 26 - i * 11, 0), { tint: 2 });
    // voet: bolle kap met rand
    const vx = s * 140, vm = z(vx, 0, 14); { const g = new THREE.SphereGeometry(138, 40, 12, 0, 6.2832, 0, H); g.scale(1, 118 / 138, 1); f.voeg(g, 'gietsel', zet(vm, 0, 44, 0), { tint: 3.2, rand: 'geen' }); } f.voeg(draai([[0, 4], [130, 4], [146, 10], [148, 16], [148, 40], [142, 48], [128, 50], [0, 50]], 60, 3), 'staal', vm, { tint: 0.72 }); f.voeg(cil(126, 8, 44, 2), 'rubber', zet(vm, 0, 4, 0), { tint: 0.8 }); f.voeg(cil(44, 14, 30, 3), 'staal', z(ax, ENKEL[1] - 2, 4), { tint: 0.75 });
    for (const a of [s * 1.0, s * -0.5]) { const g = []; for (let i = 0; i <= 8; i++) { const e = 0.03 + i / 8 * 1.28; g.push([vx + Math.sin(a) * Math.cos(e) * 140, 44 + Math.sin(e) * 120, 14 + Math.cos(a) * Math.cos(e) * 140]); } lijn(f, g, 3.4, 'donker', 0.8, { rond: 6 }); }
    for (const e of [0.12, 0.42]) for (const a of [s * 0.72, s * 0.94]) { const u = new V3(Math.sin(a) * Math.cos(e), Math.sin(e) * 0.86, Math.cos(a) * Math.cos(e)), g = B.clone().multiply(new THREE.Matrix4().makeRotationFromQuaternion(new Q4().setFromUnitVectors(new V3(0, 0, 1), u.clone().normalize())).setPosition(vx + u.x * 139, 44 + Math.sin(e) * 119, 14 + u.z * 139)); f.punt('schroef', g, 0, 0, 0, 0.8); }
    // arm
    const A = D('dArm' + n), O = D('dOnder' + n), G = D('dHand' + n), x = s * SCH[0]; A.voeg(bol(43, 30, 20), 'lak', z(x, SCH[1], 0), { tint: 1.1 }); A.voeg(buis(46, 38, 20, 36, 3), 'donker', z(x, SCH[1], 0, 0, 0, H), { tint: 0.8 }); A.voeg(cil(12, 34, 18, 1.5), 'chroom', z(x + s * 54, SCH[1], 0, 0, 0, H), { tint: 0.7 }); A.voeg(cil(24, 20, 26, 4), 'staal', z(x + s * 74, SCH[1], 0, 0, 0, H), { tint: 0.8 }); A.voeg(cil(20, 60, 20, 2), 'gietsel', z(x, SCH[1] - 52, 0), { tint: 1.9 });
    const zb = (g, m) => { const r = nr['dArm' + n], u = nr['dOnder' + n], y0 = pt(0, ELB[1] - 26, 0).y, y1 = pt(0, ELB[1] + 30, 0).y; return p => [u, r, kl((p.y - y0) / (y1 - y0), 0, 1)]; }; for (const t of [-1, 1]) lijn(A, [[x + t * 14, SCH[1] - 40, 16], [x + t * 38, ELB[1] - 4, 24], [x + t * 34, ELB[1] - 44, 22]], 8, 'rubber', 1.5, {}, zb());
    O.voeg(bol(24), 'donker', z(x, ELB[1], 0), { tint: 1 }); O.voeg(draai([[0, -128], [44, -128], [50, -120], [54, -40], [48, -30], [30, -22], [0, -22]], 40, 3), 'gietsel', z(x, ELB[1], 0), { tint: 1.8 }); for (const a of [0.5, 2.6, 4.7]) { const p = zet(z(x, ELB[1] - 78, 0), Math.sin(a) * 50, 0, Math.cos(a) * 50, 0, a, 0); O.voeg(plaat(rondVak(50, 84, 5), 9, 2.4, [-7, 7].map(i => rondVak(6, 34, 3, i, 0, THREE.Path))), 'staal', zet(p, 0, 0, 7), { tint: 0.9 }); for (const i of [-17, 17]) for (const j of [-32, 32]) O.punt('schroef', zet(p, 0, 0, 7), i, j, 0, 0.6); }
    O.voeg(cil(47, 18, 36, 3), 'staal', z(x, POLS[1] + 8, 0), { tint: 0.9 }); O.voeg(cil(34, 16, 28, 2), 'gietsel', z(x, POLS[1] - 6, 0), { tint: 1.6 });
    G.voeg(doos(70, 56, 40, 10, 2), 'gietsel', z(x, POLS[1] - 38, 6), { tint: 1.9 }); G.voeg(doos(58, 40, 10, 5), 'staal', z(x, POLS[1] - 38, -16), { tint: 0.8 });
    for (let i = 0; i < 4; i++) { const w = D(`dVinger${n}${i}`), du = i === 3, fx = du ? s * (SCH[0] - 34) : x + (i - 1) * 24, fy = du ? POLS[1] - 30 : POLS[1] - 62, fz = du ? 16 : 14; w.voeg(cil(12, 20, 18, 2), 'staal', z(fx, fy, fz, 0, 0, H), { tint: 0.75 }); lijn(w, [[fx, fy, fz], [fx, fy - 20, fz + 12], [fx, fy - 38, fz + 16]], 9.5, 'gietsel', 1.9); w.voeg(cil(11, 21, 18, 2), 'staal', z(fx, fy - 38, fz + 16, 0, 0, H), { tint: 0.75 }); lijn(w, [[fx, fy - 38, fz + 16], [fx, fy - 54, fz + 28], [fx, fy - 60, fz + 44]], 9.5, 'gietsel', 1.6); w.voeg(bol(11, 12, 8), 'gietsel', z(fx, fy - 60, fz + 48), { tint: 1.5 }); }
  }
  // het draadje, vast aan een eigen ketting
  { const d = D('dDraad0'), y = i => pt(0, DR[1] - i * DL, 0).y, gew = p => { const f = kl((y(0) - p.y) / (y(0) - y(1)), 0, DN - 1.001), i = Math.floor(f); return [nr['dDraad' + i], nr['dDraad' + (i + 1)], f - i]; }; lijn(d, Array.from({ length: DN * 2 - 2 }, (_, i) => [DR[0], DR[1] - i * DL / 2, DR[2]]), 7.5, 'rubber', 2.4, { rond: 8 }, gew); const e = D('dDraad' + (DN - 1)), ey = DR[1] - (DN - 1.2) * DL; e.voeg(cil(9.5, 16, 14, 1), 'chroom', z(DR[0], ey, DR[2]), { tint: 0.6 }); for (const [a, b] of [[-8, 5], [7, 8], [1, -9], [4, 2]]) lijn(e, [[DR[0], ey, DR[2]], [DR[0] + a * 0.5, ey - 16, DR[2] + b * 0.5], [DR[0] + a * 1.5, ey - 30, DR[2] + b * 1.4]], 1.7, 'chroom', 1.1, { rond: 5 }); }
}

/* ---------- karakter ---------- */

const st = (n, o = {}) => ({ ...STEMMING[n], ...o, mini: 0 });
const OOG = { gewoon: st('rustig', { boven: 0.55, hoek: 0.10, pupil: 1.15 }), blij: st('blij', { pupil: 1.35 }), schrik: st('verrast'), suf: st('moe', { boven: 0.05, licht: 0.8 }), vraag: st('nieuwsgierig', { boven: 0.95, hoek: -0.2, pupil: 1.35 }), raar: st('storing'), duizel: st('rustig', { boven: 1.2, onder: -1.2, pupil: 0.6 }), boos: st('twijfel', { boven: 0.35, hoek: 0.35 }) };
// armen: [naar voren, opzij, elleboog, vingers] per houding
const ARM = { hang: [0.05, 0.36, 0.35, 0.5], vang: [2.5, 0.35, 0.3, 0.05], zwaai: [0.2, 2.45, 0.35, 0], schrik: [0.7, 1.7, 1.2, 0], duw: [1.45, 0.1, 0.2, 0.1], krab: [2.45, 0.05, 1.5, 0.3], klop: [1.35, 0.05, 0.6, 0.9], hoofd: [2.6, 0.1, 1.15, 0.2], lui: [0, 0.2, 0.1, 0.7], vlieg: [0.1, 1.55, 0.05, 0], tadaa: [0.9, 2.2, 0.15, 0], schoot: [0.9, 0.05, 0.5, 0.5] };
const NEER = new V3(0, -1, 0), v1 = new V3(), v2 = new V3(), v3 = new V3(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), e1 = new THREE.Euler();
// hoeken van hoofd en romp vanaf de heup: zo weet hij waar hij de vloer raakt
const HOEKEN = [[290, 356, 744, -226, 176], [173, 48, 312, -118, 126]].flatMap(([x, a, c, d, e]) => [-x, x].flatMap(i => [a, c].flatMap(j => [d, e].map(k => new V3(i, j, k).multiplyScalar(S)))));
const laagste = q => { let m = 1e9; for (const h of HOEKEN) m = Math.min(m, v3.copy(h).applyQuaternion(q).y); return m; };
// voorkant van het grote been per hoogte boven de vloer
const BEEN = [[0, 2.75], [1, 2.35], [1.6, 1.3], [2.6, 1.02], [4.2, 1.12], [5.4, 1.58], [6.4, 1.68], [7.4, 1.45], [9, 1.4]];
const vlak = h => { let i = 0; while (i < BEEN.length - 2 && h > BEEN[i + 1][0]) i++; const [a, x] = BEEN[i], [c, y] = BEEN[i + 1]; return mix(x, y, kl((h - a) / (c - a), 0, 1)); };
export class Draadje {
  constructor(R) {
    Object.assign(this, { R, b: R.botten }); this.r = kans(2024); this.t = 0; this.p = new V3(15, 0, 5); this.psi = -1.4; this.wilPsi = -1.4; this.v = 0; this.doel = null; this.pad = []; this.snel = 1.75; this.ph = 0; this.stapt = false; this.zmax = 8.4;
    this.lp = V(); this.lr = V(); this.hop = V(); this.hy = V(); this.hp = V(); this.hr = V(); this.a = 0; this.aV = 0; this.u = 1; this.rho = 0; this.lucht = 0; this.vy = 0; this.hijs = 0; this.zit = 0; this.klim = 0; this.klK = 0; this.ant = [V(), V()]; this.spr = [V(), V()]; this.kop = 0; this.valT = 45;
    this.voet = KANT.map(([, s]) => ({ s, p: this.basis(s, new V3()), van: new V3(), hef: 0, q: new Q4(), houd: new V3(), naar: new V3(), uit: new V3() })); this.arm = KANT.map(([, s]) => ({ s, h: [V(0.05), V(0.36), V(0.35), V(0.5)], g: 0, wil: 0, op: new V3(), houd: new V3(), naar: new V3(), uit: new V3() }));
    this.kijk = new V3(0, 0, 30); this.oog = R.ogen.los; this.los = true; this.losT = 0; this.vonkT = 4; this.doen = { naam: 'opkomst', t: 0, duur: 30 }; this.doel = new V3(8.2, 0, 5.4); this.hand = null; this.gebaar = 'rust'; this.wacht = null; this.oud = []; this.muisT = 12;
    this.keten = Array.from({ length: DN }, () => ({ p: new V3(), o: new V3() })); this.nieuw = true;
    this.glas = new THREE.Group(); this.glas.visible = false;
    // Verberg oude enkele schermkop in SkinnedMesh (schaduw.txt blijft 100% intact) en monteer 1-op-1 6-schermenkop met opklapbare projector!
    for (const m of R.meshes ?? []) {
      if (!m.isSkinnedMesh || !m.skeleton) continue;
      const idx = new Set(); m.skeleton.bones.forEach((bo, i) => { if (bo.name === 'dHoofd' || bo.name === 'dSpriet') idx.add(i); });
      if (!idx.size) continue;
      const si = m.geometry.attributes.skinIndex, pos = m.geometry.attributes.position;
      let hit = false;
      for (let i = 0; i < si.count; i++) if (idx.has(si.getX(i)) || idx.has(si.getY(i))) { pos.setXYZ(i, 0, -99, 0); hit = true; }
      if (hit) pos.needsUpdate = true;
    }
    this.kop6 = bouwSchermKop(R.mat, { variant: 'draadje', schaal: 0.00285, zaad: 31 });
    this.kop6.groep.position.set(-22 * S, 213 * S + 0.02, 0);
    this.b.dHoofd.add(this.kop6.groep);
    this.b.dAnt.position.y += 0.10;
    this.inAuto = false;
    this.vlek = new THREE.Mesh(new THREE.PlaneGeometry(6.4 * K, 4.4 * K), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0.6 } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; uniform float uK; void main(){ float a = max(0.0, 1.0 - length(v)); gl_FragColor = vec4(0.0, 0.0, 0.0, pow(a, 1.6) * uK); }' })); this.vlek.rotation.x = -H; this.vlek.renderOrder = 1; R.wortel.add(this.vlek);
  }
  basis(s, uit) { const c = Math.cos(this.psi), q = Math.sin(this.psi), x = s * 140 * S; return uit.set(this.p.x + c * x, VLOER, this.p.z - q * x); }
  voor(uit = new V3()) { return uit.set(Math.sin(this.psi), 0, Math.cos(this.psi)); }
  get valt() { return Math.abs(this.a) > 0.3; }
  get bezig() { return ['val', 'plof', 'hand', 'klim', 'rijAuto'].includes(this.doen.naam) || !!this.hand; }
  hoofd(uit = new V3()) { return this.b.dHoofd.localToWorld(uit.set(-22 * S, 213 * S, 0)); }
  top(uit = new V3()) { return this.b.dAnt.localToWorld(uit.set(0, 132 * S, 0)); }
  // route om de grote voeten heen
  ga(x, z, vrij = false) { const Q = this.R.ruimte; z = Math.min(z, Q.voor); x = vrij ? x : Q.klem(x, z); const w = Math.min(6.8, Q.loop(4)), p = this.p, l = [], binnen = q => q.z < 3 && Math.abs(q.x) < 2.2, achter = q => q.z < 2.6 && Math.abs(q.x) >= 2.2, e = { x, z }; if (binnen(p) && !binnen(e)) l.push([0, 4.4]); if (achter(p) && !achter(e)) { const s = Math.sign(p.x); if (Math.abs(p.x) < 6.6) l.push([s * w, p.z]); l.push([s * w, 4]); } if (binnen(e) && !binnen(p)) l.push([0, 4.4]); if (achter(e) && !achter(p)) { const s = Math.sign(x); l.push([s * w, 4]); if (Math.abs(x) < 6.6) l.push([s * w, z]); } l.push([x, z]); this.pad = l.map(([a, c]) => new V3(a, 0, c)); this.doel = this.pad.shift(); }
  // echt vallen is zeldzaam; meestal redt hij het net
  ofVal(kant, o = {}) { if (this.valT < 0 && this.r() < 0.7) return this.begin('val', { kant, ...o }); return this.begin('wankel', { kant, ...o }); }
  begin(naam, o = {}) {
    const r = this.r, oud = this.doen; if (naam !== 'rijAuto' && this.inAuto) { this.inAuto = false; const it = this.R.voertuigen?.info('x5'); if (it) it.bezet = false; } if (this.klim > 0) { this.lucht = this.klim; this.klim = 0; this.vy = 0.5; } const d = (this.doen = { naam, t: 0, duur: 4, f: 0, s: r() < 0.5 ? -1 : 1, ...o }); this.doel = null; this.pad = []; this.snel = 1.75; this.zmax = 8.4; this.R.til[oud.s < 0 ? 'L' : 'R'] = 0; this.arm.forEach(a => { a.wil = 0; }); this.oud = [naam, ...this.oud].slice(0, 4);
    const vast = { rijAuto: 999, zwaai: 5.4, kortsluiting: 2.6, dut: 9, staart: 4.6, dans: 4.4, zoek: 7.5, stil: 12, volg: 8, wankel: 2.5, buiging: 4.6, tadaa: 2.6, hinkel: 6, zit: 9, vliegtuig: 7, muis: 8, duwBroer: 2.5, geduwd: 2.6, tikBroer: 3.1, wachtBroer: 3.0 }[naam]; if (vast) d.duur = vast;
    if (naam === 'loop') { d.duur = 11; let x, z; const Q = this.R.ruimte, b = Q.loop(6); do { x = (r() - 0.5) * 2 * b + Q.mid; z = 4.2 + r() * Math.min(3.6, Q.voor - 4.4); } while (Math.hypot(x - this.p.x, z - this.p.z) < Math.min(4, b * 0.5)); this.ga(x, z); d.struikel = r() < 0.3 ? 1 + r() * 2 : 99; }
    if (naam === 'volg' || naam === 'muis') this.snel = 3; if (naam === 'zwaai') d.mis = r() < 0.45; if (naam === 'sta') { d.duur = 1.8 + r() * 3; d.k = Math.floor(r() * 4); }
    if (naam === 'klop') { d.duur = 18; this.ga(d.s * 3.3, 3.75); } if (naam === 'bots') { d.duur = 14; this.snel = 3; this.ga(d.s * 3.3, 2.6); } if (naam === 'been') { d.duur = 22; this.ga(d.s * 1.2, 0.9); } if (naam === 'klim') { d.duur = 50; d.o = 'heen'; const bn = this.R.been[d.s < 0 ? 0 : 1]; this.ga(bn.voet.x, bn.voet.z + 3.4, true); } if (naam === 'reik') { d.duur = 22; this.ga(d.s * 9.3, 1.9); }
    if (naam === 'raam') { d.duur = 17; this.zmax = 12.6; this.ga((r() - 0.5) * 9, 12.2); } if (naam === 'kiekeboe') { d.duur = 30; this.ga(d.s * 3.5, -2.6); } if (naam === 'vliegtuig') { this.snel = 3.4; if (this.p.z < 3.4) this.ga(this.p.x < 0 ? -6 : 6, 5); }
    if (naam === 'rijAuto') { this.snel = 2.6; d.o = 'loopNaar'; d.ot = 0; d.rondes = 2 + Math.floor(r() * 2); const x5 = this.R.voertuigen?.x5; if (x5) { this.R.omgeving?.zetDeur('01', 1); this.ga(x5.p.x - 1.5, x5.p.z, true); } }
    if (naam === 'val') { d.duur = 99; d.kant = o.kant ?? 1; this.aV += d.kant * 1.6; this.a += d.kant * 0.06; this.valT = 70 + r() * 70; } return d;
  }
  kies() {
    const m = this.R.maat, vrij = m.fase === 'vrij'; if (this.wacht) { const n = this.wacht; this.wacht = null; return n; }
    const l = [['sta', 2.4], ['loop', 2.6], ['volg', vrij ? 1.8 : 0], ['zwaai', 1], ['raam', 1.5], ['kiekeboe', 1.1], ['buiging', 0.7], ['staart', this.los ? 0.7 : 0], ['kortsluiting', this.los ? 0.9 : 0], ['klop', 0.8], ['bots', 0.4], ['dut', 0.7], ['dans', 0.7], ['hinkel', 1.1], ['vliegtuig', 1], ['zit', 1], ['been', 1.1], ['klim', 2.6], ['rijAuto', 3.4], ['reik', 0.9]].filter(([n]) => !this.oud.includes(n)); let s = l.reduce((q, x) => q + x[1], 0) * this.r(); for (const [n, w] of l) if ((s -= w) <= 0) return n; return 'sta';
  }
  // de grote robot kijkt mee als er iets grappigs gebeurt
  aandacht(uit) { const n = this.doen.naam, d = this.doen; if (this.hand || ['val', 'staart', 'zoek', 'opkomst', 'klim', 'wankel', 'duwBroer', 'geduwd', 'tikBroer', 'rijAuto'].includes(n) || (['klop', 'been', 'reik'].includes(n) && d.w > 0.8) || (n === 'kortsluiting' && d.t < 2)) return this.hoofd(uit); return null; }
  reageer(soort) { const R = this.R; if (R.naam === 'storing' || R.naam === 'moe') return; if (soort === 'plof') { R.mood('verrast', 0.9); R.schudt = 2.6; } if (soort === 'bots') { R.mood('verrast', 1); R.kop.pitch.v += 22; R.lijf.roll.v += 5 * (this.p.x < 0 ? -1 : 1); } if (soort === 'klop') R.mood('nieuwsgierig', 4); if (soort === 'staart') R.mood('twijfel', 3); if (soort === 'kietel') { R.mood('blij', 3); R.lijf.roll.v += 7 * (this.p.x < 0 ? -1 : 1); R.kop.roll.v += 18; } if (soort === 'hoog') R.mood('verrast', 2.2); }
  spat(n, hard = 1) { const k = this.R.maat.klus, e = this.keten.at(-1).p; for (let i = 0; i < n; i++) k.vonk(e, v1.set(this.r() - 0.5, 0.4, this.r() * 0.6 + 0.2).normalize(), 0.62 * hard); k.licht = Math.max(k.licht, 0.6 * hard); k.lichtP = e; k.n.set(0, 0.2, 1); }
  spring(v) { if (this.lucht <= 0) this.vy = v * K; }
  tik() { if (this.bezig) return; if (this.r() < 0.25) { this.valT = -1; this.begin('val', { kant: this.r() < 0.5 ? 1 : -1 }); } else if (this.r() < 0.5) { this.begin('kortsluiting'); this.spring(6); } else { this.begin('tadaa'); this.spring(5); } }
  pak() { this.begin('hand'); this.hand = this.hoofd(); this.doen.duur = 999; }
  laat() { this.hand = null; this.doen.naam = 'plof'; this.doen.t = 0; this.doen.duur = 6; }
  /* ---------- per beeld ---------- */
  stap(dt) {
    if (!this.t) this.p.x = kl(this.R.ruimte.x(5.4) + 2, 11, 18);
    const D = Math.min(dt, 0.034), R = this.R, r = this.r, d = this.doen, m = R.maat, kalm = R.kalm; this.t += dt; d.t += dt; this.valT -= dt; this.muisT -= dt; const t = d.t; const Z = (this.z_ = { L: 'hang', E: 'hang', armW: 0, leunP: 0, leunR: 0, kopR: 0, kopP: 0, kijkV: null, tril: 0, blik: null, draaiKop: 0, oog: 'gewoon', zit: 0, molen: 0 }), bez = R.punt, grote = () => R.botten.hoofd.getWorldPosition(v2);
    // reageren op de anderen
    const g = R.gebaar.naam; if (g !== this.gebaar) { this.gebaar = g; if (!this.bezig && d.naam !== 'opkomst') { if (g === 'zwaaien') this.wacht = 'zwaai'; if (g === 'juichen') this.wacht = 'dans'; if (g === 'wijzen') { this.begin('sta', {}); this.doen.k = 4; this.doen.duur = 3; } } }
    if (m.doen?.naam === 'plaag' && m.doen.t > 0.2 && !this.bezig && d.naam !== 'zoek') this.begin('zoek'); if (m.doen?.naam === 'klus' && m.doen.klus === 'draad' && !this.bezig && d.naam !== 'stil') this.begin('stil');
    if (this.muisT < 0 && R.volgt && R.stil < 0.6 && !R.vast && ['sta', 'loop', 'dut', 'zit', 'dans', 'hinkel', 'vliegtuig'].includes(d.naam) && r() < dt * 0.9) { this.muisT = 16 + r() * 16; this.begin('muis'); }
    if (!this.los && (this.losT -= dt) < 0) { this.los = true; this.spat(14); if (!this.bezig) this.begin('kortsluiting'); } if (this.los && (this.vonkT -= dt) < 0) { this.vonkT = 1.2 + r() * 5; this.spat(4, 0.6); this.hr.v += (r() - 0.5) * 6; }
    if (R.maat?.klus?.kapot && !this.bezig && d.naam !== 'opkomst' && d.naam !== 'klim' && r() < dt * 0.45) this.begin('klim', { s: -1, repareer: 1 });
    if (!d.k0) { d.k0 = 1; if (d.naam === 'staart') this.reageer('staart'); }
    switch (this.doen.naam) {
      case 'opkomst': Z.kijkV = t % 3 < 1.8 ? R.oog : grote(); Z.oog = 'vraag'; if (!this.doel) d.duur = 0; break;
      case 'sta': { Z.blik = [Math.sin(t * 1.3 + d.s) * 0.7, Math.sin(t * 0.9) * 0.2]; if (d.k === 0) { Z.E = 'krab'; Z.armW = 0.25 * Math.sin(t * 14); Z.kopR = 0.3; Z.oog = 'vraag'; } if (d.k === 1) { Z.kijkV = R.oog; Z.kopR = 0.38 * d.s; Z.oog = 'vraag'; } if (d.k === 2) { Z.kijkV = grote(); Z.kopP = -0.1; Z.oog = 'blij'; } if (d.k === 4) { Z.kijkV = v2.copy(bez).setX(-bez.x * 3 - 6).setY(-4); Z.oog = 'vraag'; } break; } // wijst de grote ergens heen, dan kijkt hij de verkeerde kant op
      case 'loop': if (!this.doel) d.duur = 0; else if (t > d.struikel && this.v > 1) this.ofVal(1, { stap: 1 }); Z.blik = [Math.sin(t * 0.9) * 0.5, 0.05]; if (d.s > 0 && t < 5) Z.oog = 'blij'; break;
      case 'volg': if (m.fase !== 'vrij') { d.duur = 0; break; } Z.kijkV = m.p; Z.L = Z.E = 'vang'; Z.armW = 0.35 * Math.sin(t * 13); Z.oog = 'blij'; this.doel = new V3(R.ruimte.klem(m.p.x, 6), 0, kl(m.p.z, 4, 7.6)); if (this.v < 0.5 && Math.hypot(m.p.x - this.p.x, m.p.z - this.p.z) < 3 && r() < dt * 1.5) { this.spring(6.5); d.f++; } if (d.f > 1 && this.lucht <= 0 && r() < dt * 0.35) this.ofVal(r() < 0.5 ? 1 : -1); break;
      case 'zwaai': { const om = d.mis && t < 3.2; this.wilPsi = om ? Math.PI : Math.atan2(R.oog.x - this.p.x, R.oog.z - this.p.z); if (!om) Z.kijkV = R.oog; Z.E = 'zwaai'; Z.armW = 0.55 * Math.sin(t * 15); Z.oog = om ? 'blij' : t < 4 && d.mis ? 'schrik' : 'blij'; if (d.mis && t > 3.2 && !d.f) { d.f = 1; this.spring(4); } if (d.s < 0) Z.L = 'zwaai'; break; }
      case 'kortsluiting': Z.tril = kalm ? 0.2 : 1; Z.oog = 'raar'; Z.L = Z.E = 'schrik'; Z.draaiKop = glad((t - 0.7) / 1.1) * 6.283; if (r() < dt * 9) this.spat(4, 0.9); if (t > 1.9) { Z.E = 'hoofd'; Z.oog = 'duizel'; if (!d.f && t > 2.15) { d.f = 1; this.hr.v -= 9; this.hp.v += 5; } } break;
      case 'staart': Z.oog = 'vraag'; this.wilPsi = this.psi + 1.3 * d.s; Z.blik = [0.9 * d.s, 0.55]; Z.E = 'duw'; if (t > d.duur - 0.1) this.ofVal(-1, { duizel: 1 }); break; // achter zijn eigen draadje aan
      case 'klop': if (this.doel && t < 12) { Z.blik = [0, 0]; break; } d.w = (d.w ?? 0) + dt; this.wilPsi = Math.PI; if (d.w < 2.2) { Z.E = 'klop'; Z.armW = 0.5 * Math.max(0, Math.sin(d.w * 11)); Z.blik = [0, -0.1]; if (d.w > 0.7 && !d.f) { d.f = 1; this.reageer('klop'); } } else if (d.w < 4) { Z.kopR = 0.5; Z.leunP = 0.16; Z.oog = 'suf'; } else { Z.kijkV = grote(); Z.oog = d.w < 5.4 ? 'vraag' : 'schrik'; if (d.w > 5.4 && !(d.f & 2)) { d.f |= 2; this.spring(5); R.kop.pitch.v += 14; } if (d.w > 6.2) this.begin('loop'); } break;
      case 'bots': Z.kijkV = R.oog; Z.oog = 'blij'; Z.E = 'zwaai'; Z.armW = 0.4 * Math.sin(t * 13); if (this.p.z < 3.45 && Math.abs(this.p.x - d.s * 3.3) < 1.4) { this.reageer('bots'); this.ofVal(-1, { hard: 1 }); if (this.doen.naam === 'val') this.aV = -3.4; this.v = 0; } else if (!this.doel) d.duur = 0; break;
      case 'dut': { Z.oog = 'suf'; const u = kl(t / 6, 0, 1); Z.leunP = 0.42 * u * u; Z.kopP = 0.3 * u; Z.L = Z.E = 'lui'; if (t > 6.6) { if (!d.f) { d.f = 1; this.spring(4.4); this.lp.v -= 3; } Z.oog = 'schrik'; Z.leunP = -0.1; Z.L = Z.E = 'schrik'; if (t > 7.4) d.duur = 0; } break; }
      case 'dans': Z.leunR = 0.26 * Math.sin(t * 7); Z.L = Z.E = Math.sin(t * 3.5) > 0 ? 'vang' : 'schrik'; Z.armW = 0.3 * Math.sin(t * 14); Z.kopR = -0.3 * Math.sin(t * 7); Z.oog = 'blij'; this.wilPsi += dt * 0.7 * d.s; if (r() < dt * 3) this.spring(3.6); break;
      case 'zoek': Z.oog = 'vraag'; this.wilPsi = this.psi + 1.05 * d.s * (Math.sin(t * 1.1) > -0.6 ? 1 : -1); Z.blik = [0.8 * d.s, -0.1 + 0.25 * Math.sin(t * 2)]; if (m.doen?.naam !== 'plaag' && !d.f) { d.f = 1; this.ofVal(-1, { hard: 1 }); } break; // zoekt het maatje dat steeds achter hem hangt
      case 'stil': if (this.p.z < 3.6 && !this.doel) this.ga(this.p.x < 0 ? -5.5 : 5.5, 5); if (!this.doel) this.wilPsi = this.naarOog(); Z.kijkV = R.oog; Z.tril = m.doen?.stap === 'werk' ? 0.25 : 0; Z.oog = Z.tril ? 'blij' : 'vraag'; if (m.doen?.klus !== 'draad' || m.fase !== 'vrij') d.duur = 0; break;
      case 'wankel': { // bijna: maaien met de armen, op een been, en dan net niet
        const f = 1 - glad((t - 1.3) / 0.7), k = d.kant ?? 1; Z.L = Z.E = 'schrik'; Z.molen = 11 * f; Z.leunP = k * 0.5 * f * Math.min(1, t * 4) * (0.75 + 0.35 * Math.sin(t * 9)); Z.leunR = 0.34 * f * Math.sin(t * 6.3 + d.s); Z.oog = t < 1.7 ? (d.duizel ? 'duizel' : 'schrik') : 'blij'; if (t < 1.25) this.glij = k * 1.5 * f; if (t > 1.7) { Z.L = 'hang'; Z.E = 'hoofd'; Z.kijkV = R.oog; Z.molen = 0; } break; }
      case 'tadaa': Z.kijkV = R.oog; this.wilPsi = this.naarOog(); Z.L = Z.E = 'tadaa'; Z.oog = 'blij'; Z.armW = 0.08 * Math.sin(t * 20); if (!d.f && Math.abs(this.hoekNaar(this.wilPsi)) < 0.4) { d.f = 1; this.spring(5); } Z.leunP = -0.1; break;
      /* ---- voor de bezoeker ---- */
      case 'raam': { if (this.doel && t < 12) { Z.kijkV = R.oog; Z.oog = 'vraag'; break; } d.w = (d.w ?? 0) + dt; this.wilPsi = this.naarOog(); Z.kijkV = R.oog; const w = d.w; Z.oog = w < 1.6 ? 'vraag' : w < 3.4 ? 'gewoon' : 'blij'; Z.leunP = w < 3.4 ? 0.22 : 0; Z.kopR = w < 3.4 ? 0.42 * Math.sin(w * 1.9) : 0.2 * Math.sin(w * 9); if (w > 1.5 && w < 3.3) { Z.E = 'klop'; Z.armW = 0.55 * Math.max(0, Math.sin(w * 12)); } if (w > 3.4) { Z.L = Z.E = 'zwaai'; Z.armW = 0.5 * Math.sin(w * 15); if (r() < dt * 3) this.spring(4); } if (w > 5.6) { this.begin('loop'); } break; } // komt tegen het glas tikken
      case 'kiekeboe': { if (this.doel && t < 22) { Z.blik = [0.3 * Math.sin(t * 5), 0]; if (this.pad.length < 2) { Z.leunP = 0.15; Z.oog = 'blij'; } break; } d.w = (d.w ?? 0) + dt; this.wilPsi = 0; const w = d.w % 2.6, uit = glad((w - 0.7) / 0.28) - glad((w - 1.9) / 0.2), kant = Math.floor(d.w / 2.6) % 2 ? -1 : 1; this.p.x += (d.s * 3.4 + kant * uit * 1.5 - this.p.x) * (1 - Math.exp(-dt * 9)); Z.leunR = -kant * uit * 0.42; Z.kopR = -kant * uit * 0.25; Z.kijkV = R.oog; Z.oog = uit > 0.5 ? 'blij' : 'gewoon'; if (uit > 0.8) { Z[kant < 0 ? 'L' : 'E'] = 'zwaai'; Z.armW = 0.4 * Math.sin(this.t * 17); } if (d.w > 7.8) this.begin('loop'); break; }
      case 'buiging': { this.wilPsi = this.naarOog(); Z.kijkV = t < 1.4 || t > 3 ? R.oog : null; const f = glad((t - 1.2) / 0.5) - glad((t - 2.7) / 0.4); Z.leunP = 0.95 * f; Z.kopP = 0.4 * f; Z.L = 'schoot'; Z.E = f > 0.3 ? 'schoot' : 'tadaa'; Z.oog = 'blij'; if (t > 2.3 && !d.f) { d.f = 1; if (r() < 0.6) this.ofVal(1); } break; } // zijn hoofd is te zwaar voor een buiging
      case 'muis': { const q = R.volgt ?? R.punt; Z.kijkV = v2.set(q.x, q.y, Math.max(q.z, this.p.z + 1)); Z.oog = 'blij'; this.doel = Math.abs(q.x - this.p.x) > 0.7 ? new V3(R.ruimte.klem(q.x, 6.4), 0, Math.min(6.4, R.ruimte.voor)) : null; if (!this.doel) this.wilPsi = this.naarOog(); const hoog = q.y - VLOER; if (hoog > 2 && !this.doel) { Z.L = Z.E = 'vang'; Z.armW = 0.35 * Math.sin(t * 13); if (r() < dt * 2.4) this.spring(6 + r() * 2.5); } else Z.E = 'duw'; if (R.stil > 5) d.duur = 0; break; } // jaagt op de muis of vinger
      /* ---- in zijn eigen wereldje ---- */
      case 'hinkel': { if (this.lucht <= 0 && this.vy <= 0 && this.hop.x > -0.12) { this.spring(4.2); d.n = (d.n ?? 0) + 1; this.lr.v += (d.n % 2 ? 1 : -1) * 2.2; } this.wilPsi += dt * 0.8 * d.s; this.glij = 1.5; Z.L = Z.E = 'hang'; Z.molen = 0; Z.leunR = d.n % 2 ? 0.15 : -0.15; Z.kopR = d.n % 2 ? -0.3 : 0.3; Z.blik = [0.4 * Math.sin(t * 2), -0.15]; Z.oog = 'blij'; break; }
      case 'vliegtuig': { if (this.doel) break; d.hk = (d.hk ?? this.psi) + dt * 1.25 * d.s; const a = d.hk; d.mid ??= new V3(kl(this.p.x + Math.cos(this.psi) * 1.9 * d.s, -7, 7), 0, kl(this.p.z - Math.sin(this.psi) * 1.9 * d.s, 5.4, 6.4)); this.stuur = new V3(d.mid.x - Math.cos(a) * 1.9 * d.s, 0, d.mid.z + Math.sin(a) * 1.5 * d.s); Z.L = Z.E = 'vlieg'; Z.leunR = -0.26 * d.s; Z.leunP = 0.16; Z.armW = 0.1 * Math.sin(t * 4); Z.oog = 'blij'; Z.blik = [0.35 * d.s, 0]; break; } // armen wijd, rondjes rennen
      case 'zit': { Z.zit = t > 0.3 && t < d.duur - 0.9 ? 1 : 0; Z.L = Z.E = 'schoot'; Z.armW = 0.2 * Math.max(0, Math.sin(t * 5)); d.tik = Math.sin(t * 3.4) * 0.35; Z.kopR = 0.28 * Math.sin(t * 1.6); Z.blik = [0.6 * Math.sin(t * 0.7), 0.35 * Math.sin(t * 1.1)]; Z.oog = 'blij'; if (t > 4 && t < 6.4) { Z.kijkV = R.oog; Z.E = 'zwaai'; Z.armW = 0.35 * Math.sin(t * 12); } break; }
      /* ---- met de grote robot ---- */
      case 'been': { if (this.doel && t < 14) { Z.kijkV = grote(); Z.oog = 'vraag'; break; } d.w = (d.w ?? 0) + dt; const w = d.w, s = d.s, kn = R.botten['scheen' + (s < 0 ? 'L' : 'R')].getWorldPosition(v2), bx = kn.x - s * 0.78; this.wilPsi = s * H; this.zoekX = bx - s * 0.8; const a0 = s < 0 ? 1 : 0, op = VLOER + 2.5; // hand aan de kant van de bezoeker
        const A = this.arm[a0], C = this.arm[1 - a0]; A.wil = 1; A.op.set(bx, op + 0.75 * Math.sin(w * 2.6), 1.05); if (w > 3.6) { C.wil = 1; C.op.set(bx, op + 0.3, -0.35); A.op.set(bx, op + 0.4, 1.35); Z.leunP = 0.1; Z.kopR = 0.35 * s; Z.oog = 'suf'; } else { Z.blik = [0, 0.1 + 0.3 * Math.sin(w * 2.6 + 0.6)]; Z.oog = w > 1.6 ? 'blij' : 'vraag'; if (w > 1 && !d.f) { d.f = 1; this.reageer('kietel'); } if (w > 2.5 && d.f < 2) { d.f = 2; this.reageer('kietel'); } } if (w > 5.6) Z.kijkV = grote(); if (w > 7) this.begin('loop'); break; } // aait de binnenkant van het onderbeen, en dan een knuffel
      case 'reik': { const n = d.s < 0 ? 'L' : 'R', q = R.botten[`v${n}21`].getWorldPosition(v2); if (this.doel && t < 13) { Z.kijkV = q; break; } d.w = (d.w ?? 0) + dt; const w = d.w; this.wilPsi = Math.atan2(q.x - this.p.x, q.z - this.p.z); Z.kijkV = q; if (w < 6.6) { Z.L = Z.E = 'vang'; Z.armW = 0.3 * Math.sin(w * 12); Z.oog = w > 3 ? 'vraag' : 'blij'; if (r() < dt * 2.6) { this.spring(6 + r() * 2); d.f++; } if (w > 2.2) R.til[n] = this.lucht > 0.05 ? 0.75 : 0.18; if (w > 2.4 && !d.g) { d.g = 1; R.mood('blij', 5); } } else { R.til[n] = 0; Z.zit = 1; Z.oog = 'boos'; Z.L = Z.E = 'schoot'; Z.kijkV = null; Z.blik = [-0.7 * d.s, 0.3]; if (w > 9.6) { this.begin('loop'); } } break; } // springt naar de grote hand, die plagend omhoog gaat
      case 'klim': this.klimmen(d, dt, Z, grote); break;
      case 'val': this.vallen(d, dt, D, Z); break;
      case 'hand': Z.oog = 'schrik'; Z.L = Z.E = 'vang'; Z.armW = 0.5 * Math.sin(t * 16); break;
      case 'duwBroer': { // geeft Broertje een brutaal duwtje om aan de kant te gaan
        const B = R.broertje; if (!B) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(B.p.x - this.p.x, B.p.z - this.p.z); Z.kijkV = B.hoofd(v2);
        Z.oog = t < 1.3 ? 'boos' : 'blij';
        if (t < 0.45) { Z.leunP = -0.14; Z.L = Z.E = 'schoot'; }
        else if (t < 1.05) { Z.leunP = 0.28; Z.L = Z.E = 'duw'; Z.armW = 0.25; if (!d.f) { d.f = 1; this.lp.v += 4.5; } }
        else { Z.L = 'hang'; Z.E = 'zwaai'; Z.armW = 0.25 * Math.sin(t * 10); }
        break;
      }
      case 'geduwd': { // krijgt een duwtje van Broertje, wankelt opzij en kijkt verontwaardigd
        const B = R.broertje; if (!B) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(B.p.x - this.p.x, B.p.z - this.p.z); Z.kijkV = B.hoofd(v2);
        if (t < 0.45) { Z.oog = 'vraag'; }
        else if (t < 1.25) {
          if (!d.f) { d.f = 1; this.spring(3.8); this.lp.v -= 5.5; this.lr.v += d.s * 6; this.spat(4, 0.7); }
          const a = d.hoek ?? Math.atan2(this.p.x - B.p.x, this.p.z - B.p.z);
          this.p.x += Math.sin(a) * dt * 2.4 * Math.max(0, 1 - (t - 0.45) / 0.75);
          this.p.z += Math.cos(a) * dt * 2.4 * Math.max(0, 1 - (t - 0.45) / 0.75);
          Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; Z.leunP = -0.22;
        } else { Z.oog = 'boos'; Z.kopR = 0.26 * Math.sin(t * 6); Z.L = Z.E = 'schoot'; if (t > 2.2) this.ga(this.p.x + Math.sin(d.hoek ?? 0) * 2.4, this.p.z + Math.cos(d.hoek ?? 0) * 2.4); }
        break;
      }
      case 'tikBroer': { // tikt Broertje vrolijk aan of schrikt en zwaait terug
        const B = R.broertje; if (!B) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(B.p.x - this.p.x, B.p.z - this.p.z); Z.kijkV = B.hoofd(v2);
        if (d.ontvangen) {
          if (t < 0.5) { Z.oog = 'vraag'; }
          else if (t < 1.15) { if (!d.f) { d.f = 1; this.spring(4.6); } Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; }
          else { Z.oog = 'blij'; Z.E = 'zwaai'; Z.armW = 0.48 * Math.sin(t * 14); Z.kopR = 0.22; }
        } else {
          if (t < 0.8) { Z.oog = 'blij'; Z.E = 'klop'; Z.armW = 0.6 * Math.max(0, Math.sin(t * 12)); Z.leunP = 0.16; }
          else { Z.oog = 'blij'; Z.L = Z.E = 'zwaai'; Z.armW = 0.42 * Math.sin(t * 13); }
        }
        break;
      }
      case 'wachtBroer': { // stopt netjes (of ongeduldig) om Broertje voorbij te laten
        const B = R.broertje; if (!B) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(B.p.x - this.p.x, B.p.z - this.p.z); Z.kijkV = B.hoofd(v2);
        Z.oog = t > 1.4 ? 'boos' : 'vraag'; Z.kopR = 0.32 * d.s; Z.L = 'schoot'; Z.E = 'schoot';
        if (t > 1.0 && Math.hypot(this.p.x - B.p.x, this.p.z - B.p.z) > 3.0) d.duur = 0;
        break;
      }
      case 'rijAuto': this.rijAutoStap(d, dt, Z); break;
      case 'plof': Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; if (this.lucht <= 0 && t > 0.05) { if (r() < 0.35) { this.valT = -1; this.begin('val', { kant: r() < 0.5 ? 1 : -1 }); } else this.begin('wankel', { kant: d.s }); } break;
    }
    if (d === this.doen && t > d.duur) this.begin(this.kies());
    if (!this.valt && this.doen.naam !== 'val') { this.a *= Math.exp(-D * 6); this.u += (1 - this.u) * (1 - Math.exp(-D * 8)); this.rho = 0; this.hijs *= Math.exp(-D * 8); }
    this.beweeg(D, R, Z); this.kopstand(D, Z); this.schrijfBotten(D, Z); this.draadStap(D); 
  }
  naarOog() { return Math.atan2(this.R.oog.x - this.p.x, this.R.oog.z - this.p.z); }
  hoekNaar(q) { return ((q - this.psi + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; }
  /* ---------- vallen en opstaan ---------- */
  plof(d, hard) { this.hp.v += 9 * Math.sign(this.a) * hard; this.hr.v += (this.r() - 0.5) * 6; if (hard > 0.6) this.stofwolk(); }
  vallen(d, dt, D, Z) {
    const m = this.R.maat, r = this.r; Z.L = Z.E = 'schrik'; Z.oog = d.duizel ? 'duizel' : 'schrik';
    if (!d.lig) { // de val zelf
      Z.molen = 12; this.aV += 13 * Math.sin(this.a) * D; this.a = kl(this.a + this.aV * D, -1.53, 1.53); this.u = 1 - glad((Math.abs(this.a) - 0.35) / 0.95);
      if (Math.abs(this.a) > 1.52) { const h = Math.abs(this.aV); this.aV *= -0.24; if (h > 1.2) { this.plof(d, 1); if (!d.pl) { d.pl = 1; this.reageer('plof'); this.spat(8); } } else { d.lig = 0.001; this.aV = 0; } } return;
    }
    d.lig += dt; const w = d.lig;
    if (!d.o) { // even bijkomen
      Z.oog = w < 1 ? 'duizel' : 'suf'; d.fiets = w > 0.8 ? 1 : 0; Z.L = Z.E = w < 1.2 ? 'schrik' : 'lui'; this.a += (1.52 * Math.sign(this.a) - this.a) * (1 - Math.exp(-D * 8)); this.u = 0;
      if (w > 1.9 && !d.gevraagd) { d.gevraagd = 1; if (m.fase === 'vrij' && !['klus', 'hand'].includes(m.doen?.naam) && !m.vastgepakt && r() < 0.6) { m.begin('help'); d.wachtOp = 1; } }
      if (d.hulp) d.o = 'hulp'; else if (w > (d.wachtOp ? 15 : 2.3)) { d.o = this.a < 0 ? 'wiebel' : 'duw'; d.ot = 0; d.keer = 1 + Math.floor(r() * 2); } else if (d.wachtOp) { Z.L = Z.E = 'vang'; Z.armW = 0.4 * Math.sin(w * 9); Z.kijkV = m.p; Z.oog = 'vraag'; } d.ot ??= 0; return;
    }
    d.ot += dt; const t = d.ot, naar = o => { d.o = o; d.ot = 0; }, plant = (vooruit, breed) => this.arm.forEach(a => { if (a.vast) return; a.vast = 1; this.b.dRomp.localToWorld(a.op.set(a.s * breed * S, vooruit * S, 0)); a.op.y = VLOER + 0.12; });
    switch (d.o) {
      case 'hulp': { // hangt aan de kabel van het maatje
        const h = d.hulp - 1; Z.oog = h > 0.45 ? 'blij' : 'vraag'; Z.L = Z.E = 'lui'; d.fiets = h > 0.2 && h < 0.9 ? 0.5 : 0; d.a0 ??= this.a; this.a = d.a0 * (1 - glad(h / 0.72)); this.u = glad((h - 0.25) / 0.45); this.hijs = 0.95 * K * (glad((h - 0.45) / 0.25) - glad((h - 0.82) / 0.16)); this.lr.v += Math.sin(this.t * 3.1) * D * 7; if (h >= 1) { this.a = this.aV = 0; this.u = 1; this.hijs = 0; this.lp.v += 2; this.hop.v -= 3; this.begin('dans'); } break; }
      case 'wiebel': { // op zijn rug als een schildpad
        const g = Math.min(1, t / 1.6), q = Math.sin(t * 5); this.a = -1.52 + 0.46 * g * Math.max(0, q); d.fiets = 1; Z.L = Z.E = q > 0 ? 'vang' : 'schrik'; Z.oog = 'boos'; Z.kopP = q > 0 ? 0.5 : -0.2; if (q < 0 && d.q > 0) { this.hp.v -= 5; this.plof(d, 0.3); } d.q = q; if (t > 2.5) naar('rol'); break; }
      case 'rol': { // omrollen: eerst niet, dan te ver
        const f = t < 0.55 ? 1.15 * glad(t / 0.55) : t < 1.05 ? mix(1.15, 0.35, glad((t - 0.55) / 0.5)) : mix(0.35, Math.PI, glad((t - 1.05) / 0.85)), q = f * d.s, dr = q - this.rho; this.rho = q; this.p.x += Math.cos(this.psi) * dr * 0.85 * K; this.p.z -= Math.sin(this.psi) * dr * 0.85 * K; this.p.z = Math.max(this.p.z, 3.6); Z.L = d.s > 0 ? 'vang' : 'lui'; Z.E = d.s > 0 ? 'lui' : 'vang'; d.fiets = 0.4; Z.oog = 'schrik'; if (t > 1.95) { this.psi += Math.PI; this.wilPsi = this.psi; this.a = 1.52; this.rho = 0; this.plof(d, 0.5); naar('duw'); } break; }
      case 'duw': { // handen plat op de vloer, hoofd omhoog
        d.fiets = 0; Z.oog = 'duizel'; if (t < 0.35) { this.arm.forEach(a => { a.vast = 0; }); Z.L = Z.E = 'vlieg'; break; } plant(330, 262); this.arm.forEach(a => { a.wil = 1; }); this.a = 1.52 - 0.07 * Math.sin(Math.min(1, (t - 0.35) / 0.7) * H) * (1 + 0.3 * Math.sin(t * 24)); this.u = 0.1 * glad((t - 0.4) / 0.5); Z.kopP = -0.5; Z.kijkV = null; Z.oog = 'boos'; if (t > 1.35) naar('bil'); break; }
      case 'bil': { // billen omhoog, voetjes erbij trekken, hoofd nog op de grond
        const f = glad(t / 1.35); this.arm.forEach(a => { a.wil = 1; }); if (t > 0.7 && !d.b2) { d.b2 = 1; this.arm.forEach(a => { a.vast = 0; }); plant(300, 250); } this.u = mix(0.1, 1, f) + 0.03 * Math.sin(t * 27) * (1 - f); this.a = mix(1.45, 1.75, f); Z.leunR = 0.16 * Math.sin(t * 7); Z.kopP = 0.1; Z.oog = 'boos'; if (t > 1.75) naar(d.keer-- > 0 ? 'poging' : 'omhoog'); break; }
      case 'poging': { // bijna... en terug met zijn hoofd op de vloer
        const f = t < 0.75 ? Math.sin(t / 0.75 * H) : Math.max(0, 1 - ((t - 0.75) / 0.32) ** 2); this.a = 1.75 - 0.62 * f; this.arm.forEach(a => { a.wil = t < 0.3 || t > 1 ? 1 : 0; }); Z.L = Z.E = 'schrik'; Z.molen = f * 9; Z.oog = t < 0.7 ? 'vraag' : 'schrik'; if (t > 1.07 && !d.pk) { d.pk = 1; this.hp.v += 7; this.hop.v -= 2; this.plof(d, 0.4); } if (t > 1.5) { d.pk = 0; naar(d.keer-- > 0 ? 'poging' : 'omhoog'); } break; }
      case 'omhoog': { // zetten en overeind, met een zwabber achterover
        const f = t / 1.25; this.arm.forEach(a => { a.wil = t < 0.22 ? 1 : 0; }); this.u = 1; this.a = f < 1 ? 1.75 * (1 - glad(f)) - 0.2 * Math.sin(kl((f - 0.7) / 0.3, 0, 1) * H) : -0.2 * Math.exp(-(t - 1.25) * 4) * Math.cos((t - 1.25) * 7); Z.L = Z.E = f < 0.45 ? 'duw' : 'schrik'; Z.molen = f > 0.45 ? 9 * Math.max(0, 1.7 - f) : 0; Z.oog = f < 0.8 ? 'boos' : 'blij'; if (t > 2.1) { this.a = this.aV = 0; this.begin('tadaa'); } break; }
    }
  }
  /* ---------- klimmen ---------- */
  klimmen(d, dt, Z, grote) {
    const R = this.R, s = d.s, n = s < 0 ? 'L' : 'R', knie = R.botten['scheen' + n].getWorldPosition(new V3()), enkel = R.botten['voet' + n].getWorldPosition(new V3()), as = y => { const f = kl((y - enkel.y) / (knie.y - enkel.y), 0, 1.25); return mix(enkel.x, knie.x, f); }; d.ot = (d.ot ?? 0) + dt; const t = d.ot, naar = o => { d.o = o; d.ot = 0; };
    if (d.o === 'heen') { Z.kijkV = grote(); Z.oog = 'blij'; if (!this.doel || d.t > 14) { d.wv = 1; this.wilPsi = Math.PI; this.doel = null; if (Math.abs(this.hoekNaar(Math.PI)) < 0.12) { naar('op'); d.pas = 0; d.kant = 0; this.v = 0; for (const h of [...this.arm, ...this.voet]) h.nieuw = 1; } } return; }
    const h = this.klim, y = VLOER + h, greep = (q, arm, hh) => { const Y = VLOER + hh + (arm ? 3.1 : 0.62); return q.naar.set(as(Y) + q.s * (arm ? 0.5 : 0.46), Y, vlak(Y - VLOER) + (arm ? 0.06 : 0.40)); };
    const kant = d.o === 'op' ? 1 : d.o === 'af' ? -1 : 0, T = d.o === 'op' ? 0.46 : 0.6; if (kant) { const oud = d.pas; d.pas += dt / T; const u = d.pas % 1; this.klim = Math.max(0, h + kant * dt * (d.o === 'op' ? 0.86 : 0.72) * (0.45 + 1.1 * Math.sin(u * Math.PI))); if (Math.floor(oud) !== Math.floor(d.pas) || d.pas === dt / T) { const paar = Math.floor(d.pas) % 2; [this.arm[paar], this.voet[1 - paar]].forEach((q, i) => { q.uit.copy(q.houd); greep(q, i === 0, this.klim + kant * 0.42); q.u = 0; }); this.hr.v += (paar ? 1 : -1) * 1.4; } }
    [...this.arm, ...this.voet].forEach((q, i) => { const arm = i < 2; if (q.nieuw) { q.nieuw = 0; greep(q, arm, this.klim); q.houd.copy(q.naar); q.uit.copy(q.naar); q.u = 1; } if (q.u < 1) { q.u = Math.min(1, q.u + dt / (T * 0.85)); const g = glad(q.u); q.houd.lerpVectors(q.uit, q.naar, g); q.houd.z += Math.sin(g * Math.PI) * 0.45; } if (arm) { q.wil = 1; q.op.copy(q.houd); } });
    this.klK = Math.min(1, this.klK + dt * 3.2); this.wilPsi = Math.PI; const px = as(y + 1.8), pz = Math.max(enkel.z, knie.z) + Math.max(vlak(h + 0.3), vlak(h + 1.9), vlak(h + 3)) * 0.55 + 0.95; this.p.x += (px - this.p.x) * (1 - Math.exp(-dt * 7)); this.p.z += (pz - this.p.z) * (1 - Math.exp(-dt * 7));
    if (d.o === 'op') { Z.kijkV = grote(); Z.oog = 'blij'; Z.leunR = 0.13 * Math.sin(d.pas * Math.PI); Z.leunP = -0.06; if (this.klim > 5) { naar('hoog'); return; } }
    if (d.o === 'hoog') { // helpt de grote robot met repareren (vonkjes!) en kijkt daarna omlaag
      if (t < 2.4 && this.r() < dt * 10) { const kl = R.maat?.klus; if (kl) { const p = this.b.dHandR.getWorldPosition(new V3()); kl.vonk(p, new V3(0, 0.3, 1), 0.7); kl.licht = Math.max(kl.licht, 0.6); kl.lichtP = p; if (t > 1.8 && kl.kapot) { kl.kapot = null; R.mood('blij', 3); } } }
      if (t < 0.9) { Z.kijkV = R.oog; Z.oog = 'blij'; Z.kopR = 0.3; } else if (t < 1.9) { Z.kijkV = v2.set(this.p.x + 1.4 * s, VLOER, this.p.z + 2.2); Z.oog = 'vraag'; } else { if (!d.f) { d.f = 1; this.reageer('hoog'); this.hop.v += 1.5; } Z.tril = 0.8; Z.oog = 'schrik'; Z.leunP = 0.05; Z.kijkV = t % 2.2 < 1.2 ? v2.set(this.p.x, VLOER, this.p.z + 3) : grote(); } if (t > 4.9) { naar('af'); d.pas = Math.ceil(d.pas); }
    }
    if (d.o === 'af') { Z.tril = 0.3; Z.oog = 'schrik'; Z.blik = [0.5 * Math.sin(d.t * 1.7), 0.4]; Z.leunR = 0.1 * Math.sin(d.pas * Math.PI); if (this.klim < 0.75) { this.lucht = this.klim; this.klim = 0; this.vy = 0.8; this.p.z += 0.25; this.wacht = this.r() < 0.5 ? 'tadaa' : 'zit'; this.doen = { naam: 'wankel', t: 0, duur: 2.5, f: 0, s, kant: -1 }; this.arm.forEach(a => { a.wil = 0; }); } }
  }
  stofwolk() { const l = this.R.maat.lijf; for (let i = 0; i < 9; i++) { const a = i * 0.7; l.stofje(v1.set(this.p.x + Math.cos(a) * 1.4 * K, VLOER + 0.2, this.p.z + Math.sin(a) * 1.2 * K), v2.set(Math.cos(a), 0.35, Math.sin(a)), 1); } }
  beweeg(D, R, { L, E, armW, leunP, leunR, tril, zit, molen }) {
    const d = this.doen, stuur = this.stuur; this.stuur = null; if (!this.doel && this.pad.length) this.doel = this.pad.shift(); const doel = stuur ?? this.doel, vrij = !this.bezig || (d.naam === 'klim' && d.o === 'heen') || (d.naam === 'rijAuto' && d.o === 'loopNaar');
    let wil = 0; if (doel && vrij) { const dx = doel.x - this.p.x, dz = doel.z - this.p.z, l = Math.hypot(dx, dz); if (l < (this.pad.length ? 0.9 : 0.28) && !stuur) this.doel = this.pad.shift() ?? null; else { this.wilPsi = Math.atan2(dx, dz) + 0.16 * Math.sin(this.t * 1.9); wil = this.snel * kl(l / 1.1, 0.35, 1); } }
    const e = this.hoekNaar(this.wilPsi); if (vrij || d.naam === 'klim') this.psi += kl(e * 3.4, -3.6, 3.6) * D; if (this.glij) { wil = this.glij; this.glij = 0; } this.v += (wil * (wil > 0 ? Math.max(0.15, Math.cos(e)) : 1) - this.v) * (1 - Math.exp(-D * 4.5)); if (this.bezig && !vrij) this.v *= Math.exp(-D * 6); this.zit += (zit - this.zit) * (1 - Math.exp(-D * 5));
    this.p.x += Math.sin(this.psi) * this.v * D; this.p.z += Math.cos(this.psi) * this.v * D; if (this.zoekX !== undefined) { this.p.x += (this.zoekX - this.p.x) * (1 - Math.exp(-D * 4)); this.zoekX = undefined; }
    if (this.klim <= 0) for (const bn of R.been) { const x = this.p.x - bn.voet.x, z = (this.p.z - (bn.voet.z + 0.8)) * 0.72, l = Math.hypot(x, z), m = 1.98; if (l < m && l > 1e-3 && this.p.x < 13) { this.p.x += x / l * (m - l); this.p.z += z / l * (m - l) / 0.72; } } if (this.klim <= 0 && R.broertje && !this.hand && !R.broertje.hand) { const x = this.p.x - R.broertje.p.x, z = this.p.z - R.broertje.p.z, l = Math.hypot(x, z), m = 1.58; if (l < m && l > 1e-3) { this.p.x += x / l * (m - l) * 0.45; this.p.z += z / l * (m - l) * 0.45; } } if (d.naam !== 'opkomst') { const x = R.ruimte.klem(this.p.x, this.p.z, 1.3); this.p.x += (x - this.p.x) * (1 - Math.exp(-D * 30)); } if (this.p.z > this.zmax) this.p.z += (this.zmax - this.p.z) * (1 - Math.exp(-D * 1.5)); this.p.z = Math.max(-7, this.p.z);
    // springen, vallen en optillen
    if (this.hand) { const h = this.hand.y - VLOER - 868 * S, sx = (this.hand.x - this.p.x), sz = (this.hand.z - this.p.z); this.vy = kl((h - this.lucht) * 9, -14, 14); this.lucht = Math.max(0, this.lucht + this.vy * D); this.p.x += sx * (1 - Math.exp(-D * 9)); this.p.z += sz * (1 - Math.exp(-D * 9)); this.lr.v += -sx * D * 26; }
    else if (this.lucht > 0 || this.vy > 0) { this.vy -= 26 * K * D; this.lucht += this.vy * D; if (this.lucht <= 0) { this.hop.v -= Math.min(7, Math.abs(this.vy) / K * 0.75); this.lucht = 0; this.vy = 0; this.hp.v += 2.5; } }
    // stappen: links een veel te hoge pas, rechts sloft
    const vk = Math.abs(this.v) / K, los = (this.valt && this.u < 0.35) || this.lucht > 0.1 || this.hijs > 0.08 || this.klim > 0 || this.zit > 0.3, vv = this.voet, T = 1.55 + vk * 0.62, ver = vv.map(f => f.p.distanceTo(this.basis(f.s, v1))), moet = !los && (vk > 0.25 || Math.max(...ver) > 0.42 * K); if (los) this.stapt = false; if (moet && !this.stapt) { this.stapt = true; this.ph = Math.floor(this.ph) + 1; if (ver[Math.floor(this.ph) % 2] < ver[(Math.floor(this.ph) + 1) % 2]) this.ph += 1; vv.forEach(f => f.van.copy(f.p)); }
    let stand = 0; if (this.stapt && !los) { const oud = Math.floor(this.ph); this.ph += D * T * 1.25; const nu = Math.floor(this.ph); if (nu !== oud) { vv[oud % 2].p.y = VLOER; vv[oud % 2].hef = 0; vv[nu % 2].van.copy(vv[nu % 2].p); this.hop.v -= 0.9 + vk * 0.35; if (!moet) this.stapt = false; } if (this.stapt) { const i = nu % 2, u = this.ph - nu, f = vv[i], b = this.basis(f.s, v1), q = this.v * 0.42 / T; b.x += Math.sin(this.psi) * q; b.z += Math.cos(this.psi) * q; const w = glad(u); f.p.x = mix(f.van.x, b.x, w); f.p.z = mix(f.van.z, b.z, w); f.hef = Math.sin(u * Math.PI) * (i ? 0.26 : 0.72) * K * (0.55 + 0.45 * Math.min(1, vk)) * (this.valt ? 0.35 : 1); stand = f.s * Math.sin(u * Math.PI); } }
    const kr = this.R.kalm ? 0.5 : 1; veer(this.lr, leunR + stand * 0.20 * kr + tril * 0.06 * Math.sin(this.t * 47), 70, 6.5, D); veer(this.lp, leunP + vk * 0.045 * Math.sign(this.v) + tril * 0.05 * Math.sin(this.t * 53), 60, 6, D); veer(this.hop, 0, 210, 11, D); this.hop.x = kl(this.hop.x, -0.42, 0.3);
    const zw = this.stapt ? Math.sin(this.ph * Math.PI) * 0.5 * Math.min(1, vk) : 0; this.arm.forEach((a, i) => { const nm = a.s < 0 ? L : E, q = ARM[nm], rust = nm === 'hang', zij = ['zwaai', 'schrik', 'vlieg', 'tadaa'].includes(nm), mo = molen > 0.1 ? this.t * molen + i * 2.4 : 0; veer(a.h[0], q[0] + (rust ? zw * a.s : 0) + (molen > 0.1 ? 1.1 * Math.sin(mo) : 0), 62, 6.5, D); veer(a.h[1], q[1] + (rust ? 0.08 * Math.abs(zw) : 0) + (zij ? armW : 0) + (molen > 0.1 ? 0.6 * Math.cos(mo) : 0), 62, 6.5, D); veer(a.h[2], q[2] + (zij ? 0 : armW), 80, 7, D); veer(a.h[3], a.wil ? 0.25 : q[3], 70, 11, D); a.g += (a.wil - a.g) * (1 - Math.exp(-D * 11)); if (!a.wil && this.doen.naam !== 'val') a.vast = 0; });
  }
  kopstand(D, { kijkV, blik, kopR, kopP, tril, draaiKop }) {
    let y = blik?.[0] ?? 0, p = blik?.[1] ?? 0; if (kijkV) { this.kijk.copy(kijkV); this.hoofd(v1); const dx = this.kijk.x - v1.x, dy = this.kijk.y - v1.y, dz = this.kijk.z - v1.z; y = this.hoekNaar(Math.atan2(dx, dz)); p = -Math.atan2(dy, Math.hypot(dx, dz)); }
    veer(this.hy, kl(y, -1.25, 1.25) * (this.valt ? 0.3 : 1), 60, 6.2, D); veer(this.hp, kl(p * 0.8 + kopP, -0.5, 0.42) * (this.valt ? 0.6 : 1) - this.lp.x * 0.5, 60, 6, D); veer(this.hr, kopR - this.lr.x * 0.7 + tril * 0.14 * Math.sin(this.t * 41), 55, 5, D); this.hp.x = kl(this.hp.x, -0.62, 0.5); this.hr.x = kl(this.hr.x, -0.6, 0.6); this.kop = draaiKop;
  }
  // hand naar een plek in de wereld: schouder, elleboog naar buiten
  reikArm(a, n) {
    const b = this.b, w = b.dRomp, t = w.worldToLocal(v1.copy(a.op)).sub(b['dArm' + n].position), l1 = (SCH[1] - ELB[1]) * S, l2 = (ELB[1] - POLS[1] + 62) * S, l = kl(t.length(), l1 * 0.9 + 0.05, (l1 + l2) * 0.995); t.normalize(); const h = Math.acos(kl((l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), -1, 1)), pool = v2.set(a.s, 0.1, -0.5), as = new V3().crossVectors(t, pool).normalize(), op = new V3().copy(t).applyAxisAngle(as, h), el = new V3().copy(t).multiplyScalar(l).addScaledVector(op, -l1).normalize(); q1.setFromUnitVectors(NEER, op); q2.setFromUnitVectors(NEER, el); b['dArm' + n].quaternion.slerp(q1, a.g); b['dOnder' + n].quaternion.slerp(q3.copy(q1).invert().multiply(q2), a.g);
  }
  schrijfBotten(D, Z) {
    const b = this.b, a = this.a, sa = Math.sin(a), Hh = HEUP[1] * S, Q = this.Q ??= new Q4(); const heupTwist = this.stapt ? Math.sin(this.ph * Math.PI) * 0.08 * Math.min(1, Math.abs(this.v) / K) : 0;
    const x5 = this.inAuto ? this.R.voertuigen?.x5 : null;
    if (x5) { const zp = x5.zitPlek.getWorldPosition(v3); this.p.set(zp.x, 0, zp.z); this.psi = x5.psi; this.wilPsi = x5.psi; this.lucht = 0; this.zit = 1; }
    Q.setFromEuler(e1.set(x5 ? -0.06 : this.lp.x * (1 - 0.7 * Math.abs(sa)) + a, this.psi + (x5 ? 0 : heupTwist), x5 ? -x5.stuur * 0.14 : this.lr.x, 'YXZ')).multiply(q2.setFromAxisAngle(v1.set(0, 1, 0), this.rho)); const w = b.dRomp; w.quaternion.copy(Q);
    if (x5) { w.position.copy(x5.zitPlek.getWorldPosition(v3)); } else {
      const zitH = mix(Hh, 74 * S, glad(this.zit)), staH = this.u * (zitH + this.hop.x * K - (1 - Math.cos(this.lr.x)) * 0.5 * K), lig = this.valt ? -laagste(Q) : -9, voet = this.valt && this.u < 0.3 ? 0.10 : 0; w.position.set(this.p.x, VLOER + this.lucht + this.klim + this.hijs + Math.max(staH, lig + voet * K), this.p.z).addScaledVector(this.voor(v1), -0.4 * K * sa * (1 - this.u) + Math.sin(this.lp.x) * Hh * 0.35);
    }
    const h = b.dHoofd; h.quaternion.setFromEuler(e1.set(this.hp.x, this.hy.x + this.kop, this.hr.x, 'YXZ'));
    const ax = this.hp.v * 0.05 + this.lp.v * 0.06, az = -this.hr.v * 0.06 - this.lr.v * 0.05; veer(this.ant[0], ax, 150, 4, D); veer(this.ant[1], az, 150, 4, D); veer(this.spr[0], ax * 1.6, 210, 3.4, D); veer(this.spr[1], az * 1.6, 210, 3.4, D); b.dAnt.rotation.set(kl(this.ant[0].x, -0.5, 0.5), this.t * 0.7 + this.hy.x * 0.8, kl(this.ant[1].x, -0.5, 0.5)); b.dSpriet.rotation.set(kl(this.spr[0].x, -0.7, 0.7), 0, kl(this.spr[1].x, -0.7, 0.7)); w.updateMatrixWorld(true);
    this.arm.forEach((q, i) => { const n = KANT[i][0], [f0, o0, e0, v] = q.h.map(x => x.x), pl = Math.max(0, sa) * (1 - this.u * 0.8), f = f0 * (1 - pl * 0.95), o = mix(o0, Math.max(o0, 1.1), pl), e = e0 * (1 - pl * 0.8); b['dArm' + n].quaternion.setFromEuler(e1.set(-f, 0, q.s * o, 'ZXY')); b['dOnder' + n].quaternion.setFromEuler(e1.set(-kl(e, 0, 2.2), 0, 0)); if (x5) { (q.s < 0 ? x5.stuurL : x5.stuurR).getWorldPosition(q.op); q.g = 1; this.reikArm(q, n); } else if (q.g > 0.01) this.reikArm(q, n); b['dHand' + n].rotation.set(0.1, q.s * -0.5, 0); for (let j = 0; j < 4; j++) b[`dVinger${n}${j}`].rotation.set(j < 3 ? 0.5 - v * 1.1 : 0.2 - v * 0.7, 0, j < 3 ? (j - 1) * 0.16 * (1 - v) : q.s * -0.6); b['dArm' + n].updateMatrixWorld(true); });
    if (this.klim <= 0) this.klK *= Math.exp(-D * 9); const los = x5 || (this.valt && this.u < 0.35) || this.lucht > 0.1 || this.hijs > 0.08 || this.klim > 0 || this.zit > 0.3 ? 1 : 0; this.losK = (this.losK ?? 0) + (los - (this.losK ?? 0)) * (1 - Math.exp(-D * 13)); const L = x5 ? 1 : this.losK, fiets = this.doen.fiets ?? (this.lucht > 0.25 ? 0.7 : 0.12), vh = ENKEL[1] * S, zt = this.zit * (this.lucht > 0.1 ? 0 : 1);
    this.voet.forEach((f, i) => { // geplant op de vloer, meedraaiend met het lijf, zittend in X5 of tegen het grote been
      const n = KANT[i][0], u = Math.sin(this.t * 11 + i * Math.PI) * fiets, lok = v1.set(f.s * 126 * S, (ENKEL[1] - HEUP[1]) * S + 0.12 * K * Math.abs(u), u * 0.42 * K).applyQuaternion(Q).add(w.position), vast = v2.set(f.p.x, VLOER + vh + f.hef, f.p.z); vast.x -= Math.cos(this.psi) * f.s * 14 * S; vast.z += Math.sin(this.psi) * f.s * 14 * S; q2.setFromEuler(e1.set(u * 0.5, f.s * 0.22, 0)).premultiply(Q);
      if (x5) {
        // Voetjes netjes en volledig binnenin de X5 voetenruimte!
        lok.copy(x5.groep.localToWorld(v3.set(f.s * 0.34, 0.56, 0.24)));
        q2.setFromEuler(e1.set(-1.25, this.psi + f.s * 0.12, 0, 'YXZ'));
      } else if (zt > 0.01) { const tk = (this.doen.tik ?? 0) * (i ? 1 : -1); lok.lerp(v3.copy(w.position).addScaledVector(this.voor(new V3()), 178 * S).add(new V3(Math.cos(this.psi) * f.s * 150 * S, 146 * S - 74 * S, -Math.sin(this.psi) * f.s * 150 * S)), glad(zt)); q2.slerp(q3.setFromEuler(e1.set(-1.45 + 0.2 * tk, this.psi + f.s * (0.15 + 0.3 * tk), 0, 'YXZ')), glad(zt)); }
      if (this.klK > 0.01 && this.klim > 0) { lok.lerp(f.houd, this.klK); q2.slerp(q3.setFromEuler(e1.set(-0.95, this.psi + f.s * 0.3, 0, 'YXZ')), this.klK); }
      const P = x5 ? lok.clone() : vast.lerp(lok, L), hp = new V3(f.s * HEUP[0] * S, 0, 0).applyQuaternion(Q).add(w.position), dl = P.distanceTo(hp), mx = 212 * S, mn = 92 * S; if (!x5) { if (dl > mx) P.sub(hp).multiplyScalar(mx / dl).add(hp); else if (dl < mn && dl > 1e-3) P.sub(hp).multiplyScalar(mn / dl).add(hp); P.y = Math.max(P.y, VLOER + vh * (1 - 0.14 * L)); }
      f.q.setFromEuler(e1.set(f.hef / K * (i ? -0.25 : -0.5), this.psi + f.s * 0.22, 0, 'YXZ')).slerp(q2, L); const V_ = b['dVoet' + n], Dj = b['dDij' + n], Sc = b['dScheen' + n]; V_.position.copy(P); V_.quaternion.copy(f.q); const as = P.clone().sub(hp).normalize(), Y = Math.abs(as.dot(this.voor(v3))) > 0.9 ? new V3(0, 1, 0) : this.voor(new V3()), X = new V3().crossVectors(as, Y).normalize(), Z_ = new V3().crossVectors(X, as).normalize(), M = new THREE.Matrix4().makeBasis(X, as.clone().negate(), Z_.negate());
      Dj.position.copy(hp); Dj.quaternion.setFromRotationMatrix(M); Sc.position.copy(P); Sc.quaternion.copy(Dj.quaternion); for (const o of [V_, Dj, Sc]) o.updateMatrixWorld(true); if (L > 0.5) { f.p.set(P.x, VLOER, P.z); f.hef = 0; this.stapt = false; }
    });
    const hoog = this.lucht + this.klim + this.hijs; this.vlek.position.set(this.p.x + (this.valt ? Math.sin(this.psi) * sa * 1.2 * K : 0), VLOER + 0.018, this.p.z + 0.08); this.vlek.material.uniforms.uK.value = x5 ? 0 : 0.85 * Math.max(0, 1 - hoog * 0.28);
  }
  draadStap(D) { // los draadje: ketting met zwaartekracht, blijft voor de romp
    const b = this.b, k = this.keten, L = DL * S, kop = b.dHoofd.localToWorld(v1.set((DR[0] - NEK[0]) * S, (DR[1] - NEK[1]) * S, DR[2] * S)).clone(); if (this.nieuw || k[0].p.distanceTo(kop) > 3) { this.nieuw = false; k.forEach((q, i) => { q.p.copy(kop).y -= i * L; q.o.copy(q.p); }); }
    const n = 3, h = D / n, w = b.dRomp, vast = !this.los; for (let s = 0; s < n; s++) { k.forEach((q, i) => { if (!i) return; const vx = v2.copy(q.p).sub(q.o).multiplyScalar(Math.exp(-h * 2.6)); q.o.copy(q.p); q.p.add(vx); q.p.y -= 22 * K * h * h; if (vast) { b.dRomp.localToWorld(v1.set((DR[0] - 8) * S, (560 - HEUP[1]) * S, 126 * S)); if (i === k.length - 1) q.p.lerp(v1, 0.6); } });
      for (let it = 0; it < 5; it++) { k[0].p.copy(kop); for (let i = 1; i < k.length; i++) { const c = v2.copy(k[i].p).sub(k[i - 1].p), l = c.length() || 1e-4, e = (l - L) / l; if (i === 1) k[1].p.addScaledVector(c, -e); else { k[i].p.addScaledVector(c, -e * 0.5); k[i - 1].p.addScaledVector(c, e * 0.5); } } }
      k.forEach((q, i) => { if (!i) return; const l = w.worldToLocal(v1.copy(q.p)); if (Math.abs(l.x - 4 * S) < 0.182 * 100 * S * 1.0 && l.y > (366 - HEUP[1]) * S && l.y < (632 - HEUP[1]) * S && l.z < 0.128 * 100 * S * 10 && l.z > -0.4) { l.z = 0.128 * 100 * S * 10; q.p.copy(w.localToWorld(l)); } if (q.p.y < VLOER + 0.05) q.p.y = VLOER + 0.05; }); }
    k.forEach((q, i) => { const o = b['dDraad' + i], c = i < k.length - 1 ? v2.copy(k[i + 1].p).sub(q.p) : v2.copy(q.p).sub(k[i - 1].p); o.position.copy(q.p); o.quaternion.setFromUnitVectors(NEER, c.normalize()); o.updateMatrixWorld(true); });
  }
  rijAutoStap(d, dt, Z) {
    const R = this.R, V = R.voertuigen, it = V?.info('x5'); if (!it) { d.duur = 0; return; }
    const x5 = it.auto, om = R.omgeving, box = om.box['01'];
    d.ot = (d.ot ?? 0) + dt;
    if (d.o === 'loopNaar') {
      om.zetDeur('01', 1); x5.deurWil = 1;
      const dist = Math.hypot(x5.p.x - 1.5 - this.p.x, x5.p.z - this.p.z);
      Z.kijkV = v2.set(x5.p.x, VLOER + 1.4, x5.p.z);
      if (dist < 1.35 || d.ot > 9) { d.o = 'instap'; d.ot = 0; this.doel = null; it.bezet = true; this.inAuto = true; }
      return;
    }
    if (d.o === 'instap') {
      it.bezet = true; this.inAuto = true; x5.deurWil = d.ot < 0.7 ? 1 : 0; x5.lichtAan = 1;
      Z.zit = 1; Z.L = Z.E = 'duw';
      if (d.ot > 1.2) { d.o = 'rijUit'; d.ot = 0; }
      return;
    }
    if (d.o === 'rijUit') {
      it.bezet = true; this.inAuto = true; om.zetDeur('01', 1); x5.deurWil = 0; x5.lichtAan = 1;
      Z.zit = 1; Z.L = Z.E = 'duw'; Z.kijkV = R.oog;
      if (V.rijNaar(x5, box.x - 1.2, box.zBuiten + 2.8, 4.4, false, dt) || d.ot > 5.5) {
        d.o = 'rondrit'; d.ot = 0; d.wp = null;
      }
      return;
    }
    if (d.o === 'rondrit') {
      it.bezet = true; this.inAuto = true; x5.deurWil = 0; x5.lichtAan = 1;
      Z.zit = 1; Z.L = Z.E = 'duw'; Z.kopR = -x5.stuur * 0.45;
      if (!d.wp) {
        const pts = [[-7.5, 5.2], [5.5, 6.2], [-10.5, -1.5], [3.5, 4.6], [-4.5, 6.4]];
        const k = pts[Math.floor(this.r() * pts.length)];
        d.wp = new V3(k[0], 0, k[1]);
      }
      Z.kijkV = v2.set(d.wp.x, VLOER + 1.5, d.wp.z);
      if (V.rijNaar(x5, d.wp.x, d.wp.z, 5.2, false, dt) || d.ot > 7) {
        d.wp = null; d.ot = 0;
        if (--d.rondes <= 0 || d.terug) { d.o = 'naarBox'; d.ot = 0; }
      }
      if (d.terug) { d.o = 'naarBox'; d.ot = 0; }
      return;
    }
    if (d.o === 'naarBox') {
      it.bezet = true; this.inAuto = true; om.zetDeur('01', 1); x5.lichtAan = 1; Z.zit = 1; Z.L = Z.E = 'duw';
      if (V.rijNaar(x5, box.x, box.zVoor + 3.2, 4.4, false, dt) || d.ot > 8) { d.o = 'parkeer'; d.ot = 0; }
      return;
    }
    if (d.o === 'parkeer') {
      it.bezet = true; this.inAuto = true; om.zetDeur('01', 1); x5.lichtAan = 1; Z.zit = 1; Z.L = Z.E = 'duw';
      if (V.rijNaar(x5, box.x, box.zBinnen, 3.0, true, dt) || d.ot > 6.5) { d.o = 'uitstap'; d.ot = 0; x5.v = 0; }
      return;
    }
    if (d.o === 'uitstap') {
      x5.deurWil = 1; x5.lichtAan = 0; x5.v = 0;
      if (d.ot > 0.7) {
        it.bezet = false; this.inAuto = false; x5.deurWil = 0;
        this.p.set(box.x - 1.6, 0, box.zVoor + 1.8); this.psi = 0; this.wilPsi = 0;
        this.begin('tadaa');
      }
    }
  }
  oogStap() { return;  if ((this.verblind = Math.max(0, (this.verblind ?? 0) - dt)) > 0.05 && !['duizel', 'uit'].includes(naam)) naam = 'suf'; const o = this.oog, s = OOG[naam]; if (o.doel !== s && !o.straks) { o.straks = s; o.over = 0.06; } if ((this.knip = (this.knip ?? 2) - dt) < 0) { this.knip = this.r() < 0.3 ? 0.28 : 1.4 + this.r() * 3.4; o.knipOver = 0; } let x, y; if (naam === 'duizel') { x = 3 * Math.cos(this.t * 9); y = 3 * Math.sin(this.t * 9); } else if (kijkV) { this.b.dHoofd.worldToLocal(v1.copy(kijkV)); const z = Math.max(1.5, v1.z); x = v1.x / z * 6; y = (v1.y - 1.3) / z * 6; } else { x = 2 * Math.sin(this.t * 0.8); y = -0.6 + Math.sin(this.t * 1.7) * 0.5; } this.R.ogen.een(o, dt, x, y, 6, this.R); }
  // geraakt op het beeld: afstand tot het midden en straal, in ndc
  opBeeld(x, y, camera) { const c = this.b.dRomp.localToWorld(v1.set(0, 300 * S, 0)).clone(), r = 3.4 * K, u = v2.copy(c).add(new V3(0, r, 0).applyQuaternion(camera.quaternion)).project(camera), y1 = u.y, w = c.project(camera); return [Math.hypot((w.x - x) * camera.aspect * 1.25, w.y - y), Math.abs(y1 - w.y)]; }
}
