// Benen: bouw. Staan en lopen volgen in stap 7.
import * as THREE from 'three';
import { W, stuk, zuiger, naar, zet, doos, draai, cil, buis, moer, plaat, rondVak, veelhoek, slang, kans } from './vorm.js';
import { LIJF } from './figuur.js';

const H = Math.PI / 2;
export function benen(v) { been(v, 'L', -1); been(v, 'R', 1); }

function been(v, n, s) {
  const [D, S, V, h] = ['dij' + n, 'scheen' + n, 'voet' + n, 'heup'].map(q => v.lijf.deel(q)), d = LIJF.dik, r = kans(s > 0 ? 91 : 92);
  const q = ([x, y, z]) => W(561 + s * x, y, z), a = q(LIJF.heup), k = q(LIJF.knie), e = q(LIJF.enkel), as = beenRust(s).as;
  const lk = (x, y, z, M) => new THREE.Vector3(x, y, z).applyMatrix4(M);
  let [m, L] = stuk(a, k, d, as); const Y = -L;
  // heup
  h.voeg(doos(70, 130, 170, 16, 3), 'gietsel', zet(m, -s * 74, 30, 0), { tint: 1.8 }); h.voeg(cil(84, 40, 44, 3), 'donker', zet(m, -s * 40, 0, 0, 0, 0, H), { tint: 0.8 });
  D.voeg(new THREE.SphereGeometry(72, 34, 22), 'donker', m, { rand: 'geen' });
  D.voeg(draai([[0, 0], [82, 0], [86, 5], [86, 24], [76, 33], [50, 35], [48, 28], [0, 28]], 48, 2.6), 'staal', zet(m, s * 48, 0, 0, 0, 0, -s * H), { tint: 0.95 }); D.voeg(moer(26, 18), 'chroom', zet(m, s * 82, 0, 0, 0, 0, H), { tint: 0.7 });
  for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; D.voeg(cil(9, 10, 14, 1.4), 'chroom', zet(m, s * 84, Math.cos(t) * 63, Math.sin(t) * 63, 0, 0, H), { tint: 0.7 }); }
  // dij: buitenframe, kern, pantser
  const l1 = L - 150;
  for (const x of [-1, 1]) D.voeg(plaat(veelhoek([[-74, l1 / 2], [74, l1 / 2], [54, -l1 / 2], [-54, -l1 / 2]].reverse(), 12), 13, 3.4, [0, 1, 2].map(i => rondVak(44, l1 / 3 - 40, 20, 0, l1 / 2 - 20 - (i + 0.5) * (l1 - 40) / 3, THREE.Path))), 'staal', zet(m, x * 62, Y / 2 + 4, 0, 0, x * H, 0), { tint: 0.82 });
  D.voeg(cil(40, L - 110, 28), 'donker', zet(m, 0, Y / 2, 0), { tint: 0.55 }); for (const y of [-104, Y * 0.5, Y + 96]) D.voeg(doos(112, 30, 100, 6), 'gietsel', zet(m, 0, y, 0), { tint: 2 });
  const p = zet(m, 0, Y * 0.42, 92, 0.03);
  D.voeg(plaat(veelhoek([[-50, 150], [50, 150], [64, 110], [58, -110], [34, -160], [-34, -160], [-58, -110], [-64, 110]].reverse(), 10), 13, 3.4, Array.from({ length: 6 }, (_, i) => rondVak(70, 8, 4, 0, 60 - i * 19, THREE.Path))), 'staal', p, { tint: 0.95 }); D.voeg(doos(96, 270, 30, 6), 'gietsel', zet(p, 0, 0, -28), { tint: 1 }); D.voeg(plaat(rondVak(86, 130, 4), 1.5, 0), 'zwart', zet(p, 0, 12, -11.4));
  for (const [x, y] of [[-46, 126], [46, 126], [-44, -118], [44, -118]]) D.punt('schroef', p, x, y, 0, 1);
  const g = zet(m, s * 88, Y * 0.5, -6, 0, s * H, 0); D.voeg(doos(104, 190, 40, 8), 'lak', zet(g, 0, 0, -10), { tint: 1 });
  for (let i = 0; i < 8; i++) D.voeg(doos(88, 8, 22, 2.4), 'donker', zet(g, 0, 72 - i * 20.5, 16), { tint: 0.7 }); for (const [x, y] of [[-42, 86], [42, 86], [-42, -86], [42, -86]]) D.punt('schroef', g, x, y, 10, 0.8);
  let [o, l2] = stuk(k, e, d, as); const Z = -l2;
  zuiger(v, 'dij' + n, 'scheen' + n, lk(0, -84, -92, m), lk(0, -84, -74, o), 20 * d, 0.66);
  for (const [x, z, R] of [[-34, 74, 12], [-40, -66, 12], [30, -72, 11], [38, 70, 10]]) D.voeg(slang([lk(x * 0.8, -70, z, m), lk(x * 1.5, -170, z * 1.22, m), lk(x * 1.3, Y * 0.5, z * 1.05, m), lk(x * 1.4, Y + 130, z * 1.1, m), lk(x * 0.9, Y + 30, z * 0.6, m)], R * d / 100, { rond: 9 }), 'rubber', null, { tint: 1.1 + r() * 1.2 });
  // knie
  D.voeg(cil(60, 104, 40, 3), 'gietsel', zet(o, 0, 0, 0, 0, 0, H), { tint: 2 });
  for (const x of [-1, 1]) {
    S.voeg(draai([[0, 0], [68, 0], [68, 16], [58, 24], [36, 24], [34, 16], [0, 16]], 44, 2.4), 'staal', zet(o, x * 56, 0, 0, 0, 0, -x * H), { tint: 0.95 }); S.voeg(moer(22, 14), 'chroom', zet(o, x * 76, 0, 0, 0, 0, H), { tint: 0.7 });
    S.voeg(plaat(veelhoek([[-52, 8], [52, 8], [58, -150], [-46, -150]].reverse(), 9), 14, 3.4), 'lak', zet(o, x * 62, 0, 0, 0, x * H, 0), { tint: 1.2 });
  }
  const kap = zet(o, 0, 0, 78); S.voeg(plaat(veelhoek([[-36, 66], [36, 66], [54, 30], [50, -46], [26, -78], [-26, -78], [-50, -46], [-54, 30]].reverse(), 12), 18, 6), 'staal', kap); S.voeg(doos(70, 90, 50, 8), 'gietsel', zet(kap, 0, -6, -36), { tint: 1.4 }); S.voeg(plaat(rondVak(56, 40, 6), 5, 2), 'lak', zet(kap, 0, 2, 4), { tint: 1.1 });
  for (const [x, y] of [[-30, 48], [30, 48], [-24, -58], [24, -58]]) S.punt('schroef', kap, x, y, 0, 0.9);
  // scheen: rails, veerpoot, pantser
  S.voeg(doos(118, 40, 110, 9), 'gietsel', zet(o, 0, -140, 0), { tint: 2 }); S.voeg(doos(104, 34, 92, 9), 'gietsel', zet(o, 0, Z + 96, 0), { tint: 2 });
  for (const x of [-1, 1]) S.voeg(cil(17, l2 - 200, 22), 'chroom', zet(o, x * 40, Z / 2 - 10, 10), { tint: 0.75 });
  S.voeg(cil(24, l2 - 200, 24), 'donker', zet(o, 0, Z / 2 - 10, -34), { tint: 0.8 });
  const veerP = []; for (let i = 0; i <= 150; i++) { const t = i / 150; veerP.push(lk(Math.cos(t * 56.5) * 36, -176 + (Z + 330) * t * 1.0 - 0, -34 + Math.sin(t * 56.5) * 36, o)); }
  S.voeg(slang(veerP, 0.055 * d, { rond: 7 }), 'staal', null, { tint: 0.8 }); for (const y of [-168, Z + 146]) S.voeg(cil(46, 12, 30, 2), 'donker', zet(o, 0, y, -34), { tint: 1.2 });
  const sc = zet(o, 0, Z * 0.52, 66, -0.03);
  S.voeg(plaat(veelhoek([[-54, 140], [54, 140], [58, 90], [40, -140], [22, -168], [-22, -168], [-40, -140], [-58, 90]].reverse(), 10), 14, 3.6, [-1, 0, 1].map(i => rondVak(9, 90, 4.5, i * 22, 50, THREE.Path))), 'lak', sc, { tint: 1.5 }); S.voeg(doos(78, 250, 26, 6), 'gietsel', zet(sc, 0, 0, -26), { tint: 1 }); S.voeg(plaat(rondVak(66, 110, 4), 1.5, 0), 'zwart', zet(sc, 0, 50, -11.6));
  for (const [x, y] of [[-42, 118], [42, 118], [-28, -128], [28, -128]]) S.punt('schroef', sc, x, y, 0, 1);
  for (const [x, z, R] of [[s * 58, -20, 11], [s * 62, 16, 9], [-s * 58, -10, 10]]) S.voeg(slang([lk(x * 0.9, -90, z - 20, o), lk(x * 1.25, -190, z * 1.1, o), lk(x * 1.15, Z * 0.55, z, o), lk(x * 1.1, Z + 130, z * 0.9, o), lk(x * 0.7, Z + 40, z * 0.6, o)], R * d / 100, { rond: 9 }), 'rubber', null, { tint: 1.1 + r() * 1.2 });
  // enkel en voet
  const zool = LIJF.zool, ez = LIJF.enkel[2], x0 = 561 + s * LIJF.enkel[0], u = 6 * s, f = (y, z) => { const M = naar(x0, y, z, { yaw: u }); return M.multiply(new THREE.Matrix4().makeScale(d, 1, d)); }, voet = f(zool, ez);
  S.voeg(cil(40, 74, 32, 2.6), 'gietsel', zet(f(LIJF.enkel[1], ez), 0, 0, 0, 0, 0, H), { tint: 2 });
  for (const x of [-1, 1]) { V.voeg(draai([[0, 0], [46, 0], [46, 12], [38, 18], [0, 18]], 36, 2), 'staal', zet(f(LIJF.enkel[1], ez), x * 40, 0, 0, 0, 0, -x * H), { tint: 0.95 }); V.voeg(moer(15, 10), 'chroom', zet(f(LIJF.enkel[1], ez), x * 61, 0, 0, 0, 0, H), { tint: 0.7 }); }
  const hg = zool - LIJF.enkel[1], prof = [[-92, 30], [-96, 74], [-60, hg - 4], [-34, hg + 26], [34, hg + 26], [58, hg - 14], [150, 86], [168, 62], [168, 30]];
  for (const x of [-1, 1]) V.voeg(plaat(veelhoek(prof.map(([z, y]) => [z, y]).reverse(), 8), 16, 4, [rondVak(60, 26, 12, 0, 62, THREE.Path)]), 'staal', zet(voet, x > 0 ? 58 : -42, 0, 0, 0, H, 0).multiply(new THREE.Matrix4().makeScale(-1, 1, -1)), { tint: 0.85 });
  V.voeg(doos(76, 60, 230, 10), 'gietsel', zet(voet, 0, 62, 30), { tint: 1.8 });
  V.voeg(doos(108, 12, 118, 5), 'lak', zet(voet, 0, 104, 96, 0.62), { tint: 1.3 }); for (const x of [-38, 38]) V.punt('schroef', zet(voet, 0, 104, 96, 0.62), x, 6.5, 30, 0.8, 'y');
  // tenen, los deel
  V.voeg(cil(20, 128, 26), 'donker', zet(voet, 0, 44, 176, 0, 0, H), { tint: 1.1 });
  for (const x of [-44, 0, 44]) { V.voeg(doos(38, 40, 104, 8, 3), 'staal', zet(voet, x, 40, 236, 0.1), { tint: 0.9 }); V.voeg(doos(24, 5, 60, 2), 'lak', zet(voet, x, 60, 232, 0.1), { tint: 1.3 }); V.voeg(doos(36, 34, 24, 9, 3), 'rubber', zet(voet, x, 32, 288), { tint: 2 }); }
  V.voeg(doos(140, 28, 280, 10, 3), 'rubber', zet(voet, 0, 16, 36), { tint: 1.8 }); V.voeg(doos(136, 24, 108, 8, 3), 'rubber', zet(voet, 0, 14, 240), { tint: 1.8 });
  for (let i = 0; i < 9; i++) V.voeg(doos(148, 12, 16, 3), 'rubber', zet(voet, 0, 7, -90 + i * 30), { tint: 1.3 });
  V.voeg(doos(100, 54, 44, 8), 'staal', zet(voet, 0, 58, -98), { tint: 0.8 }); for (const x of [-34, 34]) V.punt('schroef', zet(voet, x, 60, -120, 0, Math.PI, 0), 0, 0, 0, 0.9);
  for (const x of [-1, 1]) zuiger(v, 'scheen' + n, 'voet' + n, lk(x * 30, Z + 178, -84, o), lk(x * 30, 60, -88, voet), 9 * d, 0.7);
}

/* ---------- staan ---------- */

export function beenRust(s) {
  const q = ([x, y, z]) => W(561 + s * x, y, z), A = q(LIJF.heup), K = q(LIJF.knie), E = q(LIJF.enkel), u = K.clone().sub(A).normalize(), w = E.clone().sub(K).normalize(), as = new THREE.Vector3().crossVectors(u, w).normalize();
  if (as.x < 0) as.negate(); return { A, K, E, u, w, as, l1: K.distanceTo(A), l2: E.distanceTo(K) };
}
const kader = (u, as) => { const y = u.clone().negate(), x = as.clone().addScaledVector(y, -as.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); };
// Voet staat vast in de wereld, heup en knie lossen het op. Knie wijst naar voren.
const OP_Y = new THREE.Vector3(0, 1, 0), VOOR_Z = new THREE.Vector3(0, 0, 1), X_AS = new THREE.Vector3(1, 0, 0);
export class Been {
  constructor(b, n, s) { const r = (this.r = beenRust(s)); this.b = [b['dij' + n], b['scheen' + n], b['voet' + n]]; this.heup = b.heup; this.q0 = [kader(r.u, r.as).invert(), kader(r.w, r.as).invert()]; this.voet = r.E.clone(); this.rust = r.E.clone(); this.los = r.A.clone().sub(b.heup.userData.rust); this.rek = 0; this.yaw = 0; this.tilt = 0; }
  stap() {
    const r = this.r, A = this.los.clone().applyMatrix4(this.heup.matrixWorld), d = this.voet.clone().sub(A), max = (r.l1 + r.l2) * 0.9995, l = Math.min(max, d.length()); this.rek = d.length() / max; const ri = d.normalize();
    const yq = new THREE.Quaternion().setFromAxisAngle(OP_Y, this.yaw), ras = r.as.clone().applyQuaternion(yq), voor = VOOR_Z.clone().applyQuaternion(yq);
    const c = Math.max(-1, Math.min(1, (r.l1 * r.l1 + l * l - r.l2 * r.l2) / (2 * r.l1 * l))), pool = new THREE.Vector3().crossVectors(ri, ras).negate(); if (pool.dot(voor) < 0) pool.negate(); pool.addScaledVector(ri, -pool.dot(ri)).normalize();
    const K = A.clone().addScaledVector(ri, r.l1 * c).addScaledVector(pool, r.l1 * Math.sqrt(1 - c * c)), as = new THREE.Vector3().crossVectors(pool, ri).normalize(); if (as.dot(ras) < 0) as.negate();
    const ouder = this.heup.getWorldQuaternion(new THREE.Quaternion()), q1 = kader(K.clone().sub(A).normalize(), as).multiply(this.q0[0]), q2 = kader(this.voet.clone().sub(K).normalize(), as).multiply(this.q0[1]);
    const vq = yq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X_AS, this.tilt));
    this.b[0].quaternion.copy(ouder.invert().multiply(q1)); this.b[1].quaternion.copy(q1.clone().invert().multiply(q2)); this.b[2].quaternion.copy(q2.clone().invert().multiply(vq));
  }
}
