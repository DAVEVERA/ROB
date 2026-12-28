// Rupsje: het kleinste robotje. Rijdt op twee rupsbandjes, projecteert met zijn romp en draagt drie
// oogschermpjes die het zelden met elkaar eens zijn. Achterop een slap fietsvlaggetje.
// Bouwmaten in beeldpunten, x naar rechts, y omhoog vanaf de vloer, z naar voren.
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, plaat, rondVak, veelhoek, slang, kans } from './vorm.js';
import { CAMERA, LIJF } from './figuur.js';
import { STEMMING } from './gebaren.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, H = Math.PI / 2;
const kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); };
const V = (x = 0) => ({ x, v: 0 }), veer = (o, doel, k, d, dt) => { o.v += (k * (doel - o.x) - d * o.v) * dt; o.x += o.v * dt; return o.x; };
export const VLOER = CAMERA.cy / 50 - LIJF.zool / 100, S = 0.004, PLEK = new V3(26, 0, 0);
export const ROMPY = 172 * S;                                                // hoogte van het rompbot boven de vloer, zodat anderen hem kunnen mikken
const B = new THREE.Matrix4().makeScale(S, S, S).setPosition(PLEK), pt = (x, y, z = 0) => new V3(x, y, z).applyMatrix4(B);

/* ---------- maten ---------- */
const BAND = { x: 236, lang: 790, hoog: 180, breed: 152, r: 90, as: 305 };   // laag en lang, als een gevechtstank
const WIEL = [[-305, 90, 82], [305, 90, 82], [-176, 62, 56], [-88, 62, 56], [0, 62, 56], [88, 62, 56], [176, 62, 56]]; // aandrijfwiel, spanwiel en vijf loopwielen
const CLEAT = 9;                                                             // schoentjes per band die ronddraaien
const ROMP = { y: 172, hoog: 252, breed: 536, diep: 596 };
const LENS = { x: 150, y: 326, r: 118 };
const NEK = [60, 424], KOP = [60, 566];
const OOG = [ // [naam, x, y, z, breed, hoog, index in de ogenatlas]
  { n: 'A', x: -168, y: 718, z: 86, b: 286, h: 222, nr: 8 },
  { n: 'B', x: 42, y: 958, z: 30, b: 158, h: 128, nr: 9 },
  { n: 'C', x: 244, y: 668, z: 46, b: 244, h: 140, nr: 10 },
];
const SCHOUDER = 204, ARM = [118, 108, 66];
const VLAG = { x: -210, y: 240, z: -262, lang: 290, n: 3 };
const KANT = [['L', -1], ['R', 1]];
const VOET = { x: 3.15, z: 0.1, bx: 1.35, bz: 2.1 };                         // de twee voeten van de grote robot, als blok gerekend
const ZACHTER = -8.2;                                                        // zo ver mag hij naar achteren, net voor de televisies

export function rupsBotten(bot, b) {
  const w = b.wortel;
  bot('rRomp', w, pt(0, ROMP.y, 0));
  bot('rNek', b.rRomp, pt(...NEK, -20)); bot('rKop', b.rNek, pt(...KOP, 0));
  for (const o of OOG) bot('rOog' + o.n, b.rKop, pt(o.x, o.y, o.z));
  bot('rAnt', b.rOogB, pt(OOG[1].x + 14, OOG[1].y + 116, -10));
  for (const [n, s] of KANT) {
    bot('rBand' + n, b.rRomp, pt(s * BAND.x, BAND.r, 0));
    WIEL.forEach((q, i) => bot(`rWiel${n}${i}`, b['rBand' + n], pt(s * BAND.x, q[1], q[0])));
    for (let i = 0; i < CLEAT; i++) bot(`rSchoen${n}${i}`, b['rBand' + n], pt(s * BAND.x, 8, 0));
    bot('rArm' + n, b.rRomp, pt(s * SCHOUDER, 344, 190)); bot('rOnder' + n, b['rArm' + n], pt(s * (SCHOUDER + 34), 344 - ARM[0], 256)); bot('rGrijp' + n, b['rOnder' + n], pt(s * (SCHOUDER + 52), 344 - ARM[0] - ARM[1], 302));
  }
  for (let i = 0; i < VLAG.n; i++) bot('rVlag' + i, b.rRomp, pt(VLAG.x, VLAG.y + (i + 1) * VLAG.lang, VLAG.z));
}

// eigen schroefje: zo blijft de voorgebakken schaduw van de rest op zijn plek
const sch = (d, m, x, y, z, k = 1) => d.voeg(cil(8.5 * k, 6 * k, 8, 1.2), 'rChroom', zet(m, x, y, z, Math.PI / 2), { tint: 0.8 });

export function bouwRups(v) {
  const D = n => { const d = v.lijf.deel(n); return { voeg: (g, q, m, o, w) => { g.userData.maal = 1.7; d.voeg(g, q, m, o, w); }, punt: (q, m, x, y, z, s = 1, as) => d.punt(q, m, x, y, z, s * 0.5, as) }; };
  const z = (...a) => zet(B, ...a);

  /* ---------- rupsbandjes ---------- */
  for (const [n, s] of KANT) {
    const d = D('rBand' + n), x = s * BAND.x, m = z(x, BAND.r, 0, 0, H, 0); // plaat ligt in xy, gedraaid naar zy
    // band: dikke gesloten lus met ribbels aan de buitenkant
    d.voeg(plaat(rondVak(BAND.lang, BAND.hoog, BAND.r), BAND.breed, 7, [rondVak(BAND.lang - 150, BAND.hoog - 150, BAND.r - 75, 0, 0, THREE.Path)]), 'rRubber', zet(m, 0, 0, BAND.breed / 2), { tint: 1 });
    // binnenwerk: aandrijfwiel achter, spanwiel voor, loopwieltjes ertussen
    WIEL.forEach(([wz, wy, r], i) => {
      const q = z(x, wy, wz, 0, 0, H), groot = r > 70;
      d.voeg(cil(r, BAND.breed - 26, groot ? 26 : 16, 3), 'rDonker', q, { tint: 0.8 });
      d.voeg(buis(r * 0.56, r * 0.3, BAND.breed - 6, groot ? 22 : 14, 2), 'rStaal', q, { tint: 0.9 });
      if (groot) for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283; d.voeg(doos(26, 26, BAND.breed - 20, 4), 'rStaal', z(x, wy + Math.sin(a) * r * 0.74, wz + Math.cos(a) * r * 0.74, 0, 0, -a), { tint: 0.7 }); } // tandjes
      for (const t of [-1, 1]) sch(d, z(x + t * (BAND.breed / 2 - 3), wy, wz, 0, t * H, 0), 0, 0, 0, 1.6);
    });
    // zijplaat met vering
    d.voeg(plaat(veelhoek([[-250, -30], [250, -30], [250, 86], [120, 118], [-120, 118], [-250, 86]], 26), 16, 4), 'rLak', zet(m, 0, 0, BAND.breed / 2 + 2), { tint: 0.9 });
    for (const q of [-150, -50, 50, 150]) { d.voeg(cil(14, 54, 10, 2), 'rChroom', z(x + s * (BAND.breed / 2 + 10), 128, q, 0.22), { tint: 0.8 }); d.voeg(buis(22, 15, 30, 10, 1.5), 'rStaal', z(x + s * (BAND.breed / 2 + 10), 150, q), { tint: 0.7 }); } // schokdempertjes
    d.voeg(doos(BAND.breed - 30, 44, 300, 10, 2), 'rGiet', z(x, 168, 0), { tint: 1.1 });
    // de losse schoentjes die ronddraaien
    for (let i = 0; i < CLEAT; i++) { const c = D(`rSchoen${n}${i}`); c.voeg(doos(BAND.breed + 6, 20, 46, 4), 'rRubber', z(x, 8, 0), { tint: 1.3 }); c.voeg(doos(BAND.breed - 40, 12, 20, 3), 'rDonker', z(x, 20, 0), { tint: 0.9 }); }
  }

  /* ---------- romp met beamer ---------- */
  { const d = D('rRomp'), y = ROMP.y + ROMP.hoog / 2, m = z(0, y, 0), vd = ROMP.diep / 2;
    d.voeg(doos(ROMP.breed, ROMP.hoog, ROMP.diep, 26, 3), 'rLak', m, { tint: 0.85 });
    d.voeg(doos(ROMP.breed + 16, 34, ROMP.diep + 16, 10, 2), 'rStaal', zet(m, 0, -ROMP.hoog / 2 + 6, 0), { tint: 0.7 });  // onderrand
    d.voeg(doos(ROMP.breed - 60, 26, ROMP.diep - 60, 8, 2), 'rStaal', zet(m, 0, ROMP.hoog / 2 - 2, 0), { tint: 0.75 });   // bovenrand
    // beamerkop: dikke ring met lens, steekt links naar voren
    const L = z(LENS.x, LENS.y, vd - 10);
    d.voeg(buis(LENS.r, LENS.r - 34, 96, 30, 3), 'rStaal', zet(L, 0, 0, 48, H), { tint: 0.72 });
    d.voeg(draai([[LENS.r - 30, 0], [LENS.r + 6, 0], [LENS.r + 6, 22], [LENS.r - 10, 40], [LENS.r - 30, 40]], 30, 2), 'rDonker', zet(L, 0, 0, 96, H), { tint: 1.1 });
    for (let i = 0; i < 24; i++) d.voeg(doos(7, 16, 26, 2), 'rDonker', zet(L, Math.sin(i / 24 * 6.283) * (LENS.r - 16), Math.cos(i / 24 * 6.283) * (LENS.r - 16), 86, 0, 0, -i / 24 * 6.283), { tint: 0.8 }); // kartelrand
    d.voeg(buis(LENS.r - 32, LENS.r - 52, 70, 26, 2), 'rDonker', zet(L, 0, 0, 56, H), { tint: 0.9 });
    d.voeg(plaat(rondVak(LENS.r * 2 + 40, LENS.r * 2 + 40, LENS.r + 20), 18, 4, [rondVak(LENS.r * 2 - 10, LENS.r * 2 - 10, LENS.r - 5, 0, 0, THREE.Path)]), 'rStaal', zet(L, 0, 0, 16), { tint: 0.95 });
    for (let i = 0; i < 6; i++) sch(d, zet(L, 0, 0, 16), Math.cos(i * 1.047) * (LENS.r + 12), Math.sin(i * 1.047) * (LENS.r + 12), 0, 1.5);
    // rooster rechts naast de lens
    d.voeg(plaat(rondVak(210, 196, 14, 0, 0), 14, 3, Array.from({ length: 7 }, (_, j) => rondVak(176, 12, 5, 0, (j - 3) * 26, THREE.Path))), 'rGiet', z(-98, LENS.y, vd + 2), { tint: 1.2 });
    d.voeg(doos(186, 172, 6, 4), 'rDonker', z(-98, LENS.y, vd - 6));
    // grote draaiknop rechtsonder
    const kn = z(-216, 248, vd + 4, H);
    d.voeg(draai([[0, 0], [62, 0], [62, 18], [54, 26], [54, 40], [0, 44]], 30, 2.5), 'rStaal', kn, { tint: 0.82 });
    d.voeg(doos(8, 46, 8, 2), 'rDonker', z(-216, 248 + 20, vd + 48), { tint: 0.7 });
    d.voeg(buis(74, 64, 10, 28, 1.5), 'rDonker', z(-216, 248, vd + 3, H), { tint: 1 });
    // luchtgleuven en klinknagels op de flanken
    for (const [n2, s] of KANT) { const q = z(s * (ROMP.breed / 2 + 2), y, -40, 0, s * H, 0); for (let j = 0; j < 5; j++) d.voeg(doos(190, 13, 10, 3), 'rDonker', zet(q, 0, 84 - j * 36, 0), { tint: 0.85 }); for (const a of [-1, 1]) for (const b2 of [-1, 1]) sch(d, q, a * 150, b2 * 118, 0, 1.7); }
    // achterkant: aansluitingen en koelribben
    for (let j = 0; j < 6; j++) d.voeg(doos(ROMP.breed - 70, 9, 22, 3), 'rDonker', z(0, y + 86 - j * 30, -vd - 6), { tint: 1 });
    d.voeg(cil(34, 22, 16, 2), 'rDonker', z(-150, y - 90, -vd - 8, H), { tint: 0.9 }); d.voeg(cil(20, 30, 12, 2), 'rChroom', z(-150, y - 90, -vd - 14, H), { tint: 0.7 });
    // bovenop: luikje en handgreep
    d.voeg(plaat(rondVak(210, 170, 18), 12, 3), 'rStaal', z(118, ROMP.y + ROMP.hoog + 2, -60, -H), { tint: 0.9 });
    d.voeg(slang([pt(50, ROMP.y + ROMP.hoog + 14, -60), pt(82, ROMP.y + ROMP.hoog + 44, -60), pt(154, ROMP.y + ROMP.hoog + 44, -60), pt(186, ROMP.y + ROMP.hoog + 14, -60)], 9 * S, { rond: 7 }), 'rChroom', null, { tint: 0.8 });
    // schuine neusplaat, zoals het glacis van een tank
    d.voeg(plaat(rondVak(ROMP.breed - 26, 150, 14), 24, 5), 'rLak', z(0, ROMP.y + 34, vd + 34, -0.72), { tint: 0.88 });
    d.voeg(doos(ROMP.breed - 70, 14, 22, 4), 'rStaal', z(0, ROMP.y - 14, vd + 54, -0.72), { tint: 0.7 });
    for (const t of [-1, 1]) sch(d, z(t * (ROMP.breed / 2 - 42), ROMP.y + 18, vd + 44, -0.72), 0, 0, 0, 1.8);
    // zijschermen over de rupsbanden
    for (const [, t] of KANT) { d.voeg(plaat(rondVak(BAND.lang * 0.92, 112, 10), 12, 3), 'rStaal', z(t * (BAND.x + BAND.breed / 2 + 6), BAND.r + 72, 0, 0, t * H, 0), { tint: 0.68 }); for (let j = -2; j <= 2; j++) d.voeg(doos(10, 92, 10, 2), 'rDonker', z(t * (BAND.x + BAND.breed / 2 + 12), BAND.r + 72, j * 150), { tint: 0.9 }); }
    // nekvoet
    d.voeg(draai([[0, 0], [66, 0], [58, 22], [40, 34], [40, 52], [0, 52]], 24, 2), 'rGiet', z(NEK[0], ROMP.y + ROMP.hoog - 4, -20), { tint: 1.2 });
    // vlaggenhouder achterop
    d.voeg(buis(26, 15, 70, 14, 2), 'rStaal', z(VLAG.x, VLAG.y - 20, VLAG.z), { tint: 0.75 });
  }

  /* ---------- nek: geribbelde slang met ringen ---------- */
  { const d = D('rNek'), a = pt(NEK[0], NEK[1] - 10, -20), b = pt(NEK[0], (NEK[1] + KOP[1]) / 2, -4), c = pt(KOP[0], KOP[1] + 8, 0);
    d.voeg(slang([a, b, c], 34 * S, { rond: 10, dicht: 1.1, ribbel: 0.17 }), 'rRubber', null, { tint: 1.1 });
    d.voeg(buis(44, 30, 22, 16, 2), 'rStaal', z(NEK[0], NEK[1] + 4, -16), { tint: 0.8 });
  }
  /* ---------- kop: knooppunt waar de drie schermpjes aan hangen ---------- */
  { const d = D('rKop'), m = z(KOP[0], KOP[1], 0);
    d.voeg(draai([[0, -34], [52, -34], [60, -10], [60, 16], [48, 34], [0, 34]], 22, 2.5), 'rGiet', m, { tint: 1.15 });
    d.voeg(buis(64, 52, 16, 20, 2), 'rStaal', zet(m, 0, 18, 0), { tint: 0.72 });
    for (let i = 0; i < 5; i++) sch(d, zet(m, 0, 34, 0, -H), Math.cos(i * 1.257) * 44, Math.sin(i * 1.257) * 44, 0, 1.4);
  }

  /* ---------- drie oogschermpjes ---------- */
  OOG.forEach((o, i) => {
    const d = D('rOog' + o.n), m = z(o.x, o.y, o.z), b = o.b, h = o.h;
    // steel van de kop naar het schermpje
    const stam = [pt(KOP[0], KOP[1] + 10, 0), pt((KOP[0] + o.x) / 2, (KOP[1] + o.y) / 2 + 20, o.z * 0.4), pt(o.x, o.y - h / 2 - 6, o.z - 20)];
    if (i === 1) { // de bovenste zit op een wiebelveertje
      const pts = []; for (let j = 0; j <= 20; j++) { const t = j / 20, a = t * 13.2; pts.push(pt(mix(KOP[0], o.x, t) + Math.sin(a) * 26, mix(KOP[1] + 10, o.y - h / 2 - 10, t), mix(0, o.z - 14, t) + Math.cos(a) * 26)); }
      d.voeg(slang(pts, 9 * S, { rond: 7, dicht: 1.4 }), 'rChroom', null, { tint: 0.85 });
    } else d.voeg(slang(stam, 17 * S, { rond: 9, dicht: 1.1, ribbel: 0.2 }), 'rRubber', null, { tint: 1.05 });
    // kastje met lijst, glas komt er los in
    d.voeg(doos(b + 44, h + 44, 54, 16, 3), 'rGiet', zet(m, 0, 0, -16), { tint: 1.5 });
    d.voeg(plaat(rondVak(b + 40, h + 40, 16), 22, 5, [rondVak(b + 4, h + 4, 11, 0, 0, THREE.Path)]), 'rLak', zet(m, 0, 0, 22), { tint: 0.8 });
    d.voeg(plaat(rondVak(b + 12, h + 12, 12), 10, 2.5, [rondVak(b, h, 9, 0, 0, THREE.Path)]), 'rDonker', zet(m, 0, 0, 10), { tint: 0.9 });
    d.voeg(doos(b - 6, h - 6, 4, 2), 'rDonker', zet(m, 0, 0, 13)); // zwarte bodem waar het beeld voor hangt
    for (const x of [-1, 1]) for (const y of [-1, 1]) sch(d, zet(m, 0, 0, 22), x * (b / 2 + 12), y * (h / 2 + 12), 0, 1.5);
    // scharnier aan de onderkant
    d.voeg(buis(20, 12, b * 0.28, 12, 2), 'rStaal', zet(m, 0, -h / 2 - 22, -6, 0, 0, H), { tint: 0.7 });
    if (i === 2) { d.voeg(doos(26, h - 20, 30, 5), 'rDonker', zet(m, b / 2 + 32, 0, -4), { tint: 0.9 }); for (let j = 0; j < 3; j++) d.voeg(cil(9, 12, 10, 1), 'rChroom', zet(m, b / 2 + 32, 30 - j * 30, 12, H), { tint: 0.8 }); } // knopjes naast het sceptische oog
  });
  /* ---------- veerantenne op het bovenste schermpje ---------- */
  { const d = D('rAnt'), o = OOG[1], a = []; for (let j = 0; j <= 16; j++) { const t = j / 16; a.push(pt(o.x + 14 + Math.sin(t * 9.4) * 17, o.y + 70 + t * 104, -10 + Math.cos(t * 9.4) * 17)); }
    d.voeg(slang(a, 6 * S, { rond: 6, dicht: 1.5 }), 'rChroom', null, { tint: 0.9 });
    d.voeg(new THREE.SphereGeometry(24, 18, 12), 'rChroom', z(o.x + 14, o.y + 186, -10), { tint: 0.75 });
  }

  /* ---------- grijparmpjes ---------- */
  for (const [n, s] of KANT) {
    const a = D('rArm' + n), o = D('rOnder' + n), g = D('rGrijp' + n);
    const p0 = [s * SCHOUDER, 344, 190], p1 = [s * (SCHOUDER + 34), 344 - ARM[0], 256], p2 = [s * (SCHOUDER + 52), 344 - ARM[0] - ARM[1], 302];
    a.voeg(buis(40, 24, 40, 16, 2), 'rStaal', z(...p0, 0, H, 0), { tint: 0.75 });
    a.voeg(slang([pt(...p0), pt((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), pt(...p1)], 19 * S, { rond: 8, ribbel: 0.22, dicht: 1.2 }), 'rRubber', null, { tint: 1 });
    a.voeg(cil(26, 46, 14, 2), 'rGiet', z(...p0, 0, 0, H), { tint: 1.2 });
    o.voeg(buis(30, 18, 34, 14, 2), 'rStaal', z(...p1, 0, H, 0), { tint: 0.8 });
    o.voeg(doos(34, ARM[1], 30, 8, 2), 'rLak', z((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2, 0.42 * s, 0, 0.28 * s), { tint: 0.9 });
    g.voeg(buis(22, 13, 28, 12, 2), 'rStaal', z(...p2, 0, H, 0), { tint: 0.78 });
    for (const t of [-1, 1]) { // twee knijpvingertjes
      g.voeg(plaat(veelhoek([[0, 0], [16, 4], [26, 34], [20, 62], [6, 70], [0, 56]], 6), 18, 3), 'rStaal', z(p2[0] + t * 12, p2[1] - 10, p2[2], 0, 0, t > 0 ? 0.3 : -0.3 + Math.PI), { tint: 0.85 });
      g.voeg(cil(8, 22, 8, 1), 'rChroom', z(p2[0] + t * 14, p2[1] - 6, p2[2], 0, 0, H), { tint: 0.7 });
    }
  }

  /* ---------- fietsvlaggetje ---------- */
  for (let i = 0; i < VLAG.n; i++) {
    const d = D('rVlag' + i), y0 = VLAG.y + i * VLAG.lang, y1 = y0 + VLAG.lang;
    d.voeg(slang([pt(VLAG.x, y0, VLAG.z), pt(VLAG.x, (y0 + y1) / 2, VLAG.z), pt(VLAG.x, y1, VLAG.z)], (7 - i * 1.2) * S, { rond: 6, dicht: 0.8 }), 'rChroom', null, { tint: 0.8 });
    if (i === VLAG.n - 1) { // het wimpeltje zelf, een driehoekje dat later wappert
      d.voeg(plaat(veelhoek([[0, 0], [250, -56], [0, -112]], 6), 5, 1.2), 'rLak', z(VLAG.x + 6, y1 - 20, VLAG.z, 0, -0.35, 0), { tint: 1.8 });
      d.voeg(cil(9, 26, 8, 1), 'rChroom', z(VLAG.x, y1 + 8, VLAG.z), { tint: 0.9 });
    }
  }
}


/* ---------- karakter: drie schermpjes die het zelden eens zijn ---------- */
const st = (n, o = {}) => ({ ...STEMMING[n], scheef: 0, ...o, mini: 0 });
const BUI = {
  A: { // links: nieuwsgierig en lichtelijk verbaasd
    rust: st('nieuwsgierig', { boven: 1.0, hoek: -0.22, pupil: 1.3 }), blij: st('blij', { pupil: 1.45 }), schrik: st('verrast', { pupil: 1.55 }),
    tuur: st('nieuwsgierig', { boven: 0.45, pupil: 0.78 }), suf: st('moe', { boven: 0.1 }), stuk: st('storing'),
  },
  B: { // boven: hyperactief, op een wiebelveertje
    rust: st('blij', { boven: 1.25, pupil: 1.55, maat: 1.08 }), blij: st('blij', { boven: 1.45, pupil: 1.75, maat: 1.12 }), schrik: st('verrast', { boven: 1.5, pupil: 1.8 }),
    tuur: st('nieuwsgierig', { boven: 1.2, pupil: 1.3 }), suf: st('moe', { boven: 0.35, pupil: 1.25 }), stuk: st('storing'),
  },
  C: { // rechts: sceptisch, oogleden op halfzeven, maar de pupil blijft gewoon rond en zichtbaar
    rust: st('rustig', { boven: 0.66, onder: -0.82, hoek: 0.44, pupil: 1.15, licht: 0.95 }), blij: st('rustig', { boven: 0.82, onder: -0.88, hoek: 0.34, pupil: 1.25 }), schrik: st('verrast', { boven: 1.1, pupil: 1.1 }),
    tuur: st('rustig', { boven: 0.5, onder: -0.78, hoek: 0.54, pupil: 1.05 }), suf: st('moe', { boven: 0.22, pupil: 1.05 }), stuk: st('storing'),
  },
};
// armhoudingen: [heffen, knik, knijpen]
const GREEP = { hang: [0.15, 0.55, 0.25], wijs: [1.5, 0.1, 0.05], zwaai: [1.9, 0.5, 0.6], grijp: [1.1, 0.9, 0.9], dek: [2.2, 1.4, 0.2], klap: [1.25, 0.35, 0.95], wacht: [0.5, 1.1, 0.15] };
const v1 = new V3(), v2 = new V3(), v3 = new V3(), q1 = new Q4(), e1 = new THREE.Euler();
const PAD = { r: (BAND.r - 8) * S, a: BAND.as * S };
PAD.omtrek = 4 * PAD.a + 2 * Math.PI * PAD.r;
// plek en kanteling van een schoentje op de band, u loopt rond
function opBand(u) {
  const { r, a, omtrek } = PAD; u = ((u % omtrek) + omtrek) % omtrek;
  if (u < 2 * a) return [-r, -a + u, 0];
  u -= 2 * a; const b = Math.PI * r;
  if (u < b) { const q = u / r; return [-r * Math.cos(q), a + r * Math.sin(q), q]; }
  u -= b; if (u < 2 * a) return [r, a - u, Math.PI];
  const q = (u - 2 * a) / r; return [r * Math.cos(q), -a - r * Math.sin(q), Math.PI + q];
}

export class Rups {
  constructor(R) {
    this.R = R; this.b = R.botten; this.r = kans(5150); this.t = 0;
    this.p = new V3(11.5, 0, 6); this.psi = -0.6; this.wilPsi = -0.6; this.v = 0; this.vWil = 0; this.draai = 0; this.band = 0; this.zmax = 7.4; this.route = [];
    this.doel = null; this.doen = { naam: 'opkomst', t: 0, duur: 7 }; this.laatste = ''; this.kijkV = null; this.kijkP = new V3(); this.kijk = new V3(0, 3, 22);
    this.nek = { p: V(), y: V(), r: V() }; this.dein = { p: V(), r: V(), h: V() };
    this.ogen = OOG.map((o, i) => ({ o, i, naam: 'rust', knip: 1.4 + i * 0.9, rolT: 5 + i * 4, rol: 0, scheef: V() }));
    this.arm = KANT.map(([n, s]) => ({ n, s, h: [V(0.15), V(0.55), V(0.25)], wil: GREEP.hang }));
    this.vlag = Array.from({ length: VLAG.n }, () => ({ y: V(), p: V() }));
    this.hoog = 0; this.vy = 0; this.spartel = 0; this.tuim = null; this.straalVlak = null;   // in de lucht: hoogte, val, draaiende bandjes en scheefhangen
    this.aan = 0; this.wilAan = 0; this.dia = 0; this.diaT = 6; this.straalL = 7; this.schok = 0; this.piep = 0; this.geschrokken = 0; this.roepT = 14; this.straalP = -0.26; this.wilStraalP = -0.26;
    this.licht(); this.glasVlakken();
  }
  // het beeld van de drie schermpjes komt uit de gedeelde ogenatlas
  glasVlakken() {
    const g2 = this.R.mat?.glas; if (!g2) return;
    for (const o of OOG) {
      const g = new THREE.PlaneGeometry(o.b - 10, o.h - 10);
      g.setAttribute('merk', new THREE.Float32BufferAttribute([0, o.nr, 1, 0, o.nr, 1, 0, o.nr, 1, 0, o.nr, 1], 3));
      g.applyMatrix4(zet(B, o.x, o.y, o.z + 18)); g.translate(...pt(o.x, o.y, o.z).negate());
      const m = new THREE.Mesh(g, g2); m.frustumCulled = false; this.b['rOog' + o.n].add(m);
    }
  }
  get bezig() { return ['opkomst', 'kuil', 'vlagvang', 'beamer'].includes(this.doen.naam); }
  // de grote robot kijkt mee als het rupsje weer iets uitvoert
  aandacht(uit) {
    const n = this.doen.naam, t = this.doen.t;
    if (this.geschrokken > 0.4) return this.kop(uit);
    if (n === 'kuil' && t < 2.2) return this.kop(uit);
    if (n === 'groot' && !this.doel && t > 1) return this.kop(uit);
    if (n === 'toon' && t > 1.2 && t < 7) return this.kop(uit);
    if (n === 'vlagvang' && t > 1 && t < 6.5) return this.kop(uit);
    if (n === 'ruzie' && t > 1.6) return this.kop(uit);
    return null;
  }
  // Draadje klopt op zijn kap: hij schiet omhoog, alle drie de oogjes schrikken
  getikt() { this.geschrokken = 1.2; this.dein.h.v += 70; this.dein.p.v += 60; this.schok = Math.max(this.schok, 0.7); this.vlag.forEach(q => { q.p.v += 9; q.y.v += 6; }); this.R.mood?.('blij', 2.5); }

  /* ---------- de beamer ---------- */
  licht() {
    const R = this.R;
    const kegel = draai([[0, 0], [1, 1]], 22, 0); kegel.rotateX(H); // punt in de oorsprong, opening naar +z
    this.straal = new THREE.Mesh(kegel, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uK: { value: 0 }, uT: { value: 0 } },
      vertexShader: 'varying vec2 vU; varying float vL; void main(){ vU = uv; vL = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; varying float vL; uniform float uK, uT; void main(){ float a = pow(max(0.0, 1.0 - vL), 1.7) * (0.82 + 0.18 * sin(uT * 2.3 + vL * 9.0)); gl_FragColor = vec4(vec3(0.80, 0.84, 0.92) * a * uK * 0.30, 1.0); }' }));
    this.straal.frustumCulled = false; this.straal.renderOrder = 6; this.straal.visible = false; R.wortel.add(this.straal);
    this.vlek = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uK: { value: 0 }, uT: { value: 0 }, uDia: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 v; uniform float uK, uT, uDia;
        float vak(vec2 p, vec2 c, vec2 h){ vec2 e = smoothstep(h + 0.012, h - 0.012, abs(p - c)); return e.x * e.y; }
        void main(){ vec2 p = v * 2.0 - 1.0; float rand = smoothstep(1.0, 0.72, length(p * vec2(1.0, 1.08)));
          float b = 0.5; int d = int(uDia + 0.5);
          if (d == 0) { b = 0.34 + 0.5 * vak(p, vec2(0.0, 0.1), vec2(0.52, 0.3)) + 0.4 * vak(p, vec2(0.0, -0.36), vec2(0.34, 0.05)); }      // een dia met kader en streep
          else if (d == 1) { float g = max(smoothstep(0.05, 0.0, abs(fract(p.x * 4.0) - 0.5)), smoothstep(0.07, 0.0, abs(fract(p.y * 3.0) - 0.5))); b = 0.3 + 0.55 * g; } // raster
          else if (d == 2) { b = 0.28 + 0.6 * smoothstep(0.42, 0.33, length(p - vec2(sin(uT * 1.3) * 0.3, 0.0))); }                          // stip die heen en weer gaat
          else { b = 0.3 + 0.45 * step(0.5, fract(p.y * 5.0 - uT * 0.6)); }                                                                  // rollende balken
          b *= 0.9 + 0.1 * sin(uT * 31.0); gl_FragColor = vec4(vec3(0.84, 0.88, 0.96) * b * rand * uK, 1.0); }` }));
    this.vlek.rotation.x = -H; this.vlek.renderOrder = 5; this.vlek.visible = false; R.wortel.add(this.vlek);
    // de lens zelf gloeit, ook als hij niets projecteert
    this.gloed = new THREE.Mesh(new THREE.PlaneGeometry((LENS.r * 2 + 30) * S, (LENS.r * 2 + 30) * S), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uK: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 v; uniform float uK; void main(){ float r = length(v); float a = pow(max(0.0, 1.0 - r), 2.6) * 0.5 + pow(max(0.0, 1.0 - r * 2.4), 7.0); gl_FragColor = vec4(vec3(0.82, 0.88, 1.0) * a * uK, 1.0); }' }));
    this.gloed.position.set(LENS.x * S, (LENS.y - ROMP.y) * S, (ROMP.diep / 2 + 102) * S); this.gloed.renderOrder = 6; this.b.rRomp.add(this.gloed);
  }

  /* ---------- waar is hij, waar kijkt hij ---------- */
  voor(v) { return v.set(Math.sin(this.psi), 0, Math.cos(this.psi)); }
  kop(v) { const b = this.b.rKop; b.updateWorldMatrix(true, false); return v.setFromMatrixPosition(b.matrixWorld); }
  naarPunt(x, z) { return Math.atan2(x - this.p.x, z - this.p.z); }
  // Een doel mag nooit in een voet of een kast liggen: dan schuift het naar de dichtstbijzijnde vrije plek.
  rijdNaar(x, z) {
    if (this.ruim(x, z) < 0.3) {
      let bx = x, bz = z, best = -9;
      for (let i = 0; i < 12; i++) for (const af of [1.3, 2.6, 3.9]) {
        const a = i / 12 * 6.283, px = x + Math.sin(a) * af, pz = z + Math.cos(a) * af, sc = Math.min(this.ruim(px, pz), 1.2) - af * 0.12;
        if (sc > best) { best = sc; bx = px; bz = pz; }
      }
      x = bx; z = bz;
    }
    this.doel = v1.set(x, 0, z).clone();
  }
  plekBij(doel, af, hoek) { const a = Math.atan2(doel.x - this.p.x, doel.z - this.p.z) + hoek; return [kl(doel.x - Math.sin(a) * af, -this.grens(), this.grens()), kl(doel.z - Math.cos(a) * af, -5.5, this.zmax)]; }
  grens() { return Math.min(13.5, Math.max(6, (this.R.ruimte?.loop(0) ?? 11) + 1.5)); }

  /* ---------- gedrag ---------- */
  // een rondje kriskras: langs een zijkant, tussen de poten door, achter de tv's langs en er weer uit
  maakRoute() {
    const r = this.r, g = this.grens() * 0.86, A = -6.6, k = r() < 0.5 ? -1 : 1;
    const l = [[k * g, 3 + r() * 3], [k * g * 0.6, A], [-k * g * 0.95, A], [-k * g * 0.7, 4 + r() * 2.5], [k * g * 0.92, A * 0.7], [k * 0.55 * g, 2 + r() * 3]];
    if (r() < 0.5) l.reverse();
    return l;
  }
  begin(naam) {
    const d = { naam, t: 0, duur: 6 }; this.laatste = naam; this.doen = d; this.doel = null;
    const R = this.R, r = this.r;
    if (naam === 'kruis') { d.duur = 26 + r() * 10; this.route = this.maakRoute(); }
    if (naam === 'rijd') { d.duur = 4 + r() * 3; this.rijdNaar((r() * 2 - 1) * this.grens() * 0.8, -3.5 + r() * 8.5); }
    if (naam === 'kijk') { d.duur = 3 + r() * 2.5; }
    if (naam === 'toon') { d.duur = 7 + r() * 4; this.dia = Math.floor(r() * 4); }
    if (naam === 'volg') d.duur = 7 + r() * 5;
    if (naam === 'spot') d.duur = 14 + r() * 8;
    if (naam === 'tv') { d.duur = 8 + r() * 4; const q = R.tvs.kast[Math.floor(r() * 6)]; d.nr = q.i; }
    if (naam === 'ruzie') d.duur = 4 + r() * 2.5;
    if (naam === 'vlagvang') d.duur = 6 + r() * 3;
    if (naam === 'groot') d.duur = 6 + r() * 3;
    if (naam === 'kuil') { d.duur = 2; this.schok = 1; this.piep = 1; }
    if (naam === 'poort') { d.duur = 17; d.o = 'heen'; d.s = this.p.z > VOET.z ? 1 : -1; }
    if (naam === 'beamer') d.duur = 1e5;
  }
  kies() {
    const R = this.R, r = this.r, l = [
      ['kruis', 4.2], ['rijd', 1.6], ['kijk', 1], ['toon', 1.6], ['volg', R.draadje ? 1.8 : 0], ['spot', R.maat?.fase === 'vrij' ? 2 : 0.3],
      ['tv', 1.2], ['ruzie', 1.3], ['vlagvang', 1], ['groot', 1], ['kuil', 0.8], ['poort', 0.9],
    ].filter(([n]) => n !== this.laatste);
    let som = l.reduce((a, q) => a + q[1], 0) * r();
    for (const [n, w] of l) if ((som -= w) <= 0) return this.begin(n);
    this.begin('rijd');
  }

  stap(dt) {
    const R = this.R, b = this.b, r = this.r, d = this.doen, kalm = R.kalm; this.t += dt; d.t += dt;
    let wilV = 0, bui = ['rust', 'rust', 'rust'], hoofd = null, armL = GREEP.hang, armR = GREEP.hang, aan = 0;
    const t = d.t, klaar = () => { if (t > d.duur) this.kies(); };

    switch (d.naam) {
      case 'opkomst': { // komt van rechts het beeld binnen rijden
        if (!this.doel) this.rijdNaar(this.grens() * 0.55, 4.5);
        wilV = 1; bui = ['tuur', 'blij', 'rust']; hoofd = R.oog;
        if (t > 2.5) { armL = GREEP.zwaai; bui[0] = 'blij'; }
        if (t > d.duur || (this.doel && this.p.distanceTo(this.doel) < 0.5 && t > 3)) this.kies();
        break;
      }
      case 'kruis': { // scheurt kriskras door het beeld, achter de tv's langs en tussen de poten door
        wilV = 1; hoofd = null; bui = ['blij', 'blij', 'tuur'];
        if (!this.doel) { const q = this.route.shift(); if (!q) { this.kies(); break; } this.rijdNaar(q[0], q[1]); }
        if (this.v > 2.8) { armL = GREEP.dek; armR = GREEP.dek; bui[0] = 'schrik'; }
        if (Math.abs(this.p.x) < 2.2 && this.p.z < 2 && this.p.z > -4) bui = ['schrik', 'schrik', 'schrik']; // tussen de poten
        klaar(); break;
      }
      case 'rijd': { // rijdt doelgericht ergens heen en kijkt onderweg rond
        wilV = 1; hoofd = null; bui = ['rust', 'blij', 'tuur'];
        if (!this.doel || this.p.distanceTo(this.doel) < 0.4) { if (t > d.duur - 2) this.kies(); else this.rijdNaar((r() * 2 - 1) * this.grens() * 0.8, -3 + r() * 9); }
        klaar(); break;
      }
      case 'kijk': { // staat stil en kijkt de bezoeker aan, de drie zijn het oneens
        hoofd = R.oog; bui = ['blij', 'blij', 'rust'];
        if (t > 2 && t < 3.4) { bui = ['tuur', 'blij', 'tuur']; }
        if (t > 3.6) { armR = GREEP.wijs; bui[0] = 'blij'; }
        klaar(); break;
      }
      case 'toon': { // zet zich schrap en projecteert een dia op de vloer
        hoofd = null; aan = 1; bui = ['blij', 'blij', 'tuur']; armL = GREEP.dek; armR = GREEP.dek;
        if (t > 3 && t < 3.3) this.dia = (this.dia + 1) % 4;
        if (t > 7 && t < 7.3) this.dia = (this.dia + 1) % 4;
        if (t > 8.5) { bui = ['tuur', 'rust', 'tuur']; } // niemand kijkt
        if (R.draadje) { const q = R.draadje.p; if (v1.copy(q).sub(this.p).length() < 5.5) { bui[1] = 'blij'; R.draadje.verblind = Math.max(R.draadje.verblind ?? 0, 0.6); } }
        klaar(); break;
      }
      case 'volg': { // rijdt achter Draadje aan en blijft net te dichtbij
        const q = R.draadje?.p; if (!q) { this.kies(); break; }
        const af = v1.copy(q).sub(this.p); af.y = 0; const l = af.length();
        if (l > 2.6) { const [x, z] = this.plekBij(q, 2.2, 0); this.rijdNaar(x, z); wilV = 1; } else { this.doel = null; wilV = 0; }
        hoofd = this.kijkP.copy(q).setY(VLOER + 1.9); bui = ['blij', 'blij', 'tuur'];
        if (l < 2.9) { armL = GREEP.wacht; if (Math.sin(t * 5) > 0.9) bui[1] = 'schrik'; }
        klaar(); break;
      }
      case 'spot': { // volgt het vliegende maatje met zijn straal, als een zoeklicht
        const m = R.maat; if (!m) { this.kies(); break; }
        const [sx, sz] = this.plekBij(m.p, 4.2, 0);
        if (this.p.distanceTo(v1.set(sx, 0, sz)) > 1.8 && t < d.duur - 3) { this.rijdNaar(sx, sz); wilV = 1; } else this.doel = null; // rijdt eronder om hem te kunnen vangen
        aan = 1; hoofd = this.kijkP.copy(m.p); bui = ['schrik', 'blij', 'tuur']; this.dia = 2;
        armR = GREEP.wijs; if (!this.doel) this.wilPsi = this.naarPunt(m.p.x, m.p.z);
        const o = v2.setFromMatrixPosition(this.b.rRomp.matrixWorld), vl = Math.hypot(m.p.x - o.x, m.p.z - o.z);
        this.wilStraalP = kl(Math.atan2(m.p.y - o.y, Math.max(0.8, vl)), -0.3, 0.8); // kijkt met de lens omhoog mee
        if (this.inStraal && !d.raak) { d.raak = 1; R.mood?.('blij', 2.4); }
        klaar(); break;
      }
      case 'tv': { // parkeert bij de schermen en projecteert er dapper tegenaan
        const q = R.tvs.kast[d.nr]; if (!q) { this.kies(); break; }
        const [x, z] = this.plekBij(q.mid, 4.4, 0); if (this.p.distanceTo(v1.set(x, 0, z)) > 0.5 && t < d.duur - 5) { this.rijdNaar(x, z); wilV = 1; } else this.doel = null;
        hoofd = this.kijkP.copy(q.mid); bui = ['tuur', 'blij', 'tuur']; if (!this.doel) { aan = 0.8; this.dia = 1; if (t % 6 > 4.4) bui = ['suf', 'rust', 'tuur']; }
        klaar(); break;
      }
      case 'ruzie': { // de drie schermpjes kijken elkaar aan en zijn het niet eens
        hoofd = null; this.kijkV = null; bui = ['schrik', 'blij', 'tuur'];
        const f = Math.sin(t * 3.4); this.nek.y.v += f * dt * 9; this.ogen[2].rol = Math.max(this.ogen[2].rol, t > 2.5 && t < 3.2 ? 1 : 0);
        if (t > 4) { bui = ['tuur', 'schrik', 'rust']; armL = GREEP.klap; }
        klaar(); break;
      }
      case 'vlagvang': { // probeert zijn eigen vlaggetje te pakken, dat lukt nooit
        hoofd = null; bui = ['tuur', 'blij', 'tuur']; this.doel = null;
        this.draai += dt * (1.6 + Math.sin(t * 0.9)); armL = GREEP.grijp; armR = GREEP.grijp;
        this.kijkV = this.b.rVlag2 ? this.kijkP.setFromMatrixPosition(this.b.rVlag2.matrixWorld) : null;
        if (t > 6) { bui = ['suf', 'suf', 'tuur']; this.draai = 0; }
        klaar(); break;
      }
      case 'groot': { // rijdt naar de voet van de grote robot en kijkt omhoog
        const [x, z] = this.plekBij(v3.set(0, 0, 0), 5.6, 0.5);
        if (this.p.distanceTo(v1.set(x, 0, z)) > 0.5 && t < d.duur - 4) { this.rijdNaar(x, z); wilV = 1; } else this.doel = null;
        hoofd = this.doel ? null : this.kijkP.set(0, VLOER + 12.5, 0); bui = ['schrik', 'schrik', 'tuur'];
        if (!this.doel && t > 4.5) { armL = GREEP.wijs; bui = ['blij', 'blij', 'rust']; if (!d.gezien) { d.gezien = 1; R.mood?.('nieuwsgierig', 4); R.kop.pitch.v -= 7; } } // de grote robot kijkt omlaag
        klaar(); break;
      }
      case 'kuil': { // rijdt ergens tegenaan, alles schudt na
        if (t < 0.1) { R.mood?.('verrast', 0.9); R.kop.pitch.v += 9; }
        wilV = t < 0.4 ? 1 : 0; bui = t < 1.4 ? ['schrik', 'schrik', 'schrik'] : ['tuur', 'suf', 'tuur'];
        if (t > 1.6) { bui[2] = 'tuur'; this.ogen[2].rol = 1; }
        klaar(); break;
      }
      case 'poort': { // zet zich schrap en perst zich kaarsrecht tussen de twee voeten door
        hoofd = null; wilV = 1;
        if (d.o === 'heen') { // eerst recht voor de poort gaan staan
          bui = ['tuur', 'blij', 'tuur'];
          if (!this.doel) this.rijdNaar(0, d.s * 5.0);
          if (Math.hypot(this.p.x, this.p.z - d.s * 5.0) < 0.8 || t > 9) { d.o = 'door'; this.doel = null; }
        } else {
          this.doel = null; this.wilPsi = (d.s > 0 ? Math.PI : 0) + kl(-this.p.x * 0.9, -0.4, 0.4);   // bijsturen zodat hij precies in het midden blijft
          armL = GREEP.dek; armR = GREEP.dek;
          const binnen = Math.abs(this.p.z - VOET.z) < 4.2;
          if (binnen) { wilV = 0.62; this.p.x += -this.p.x * (1 - Math.exp(-dt * 2.4)); }   // voorzichtig en kaarsrecht tussen de voeten door
          bui = binnen ? ['schrik', 'schrik', 'schrik'] : ['blij', 'blij', 'tuur'];
          if (binnen && !d.g) { d.g = 1; R.mood?.('nieuwsgierig', 3); }
          if (this.p.z * d.s < -4.8) { if (!d.f) { d.f = 1; R.mood?.('blij', 2.6); R.kop.pitch.v -= 7; } d.duur = Math.min(d.duur, t + 1.2); }
        }
        klaar(); break;
      }
      case 'beamer': { // de voorstelling stuurt hem: opgetakeld worden, projecteren en weer landen
        const o = R.show?.rupsGedrag(d, dt); if (!o) { this.kies(); break; }
        bui = o.bui; hoofd = o.hoofd; aan = o.aan; armL = GREEP[o.armL] ?? GREEP.hang; armR = GREEP[o.armR] ?? GREEP.hang;
        if (o.klaar) this.kies();
        break;
      }
      default: this.kies();
    }
    if (this.geschrokken > 0) { this.geschrokken = Math.max(0, this.geschrokken - dt); bui = ['schrik', 'schrik', 'schrik']; if (this.geschrokken < 0.6) bui[2] = 'tuur'; armL = GREEP.dek; armR = GREEP.dek; }
    // het vliegende maatje vliegt door de straal: schaduw op de vloer en drie verbaasde oogjes
    this.inStraal = 0;
    if (aan && R.maat) { const q = R.maat.p, k = this.b.rRomp; v1.copy(q).sub(v2.setFromMatrixPosition(k.matrixWorld)); const l = v1.length();
      if (l < this.straalL + 3 && l > 0.5) { v1.normalize(); const uit = v3.set(0, Math.sin(this.straalP), Math.cos(this.straalP)).applyQuaternion(k.getWorldQuaternion(q1)).normalize(); if (v1.dot(uit) > 0.86) { this.inStraal = 1; bui = ['schrik', 'schrik', 'tuur']; this.kijkV = this.kijkP.copy(q); } } }
    // Draadje erbij roepen als hij in de buurt is en er iets te zien valt
    if ((this.roepT -= dt) < 0 && R.draadje && !R.draadje.bezig && !R.draadje.wacht && ['toon', 'ruzie', 'vlagvang'].includes(d.naam) && d.t > 1.5 && R.draadje.p.distanceTo(this.p) < 9) { R.draadje.wacht = 'rupsje'; this.roepT = 42 + r() * 40; }
    if (!['spot', 'beamer'].includes(d.naam)) this.wilStraalP = -0.26;
    this.wilAan = aan; this.kijkV = hoofd ?? this.kijkV;
    if (kalm) { wilV *= 0.5; this.draai = 0; }
    this.rijden(dt, wilV);
    this.ogen.forEach((o, i) => this.oogStap(o, dt, bui[i]));
    this.armStap(dt, armL, armR);
    this.houdAfstand();
    this.schrijf(dt);
  }

  /* ---------- waar kan hij niet komen ---------- */
  // Ruimte op een plek: hoe ver hij nog van het dichtstbijzijnde obstakel vandaan is. Negatief betekent erin.
  // Hoeveel de voeten opzij geduwd worden: zijn eigen halve maat erbij, en krap als hij er expres doorheen perst
  voetMarge() { return this.doen.naam === 'poort' ? [0.7, 1.0] : [1.3, 1.55]; }
  // Afstand van een blok tot een punt; negatief als het punt erin ligt.
  blok(x, z, mx, mz, hb, hd) { const dx = Math.abs(x - mx) - hb, dz = Math.abs(z - mz) - hd; return dx > 0 || dz > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) : Math.max(dx, dz); }
  // Ruimte op een plek: hoe ver hij nog van het dichtstbijzijnde obstakel vandaan is. Negatief betekent erin.
  ruim(x, z) {
    let m = 9; const [mx, mz] = this.voetMarge();
    for (const t of [-1, 1]) m = Math.min(m, this.blok(x, z, t * VOET.x, VOET.z, VOET.bx + mx, VOET.bz + mz));  // de twee voeten van de grote robot
    for (const q of this.R.tvs.kast) m = Math.min(m, this.blok(x, z, q.mid.x, q.mid.z, q.k.b * S * q.s / 2 + 1.15, q.k.d * S * q.s / 2 + 0.9));
    const Q = this.R.ruimte;
    return Math.min(m, z - ZACHTER, Math.min(this.zmax, (Q?.voor ?? 8) - 2.2) - z, Q ? Math.min(x - Q.klem(-99, z, 1.9), Q.klem(99, z, 1.9) - x) : this.grens() - Math.abs(x));
  }
  // Stuurt eromheen in plaats van ertegenaan te blijven duwen: van een waaier koersen wint de ruimste die
  // nog redelijk naar het doel wijst. Tussen de poten door blijft zo gewoon mogelijk, want daar is ruimte zat.
  ontwijk(wil) {
    if (this.ruim(this.p.x + Math.sin(wil) * 1.1, this.p.z + Math.cos(wil) * 1.1) > 1.35) return wil;     // recht vooruit is vrij
    let beste = wil, score = -1e9;
    for (let i = -7; i <= 7; i++) {
      const a = wil + i * 0.21; let laagst = 9;
      for (const l of [1.3, 2.6]) laagst = Math.min(laagst, this.ruim(this.p.x + Math.sin(a) * l, this.p.z + Math.cos(a) * l));
      const s2 = Math.min(laagst, 1.35) * 1.7 - Math.abs(i) * 0.115;
      if (s2 > score) { score = s2; beste = a; }
    }
    return beste;
  }

  /* ---------- rijden over de vloer ---------- */
  rijden(dt, wil) {
    const g = this.grens();
    if (this.hoog > 0.03) { // hangt of valt: hij blijft dapper doortrappen met zijn rupsbandjes
      this.v += (0 - this.v) * (1 - Math.exp(-dt * 2.2)); this.band += dt * (this.spartel ?? 0) * 1.5; this.afstand = 0; this.doel = null;
      let dp = (this.wilPsi - this.psi + Math.PI * 3) % (Math.PI * 2) - Math.PI; this.psi += kl(dp * 2.2, -2.2, 2.2) * dt;
      for (const q of [[this.dein.p, 150, 13], [this.dein.r, 130, 12], [this.dein.h, 220, 15]]) { q[0].v += (-q[0].x * q[1] - q[0].v * q[2]) * dt; q[0].x += q[0].v * dt; }
      if (this.schok > 0) { this.schok = Math.max(0, this.schok - dt * 1.5); this.dein.p.v += Math.sin(this.t * 41) * this.schok * 46 * dt; }
      return;
    }
    if (this.doel) {
      const af = this.p.distanceTo(this.doel);
      if (af < 0.35) this.doel = null;
      else { // komt hij er al een tijdje niet dichterbij, dan zit hij ergens tegenaan en laat hij het doel los
        if (af < (this.naasteAf ?? 9) - 0.25) { this.naasteAf = af; this.hangT = 0; }
        else if ((this.hangT = (this.hangT ?? 0) + dt) > 1.8) { this.doel = null; this.hangT = 0; this.naasteAf = 9; }
      }
    } else { this.naasteAf = 9; this.hangT = 0; }
    if (this.doel) this.wilPsi = this.ontwijk(this.naarPunt(this.doel.x, this.doel.z));
    let dp = (this.wilPsi - this.psi + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    const bocht = kl(dp * 4.4, -3.8, 3.8); this.psi += bocht * dt;
    const rem = 1 - 0.55 * Math.min(1, Math.abs(dp) / 1.25); // alleen een scherpe bocht remt hem af
    const was = this.v, krap = this.ruim(this.p.x, this.p.z);
    this.vWil = wil * 4.8 * rem; if (krap < 0.5) this.vWil = Math.min(this.vWil, 1.2 + Math.max(0, krap) * 5);   // krap bij iets: rustig manoeuvreren in plaats van erdoorheen beuken
    this.v += (this.vWil - this.v) * (1 - Math.exp(-dt * 5.4));
    this.p.addScaledVector(this.voor(v1), this.v * dt);
    const Q = this.R.ruimte, px = this.p.x, pz = this.p.z; this.p.x = Q ? Q.klem(this.p.x, this.p.z, 1.9) : kl(this.p.x, -g, g); this.p.z = kl(this.p.z, ZACHTER, Math.min(this.zmax, (Q?.voor ?? 8) - 2.2)); // blijft op elke schermmaat heel in beeld
    { const [mx, mz] = this.voetMarge(), hb = VOET.bx + mx, hd = VOET.bz + mz;
      for (const t of [-1, 1]) { const dx = this.p.x - t * VOET.x, dz = this.p.z - VOET.z;
        if (Math.abs(dx) < hb && Math.abs(dz) < hd) { const ux = hb - Math.abs(dx), uz = hd - Math.abs(dz); if (ux < uz) this.p.x += (dx < 0 ? -1 : 1) * ux; else this.p.z += (dz < 0 ? -1 : 1) * uz; } } } // nooit met zijn bandjes over een voet
    for (const q of this.R.tvs.kast) { const hb = q.k.b * S * q.s / 2 + 1.15, hd = q.k.d * S * q.s / 2 + 0.9, dx = this.p.x - q.mid.x, dz = this.p.z - q.mid.z;
      if (Math.abs(dx) < hb && Math.abs(dz) < hd) { const ux = hb - Math.abs(dx), uz = hd - Math.abs(dz); if (ux < uz) this.p.x += (dx < 0 ? -1 : 1) * ux; else this.p.z += (dz < 0 ? -1 : 1) * uz; } } // niet dwars door een kast
    { const weg = Math.hypot(this.p.x - px, this.p.z - pz); if (weg > 1e-4) { this.v *= Math.max(0, 1 - weg / Math.max(1e-4, Math.abs(this.v) * dt) * 0.9); this.hangT = (this.hangT ?? 0) + dt * 2; } } // geduwd: vaart eruit, dan maalt hij niet tegen een voet aan
    this.afstand = this.v * dt; this.band += this.afstand + Math.abs(bocht) * dt * 0.42;
    this.dein.p.v += (-(this.v - was) / Math.max(dt, 1e-3) * 1.1 - this.dein.p.x * 150 - this.dein.p.v * 13) * dt; this.dein.p.x += this.dein.p.v * dt; // duikt bij optrekken en remmen
    this.dein.r.v += (-bocht * this.v * 0.26 - this.dein.r.x * 130 - this.dein.r.v * 12) * dt; this.dein.r.x += this.dein.r.v * dt;
    if (this.schok > 0) { this.schok = Math.max(0, this.schok - dt * 1.5); this.dein.p.v += Math.sin(this.t * 41) * this.schok * 46 * dt; this.dein.h.v += this.schok * 90 * dt; }
    this.dein.h.v += (-this.dein.h.x * 220 - this.dein.h.v * 15) * dt; this.dein.h.x += this.dein.h.v * dt;
  }

  /* ---------- oogjes ---------- */
  oogStap(o, dt, naam) {
    const R = this.R, e = R.ogen.rups[o.i], s = BUI[o.o.n][naam] ?? BUI[o.o.n].rust;
    if (e.doel !== s && !e.straks) { e.straks = s; e.over = 0.04 + o.i * 0.05; } // ze reageren net na elkaar
    if ((o.knip -= dt) < 0) { o.knip = o.i === 1 ? 0.5 + this.r() * 1.4 : 1.6 + this.r() * 4; e.knipOver = 0; }
    if ((o.rolT -= dt) < 0) { o.rolT = o.i === 2 ? 5 + this.r() * 7 : 14 + this.r() * 20; if (o.i === 2 || this.r() < 0.3) o.rol = 1; } // het rechteroog rolt met zijn ogen
    let x, y;
    if (o.rol > 0) { o.rol = Math.max(0, o.rol - dt * 1.25); const a = (1 - o.rol) * 6.283; x = Math.sin(a) * 3.2; y = 1.4 + Math.cos(a) * 2.4; }
    else if (o.i === 2 && naam === 'tuur') { x = -2.6 + Math.sin(this.t * 0.5) * 0.5; y = 0.4; }       // kijkt schuin naar de andere twee
    else if (this.doen.naam === 'ruzie') { const l = [[2.4, 1.6], [-1.2, -2.2], [-2.8, 1.2]][o.i]; x = l[0]; y = l[1]; }
    else if (this.kijkV) { const b = this.b['rOog' + o.o.n]; b.worldToLocal(v1.copy(this.kijkV)); const z = Math.max(1.4, v1.z); x = v1.x / z * 5.5; y = (v1.y - 0.2) / z * 5.5; }
    else { const f = this.t * (0.6 + o.i * 0.35); x = Math.sin(f) * 2.2; y = -0.4 + Math.cos(f * 1.3) * 0.9; }
    R.ogen.een(e, dt, x, y, 6, R);
  }

  /* ---------- armpjes ---------- */
  armStap(dt, wilL, wilR) {
    this.arm.forEach((a, i) => { const w = i ? wilR : wilL; a.wil = w; for (let j = 0; j < 3; j++) veer(a.h[j], w[j] + (j === 2 ? 0 : Math.sin(this.t * 2.1 + i * 2 + j) * 0.05), 110, 15, dt); });
  }

  /* ---------- alles naar de botten schrijven ---------- */
  houdAfstand() {
    const d = this.R.draadje;
    if (!d || d.klim + d.hijs + d.lucht > this.hoog + 5.4) return;
    // Omhullende cirkel van banden, grijpers en schermen, ook tijdens draaien.
    const dx = this.p.x - d.p.x, dz = this.p.z - d.p.z;
    const afstand = Math.hypot(dx, dz);
    const vrij = 2.85 + (d.valt ? 5.3 : 2.65);
    if (afstand >= vrij) return;
    const x = afstand ? dx / afstand : 1, z = afstand ? dz / afstand : 0;
    const duw = vrij - afstand;
    const deel = this.hoog > 0.02 || this.R.show?.stuurt ? 0 : d.hand ? 1 : 0.65;
    this.p.x += x * duw * deel;
    this.p.z += z * duw * deel;
    if (deel < 1) {
      d.p.x -= x * duw * (1 - deel);
      d.p.z -= z * duw * (1 - deel);
      for (const naam of ['dRomp','dDijL','dDijR','dScheenL','dScheenR','dVoetL','dVoetR']) {
        const bot = this.b[naam];
        if (!bot) continue;
        bot.position.x -= x * duw * (1 - deel);
        bot.position.z -= z * duw * (1 - deel);
        bot.updateMatrixWorld(true);
      }
    }
    if (this.doel && this.doen.naam !== 'volg') {
      this.wilPsi = Math.atan2(x,z) + 1.15;
      this.doel = null;
    }
  }

  schrijf(dt) {
    const b = this.b, R = this.R;
    // romp met vering
    const w = b.rRomp, tu = this.tuim; w.position.set(this.p.x, VLOER + ROMP.y * S + Math.max(0, this.dein.h.x) * 0.004 + this.hoog, this.p.z);
    w.quaternion.setFromEuler(e1.set(this.dein.p.x * 0.004 + (tu?.x ?? 0), this.psi + this.draai, this.dein.r.x + (tu?.z ?? 0), 'YXZ'));
    // rupsbandjes: wielen draaien, schoentjes lopen rond
    for (const [n, s] of KANT) {
      const sl = (n === 'L' ? 1 : 1) * this.band / ((BAND.r - 8) * S);
      WIEL.forEach((q, i) => { const o = b[`rWiel${n}${i}`]; o.rotation.x = -this.band / (q[2] * S); });
      for (let i = 0; i < CLEAT; i++) { const o = b[`rSchoen${n}${i}`], [y, z, f] = opBand(this.band + i * PAD.omtrek / CLEAT); o.position.set(0, y, z); o.rotation.x = -f; }
    }
    // nek en kop kijken naar het doel
    const doel = this.kijkV, k = this.kop(v3);
    let wy = 0, wp = 0;
    if (doel) { v1.copy(doel).sub(k); const vl = Math.hypot(v1.x, v1.z); wy = Math.atan2(v1.x, v1.z) - (this.psi + this.draai); wy = ((wy + Math.PI * 3) % (Math.PI * 2)) - Math.PI; wy = kl(wy, -1.15, 1.15); wp = -kl(Math.atan2(v1.y, Math.max(0.6, vl)), -0.95, 0.55); }
    else { wy = Math.sin(this.t * 0.37) * 0.42; wp = -0.06 + Math.sin(this.t * 0.52) * 0.1; }
    veer(this.nek.y, wy, 70, 12, dt); veer(this.nek.p, wp, 70, 12, dt); veer(this.nek.r, -this.nek.y.x * 0.3 + this.dein.r.x * 0.5, 80, 13, dt);
    b.rNek.quaternion.setFromEuler(e1.set(this.nek.p.x * 0.55, this.nek.y.x * 0.5, this.nek.r.x * 0.4, 'YXZ'));
    b.rKop.quaternion.setFromEuler(e1.set(this.nek.p.x * 0.45, this.nek.y.x * 0.5, this.nek.r.x * 0.6, 'YXZ'));
    // de drie schermpjes wiebelen elk anders na
    this.ogen.forEach((o, i) => {
      const bo = b['rOog' + o.o.n], f = i === 1 ? 1 : 0.4, sn = i === 1 ? 7.5 : 4.5;
      veer(o.scheef, (this.dein.p.v * 0.0008 + this.dein.r.x * 0.5) * f, sn * sn, sn * 1.5, dt);
      const w2 = i === 1 ? Math.sin(this.t * 3.1) * 0.06 + o.scheef.x : o.scheef.x * 0.6;
      bo.scale.y = [1.16, 1, 1.26][i];
      const vorm = [[18,4,1.16],[50,44,1],[9,-22,1.26]][i];
      bo.position.x = (o.o.x + vorm[0] - KOP[0]) * S;
      bo.position.y = (o.o.y + vorm[1] - KOP[1]) * S;
      bo.scale.y = vorm[2];
      bo.quaternion.setFromEuler(e1.set(w2 * 0.8 + (i === 2 ? 0.06 : 0), (i === 0 ? -0.22 : i === 2 ? 0.3 : 0.02) + w2 * 0.4, (i === 2 ? -0.1 : 0.05) + w2 * 0.5, 'YXZ'));
    });
    if (b.rAnt) b.rAnt.quaternion.setFromEuler(e1.set(Math.sin(this.t * 6.2) * 0.1 * (1 + this.dein.p.v * 0.001), 0, Math.cos(this.t * 5.3) * 0.12, 'YXZ'));
    // armpjes
    for (const a of this.arm) { b['rArm' + a.n].quaternion.setFromEuler(e1.set(-a.h[0].x, a.s * 0.15, a.s * a.h[0].x * 0.25, 'YXZ')); b['rOnder' + a.n].quaternion.setFromEuler(e1.set(a.h[1].x, 0, 0, 'YXZ')); b['rGrijp' + a.n].quaternion.setFromEuler(e1.set(a.h[2].x * 0.4, 0, a.s * a.h[2].x * 0.5, 'YXZ')); }
    // het vlaggetje zwiept na
    const zij = -this.v * Math.sin(this.psi - this.wilPsi) * 0.4, vaart = this.v;
    this.vlag.forEach((q, i) => {
      veer(q.p, kl(-vaart * 0.16 - this.dein.p.v * 0.0012, -0.5, 0.5) * (1 + i * 0.5), 150 - i * 34, 11, dt);
      veer(q.y, (Math.sin(this.t * (2.3 + i * 0.7)) * 0.06 + zij) * (1 + i * 0.6), 130 - i * 30, 10, dt);
      b['rVlag' + i].quaternion.setFromEuler(e1.set(q.p.x, q.y.x, 0, 'YXZ'));
    });
    this.straalStap(dt);
  }

  /* ---------- de straal en de dia op de vloer ---------- */
  straalStap(dt) {
    this.aan += (this.wilAan - this.aan) * (1 - Math.exp(-dt * 3));
    this.gloed.material.uniforms.uK.value = 0.1 + this.aan * 0.85;
    const zien = this.aan > 0.02; this.straal.visible = this.vlek.visible = zien; if (!zien) return;
    const b = this.b.rRomp; b.updateWorldMatrix(true, false);
    const o = v1.set(LENS.x * S, (LENS.y - ROMP.y) * S, ROMP.diep / 2 * S + 0.12).applyMatrix4(b.matrixWorld);
    this.straalP += (this.wilStraalP - this.straalP) * (1 - Math.exp(-dt * 3.2));
    const r = v2.set(0, Math.sin(this.straalP), Math.cos(this.straalP)).applyQuaternion(b.getWorldQuaternion(q1)).normalize(); // omlaag valt het beeld op de vloer, omhoog wordt het een zoeklicht
    const sv = this.straalVlak; let val;
    if (sv) { const dn = r.dot(sv.doekN), tn = v3.copy(sv.doekP).sub(o).dot(sv.doekN); val = Math.abs(dn) > 0.1 ? tn / dn : 9; }   // op het beamerscherm
    else val = r.y < -0.02 ? (VLOER + 0.02 - o.y) / r.y : 9;
    const L = kl(val, 2.2, sv ? 24 : 9.5);
    this.straalL += (L - this.straalL) * (1 - Math.exp(-dt * 4));
    this.straal.position.copy(o); this.straal.quaternion.copy(q1).multiply((this.straal.q ??= new Q4()).setFromEuler(e1.set(-this.straalP, 0, 0)));  // de kegel wijst dezelfde kant op als de gerekende straal
    this.straal.scale.set(this.straalL * 0.30, this.straalL * 0.30, this.straalL);
    this.straal.material.uniforms.uK.value = this.aan * (this.R.kalm ? 0.5 : 1); this.straal.material.uniforms.uT.value = this.t;
    this.vlek.visible = !sv && r.y < -0.05; if (!this.vlek.visible) return;
    v3.copy(o).addScaledVector(r, this.straalL); this.vlek.position.set(v3.x, VLOER + 0.016, v3.z);
    this.vlek.scale.set(this.straalL * 0.62, this.straalL * 0.92, 1); this.vlek.rotation.z = -(this.psi + this.draai);
    const u = this.vlek.material.uniforms; u.uK.value = this.aan * 0.9 * (this.inStraal ? 0.45 : 1); u.uT.value = this.t; u.uDia.value = this.dia; // schaduw van het maatje valt op de dia
  }
}
