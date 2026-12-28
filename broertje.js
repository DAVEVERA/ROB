// Broertje: het kleine broertje van Draadje. Compact bol lijfje, grote CRT-kop met een spiraalantenne,
// geribbelde harmonicabeentjes en enorme bolle voeten met stalen randen.
// Bouwmaten in lokale eenheden: x naar rechts, y omhoog vanaf de vloer (0), z naar voren.
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, plaat, rondVak, slang, Verzamel, kans } from './vorm.js';
import { CAMERA, LIJF } from './figuur.js';
import { STEMMING } from './gebaren.js';
import { bouwSchermKop } from './schermkop.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, H = Math.PI / 2;
const kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); };
const V = (x = 0) => ({ x, v: 0 });
const veer = (o, doel, k, d, dt) => { o.v += (k * (doel - o.x) - d * o.v) * dt; o.x += o.v * dt; return o.x; };

export const VLOER = CAMERA.cy / 50 - LIJF.zool / 100;
const S = 0.00385; // ~78% van Draadje: compact, gedrongen klein broertje
const K = S / 0.0045;
const B = new THREE.Matrix4().makeScale(S, S, S);
const pt = (x, y, z = 0) => new V3(x * S, y * S, z * S);
const z = (...a) => zet(B, ...a);

// Gewrichten in bouwmaten (y=0 op de vloer)
const HEUP_Y = 268, NEK_Y = 516, KOP_MID = 698, ANT_Y = 906;
const HEUP_X = 84, ENKEL_X = 122, ENKEL_Y = 148;
const SCH = [164, 444, 0], ELB = [192, 364, 6], POLS = [208, 266, 14];
const KANT = [['L', -1], ['R', 1]];

/* ---------- gebogen CRT-glas ---------- */
function gebogenGlas(breed, hoog, bol = 26, nx = 18, ny = 14) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny, py = (v - 0.5) * 2;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, px = (u - 0.5) * 2;
      const dome = Math.max(0, (1 - px * px) * (1 - py * py));
      const zBol = bol * Math.pow(dome, 0.7);
      pos.push((u - 0.5) * breed * S, (v - 0.5) * hoog * S, zBol * S);
      uv.push(u, v);
      if (i < nx && j < ny) {
        const a = j * (nx + 1) + i, b = a + nx + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const merk = new Float32Array((nx + 1) * (ny + 1) * 3);
  for (let i = 0; i < (nx + 1) * (ny + 1); i++) { merk[i * 3 + 1] = 8; merk[i * 3 + 2] = 1; }
  g.setAttribute('merk', new THREE.Float32BufferAttribute(merk, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- subtiele procedurele holteschaduw (AO) in merk.z ---------- */
function pasAO(meshes, bot, func) {
  const p = new V3(), n = new V3();
  for (const m of meshes) {
    const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, merk = m.geometry.attributes.merk;
    if (!merk) continue;
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).divideScalar(S);
      if (nor) n.fromBufferAttribute(nor, i); else n.set(0, 1, 0);
      merk.setZ(i, kl(func(p, n, bot), 0.36, 1.0));
    }
    merk.needsUpdate = true;
  }
}

/* ---------- 3D bouw van Broertje (alles in bouwruimte vanaf vloer y=0; Verzamel.klaar zet naar bot-lokaal) ---------- */
function bouwBroertje(mat, wortel, botten) {
  const bot = (naam, ouder, p) => {
    const g = new THREE.Group(); g.name = naam;
    ouder.updateWorldMatrix(true, false);
    g.position.copy(ouder.worldToLocal(p.clone()));
    ouder.add(g);
    return (botten[naam] = g);
  };
  const bol = (r, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b);
  const lijn = (v, pts, r, soort, tint, o = {}) => v.voeg(slang(pts.map(q => pt(...q)), r * S, { rond: 9, dicht: 0.9, ...o }), soort, null, { tint });
  const maakV = b => {
    const v = new Verzamel(b, mat);
    return {
      v,
      voeg: (g, soort, m, o) => { g.userData.maal = 1.65; v.voeg(g, soort, m, o); },
      punt: (soort, m, x, y, q, s = 1, as) => v.punt(soort, m, x, y, q, s * 0.34, as),
      klaar: fn => { const ms = v.klaar(); if (fn) pasAO(ms, b, fn); return ms; },
    };
  };

  // Bottenhiërarchie met groep tijdelijk op (0,0,0) tijdens bouw
  const groep = new THREE.Group(); groep.name = 'broertje'; wortel.add(groep);
  groep.updateWorldMatrix(true, true);
  const romp = bot('bRomp', groep, pt(0, HEUP_Y, 0));
  const hoofd = bot('bHoofd', romp, pt(0, NEK_Y, 0));
  const ant = bot('bAnt', hoofd, pt(8, ANT_Y, -6));

  const delen = { groep, romp, hoofd, ant, dij: [], scheen: [], voet: [], arm: [], onder: [], hand: [] };
  for (const [n, s] of KANT) {
    const dij = bot('bDij' + n, romp, pt(s * HEUP_X, HEUP_Y + 6, 0));
    const scheen = bot('bScheen' + n, dij, pt(s * HEUP_X, ENKEL_Y, 0));
    const voet = bot('bVoet' + n, groep, pt(s * ENKEL_X, ENKEL_Y, 0));
    const arm = bot('bArm' + n, romp, pt(s * SCH[0], SCH[1], SCH[2]));
    const onder = bot('bOnder' + n, arm, pt(s * ELB[0], ELB[1], ELB[2]));
    const hand = bot('bHand' + n, onder, pt(s * POLS[0], POLS[1], POLS[2]));
    delen.dij.push(dij); delen.scheen.push(scheen); delen.voet.push(voet);
    delen.arm.push(arm); delen.onder.push(onder); delen.hand.push(hand);
  }
  groep.updateMatrixWorld(true);

  /* ---- 1. HOOFD: 1-op-1 proportionele 6-schermenkop + antennevoetje ---- */
  {
    const kop6 = bouwSchermKop(mat, { variant: 'broertje', schaal: 0.0025, zaad: 73 });
    kop6.groep.position.set(0, (KOP_MID - NEK_Y) * S + 0.01, 0);
    hoofd.add(kop6.groep);
    delen.kop6 = kop6;
    // Klein antennevoetje bovenop de 6-schermenkop voor Broertje's veerantenne
    const h = maakV(hoofd), voetA = z(8, ANT_Y - 12, -6);
    h.voeg(draai([[0, 0], [56, 0], [54, 10], [44, 22], [34, 28], [0, 28]], 28, 2), 'staal', voetA, { tint: 1.0 });
    h.voeg(buis(40, 30, 8, 24, 1.5), 'donker', zet(voetA, 0, 26, 0), { tint: 0.9 });
    h.klaar((p, n) => 0.80 + 0.20 * kl(n.y * 0.5 + 0.5, 0, 1));
  }

  /* ---- 2. SPIRAALANTENNE met metalen bolletje ---- */
  {
    const a = maakV(ant), pts = [], N = 46, turns = 3.25;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      let x, y, q;
      if (u < 0.78) {
        const t = u / 0.78, ang = t * turns * Math.PI * 2;
        const r = mix(36, 22, t) * (1 - 0.18 * Math.pow(t, 2));
        x = 8 + Math.cos(ang) * r + t * 30; y = ANT_Y + 14 + t * 134; q = -6 + Math.sin(ang) * r;
      } else {
        const t = (u - 0.78) / 0.22, ang = turns * Math.PI * 2, r0 = 22 * 0.82;
        x = 8 + mix(Math.cos(ang) * r0 + 30, 64, glad(t)); y = ANT_Y + mix(148, 212, t); q = -6 + mix(Math.sin(ang) * r0, 0, glad(t));
      }
      pts.push([x, y, q]);
    }
    lijn(a, pts, 9.5, 'staal', 0.9, { rond: 8 });
    a.voeg(cil(18, 12, 18, 2), 'donker', z(74, ANT_Y + 214, -6, 0, 0, -0.35), { tint: 0.95 });
    a.voeg(bol(44, 26, 18), 'staal', z(88, ANT_Y + 246, -6), { tint: 1.1 });
    a.klaar((p, n) => 0.78 + 0.22 * kl(n.y * 0.5 + 0.5, 0, 1));
  }

  /* ---- 3. ROMP: gedrongen bol gietijzeren buikje met stalen borstplaat ---- */
  {
    const r = maakV(romp), prof = [];
    for (let i = 0; i <= 16; i++) {
      const a = -H + i / 16 * Math.PI;
      const rad = 148 * Math.pow(Math.max(0.001, Math.cos(a)), 0.56);
      prof.push([rad, HEUP_Y + 114 + Math.sin(a) * 116]);
    }
    const lijfGeo = draai([[0, HEUP_Y - 2], ...prof, [0, HEUP_Y + 232]], 44, 0);
    lijfGeo.scale(1.04, 1.0, 0.86);
    r.voeg(lijfGeo, 'gietsel', B, { tint: 1.9, rand: 'geen' });

    const hals = z(0, NEK_Y - 26, 0);
    r.voeg(draai([[0, 0], [82, 0], [84, 14], [74, 20], [74, 34], [64, 42], [0, 42]], 34, 2), 'staal', hals, { tint: 0.96 });
    r.voeg(cil(68, 26, 28, 2), 'donker', zet(hals, 0, 28, 0), { tint: 0.85 });

    const borst = z(0, HEUP_Y + 116, 138, -0.03, 0, 0);
    r.voeg(plaat(rondVak(174, 164, 22), 20, 5, [-1, 0, 1].map(i => rondVak(11, 56, 5, 22 + i * 24, 14, THREE.Path))), 'staal', borst, { tint: 1.06 });
    r.voeg(plaat(rondVak(92, 68, 8, 22, 14), 4, 0), 'zwart', zet(borst, 0, 0, -15));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) r.punt('schroef', borst, sx * 66, sy * 60, 0, 1.45);

    const rug = z(0, HEUP_Y + 118, -124, 0.04, Math.PI, 0);
    r.voeg(plaat(rondVak(148, 134, 18), 14, 4, [-1, 0, 1].map(i => rondVak(9, 44, 4, i * 26, 0, THREE.Path))), 'staal', rug, { tint: 0.88 });
    r.voeg(plaat(rondVak(88, 56, 6), 4, 0), 'zwart', zet(rug, 0, 0, -10));

    for (const [, s] of KANT) {
      r.voeg(cil(44, 22, 24, 2), 'donker', z(s * 140, SCH[1], 0, 0, 0, H), { tint: 0.95 });
      r.voeg(cil(48, 20, 24, 2), 'donker', z(s * HEUP_X, HEUP_Y + 6, 0), { tint: 0.95 });
      r.voeg(buis(52, 42, 10, 24, 1.5), 'staal', z(s * HEUP_X, HEUP_Y - 2, 0), { tint: 0.92 });
    }

    r.klaar((p, n) => {
      let ao = 0.80 + 0.20 * kl(n.y * 0.5 + 0.5, 0, 1);
      if (p.y > 205) ao *= 0.65;
      if (p.y < 32) ao *= 0.68;
      return ao;
    });
  }

  /* ---- 4. ARMEN: ronde schouderbollen, stoere gesleufde polsmanchetten, 4 gekromde vingers ---- */
  for (let idx = 0; idx < 2; idx++) {
    const [, s] = KANT[idx];
    const sx = s * SCH[0], sy = SCH[1], sz = SCH[2];
    const ex = s * ELB[0], ey = ELB[1], ez = ELB[2];
    const px = s * POLS[0], py = POLS[1], pz = POLS[2];

    const A = maakV(delen.arm[idx]);
    A.voeg(bol(50, 24, 18), 'gietsel', z(sx, sy, sz), { tint: 1.95 });
    A.voeg(buis(52, 44, 10, 24, 2), 'staal', z(sx, sy, sz, 0, 0, H), { tint: 0.88 });
    A.voeg(cil(18, 12, 16, 1.5), 'staal', z(sx + s * 44, sy + 10, sz, 0, 0, H), { tint: 0.94 });
    A.voeg(cil(10, 8, 12, 1), 'donker', z(sx + s * 50, sy + 10, sz, 0, 0, H), { tint: 0.9 });
    lijn(A, [[sx, sy - 14, sz], [(sx + ex) / 2, (sy + ey) / 2, (sz + ez) / 2], [ex, ey, ez]], 24, 'donker', 1.15, { ribbel: 0.16 });
    A.voeg(bol(26, 16, 12), 'donker', z(ex, ey, ez), { tint: 1.05 });
    A.klaar((p, n) => 0.76 + 0.24 * kl(n.y * 0.5 + 0.5, 0, 1));

    const O = maakV(delen.onder[idx]);
    const as = new V3(px - ex, py - ey, pz - ez), L = as.length();
    const rot = new Q4().setFromUnitVectors(new V3(0, -1, 0), as.clone().normalize());
    const om = new THREE.Matrix4().compose(pt(ex, ey, ez), rot, new V3(S, S, S));
    O.voeg(draai([[0, -L + 4], [46, -L + 4], [52, -L + 12], [50, -16], [42, -6], [0, -6]], 30, 2.5), 'gietsel', om, { tint: 1.8 });
    O.voeg(buis(53, 44, 14, 30, 2), 'staal', zet(om, 0, -18, 0), { tint: 1.0 });
    O.voeg(buis(56, 46, 16, 30, 2), 'staal', zet(om, 0, -L + 14, 0), { tint: 1.04 });
    for (const ang of [0, H * s, Math.PI]) {
      const pm = zet(zet(om, 0, -L * 0.52, 0, 0, ang, 0), 0, 0, 48);
      O.voeg(plaat(rondVak(44, 58, 6), 8, 2, [-9, 9].map(x => rondVak(7, 34, 3, x, 0, THREE.Path))), 'staal', pm, { tint: 0.98 });
      O.voeg(plaat(rondVak(30, 40, 4), 3, 0), 'zwart', zet(pm, 0, 0, -6));
    }
    O.klaar((p, n) => 0.76 + 0.24 * kl(n.y * 0.5 + 0.5, 0, 1));

    const G = maakV(delen.hand[idx]);
    G.voeg(doos(56, 48, 34, 12, 2), 'gietsel', z(px, py - 24, pz), { tint: 1.9 });
    G.voeg(doos(44, 34, 10, 5), 'staal', z(px + s * 6, py - 24, pz + 15), { tint: 0.98 });
    G.punt('schroef', z(px + s * 6, py - 24, pz + 20), 0, 0, 0, 0.85);
    for (let f = 0; f < 3; f++) {
      const fz = pz + (f - 1) * 18;
      G.voeg(cil(11, 14, 14, 1.5), 'staal', z(px + s * 12, py - 48, fz, H), { tint: 0.94 });
      lijn(G, [[px + s * 12, py - 48, fz], [px + s * 16, py - 74, fz], [px + s * 2, py - 96, fz], [px - s * 18, py - 92, fz]], 9.5, 'gietsel', 1.9, { rond: 8 });
      G.voeg(cil(10, 13, 12, 1.5), 'staal', z(px + s * 15, py - 72, fz, H), { tint: 0.88 });
      G.voeg(bol(10.5, 12, 10), 'staal', z(px - s * 18, py - 92, fz), { tint: 0.94 });
    }
    G.voeg(cil(11, 14, 14, 1.5), 'staal', z(px - s * 22, py - 32, pz + 14, H), { tint: 0.94 });
    lijn(G, [[px - s * 22, py - 32, pz + 14], [px - s * 34, py - 52, pz + 20], [px - s * 26, py - 72, pz + 16]], 9.5, 'gietsel', 1.9, { rond: 8 });
    G.voeg(bol(10, 12, 10), 'staal', z(px - s * 26, py - 72, pz + 16), { tint: 0.94 });
    G.klaar((p, n) => 0.74 + 0.26 * kl(n.y * 0.5 + 0.5, 0, 1));
  }

  /* ---- 5. HARMONICABEENTJES + ENORME BOLLE VOETEN ---- */
  for (let idx = 0; idx < 2; idx++) {
    const [, s] = KANT[idx];
    const hx = s * HEUP_X, fx = s * ENKEL_X;
    const D = maakV(delen.dij[idx]), prof = [[0, HEUP_Y + 6]], L = HEUP_Y - ENKEL_Y, ringen = 4;
    for (let i = 0; i <= ringen * 4; i++) {
      const u = i / (ringen * 4), wave = 0.5 - 0.5 * Math.cos(u * ringen * Math.PI * 2);
      prof.push([mix(30, 44, wave) * mix(1.02, 0.92, u), HEUP_Y + 6 - u * (L - 8)]);
    }
    prof.push([0, ENKEL_Y + 14]);
    D.voeg(draai(prof, 30, 0), 'rubber', z(hx, 0, 0), { tint: 1.35, rand: 'geen' });
    D.voeg(draai([[0, ENKEL_Y - 22], [58, ENKEL_Y - 22], [64, ENKEL_Y - 4], [62, ENKEL_Y + 12], [52, ENKEL_Y + 26], [42, ENKEL_Y + 30], [0, ENKEL_Y + 30]], 32, 2), 'staal', z(hx, 0, 0), { tint: 1.04 });
    D.klaar((p, n) => 0.64 + 0.36 * kl(Math.hypot(p.x, p.z) / 44, 0, 1));

    const F = maakV(delen.voet[idx]), vm = z(fx, 0, 12);
    const kap = new THREE.SphereGeometry(112, 40, 16, 0, Math.PI * 2, 0, H);
    kap.scale(1.0, 106 / 112, 1.08);
    F.voeg(kap, 'gietsel', zet(vm, 0, 42, 0), { tint: 2.25, rand: 'geen' });
    F.voeg(draai([[0, 6], [108, 6], [118, 12], [120, 18], [118, 40], [112, 48], [102, 50], [0, 50]], 56, 3), 'staal', vm, { tint: 1.04 });
    F.voeg(cil(110, 10, 44, 2), 'rubber', zet(vm, 0, 4, 0), { tint: 0.85 });
    F.voeg(cil(48, 16, 28, 3), 'donker', z(fx, ENKEL_Y - 4, 4), { tint: 0.9 });
    for (const a of [s * 0.52, -s * 0.62, Math.PI + s * 0.25]) {
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const e = 0.04 + j / 10 * 1.32;
        pts.push([fx + Math.sin(a) * Math.cos(e) * 113, 42 + Math.sin(e) * 107, 12 + Math.cos(a) * Math.cos(e) * 121]);
      }
      lijn(F, pts, 3.4, 'donker', 0.9, { rond: 6 });
    }
    for (let i = 0; i < 6; i++) {
      const a = -0.95 + i * 0.38, e = 0.15;
      F.voeg(bol(5.0, 10, 8), 'staal', z(fx + Math.sin(a) * Math.cos(e) * 112, 42 + Math.sin(e) * 106, 12 + Math.cos(a) * Math.cos(e) * 120), { tint: 1.08 });
    }
    F.klaar((p, n) => {
      let ao = 0.74 + 0.26 * kl(n.y * 0.5 + 0.5, 0, 1);
      if (p.y < -ENKEL_Y + 22) ao *= 0.68;
      return ao;
    });
  }

  return delen;
}

/* ---------- karakter & beweging ---------- */
const st = (n, o = {}) => ({ ...STEMMING[n], ...o, mini: 0 });
const OOG = {
  gewoon: st('rustig', { boven: 0.96, onder: -0.96, hoek: 0.0, pupil: 1.34, maat: 1.12 }),
  blij:   st('blij', { boven: 0.96, onder: -0.92, boog: 0.14, pupil: 1.4, maat: 1.12 }),
  schrik: st('verrast', { boven: 1.05, onder: -1.05, pupil: 0.92, maat: 1.12 }),
  suf:    st('moe', { boven: 0.14, licht: 0.84, maat: 1.08 }),
  vraag:  st('nieuwsgierig', { boven: 1.0, onder: -0.96, hoek: -0.08, pupil: 1.38, maat: 1.12 }),
  stoer:  st('rustig', { boven: 0.82, onder: -0.94, hoek: 0.10, pupil: 1.32, maat: 1.12 }),
};

// Armstanden: [vooruit, opzij, elleboogX, elleboogZ]
const ARM = {
  hang:  [0.06, 0.14, 0.22, 0.0],
  zwaai: [0.35, 0.95, 0.45, 0.92],  // vrolijke opgestoken C-hand (referentie 1!)
  heup:  [-0.14, 0.58, 0.42, -1.32], // stoer handje in de zij (referentie 2!)
  juich: [0.38, 2.35, 0.28, 0.15],
  duw:   [1.35, 0.18, 0.25, 0.0],
  tik:   [1.25, 0.22, 0.55, 0.1],
  schrik:[0.62, 1.65, 0.85, 0.35],
  lui:   [0.02, 0.10, 0.12, 0.0],
  stuur: [1.14, 0.24, 0.52, -0.32],
};

const v1 = new V3(), v2 = new V3(), v3 = new V3();

export class Broertje {
  constructor(R) {
    this.R = R; this.r = kans(4049); this.t = 0;
    this.delen = bouwBroertje(R.mat, R.wortel, R.botten);
    this.b = R.botten;
    this.oog = R.ogen.broer;
    this.p = new V3(-13, 0, 5.8); this.psi = 0.8; this.wilPsi = 0.8; this.v = 0;
    this.doel = new V3(-6.2, 0, 6.2); this.pad = []; this.snel = 1.95;
    this.ph = 0; this.stapt = false; this.lucht = 0; this.vy = 0;
    this.hand = null; this.oud = []; this.broerT = 3.5; this.inAuto = false; this.klim = 0;
    this.lp = V(); this.lr = V(); this.hop = V();
    this.hy = V(); this.hp = V(); this.hr = V();
    this.antX = V(); this.antZ = V();
    this.kijk = new V3(0, 4, 24);
    this.arm = KANT.map(([, s]) => ({ s, h: [V(0.06), V(0.14), V(0.22), V(0)] }));
    this.voet = KANT.map(([, s]) => ({ s, p: this.basis(s, new V3()), van: new V3(), hef: 0, tip: 0 }));
    this.doen = { naam: 'opkomst', t: 0, duur: 18, s: 1, f: 0 };

    this.vlek = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8 * K, 4.1 * K),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { uK: { value: 0.56 } },
        vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'varying vec2 v; uniform float uK; void main(){ float a = max(0.0, 1.0 - length(v)); gl_FragColor = vec4(0.0, 0.0, 0.0, pow(a, 1.65) * uK); }',
      })
    );
    this.vlek.rotation.x = -H; this.vlek.renderOrder = 1; R.wortel.add(this.vlek);
    this.schrijfBotten(0.016, { L: 'hang', E: 'hang', armW: 0, tipL: 0, tipR: 0 });
  }

  basis(s, uit) {
    const c = Math.cos(this.psi), q = Math.sin(this.psi), x = s * ENKEL_X * S;
    return uit.set(this.p.x + c * x, VLOER, this.p.z - q * x);
  }
  hoofd(uit = new V3()) { return this.b.bHoofd.localToWorld(uit.set(0, (KOP_MID - NEK_Y) * S, 0)); }
  get bezig() { return ['hand', 'plof', 'rijAuto', 'klimRepareer'].includes(this.doen.naam) || !!this.hand; }
  naarOog() { return Math.atan2(this.R.oog.x - this.p.x, this.R.oog.z - this.p.z); }
  hoekNaar(q) { return ((q - this.psi + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; }
  spring(v) { if (this.lucht <= 0) { this.vy = v * K; this.antZ.v -= v * 1.8; } }

  ga(x, zPos) {
    const Q = this.R.ruimte;
    zPos = kl(zPos, -2.5, Math.min(8.6, Q.voor));
    x = Q.klem(x, zPos, 1.4);
    this.pad = [new V3(x, 0, zPos)];
    this.doel = this.pad.shift();
  }

  begin(naam, o = {}) {
    const r = this.r;
    const d = (this.doen = { naam, t: 0, duur: 4.5, f: 0, s: r() < 0.5 ? -1 : 1, ...o });
    this.doel = null; this.pad = []; this.snel = 1.95;
    this.oud = [naam, ...this.oud].slice(0, 4);
    const vast = { rijAuto: 999, klimRepareer: 40, zwaai: 5.2, stoer: 5.6, hup: 3.6, veer: 4.4, kijkOp: 4.8, dut: 7.4, dans: 4.6, hand: 999, plof: 2.2, duwBroer: 2.5, geduwd: 2.6, tikBroer: 3.1, wachtBroer: 3.0, botsBroer: 2.6 }[naam];
    if (vast) d.duur = vast;
    if (naam !== 'rijAuto' && this.inAuto) { this.inAuto = false; const it = this.R.voertuigen?.info('kart'); if (it) it.bezet = false; }
    if (naam !== 'klimRepareer') this.klim = 0;
    if (naam === 'rijAuto') {
      d.o = 'loopNaar'; d.ot = 0; d.rondes = 2 + Math.floor(r() * 2); this.snel = 2.6;
      const kt = this.R.voertuigen?.kart;
      if (kt) { this.R.omgeving?.zetDeur('02', 1); this.ga(kt.p.x - 1.3, kt.p.z); }
    }
    if (naam === 'klimRepareer') {
      d.o = 'heen'; d.ot = 0; d.s = 1; // klimt op het rechterbeen (tegenover Draadje)
      const bn = this.R.been[1]; this.ga(bn.voet.x, bn.voet.z + 2.8);
    }
    if (naam === 'waggel') {
      d.duur = 9.5;
      const Q = this.R.ruimte, b = Q.loop(6);
      let x, zp;
      for (let k = 0; k < 8; k++) {
        x = (r() - 0.5) * 2 * b;
        zp = 4.0 + r() * Math.min(3.8, Q.voor - 4.2);
        if (Math.hypot(x - this.p.x, zp - this.p.z) > 2.8) break;
      }
      this.ga(x, zp);
    }
    if (naam === 'volgBroer') {
      d.duur = 10; this.snel = 2.35;
      const D = this.R.draadje;
      if (D) {
        const a = Math.atan2(this.p.x - D.p.x, this.p.z - D.p.z);
        this.ga(D.p.x + Math.sin(a) * 2.55, Math.max(3.8, D.p.z + Math.cos(a) * 2.55));
      }
    }
    return d;
  }

  kies() {
    const D = this.R.draadje, r = this.r;
    const l = [
      ['waggel', 2.0], ['rijAuto', 3.6], ['klimRepareer', 2.6], ['volgBroer', D ? 2.0 : 0], ['zwaai', 1.4], ['stoer', 1.4],
      ['hup', 1.2], ['veer', 1.2], ['kijkOp', 1.4], ['dans', 1.0], ['dut', 0.6],
    ].filter(([n]) => !this.oud.includes(n));
    let s = l.reduce((q, x) => q + x[1], 0) * r();
    for (const [n, w] of l) if ((s -= w) <= 0) return n;
    return 'stoer';
  }

  aandacht(uit) {
    const n = this.doen.naam;
    if (this.hand || ['hup', 'veer', 'opkomst', 'plof', 'duwBroer', 'geduwd', 'tikBroer', 'botsBroer', 'rijAuto', 'klimRepareer'].includes(n)) return this.hoofd(uit);
    return null;
  }

  opBeeld(x, y, camera) {
    this.hoofd(v1);
    const d = v1.distanceTo(camera.position);
    v1.project(camera);
    const r = 2.0 / (Math.tan(camera.fov * Math.PI / 360) * d);
    return [Math.hypot((v1.x - x) * camera.aspect, v1.y - y), r];
  }

  tik() {
    if (this.bezig) return;
    const k = this.r();
    if (k < 0.35) { this.begin('hup'); this.spring(6.4); }
    else if (k < 0.7) { this.begin('zwaai'); this.spring(4.2); this.antX.v += 16; }
    else { this.begin('stoer'); this.antZ.v -= 14; }
  }
  pak() { this.begin('hand'); this.hand = this.hoofd(); this.antZ.v += 18; }
  laat() { this.hand = null; this.begin('plof'); }

  stofwolk() {
    const l = this.R.maat?.lijf; if (!l) return;
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      l.stofje(v1.set(this.p.x + Math.cos(a) * 1.1 * K, VLOER + 0.15, this.p.z + Math.sin(a) * 0.9 * K), v2.set(Math.cos(a), 0.3, Math.sin(a)), 0.75);
    }
  }

  stap(dt) {
    if (!this.t) this.p.x = -kl(this.R.ruimte.x(5.8) + 2, 10, 16);
    const D = Math.min(dt, 0.034), R = this.R, r = this.r, d = this.doen, t = (d.t += dt);
    this.t += dt;
    const Z = { L: 'hang', E: 'hang', armW: 0, leunP: 0, leunR: 0, kopR: 0, kopP: 0, kijkV: null, blik: null, oog: 'gewoon', tipL: 0, tipR: 0 };
    const broer = R.draadje, grote = () => R.botten.hoofd.getWorldPosition(v2);

    this.broerT = Math.max(0, this.broerT - dt);
    if (R.maat?.klus?.kapot && !this.bezig && d.naam !== 'opkomst' && d.naam !== 'klimRepareer' && r() < dt * 0.45) {
      this.begin('klimRepareer');
    }
    if (broer && !this.bezig && !broer.bezig && d.naam !== 'opkomst') {
      if (broer.doen.naam === 'val' && d.naam !== 'volgBroer') this.begin('volgBroer', { zorg: 1 });
      if (broer.doen.naam === 'dans' && d.naam === 'stoer' && t > 1.5) this.begin('dans');
      const bezigSet = ['opkomst', 'klim', 'been', 'val', 'duwBroer', 'geduwd', 'tikBroer', 'wachtBroer', 'botsBroer'];
      const dist = Math.hypot(this.p.x - broer.p.x, this.p.z - broer.p.z);
      if (this.broerT <= 0 && dist < 2.65 && (this.v > 0.35 || broer.v > 0.35) && !bezigSet.includes(d.naam) && !bezigSet.includes(broer.doen.naam)) {
        this.ontmoetBroer(broer);
      }
    }

    switch (d.naam) {
      case 'opkomst':
        Z.kijkV = t % 3.2 < 2 ? R.oog : (broer ? broer.hoofd(v2) : grote());
        Z.oog = 'vraag';
        if (!this.doel) this.begin('zwaai');
        break;
      case 'waggel':
        Z.blik = [Math.sin(t * 1.2) * 0.45, 0.05]; Z.oog = 'blij';
        if (!this.doel) d.duur = 0;
        break;
      case 'volgBroer': {
        if (!broer) { d.duur = 0; break; }
        const h = broer.hoofd(v3); Z.kijkV = h;
        const afst = Math.hypot(broer.p.x - this.p.x, broer.p.z - this.p.z);
        if (this.doel && afst > 2.8 && t < 6) { Z.oog = d.zorg ? 'schrik' : 'blij'; break; }
        this.doel = null;
        this.wilPsi = Math.atan2(broer.p.x - this.p.x, broer.p.z - this.p.z);
        if (d.zorg) {
          Z.oog = t < 2.2 ? 'schrik' : 'blij'; Z.leunP = 0.18; Z.L = Z.E = 'zwaai'; Z.armW = 0.35 * Math.sin(t * 12);
          if (r() < dt * 1.5) this.spring(4.2);
        } else {
          Z.oog = 'blij'; Z.kopR = 0.2 * Math.sin(t * 1.4);
          if (broer.doen.naam === 'zwaai') { Z.L = 'zwaai'; Z.armW = 0.35 * Math.sin(t * 12); }
          else if (broer.doen.naam === 'dans') { Z.L = Z.E = 'juich'; Z.leunR = 0.2 * Math.sin(t * 7); }
          else { Z.E = 'heup'; Z.tipR = 0.18; }
        }
        break;
      }
      // Referentie-pose 1: kopje iets schuin naar rechts, linkerhandje omhoog zwaaiend, rechtervoetje gekanteld
      case 'zwaai':
        this.wilPsi = this.naarOog() - 0.16; Z.kijkV = R.oog; Z.oog = 'blij';
        Z.L = 'zwaai'; Z.E = 'hang'; Z.armW = 0.26 * Math.sin(t * 9);
        Z.kopR = -0.18; Z.leunR = -0.06; Z.tipR = 0.18;
        if (!d.f && t > 0.3) { d.f = 1; this.antX.v -= 11; }
        break;
      // Referentie-pose 2: stoer rechterhandje in de zij, kopje licht gekanteld, rechtervoetje gekanteld
      case 'stoer':
        this.wilPsi = this.naarOog() - 0.14; Z.kijkV = R.oog; Z.oog = t < 2.6 ? 'stoer' : 'vraag';
        Z.L = 'hang'; Z.E = 'heup';
        Z.kopR = 0.10; Z.leunR = 0.04; Z.tipR = 0.20;
        break;
      case 'hup':
        this.wilPsi = this.naarOog(); Z.kijkV = R.oog; Z.oog = 'blij'; Z.L = Z.E = 'juich'; Z.armW = 0.25 * Math.sin(t * 15);
        if (this.lucht <= 0 && d.f < 3 && t > d.f * 0.95) { d.f++; this.spring(5.8 + (d.f === 2 ? 1.2 : 0)); }
        break;
      case 'veer':
        this.wilPsi = this.naarOog(); Z.oog = t < 1.4 ? 'vraag' : 'blij';
        if (t < 1.3) { Z.kopR = 0.42 * Math.sin(t * 16); this.antX.v += Math.cos(t * 16) * dt * 85; }
        else { Z.blik = [0.15 * Math.sin(t * 7), -0.65]; }
        break;
      case 'kijkOp': {
        const m = R.maat, doelK = m?.fase === 'vrij' ? m.p : grote();
        this.wilPsi = Math.atan2(doelK.x - this.p.x, doelK.z - this.p.z);
        Z.kijkV = doelK; Z.oog = 'vraag'; Z.kopP = -0.28; Z.leunP = -0.08;
        if (m?.fase === 'vrij') { Z.L = Z.E = 'juich'; if (r() < dt * 1.4) this.spring(4.6); }
        break;
      }
      case 'dans':
        this.wilPsi = this.naarOog(); Z.kijkV = R.oog; Z.oog = 'blij';
        Z.leunR = 0.22 * Math.sin(t * 7.5); Z.kopR = -0.26 * Math.sin(t * 7.5);
        Z.L = Math.sin(t * 3.75) > 0 ? 'juich' : 'heup'; Z.E = Math.sin(t * 3.75) > 0 ? 'zwaai' : 'juich';
        Z.armW = 0.35 * Math.sin(t * 15);
        if (r() < dt * 2.5) this.spring(4.0);
        break;
      case 'dut': {
        Z.oog = 'suf'; const u = kl(t / 4.8, 0, 1);
        Z.leunP = 0.28 * u * u; Z.kopP = 0.36 * u; Z.L = Z.E = 'lui';
        if (t > 5.4) {
          if (!d.f) { d.f = 1; this.spring(4.8); this.antZ.v -= 18; }
          Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; Z.leunP = -0.08;
          if (t > 6.3) d.duur = 0;
        }
        break;
      }
      case 'hand':
        Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; Z.armW = 0.45 * Math.sin(t * 17);
        break;
      case 'duwBroer': { // geeft Draadje een brutaal duwtje om aan de kant te gaan
        if (!broer) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(broer.p.x - this.p.x, broer.p.z - this.p.z); Z.kijkV = broer.hoofd(v3);
        Z.oog = t < 1.3 ? 'stoer' : 'blij';
        if (t < 0.45) { Z.leunP = -0.14; Z.L = Z.E = 'heup'; }
        else if (t < 1.05) { Z.leunP = 0.28; Z.L = Z.E = 'stuur'; if (!d.f) { d.f = 1; this.lp.v += 5; this.antZ.v += 14; } }
        else { Z.L = 'zwaai'; Z.E = 'heup'; Z.armW = 0.24 * Math.sin(t * 10); }
        break;
      }
      case 'geduwd': { // krijgt een duwtje van Draadje, stuitert opzij en kijkt beledigd
        if (!broer) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(broer.p.x - this.p.x, broer.p.z - this.p.z); Z.kijkV = broer.hoofd(v3);
        if (t < 0.45) { Z.oog = 'vraag'; }
        else if (t < 1.25) {
          if (!d.f) { d.f = 1; this.spring(4.2); this.lp.v -= 5.5; this.lr.v += d.s * 6; this.antX.v += 22; }
          const a = d.hoek ?? Math.atan2(this.p.x - broer.p.x, this.p.z - broer.p.z);
          this.p.x += Math.sin(a) * dt * 2.5 * Math.max(0, 1 - (t - 0.45) / 0.75);
          this.p.z += Math.cos(a) * dt * 2.5 * Math.max(0, 1 - (t - 0.45) / 0.75);
          Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; Z.leunP = -0.22;
        } else { Z.oog = 'stoer'; Z.E = 'heup'; Z.kopR = 0.22 * Math.sin(t * 5); Z.tipR = 0.18; }
        break;
      }
      case 'tikBroer': { // tikt Draadje vrolijk aan of schrikt en zwaait terug
        if (!broer) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(broer.p.x - this.p.x, broer.p.z - this.p.z); Z.kijkV = broer.hoofd(v3);
        if (d.ontvangen) {
          if (t < 0.5) { Z.oog = 'vraag'; }
          else if (t < 1.15) { if (!d.f) { d.f = 1; this.spring(4.8); this.antZ.v -= 18; } Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; }
          else { Z.oog = 'blij'; Z.L = 'zwaai'; Z.armW = 0.36 * Math.sin(t * 12); Z.kopR = -0.18; }
        } else {
          if (t < 0.85) { Z.oog = 'blij'; Z.E = 'tik'; Z.armW = 0.4 * Math.sin(t * 14); Z.leunP = 0.18; }
          else { Z.oog = 'blij'; Z.L = 'zwaai'; Z.E = 'heup'; Z.armW = 0.32 * Math.sin(t * 12); }
        }
        break;
      }
      case 'wachtBroer': { // stopt netjes met hand in de zij en laat Draadje passeren
        if (!broer) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(broer.p.x - this.p.x, broer.p.z - this.p.z); Z.kijkV = broer.hoofd(v3);
        Z.oog = t > 1.3 ? 'stoer' : 'vraag'; Z.E = 'heup'; Z.L = 'hang'; Z.kopR = 0.16; Z.tipR = 0.18 + 0.08 * Math.sin(t * 9);
        if (t > 1.0 && Math.hypot(this.p.x - broer.p.x, this.p.z - broer.p.z) > 3.0) d.duur = 0;
        break;
      }
      case 'botsBroer': { // kop-op-kop botsing: allebei schrikken, veer stuitert, daarna lachen
        if (!broer) { d.duur = 0; break; }
        this.wilPsi = Math.atan2(broer.p.x - this.p.x, broer.p.z - this.p.z); Z.kijkV = broer.hoofd(v3);
        if (t < 1.0) {
          if (!d.f) { d.f = 1; this.spring(4.0); this.antX.v += 26; this.antZ.v -= 16; }
          const a = d.hoek ?? Math.atan2(this.p.x - broer.p.x, this.p.z - broer.p.z);
          this.p.x += Math.sin(a) * dt * 1.8 * (1 - t); this.p.z += Math.cos(a) * dt * 1.8 * (1 - t);
          Z.oog = 'schrik'; Z.L = Z.E = 'schrik'; Z.leunP = -0.2;
        } else { Z.oog = 'blij'; Z.L = 'zwaai'; Z.armW = 0.34 * Math.sin(t * 12); Z.kopR = -0.18; }
        break;
      }
      case 'rijAuto': this.rijAutoStap(d, dt, Z); break;
      case 'klimRepareer': this.klimStap(d, dt, Z, grote); break;
      case 'plof':
        Z.oog = t < 0.7 ? 'schrik' : 'blij'; Z.L = Z.E = t < 0.7 ? 'schrik' : 'zwaai';
        if (this.lucht <= 0 && !d.f) { d.f = 1; this.stofwolk(); this.hop.v -= 4.5; this.antZ.v += 16; }
        if (t > 1.6) this.begin('stoer');
        break;
    }

    if (d === this.doen && t > d.duur) this.begin(this.kies());
    this.beweeg(D, R, Z);
    this.kopstand(D, Z);
    this.schrijfBotten(D, Z);

  }

  rijAutoStap(d, dt, Z) {
    const R = this.R, V = R.voertuigen, it = V?.info('kart'); if (!it) { d.duur = 0; return; }
    const kt = it.auto, om = R.omgeving, box = om.box['02'];
    d.ot = (d.ot ?? 0) + dt;
    if (d.o === 'loopNaar') {
      om.zetDeur('02', 1);
      const dist = Math.hypot(kt.p.x - 1.2 - this.p.x, kt.p.z - this.p.z);
      Z.kijkV = v2.set(kt.p.x, VLOER + 1.0, kt.p.z);
      if (dist < 1.35 || d.ot > 9) { d.o = 'instap'; d.ot = 0; this.doel = null; it.bezet = true; this.inAuto = true; }
      return;
    }
    if (d.o === 'instap') {
      it.bezet = true; this.inAuto = true; kt.lichtAan = 1; Z.L = Z.E = 'stuur';
      if (d.ot > 0.9) { d.o = 'rijUit'; d.ot = 0; }
      return;
    }
    if (d.o === 'rijUit') {
      it.bezet = true; this.inAuto = true; om.zetDeur('02', 1); kt.lichtAan = 1; Z.L = Z.E = 'stuur'; Z.kijkV = R.oog;
      if (V.rijNaar(kt, box.x - 0.8, box.zBuiten + 2.4, 5.2, false, dt) || d.ot > 5) { d.o = 'rondrit'; d.ot = 0; d.wp = null; }
      return;
    }
    if (d.o === 'rondrit') {
      it.bezet = true; this.inAuto = true; kt.lichtAan = 1; Z.L = Z.E = 'stuur'; Z.kopR = -kt.stuur * 0.55;
      if (!d.wp) {
        const pts = [[-9.2, 6.2], [4.2, 7.0], [-5.2, 1.8], [7.8, 5.5], [-11.5, 3.2]];
        const k = pts[Math.floor(this.r() * pts.length)];
        d.wp = new V3(k[0], 0, k[1]);
      }
      Z.kijkV = v2.set(d.wp.x, VLOER + 1.2, d.wp.z);
      if (V.rijNaar(kt, d.wp.x, d.wp.z, 6.4, false, dt) || d.ot > 6.5) {
        d.wp = null; d.ot = 0;
        if (--d.rondes <= 0 || d.terug) { d.o = 'naarBox'; d.ot = 0; }
      }
      if (d.terug) { d.o = 'naarBox'; d.ot = 0; }
      return;
    }
    if (d.o === 'naarBox') {
      it.bezet = true; this.inAuto = true; om.zetDeur('02', 1); kt.lichtAan = 1; Z.L = Z.E = 'stuur';
      if (V.rijNaar(kt, box.x, box.zVoor + 3.0, 4.8, false, dt) || d.ot > 8) { d.o = 'parkeer'; d.ot = 0; }
      return;
    }
    if (d.o === 'parkeer') {
      it.bezet = true; this.inAuto = true; om.zetDeur('02', 1); kt.lichtAan = 1; Z.L = Z.E = 'stuur';
      if (V.rijNaar(kt, box.x, box.zBinnen, 3.2, true, dt) || d.ot > 6.5) { d.o = 'uitstap'; d.ot = 0; kt.v = 0; }
      return;
    }
    if (d.o === 'uitstap') {
      kt.lichtAan = 0; kt.v = 0;
      if (d.ot > 0.6) {
        it.bezet = false; this.inAuto = false;
        this.p.set(box.x - 1.5, 0, box.zVoor + 1.8); this.psi = 0; this.wilPsi = 0;
        this.begin('zwaai');
      }
    }
  }

  klimStap(d, dt, Z, grote) {
    const R = this.R, knie = R.botten.scheenR.getWorldPosition(v2), enkel = R.botten.voetR.getWorldPosition(v3);
    d.ot = (d.ot ?? 0) + dt;
    if (d.o === 'heen') {
      Z.kijkV = knie;
      const dist = Math.hypot(enkel.x - this.p.x, enkel.z + 2.5 - this.p.z);
      if (dist < 0.9 || d.ot > 9) { d.o = 'op'; d.ot = 0; this.doel = null; this.v = 0; }
      return;
    }
    this.wilPsi = Math.PI; // gezicht naar het been van de grote robot
    this.p.x += (knie.x - this.p.x) * (1 - Math.exp(-dt * 7));
    this.p.z += (Math.max(enkel.z, knie.z) + 1.38 - this.p.z) * (1 - Math.exp(-dt * 7));
    if (d.o === 'op') {
      this.klim = Math.min(4.6, this.klim + dt * 1.25);
      Z.L = Z.E = 'juich'; Z.armW = 0.45 * Math.sin(this.t * 11); Z.leunR = 0.16 * Math.sin(this.t * 9); Z.kijkV = grote();
      if (this.klim >= 4.5) { d.o = 'werk'; d.ot = 0; }
    } else if (d.o === 'werk') {
      Z.L = 'tik'; Z.E = 'duw'; Z.armW = 0.5 * Math.sin(this.t * 16); Z.kijkV = knie;
      // Helpt mee lassen/repareren met echte vonkjes!
      if (this.r() < dt * 11) {
        const kl = R.maat?.klus;
        if (kl) {
          const sp = new V3(knie.x, knie.y + 0.2, knie.z + 0.9);
          kl.vonk(sp, new V3((this.r() - 0.5) * 0.6, 0.3, 1).normalize(), 0.72);
          kl.licht = Math.max(kl.licht, 0.65); kl.lichtP = sp;
        }
      }
      if (d.ot > 3.6) {
        if (R.maat?.klus?.kapot) { R.maat.klus.kapot = null; R.mood('blij', 3.2); }
        d.o = 'af'; d.ot = 0;
      }
    } else {
      this.klim = Math.max(0, this.klim - dt * 1.6);
      Z.L = Z.E = 'schrik'; Z.leunR = 0.12 * Math.sin(this.t * 10);
      if (this.klim <= 0.15) {
        this.klim = 0; this.lucht = 0.25; this.vy = 2.5; this.p.z += 0.9;
        this.begin('hup');
      }
    }
  }

  ontmoetBroer(broer) {
    this.broerT = 6.5 + this.r() * 5.5;
    const R = this.R, k = this.r();
    const hoekB = Math.atan2(this.p.x - broer.p.x, this.p.z - broer.p.z);
    const hoekD = hoekB + Math.PI;
    const vB = this.v, vD = broer.v, beide = vB > 0.55 && vD > 0.55;
    this.v = 0; broer.v = 0;
    if (beide && k < 0.3) {
      // Kop-op-kop botsing!
      this.begin('botsBroer', { hoek: hoekB });
      broer.begin('wankel', { kant: -1 }); broer.spat(5, 0.8);
      if (R.naam === 'rustig') { R.mood('verrast', 1.6); R.schudt = 2.0; }
    } else if (k < 0.42) {
      // Elkaar een brutaal duwtje geven om aan de kant te gaan
      if (vB >= vD ? this.r() < 0.55 : this.r() < 0.45) {
        this.begin('duwBroer'); broer.begin('geduwd', { hoek: hoekD });
      } else {
        broer.begin('duwBroer'); this.begin('geduwd', { hoek: hoekB });
      }
      if (R.naam === 'rustig') R.mood('nieuwsgierig', 2.4);
    } else if (k < 0.72) {
      // Elkaar speels aantikken en zwaaien
      if (this.r() < 0.5) { this.begin('tikBroer'); broer.begin('tikBroer', { ontvangen: 1 }); }
      else { broer.begin('tikBroer'); this.begin('tikBroer', { ontvangen: 1 }); }
      if (R.naam === 'rustig') R.mood('blij', 2.4);
    } else {
      // Simpelweg even wachten zodat de ander langs kan
      if (vB <= vD) {
        this.begin('wachtBroer');
        broer.ga(broer.p.x + Math.cos(hoekD) * 2.8, broer.p.z - Math.sin(hoekD) * 2.4);
      } else {
        broer.begin('wachtBroer');
        this.ga(this.p.x + Math.cos(hoekB) * 2.8, this.p.z - Math.sin(hoekB) * 2.4);
      }
    }
  }

  beweeg(D, R, Z) {
    const d = this.doen, vrij = !this.bezig || (d.naam === 'rijAuto' && d.o === 'loopNaar') || (d.naam === 'klimRepareer' && d.o === 'heen');
    let wil = 0;
    if (this.doel && vrij) {
      const dx = this.doel.x - this.p.x, dz = this.doel.z - this.p.z, l = Math.hypot(dx, dz);
      if (l < 0.32) this.doel = this.pad.shift() ?? null;
      else { this.wilPsi = Math.atan2(dx, dz) + 0.14 * Math.sin(this.t * 2.4); wil = this.snel * kl(l / 0.9, 0.4, 1); }
    }
    const e = this.hoekNaar(this.wilPsi);
    if (vrij) this.psi += kl(e * 4.0, -4.2, 4.2) * D;
    this.v += (wil * Math.max(0.2, Math.cos(e)) - this.v) * (1 - Math.exp(-D * 5.2));
    if (!vrij) this.v *= Math.exp(-D * 6);
    this.p.x += Math.sin(this.psi) * this.v * D;
    this.p.z += Math.cos(this.psi) * this.v * D;

    if (this.klim <= 0 && !this.inAuto) for (const bn of R.been) {
      const x = this.p.x - bn.voet.x, zp = (this.p.z - (bn.voet.z + 0.8)) * 0.72, l = Math.hypot(x, zp), m = 2.05;
      if (l < m && l > 1e-3) { this.p.x += x / l * (m - l); this.p.z += zp / l * (m - l) / 0.72; }
    }
    const br = R.draadje;
    if (br && !this.hand && !br.hand) {
      const x = this.p.x - br.p.x, zp = this.p.z - br.p.z, l = Math.hypot(x, zp), m = 1.58;
      if (l < m && l > 1e-3) { this.p.x += x / l * (m - l) * 0.55; this.p.z += zp / l * (m - l) * 0.55; }
    }
    if (d.naam !== 'opkomst') {
      const x = R.ruimte.klem(this.p.x, this.p.z, 1.3);
      this.p.x += (x - this.p.x) * (1 - Math.exp(-D * 22));
    }
    this.p.z = kl(this.p.z, -5.5, Math.min(8.6, R.ruimte.voor));

    if (this.hand) {
      const h = this.hand.y - VLOER - KOP_MID * S, sx = this.hand.x - this.p.x, sz = this.hand.z - this.p.z;
      this.vy = kl((h - this.lucht) * 9, -14, 14);
      this.lucht = Math.max(0, this.lucht + this.vy * D);
      this.p.x += sx * (1 - Math.exp(-D * 9)); this.p.z += sz * (1 - Math.exp(-D * 9));
      this.lr.v -= sx * D * 22; this.antX.v -= sx * D * 14;
    } else if (this.lucht > 0 || this.vy > 0) {
      this.vy -= 26 * K * D; this.lucht += this.vy * D;
      if (this.lucht <= 0) {
        this.hop.v -= Math.min(6, Math.abs(this.vy) / K * 0.7);
        this.antZ.v += Math.min(18, Math.abs(this.vy) * 2.2);
        this.lucht = 0; this.vy = 0;
      }
    }

    const vk = Math.abs(this.v) / K, los = this.lucht > 0.08, vv = this.voet, T = 2.1 + vk * 0.7;
    const ver = vv.map(f => f.p.distanceTo(this.basis(f.s, v1)));
    const moet = !los && (vk > 0.2 || Math.max(...ver) > 0.36 * K);
    if (los) this.stapt = false;
    if (moet && !this.stapt) { this.stapt = true; this.ph = Math.floor(this.ph) + 1; vv.forEach(f => f.van.copy(f.p)); }
    let stand = 0;
    if (this.stapt && !los) {
      const oud = Math.floor(this.ph); this.ph += D * T * 1.25; const nu = Math.floor(this.ph);
      if (nu !== oud) {
        vv[oud % 2].p.y = VLOER; vv[oud % 2].hef = 0; vv[nu % 2].van.copy(vv[nu % 2].p);
        this.hop.v -= 1.1 + vk * 0.4; this.antX.v += (nu % 2 ? 1 : -1) * 4.5;
        if (!moet) this.stapt = false;
      }
      if (this.stapt) {
        const i = nu % 2, u = this.ph - nu, f = vv[i], b = this.basis(f.s, v1), q = this.v * 0.36 / T;
        b.x += Math.sin(this.psi) * q; b.z += Math.cos(this.psi) * q;
        const w = glad(u);
        f.p.x = mix(f.van.x, b.x, w); f.p.z = mix(f.van.z, b.z, w);
        f.hef = Math.sin(u * Math.PI) * 0.48 * K * (0.6 + 0.4 * Math.min(1, vk));
        stand = f.s * Math.sin(u * Math.PI);
      }
    } else if (!los) {
      for (const f of vv) { this.basis(f.s, v1); f.p.lerp(v1, 1 - Math.exp(-D * 10)); f.hef *= Math.exp(-D * 12); }
    }

    const kr = R.kalm ? 0.4 : 1;
    veer(this.lr, Z.leunR + stand * 0.24 * kr, 74, 6.8, D);
    veer(this.lp, Z.leunP + vk * 0.05, 65, 6.4, D);
    veer(this.hop, 0, 220, 11.5, D);
    this.hop.x = kl(this.hop.x, -0.32, 0.28);

    const zw = this.stapt ? Math.sin(this.ph * Math.PI) * 0.55 * Math.min(1, vk) : 0;
    this.arm.forEach((a, i) => {
      const nm = i === 0 ? Z.L : Z.E, q = ARM[nm] ?? ARM.hang, rust = nm === 'hang';
      const w = nm === 'zwaai' || nm === 'juich' || nm === 'schrik' ? Z.armW : 0;
      veer(a.h[0], q[0] + (rust ? zw * a.s : 0), 66, 6.8, D);
      veer(a.h[1], q[1] + (rust ? 0.06 * Math.abs(zw) : 0) + w * 0.55, 66, 6.8, D);
      veer(a.h[2], q[2] + (nm === 'zwaai' ? w * 0.3 : 0), 76, 7.2, D);
      veer(a.h[3], q[3] + (nm === 'zwaai' ? w * 0.45 : 0), 66, 7.2, D);
    });
  }

  kopstand(D, Z) {
    let y = Z.blik?.[0] ?? 0, p = Z.blik?.[1] ?? 0;
    if (Z.kijkV) {
      this.kijk.copy(Z.kijkV); this.hoofd(v1);
      const dx = this.kijk.x - v1.x, dy = this.kijk.y - v1.y, dz = this.kijk.z - v1.z;
      y = this.hoekNaar(Math.atan2(dx, dz)); p = -Math.atan2(dy, Math.hypot(dx, dz));
    }
    const prevY = this.hy.x, prevP = this.hp.x, prevR = this.hr.x;
    veer(this.hy, kl(y, -1.15, 1.15), 62, 6.2, D);
    veer(this.hp, kl(p * 0.8 + Z.kopP, -0.48, 0.42) - this.lp.x * 0.45, 62, 6.0, D);
    veer(this.hr, Z.kopR - this.lr.x * 0.65, 58, 5.4, D);
    const dR = (this.hr.x - prevR) / Math.max(D, 1e-3), dP = (this.hp.x - prevP) / Math.max(D, 1e-3), dY = (this.hy.x - prevY) / Math.max(D, 1e-3);
    this.antX.v -= (dR * 0.55 + dY * 0.25) * D * 42;
    this.antZ.v -= dP * 0.55 * D * 42;
    veer(this.antX, 0, 115, 4.6, D); veer(this.antZ, 0, 115, 4.6, D);
    this.antX.x = kl(this.antX.x, -0.55, 0.55); this.antZ.x = kl(this.antZ.x, -0.55, 0.55);
  }

  schrijfBotten(D, Z) {
    const g = this.delen.groep, adem = Math.sin(this.t * 2.1 + 1.2) * 0.015 * (this.R.kalm ? 0.2 : 1);
    const kt = this.inAuto ? this.R.voertuigen?.kart : null;
    if (kt) {
      const zp = kt.zitPlek.getWorldPosition(v3);
      this.p.set(zp.x, 0, zp.z); this.psi = kt.psi; this.wilPsi = kt.psi;
      g.position.set(zp.x, zp.y - 0.42, zp.z);
    } else {
      g.position.set(this.p.x, VLOER + this.lucht + this.klim, this.p.z);
    }
    g.rotation.set(0, this.psi, 0);

    const romp = this.delen.romp;
    const sq = kl(1 + this.hop.x * 0.35, 0.86, 1.12), invSq = 1 / Math.sqrt(sq);
    romp.position.set(0, HEUP_Y * S + (kt ? -0.10 : this.hop.x * 0.16 + adem), 0);
    romp.scale.set(invSq, sq, invSq);
    const tw = this.stapt ? Math.sin(this.ph * Math.PI) * 0.09 * Math.min(1, Math.abs(this.v) / K) : 0;
    romp.rotation.set(kt ? -0.12 : this.lp.x, kt ? 0 : tw, kt ? -kt.stuur * 0.2 : this.lr.x);

    this.delen.hoofd.rotation.set(this.hp.x + adem * 1.4, this.hy.x, this.hr.x, 'YXZ');
    this.delen.ant.rotation.set(this.antZ.x, 0, this.antX.x);

    this.arm.forEach((a, i) => {
      const s = a.s;
      const stuurDraai = kt ? s * kt.stuur * 0.28 : 0;
      this.delen.arm[i].rotation.set(-a.h[0].x + stuurDraai, 0, s * a.h[1].x, 'ZYX');
      this.delen.onder[i].rotation.set(-a.h[2].x, 0, s * a.h[3].x, 'ZYX');
      this.delen.hand[i].rotation.set(0.1 * Math.sin(this.t * 2.5 + i), 0, 0);
    });

    const tips = [Z.tipL ?? 0, Z.tipR ?? 0];
    this.voet.forEach((f, i) => {
      const s = f.s, voet = this.delen.voet[i], dij = this.delen.dij[i];
      f.tip += (tips[i] - f.tip) * (1 - Math.exp(-D * 8));
      if (kt) {
        // Beentjes en bolvoetjes netjes links/rechts langs de witte M-neuskap op de race-pedalen (geen clipping!)
        voet.scale.setScalar(0.76);
        voet.position.set(s * 0.44, ENKEL_Y * S - 0.08, 0.56);
        voet.rotation.set(-0.98, s * 0.14, 0);
        dij.scale.set(1, 1.05, 1);
        dij.rotation.set(-1.15, 0, -s * 0.18);
      } else if (this.lucht > 0.05) {
        voet.scale.setScalar(1);
        const bungel = Math.sin(this.t * 14 + i * Math.PI) * 0.22;
        voet.position.set(s * ENKEL_X * S, ENKEL_Y * S - 0.04, 0);
        voet.rotation.set(0.25 + bungel, 0, -s * 0.12);
        dij.scale.set(1, 1, 1); dij.rotation.set(0.18 + bungel * 0.6, 0, 0);
      } else {
        voet.scale.setScalar(1);
        g.updateMatrixWorld(true);
        v1.set(f.p.x, VLOER + f.hef, f.p.z);
        g.worldToLocal(v1);
        voet.position.set(v1.x, ENKEL_Y * S + f.hef + f.tip * 0.14, v1.z);
        voet.rotation.set(-f.hef * 0.9 - f.tip * 0.25, 0, s * f.tip * 0.72);
        const hx = s * HEUP_X * S, hy = HEUP_Y * S;
        const dx = voet.position.x - hx, dy = voet.position.y - hy, dz = voet.position.z;
        const dist = Math.hypot(dx, dy, dz), rustL = (HEUP_Y - ENKEL_Y) * S;
        dij.scale.set(1, kl(dist / rustL, 0.86, 1.24), 1);
        dij.rotation.set(kl(-Math.atan2(dz, Math.max(0.1, -dy)), -0.5, 0.5), 0, kl(Math.atan2(dx, Math.max(0.1, -dy)), -0.35, 0.35));
      }
    });

    this.vlek.position.set(this.p.x, VLOER + 0.014, this.p.z + 0.04);
    const sc = Math.max(0.45, 1 - this.lucht * 0.08);
    this.vlek.scale.setScalar(sc);
    this.vlek.material.uniforms.uK.value = kt ? 0 : 0.56 * sc * sc;
  }

  oogStap(dt, naam, kijkV) {
    const o = this.oog; if (!o) return;
    o.doel = OOG[naam] ?? OOG.gewoon;
    if ((this.knipT = (this.knipT ?? 2.4) - dt) < 0) { o.knip = 0.16; this.knipT = 1.9 + this.r() * 3.8; }
    let dx = 0, dy = 0, dz = 10;
    if (kijkV) {
      this.b.bHoofd.updateMatrixWorld(true);
      this.b.bHoofd.worldToLocal(v1.copy(kijkV));
      dx = v1.x; dy = v1.y - (KOP_MID - NEK_Y) * S; dz = Math.max(1.2, v1.z);
    } else if (this.doen.naam === 'stoer') { dx = 3.2; dy = 0.6; dz = 5; }
    this.R.ogen.een(o, dt, dx, dy, dz, this.R);
  }
}
