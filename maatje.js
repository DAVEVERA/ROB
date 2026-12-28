// Het minirobotje: bouw, houding en karakter. Eigen maten: straal van de bol is 100.
import * as THREE from 'three';
import { MAAT, THUIS, B, pt, kant } from './maat.js';
import { VLOER } from './kader.js';
export { MAAT, THUIS };
import { Klussen, gereiBotten, bouwGerei } from './klus.js';
import { zet, doos, draai, cil, buis, moer, ring, plaat, rondVak, veelhoek, slang, kans, Verzamel } from './vorm.js';
import { STEMMING } from './gebaren.js';

const H = Math.PI / 2, G = Math.PI / 180, V3 = THREE.Vector3;
// Ruimte op de bol: z wijst naar buiten, y omhoog langs het oppervlak.
const op = (a, b, r, draai_ = 0) => { const z = kant(a, b), x = new V3(Math.cos(a * G), 0, -Math.sin(a * G)), y = new V3().crossVectors(z, x); return B.clone().multiply(new THREE.Matrix4().makeBasis(x, y, z).setPosition(kant(a, b, r))).multiply(new THREE.Matrix4().makeRotationZ(draai_ * G)); };
export const POTEN = [-62, 62, 180], GREEP = kant(-70, -29, 108); // plek waar de grijper vastpakt
export const OOG = new V3(-34, 25, 34), UITLAAT = new V3(82, 104, -58);

// Stuk bolschil met dikte. b0 en b1 mogen van a afhangen.
function schil(R, dik, a0, a1, b0, b1, na = 12, nb = 6) {
  const pos = [], nor = [], uv = [], rnd = [], idx = [], f = (x, a) => (typeof x === 'function' ? x(a) : x);
  const vlak = (r, s) => {
    const o = pos.length / 3;
    for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) {
      const a = a0 + (a1 - a0) * i / na, u = j / nb, b = f(b0, a) + (f(b1, a) - f(b0, a)) * u, n = kant(a, b); pos.push(n.x * r, n.y * r, n.z * r); nor.push(n.x * s, n.y * s, n.z * s); uv.push(a * G * R / 100, b * G * R / 100); rnd.push(s > 0 && (i === 0 || j === 0 || i === na || j === nb) ? 0.5 : 0);
      if (i < na && j < nb) { const p = o + i * (nb + 1) + j, q = p + nb + 1; s > 0 ? idx.push(p, q, p + 1, p + 1, q, q + 1) : idx.push(p, p + 1, q, p + 1, q + 1, q); }
    }
  };
  vlak(R + dik, 1); vlak(R, -1);
  const rand = (lijst, naar) => { // zijkanten
    const o = pos.length / 3; lijst.forEach(([a, b], i) => { const n = kant(a, b), t = naar(a, b); for (const r of [R + dik, R]) { pos.push(n.x * r, n.y * r, n.z * r); nor.push(t.x, t.y, t.z); uv.push(i * 0.05, r / 100); rnd.push(1); } if (i) { const p = o + i * 2; idx.push(p - 2, p - 1, p, p, p - 1, p + 1, p - 2, p, p - 1, p, p + 1, p - 1); } });
  };
  const A = i => a0 + (a1 - a0) * i / na, rij = [...Array(na + 1).keys()], kol = [...Array(nb + 1).keys()];
  rand(rij.map(i => [A(i), f(b0, A(i))]), (a, b) => kant(a, b - 90)); rand(rij.map(i => [A(i), f(b1, A(i))]), (a, b) => kant(a, b + 90));
  rand(kol.map(j => [a0, f(b0, a0) + (f(b1, a0) - f(b0, a0)) * j / nb]), a => kant(a - 90, 0)); rand(kol.map(j => [a1, f(b0, a1) + (f(b1, a1) - f(b0, a1)) * j / nb]), a => kant(a + 90, 0));
  const g = new THREE.BufferGeometry(); for (const [n, l, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['rnd', rnd, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); g.setIndex(idx); g.userData = { uv: 'houd' }; return g;
}

/* ---------- botten ---------- */

const poot = a => { const r = new V3(Math.sin(a * G), 0, Math.cos(a * G)); return { r, heup: r.clone().multiplyScalar(31).setY(-101), knie: r.clone().multiplyScalar(60).setY(-114), as: new V3(r.z, 0, -r.x) }; };
export function maatjeBotten(bot, b) {
  const p = v => pt(v.x, v.y, v.z);
  bot('mKom', b.wortel, pt(0, 0, 0)); bot('mBoven', b.mKom, pt(0, 0, 0)); bot('mOog', b.mBoven, p(OOG)); bot('mLidB', b.mOog, pt(-34, OOG.y, 78)); bot('mLidO', b.mOog, pt(-34, OOG.y, 78)); bot('mIris', b.mOog, pt(-34, OOG.y, 78));
  bot('mMast', b.mBoven, pt(0, 100, 0)); bot('mNaaf', b.mMast, pt(0, 172, 0)); for (const i of [0, 1]) bot('mBlad' + i, b.mNaaf, pt(i ? -15 : 15, 172, 0));
  bot('mTand', b.mKom, pt(24, -28, 72)); bot('mVin', b.mKom, p(kant(66, -27, 101)));
  POTEN.forEach((a, i) => { const q = poot(a); bot('mPoot' + i, b.mKom, p(q.heup)); bot('mKlauw' + i, b['mPoot' + i], p(q.knie)); });
  gereiBotten(bot, b);
}

/* ---------- vorm ---------- */

export function bouwMaatje(v) {
  const D = n => { const d = v.lijf.deel(n); return { voeg: (g, q, m, o, w) => { g.userData.maal = 1.9; d.voeg(g, q, m, q === 'staal' && o ? { ...o, tint: (o.tint ?? 1) * 1.75 } : q === 'staal' ? { tint: 1.75 } : o, w); }, punt: (q, m, x, y, z, s = 1, as) => d.punt(q, m, x, y, z, s * 0.5, as) }; }, nr = v.lijf.nr, K = D('mKom'), T = D('mBoven'), r = kans(505), z = (...x) => zet(B, ...x), lijn = (l, R, w, soort, t, opt = {}, gew) => w.voeg(slang(l.map(q => pt(...q)), R * MAAT, { rond: 8, ...opt }), soort, null, { tint: t }, gew);
  const gleuven = (w, a, b, R, n = 2, l = 22) => { for (let i = 0; i < n; i++) w.voeg(plaat(rondVak(l, 5, 2.5), 0.8, 0), 'zwart', zet(op(a, b - i * 6, R), 0, 0, 0.5)); };
  const klink = (w, lijst, R, s = 0.42) => lijst.forEach(([a, b]) => w.punt('schroef', op(a, b, R), 0, 0, 0, s));
  // kom
  const kom = []; for (let i = 0; i <= 10; i++) { const b = -70 + i * 5; kom.push([Math.cos(b * G) * 100, Math.sin(b * G) * 100]); }
  const binnen = kom.map(([x, y]) => [x * 0.95, y * 0.95]).reverse();
  K.voeg(draai([[0, kom[0][1]], ...kom], 60, 0), 'lak', B, { tint: 0.9, rand: 'geen' }); K.voeg(draai([...binnen, [0, binnen.at(-1)[1]]], 48, 0), 'gietsel', B, { tint: 1.2, rand: 'geen' });
  K.voeg(draai([[92, -38], [101, -38], [104, -35], [104, -30], [101, -27], [92, -27], [92, -38]], 64, 1.2), 'staal', B, { tint: 0.95 });
  for (let i = 0; i < 18; i++) K.punt('gat', zet(B, Math.sin(i * 0.349) * 97.5, -27, Math.cos(i * 0.349) * 97.5, -H), 0, 0, 0, 0.32);
  K.voeg(schil(100, 2.2, -14, 48, -66, -44), 'staal', B, { tint: 0.85 }); gleuven(K, 14, -52, 102.6, 2, 24); klink(K, [[-9, -48], [43, -48], [-6, -62], [38, -62]], 102.4);
  K.voeg(schil(100, 2, -80, -34, -58, -28), 'staal', B, { tint: 0.62 }); klink(K, [[-76, -32], [-38, -32], [-74, -54], [-40, -54]], 102.2);
  K.voeg(schil(100, 2, 100, 158, -60, -30), 'staal', B, { tint: 0.8 }); klink(K, [[104, -34], [154, -34], [106, -56], [152, -56]], 102.2); K.voeg(schil(100, 2.4, 196, 252, -64, -34), 'lak', B, { tint: 1.6 }); klink(K, [[200, -38], [248, -38], [203, -60], [245, -60]], 102.6);
  K.voeg(schil(100, 1.4, 58, 61, -70, -28, 1, 8), 'gietsel', B, { tint: 1.6 }); K.voeg(schil(100, 1.4, -24, -21, -70, -28, 1, 8), 'gietsel', B, { tint: 1.6 });
  // sluiting voor
  { const m = op(-27, -20, 104); K.voeg(doos(18, 14, 8, 2), 'staal', zet(m, 0, 4, 2)); K.voeg(cil(4.5, 26, 14, 1), 'chroom', zet(m, 0, 10, 5, 0, 0, H), { tint: 0.8 }); const q = op(-27, -32, 106); K.voeg(plaat(veelhoek([[-8, 16], [8, 16], [6, -15], [-6, -15]].reverse(), 4), 4, 1, [rondVak(5, 7, 2.5, 0, -8, THREE.Path)]), 'staal', q); K.punt('schroef', q, 0, 7, 0, 0.5); }
  // slang langs de kom
  lijn([[2, -40, 97], [8, -47, 97], [30, -52, 91], [54, -48, 80], [70, -40, 68], [74, -34, 62]], 4.4, K, 'rubber', 2.4, { ribbel: 0.12 }); K.voeg(cil(7, 7, 18, 1), 'chroom', zet(op(1, -24, 98), 0, 0, 2, H), { tint: 0.7 }); K.voeg(doos(11, 16, 11, 2), 'staal', op(32, -29, 104), { tint: 0.9 });
  // bodem en greep
  K.voeg(cil(37, 9, 32, 1.6), 'gietsel', z(0, -97, 0), { tint: 2 }); K.voeg(cil(24, 6, 28, 1.4), 'donker', z(0, -102, 0), { tint: 0.8 }); for (let i = 0; i < 6; i++) K.voeg(cil(4, 5, 8, 1), 'chroom', z(Math.sin(i * 1.047 + 0.5) * 31, -102, Math.cos(i * 1.047 + 0.5) * 31), { tint: 0.6 });
  { const m = op(-70, -29, 98); K.voeg(cil(6, 16, 16, 1), 'chroom', zet(m, 0, 0, 6, H), { tint: 0.8 }); K.voeg(cil(10, 4, 20, 1.2), 'staal', zet(m, 0, 0, 14, H)); }
  // binnenwerk in de kom
  K.voeg(cil(70, 20, 32, 2), 'gietsel', z(0, -52, 0), { tint: 1.4 }); for (const [a, q] of [[-8, 74], [40, 78], [150, 74], [215, 74]]) { const m = z(Math.sin(a * G) * q, -34, Math.cos(a * G) * q); K.voeg(doos(12, 40, 10, 2), 'donker', m, { tint: 0.9 }); K.voeg(cil(5.5, 20, 14, 1), 'gietsel', zet(m, 0, 22, 0), { tint: 2.4 }); }
  { const m = z(2, -20, 74, 0, 0.12, 0); K.voeg(doos(36, 7, 8, 1.6), 'staal', zet(m, 4, 14, 0), { tint: 0.6 }); K.voeg(doos(7, 26, 8, 1.6), 'staal', zet(m, -12, 2, 0), { tint: 0.6 }); K.punt('schroef', zet(m, -12, 12, 4), 0, 0, 0, 0.32); }
  // tandwiel
  { const w = D('mTand'), m = z(24, -28, 72, H); w.voeg(draai([[0, -3], [17, -3], [17, 3], [0, 3]], 28, 0.8), 'staal', m, { tint: 0.7 }); w.voeg(buis(9, 6, 8, 18, 1), 'donker', m, { tint: 1.2 }); for (let i = 0; i < 16; i++) w.voeg(doos(4, 6, 4, 0.8), 'staal', zet(zet(m, 0, 0, 0, 0, i * 0.3927, 0), 0, 0, 18.4), { tint: 0.8 }); }
  K.voeg(schil(80, 3, 100, 290, -40, 12, 16, 4), 'gietsel', B, { tint: 0.7 }); K.voeg(schil(76, 3, -88, -52, -40, 14, 5, 4), 'gietsel', B, { tint: 0.9 }); for (let i = 0; i < 8; i++) { const a = 112 + i * 23; K.voeg(doos(10, 34 + (i % 3) * 8, 7, 1.6), i % 2 ? 'donker' : 'gietsel', op(a, -10, 85), { tint: 1.4 }); }
  // balg: rubber harmonica tussen kom en bovenstuk
  const pr = []; for (let i = 0; i <= 22; i++) pr.push([i % 2 ? 62 : 52, -58 + i * 4.1]); const [kn, bn] = [nr.mKom, nr.mBoven], y0 = pt(0, -50, 0).y, y1 = pt(0, 24, 0).y;
  K.voeg(draai(pr, 40, 0), 'rubber', B, { tint: 0.9, rand: 'geen' }, p => { const f = Math.max(0, Math.min(1, (p.y - y0) / (y1 - y0))); return [kn, bn, f]; });
  for (const a of [70, 118, 205, 262]) { const x = Math.sin(a * G) * 72, q = Math.cos(a * G) * 72; T.voeg(cil(3.4, 78, 12, 0.6), 'chroom', z(x, 0, q)); K.voeg(cil(6, 34, 14, 1), 'donker', z(x, -46, q)); }
  // bovenstuk: kern
  T.voeg(cil(66, 26, 32, 2), 'gietsel', z(0, 38, 0), { tint: 1.5 }); T.voeg(cil(74, 8, 32, 2), 'donker', z(0, 24, 0), { tint: 0.6 }); T.voeg(cil(52, 36, 28, 2), 'gietsel', z(0, 66, 0), { tint: 1.2 }); T.voeg(draai([[0, 80], [40, 80], [40, 92], [27, 96], [27, 102], [20, 104], [0, 104]], 32, 1), 'donker', B, { tint: 0.9 });
  for (let i = 0; i < 9; i++) { const a = 30 + i * 37 + r() * 12, x = Math.sin(a * G), q = Math.cos(a * G); T.voeg(doos(10 + r() * 14, 12 + r() * 22, 12, 2), i % 3 ? 'gietsel' : 'donker', z(x * 70, 20 + r() * 34, q * 70, 0, a * G), { tint: 1.2 + r() }); }
  { const m = z(54, -2, 66, 0, 0.62, 0); T.voeg(doos(33, 30, 16, 2.4), 'staal', m, { tint: 0.75 }); T.voeg(plaat(rondVak(25, 23, 2), 2.5, 0.8), 'staal', zet(m, 0, 0, 10), { tint: 0.95 }); for (let i = 0; i < 4; i++) T.voeg(doos(13, 1.6, 1, 0.3), 'zwart', zet(m, 1, 5 - i * 3.6, 10.2)); for (const [x, y] of [[-10, 9], [10, 9], [-10, -9], [10, -9]]) T.punt('schroef', zet(m, 0, 0, 10), x, y, 0, 0.2); }
  lijn([[34, 40, 82], [42, 28, 88], [40, 8, 86], [24, 2, 80], [10, 4, 74]], 4.8, T, 'rubber', 2.2, { ribbel: 0.12 }); lijn([[10, 72, 74], [20, 62, 82], [30, 48, 86], [40, 40, 84]], 4.8, T, 'rubber', 2.2, { ribbel: 0.12 });
  lijn([[80, 22, 42], [91, 4, 38], [89, -12, 38], [82, -26, 44], [70, -34, 56]], 4.6, K, 'rubber', 2.2, { ribbel: 0.12 }, p => { const f = Math.max(0, Math.min(1, (p.y - y0) / (y1 - y0))); return [kn, bn, f * f * (3 - 2 * f)]; }); lijn([[-72, 30, -40], [-84, 6, -40], [-82, -16, -42], [-72, -34, -42]], 4.6, K, 'rubber', 1.8, { ribbel: 0.12 }, p => { const f = Math.max(0, Math.min(1, (p.y - y0) / (y1 - y0))); return [kn, bn, f * f * (3 - 2 * f)]; });
  // pantser: klep boven het oog, rechter plaat, achterplaten
  const klep = a => 33 + 15 * Math.max(0, Math.cos((a + 20) * 1.7 * G)) - Math.max(0, -a - 62) * 0.35;
  T.voeg(schil(101, 3, -98, 30, klep, 76, 24, 8), 'lak', B, { tint: 0.95 }); T.voeg(schil(104, 2.6, 4, 33, a => klep(a) - 7, 80, 7, 9), 'staal', B, { tint: 1 }); T.voeg(schil(104, 2, -99, -80, a => klep(a) - 2, 52, 5, 5), 'staal', B, { tint: 0.85 });
  klink(T, [[9, 42], [28, 38], [10, 60], [26, 58], [18, 73]], 106.6, 0.62); klink(T, [[-93, 28], [-86, 46], [-50, 58], [-60, 72]], 106.2, 0.45);
  T.voeg(schil(101, 3, 38, 122, 18, 58, 16, 8), 'lak', B, { tint: 1.05 }); T.voeg(schil(104, 2.4, 41, 98, 12, 36, 12, 5), 'staal', B, { tint: 0.95 }); gleuven(T, 74, 27, 106.8, 2, 20); klink(T, [[47, 26], [93, 16], [93, 31], [44, 52], [104, 50], [117, 24]], 106.4, 0.5);
  T.voeg(doos(26, 24, 5, 2), 'lak', z(28, 28, 84, -0.1, 0.32, 0), { tint: 1.3 }); T.punt('schroef', z(24, 28, 88, -0.1, 0.32, 0), 0, 0, 0, 0.5);
  T.voeg(schil(101, 3, 132, 196, 14, 66, 14, 8), 'staal', B, { tint: 0.7 }); T.voeg(schil(101, 3, 204, 254, 10, 62, 12, 8), 'lak', B, { tint: 1.1 }); klink(T, [[137, 20], [191, 20], [140, 60], [188, 60], [209, 16], [249, 16], [212, 56], [246, 56]], 104, 0.5);
  for (const [a, b] of [[164, 34], [164, 46]]) gleuven(T, a, b, 104.4, 2, 30); { const m = op(112, 20, 106); T.voeg(cil(5, 20, 14, 1), 'chroom', m, { tint: 0.7 }); T.voeg(cil(8, 6, 16, 1), 'donker', zet(m, 0, 10, 0)); T.voeg(cil(8, 6, 16, 1), 'donker', zet(m, 0, -10, 0)); }
  // uitlaat
  lijn([[46, 60, -34], [56, 84, -40], [68, 98, -48], [UITLAAT.x, UITLAAT.y, UITLAAT.z]], 13, T, 'glad', 0.7, { rond: 16 }); { const n = new V3(14, 6, -10).normalize(), m = B.clone().multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), n)).setPosition(UITLAAT)); T.voeg(buis(16.5, 11, 9, 28, 1.4), 'glad', m, { tint: 0.8 }); T.voeg(cil(11.5, 2, 24, 0), 'zwart', zet(m, 0, 2, 0)); T.voeg(buis(15.5, 12, 4, 28, 1), 'donker', zet(m, 0, -20, 0), { tint: 1.2 }); }
  lijn([[40, 60, -50], [44, 96, -54], [40, 108, -56]], 9, T, 'gietsel', 2, { rond: 12 });
  // oog
  { const w = D('mOog'), m = z(OOG.x, OOG.y, OOG.z);
    w.voeg(cil(33, 40, 32, 2), 'gietsel', zet(m, 0, 0, 10, H), { tint: 1.4 }); w.voeg(draai([[34, 22], [40, 25], [40, 50], [42, 52], [42, 66], [39, 70], [34, 70], [32, 64], [31, 60], [30, 44]], 48, 1.2), 'gietsel', zet(m, 0, 0, 0, H), { tint: 2.6 }); w.voeg(buis(42.8, 39, 3.4, 48, 0.8), 'donker', zet(m, 0, 0, 56, H), { tint: 1.1 }); w.voeg(buis(34.4, 32.2, 2, 44, 0.5), 'donker', zet(m, 0, 0, 69.6, H), { tint: 1.1 });
    for (const a of [20, 200]) w.voeg(doos(7, 9, 10, 1.6), 'donker', zet(zet(m, 0, 0, 40, 0, 0, a * G), 42, 0, 0), { tint: 1.4 }); for (let i = 0; i < 12; i++) w.punt('gat', zet(m, Math.cos(i * 0.5236) * 36.6, Math.sin(i * 0.5236) * 36.6, 70), 0, 0, 0, 0.2);
    w.voeg(new THREE.SphereGeometry(29, 30, 14, 0, 6.2832, 0, 1.35), 'spiegel', zet(m, 0, 0, 42, H), { rand: 'geen' }); w.voeg(cil(31, 2, 30, 0), 'zwart', zet(m, 0, 0, 40, H));
    for (const x of [0, 1]) for (const y of [0, 1]) { const q = new THREE.PlaneGeometry(4.6, 4.8, 2, 2); q.userData = { uv: 'houd', rand: 'geen' }; const n = new V3(0.3 + x * 0.17, 0.36 + y * 0.18, 0); n.z = Math.sqrt(1 - n.x ** 2 - n.y ** 2); w.voeg(q, 'licht', m.clone().multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n)).setPosition(n.clone().multiplyScalar(29.3).add(new V3(0, 0, 42)))), { tint: 0.85 }); }
    const ir = D('mIris'), rg = new THREE.RingGeometry(9.4, 11.4, 36); rg.userData = { uv: 'houd', rand: 'geen' }; ir.voeg(rg, 'licht', zet(m, 0, 0, 69.6), { tint: 0.32 }); const st = new THREE.CircleGeometry(2.2, 14); st.userData = { uv: 'houd', rand: 'geen' }; ir.voeg(st, 'licht', zet(m, 0, 0, 71.4), { tint: 0.5 });
    // oogleden: halve kappen die over het glas draaien, in rust open
    for (const s of [1, -1]) { const g = new THREE.SphereGeometry(30.6, 26, 8, 0, Math.PI, 0, H); g.userData = { uv: 'houd', rand: 'geen' }; g.rotateX(0); D(s > 0 ? 'mLidB' : 'mLidO').voeg(g, 'lid', zet(m, 0, 0, 42, 0, 0, s > 0 ? 0 : Math.PI), { tint: s > 0 ? 1 : 0.8 }); }
  }
  // mast, naaf, bladen
  { const w = D('mMast'), n = D('mNaaf'), m = z(0, 0, 0); w.voeg(cil(7.6, 76, 18, 0.6), 'donker', zet(m, 0, 118, 0), { tint: 0.9 }); w.voeg(cil(10, 6, 20, 1), 'chroom', zet(m, 0, 140, 0), { tint: 0.7 }); w.voeg(cil(10.5, 9, 20, 1), 'donker', zet(m, 0, 151, 0), { tint: 1.2 });
    n.voeg(cil(5, 70, 16, 0.6), 'chroom', zet(m, 0, 132, 0), { tint: 0.7 }); n.voeg(draai([[0, 158], [16, 158], [18, 160], [18, 163], [13, 165], [13, 178], [18, 180], [18, 183], [15, 186], [8, 187], [8, 194], [0, 194]], 32, 1), 'donker', m, { tint: 1.2 }); n.voeg(moer(6, 8), 'chroom', zet(m, 0, 198, 0), { tint: 0.8 });
    for (const i of [0, 1]) { const s = i ? -1 : 1, b = D('mBlad' + i); n.voeg(cil(5, 12, 14, 1), 'chroom', zet(m, s * 14, 172, 0, 0, 0, H), { tint: 0.7 }); b.voeg(cil(6.4, 7, 16, 1), 'donker', zet(m, s * 23, 172, 0, 0, 0, H), { tint: 1.2 }); b.voeg(cil(3.4, 16, 12, 0.8), 'chroom', zet(m, s * 30, 172, 0, 0, 0, H), { tint: 0.7 });
      const vorm = [[0, -4], [22, -9], [52, -13], [74, -13.5], [84, -10], [88, -2], [87, 6], [78, 11.5], [58, 11], [24, 7], [0, 4]]; b.voeg(plaat(veelhoek(vorm, 3), 3.2, 1), 'staal', zet(B, s * 34, 172, 0, 0, i ? Math.PI : 0, 0).multiply(new THREE.Matrix4().makeRotationX(-H + 0.24)).multiply(new THREE.Matrix4().makeTranslation(0, 0, 1.6)), { tint: 0.72 }); }
    lijn([[12, 100, 12], [18, 112, 14], [22, 124, 6], [16, 132, 2], [9, 128, 4]], 3.6, w, 'rubber', 2.2, { ribbel: 0.12 }); lijn([[-52, 88, 34], [-40, 97, 34], [-24, 103, 28], [-8, 104, 22], [10, 101, 14]], 3.4, T, 'rubber', 2.2, { ribbel: 0.12 }); }
  // vin
  { const w = D('mVin'), m = op(66, -27, 103); K.voeg(doos(26, 8, 6, 1.6), 'donker', zet(m, 0, 2, -2), { tint: 1.1 }); w.voeg(cil(4, 24, 14, 1), 'chroom', zet(m, 0, 0, 3, 0, 0, H), { tint: 0.7 }); w.voeg(plaat(veelhoek([[-13, 0], [13, 0], [15, -40], [9, -60], [-2, -66], [-10, -56]].reverse(), 4), 4, 1.2), 'staal', zet(m, 0, -1, 6), { tint: 0.75 }); w.voeg(plaat(veelhoek([[-11, -3], [11, -3], [12, -18], [-11.4, -26]].reverse(), 2), 1.6, 0.5), 'lak', zet(m, 0, -1, 7.4), { tint: 1.4 }); w.punt('schroef', zet(m, -6, -8, 8), 0, 0, 0, 0.4); }
  // poten: schakel, knie, gebogen klauw
  POTEN.forEach((a, i) => { const q = poot(a), w = D('mPoot' + i), k = D('mKlauw' + i), m = z(0, 0, 0, 0, a * G, 0);
    K.voeg(doos(14, 14, 16, 2), 'gietsel', zet(m, 0, -99, 30), { tint: 2.2 }); w.voeg(cil(6.4, 17, 18, 1.2), 'donker', zet(m, 0, -101, 31, 0, 0, H), { tint: 1.2 });
    const d = Math.atan2(13, 29); w.voeg(doos(8, 7.5, 32, 2), 'donker', zet(m, 0, -107.5, 45.5, d), { tint: 1 }); w.voeg(cil(2, 28, 8, 0.4), 'chroom', zet(m, 0, -101.5, 47, H + d), { tint: 0.7 });
    k.voeg(cil(8, 15, 20, 1.4), 'donker', zet(m, 0, -114, 60, 0, 0, H), { tint: 1.3 }); k.voeg(cil(4, 18, 14, 1), 'chroom', zet(m, 0, -114, 60, 0, 0, H), { tint: 0.7 });
    const bu = [], bi = []; for (let j = 0; j <= 7; j++) { const t = j / 7, h = (28 - t * 62) * G, R = 46; bu.push([60 - 24 + Math.cos(h) * R - 14, -124 - 16 + Math.sin(h) * R + 6]); const Ri = R - 12 + t * 5; bi.push([60 - 24 + Math.cos(h) * Ri - 14, -124 - 16 + Math.sin(h) * Ri + 6]); }
    k.voeg(plaat(veelhoek([...bi, ...bu.reverse()], 1.5), 14, 2), 'staal', zet(m, 7, 0, 0, 0, -H, 0).multiply(new THREE.Matrix4().makeScale(1, 1, -1).multiply(new THREE.Matrix4().makeTranslation(0, 0, 14))), { tint: 0.85 }); });
}

/* ---------- nieuw 3e vliegend broertje-lichaam (vervangt de oude bol ná schaduw.txt) ---------- */

function gebogenVliegOog(breed, hoog, bol = 10, nx = 14, ny = 10) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny, py = (v - 0.5) * 2;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, px = (u - 0.5) * 2;
      const dome = Math.max(0, (1 - px * px) * (1 - py * py));
      pos.push((u - 0.5) * breed * MAAT, (v - 0.5) * hoog * MAAT, bol * Math.pow(dome, 0.7) * MAAT);
      uv.push(u, v);
      if (i < nx && j < ny) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const merk = new Float32Array((nx + 1) * (ny + 1) * 3);
  for (let i = 0; i < (nx + 1) * (ny + 1); i++) { merk[i * 3 + 1] = 7; merk[i * 3 + 2] = 1; }
  g.setAttribute('merk', new THREE.Float32BufferAttribute(merk, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

function bouwVliegBroer(b, mat, meshes) {
  const oud = new Set(['mKom', 'mBoven', 'mOog', 'mLidB', 'mLidO', 'mIris', 'mTand', 'mVin', 'mPoot0', 'mPoot1', 'mPoot2', 'mKlauw0', 'mKlauw1', 'mKlauw2']);
  for (const m of meshes) {
    if (!m.isSkinnedMesh || !m.skeleton) continue;
    const idxSet = new Set();
    m.skeleton.bones.forEach((bo, i) => { if (oud.has(bo.name)) idxSet.add(i); });
    if (!idxSet.size) continue;
    const si = m.geometry.attributes.skinIndex, pos = m.geometry.attributes.position;
    if (!si) continue;
    let geraakt = false;
    for (let i = 0; i < si.count; i++) {
      if (idxSet.has(si.getX(i)) || idxSet.has(si.getY(i))) { pos.setXYZ(i, 0, -99, 0); geraakt = true; }
    }
    if (geraakt) pos.needsUpdate = true;
  }

  const M = new THREE.Matrix4().makeScale(MAAT, MAAT, MAAT), z = (...a) => zet(M, ...a);
  const ptl = (x, y, q = 0) => new V3(x * MAAT, y * MAAT, q * MAAT);
  const bol = (r, a = 18, c = 12) => new THREE.SphereGeometry(r, a, c);
  const pas = ms => {
    const p = new V3(), n = new V3();
    for (const m of ms) {
      const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, mk = m.geometry.attributes.merk;
      if (!mk) continue;
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i);
        if (nor) n.fromBufferAttribute(nor, i); else n.set(0, 1, 0);
        mk.setZ(i, kl(0.76 + 0.24 * kl(n.y * 0.5 + 0.5, 0, 1), 0.45, 1.0));
      }
      mk.needsUpdate = true;
    }
  };

  // KOP op b.mBoven: compacte CRT-monitor kop + zijknop + uitlaat + rotorkraag
  const kopGroep = new THREE.Group(); kopGroep.name = 'vliegKop';
  const vk = new Verzamel(kopGroep, mat);
  const kv = (g, soort, m, o) => { g.userData.maal = 1.75; vk.voeg(g, soort, m, o); };
  const kp = (soort, m, x, y, q, sc = 1) => vk.punt(soort, m, x, y, q, sc * (MAAT / 0.01) * 0.9);
  const cm = z(0, 38, 4);
  kv(doos(154, 126, 98, 22, 3), 'gietsel', zet(cm, 0, 0, -10), { tint: 1.85 });
  kv(doos(136, 108, 42, 18, 3), 'gietsel', zet(cm, 0, 0, -56), { tint: 1.5 });
  kv(plaat(rondVak(162, 134, 24), 16, 5, [rondVak(126, 98, 16, 0, 0, THREE.Path)]), 'staal', zet(cm, 0, 0, 44), { tint: 1.1 });
  kv(plaat(rondVak(130, 102, 16), 12, 3, [rondVak(118, 90, 12, 0, 0, THREE.Path)]), 'donker', zet(cm, 0, 0, 40), { tint: 0.78 });
  kv(plaat(rondVak(120, 92, 10), 4, 0), 'zwart', zet(cm, 0, 0, 30));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) kp('schroef', zet(cm, 0, 0, 46), sx * 66, sy * 51, 0, 0.75);
  const oR = zet(cm, 78, -2, -6, 0, H, 0), oL = zet(cm, -78, -2, -6, 0, -H, 0);
  kv(draai([[0, 0], [28, 0], [28, 14], [22, 20], [14, 24], [0, 24]], 24, 1.5), 'staal', zet(oR, 0, 0, 0, H), { tint: 1.0 });
  kv(cil(10, 8, 14, 1), 'chroom', zet(oR, 0, 0, 24, H), { tint: 0.85 });
  kv(plaat(rondVak(44, 66, 10), 8, 2), 'staal', zet(oL, 0, 0, 4), { tint: 0.96 });
  kv(plaat(rondVak(84, 62, 10), 6, 2, Array.from({ length: 4 }, (_, i) => rondVak(50, 5, 2, 0, 18 - i * 12, THREE.Path))), 'staal', zet(cm, 0, 0, -76, 0, Math.PI, 0), { tint: 0.88 });
  kv(draai([[0, 92], [32, 92], [34, 100], [24, 108], [16, 112], [0, 112]], 24, 1.5), 'staal', M, { tint: 0.96 });
  kv(slang([[42, 66, -34], [58, 86, -42], [UITLAAT.x, UITLAAT.y, UITLAAT.z]].map(q => ptl(...q)), 10 * MAAT, { rond: 12 }), 'glad', null, { tint: 0.8 });
  kv(buis(13, 8.5, 8, 20, 1), 'donker', z(UITLAAT.x, UITLAAT.y, UITLAAT.z, -0.4, 0.4, -0.6), { tint: 1.15 });
  pas(vk.klaar());
  const oogMesh = new THREE.Mesh(gebogenVliegOog(120, 92, 11), mat.glas);
  oogMesh.position.set(0, 38 * MAAT, 38 * MAAT);
  oogMesh.frustumCulled = false;
  kopGroep.add(oogMesh);
  b.mBoven.add(kopGroep);

  // ROMPJE op b.mKom: bol gietijzeren lijfje + 3-sleufs stalen borstplaatje
  const rompGroep = new THREE.Group(); rompGroep.name = 'vliegRomp';
  const vr = new Verzamel(rompGroep, mat);
  const rv = (g, soort, m, o) => { g.userData.maal = 1.75; vr.voeg(g, soort, m, o); };
  const rp = (soort, m, x, y, q, sc = 1) => vr.punt(soort, m, x, y, q, sc * (MAAT / 0.01) * 0.85);
  rv(cil(28, 26, 20, 2), 'donker', z(0, -24, 2), { tint: 0.9 });
  rv(buis(34, 26, 8, 22, 1.5), 'staal', z(0, -32, 2), { tint: 0.96 });
  const prof = [];
  for (let i = 0; i <= 12; i++) { const a = -H + i / 12 * Math.PI; prof.push([54 * Math.pow(Math.max(0.001, Math.cos(a)), 0.58), -68 + Math.sin(a) * 38]); }
  const lGeo = draai([[0, -106], ...prof, [0, -30]], 32, 0); lGeo.scale(1.04, 1, 0.9);
  rv(lGeo, 'gietsel', M, { tint: 1.9, rand: 'geen' });
  const bp = z(0, -68, 49);
  rv(plaat(rondVak(62, 56, 8), 8, 2, [-1, 0, 1].map(i => rondVak(4.5, 22, 2, 6 + i * 9, 4, THREE.Path))), 'staal', bp, { tint: 1.08 });
  rv(plaat(rondVak(36, 28, 3, 6, 4), 2, 0), 'zwart', zet(bp, 0, 0, -6));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) rp('schroef', bp, sx * 23, sy * 20, 0, 0.55);
  rv(buis(24, 16, 8, 20, 1.5), 'staal', z(0, -108, 0), { tint: 0.92 });
  for (const s of [-1, 1]) rv(cil(16, 12, 16, 1.5), 'donker', z(s * 54, -52, 2, 0, 0, H), { tint: 0.95 });
  pas(vr.klaar());
  b.mKom.add(rompGroep);

  // Twee kleine armpjes + twee bungelende mini-bolvoetjes
  const armen = [-1, 1].map(s => {
    const ag = new THREE.Group(); ag.name = 'vliegArm' + (s < 0 ? 'L' : 'R');
    const va = new Verzamel(ag, mat);
    const av = (g, soort, m, o) => { g.userData.maal = 1.8; va.voeg(g, soort, m, o); };
    av(bol(18, 16, 12), 'gietsel', z(0, 0, 0), { tint: 1.9 });
    av(buis(19, 15, 5, 16, 1), 'staal', z(0, 0, 0, 0, 0, H), { tint: 0.95 });
    av(cil(9, 28, 14, 1.2), 'donker', z(s * 6, -18, 2, 0, 0, s * 0.25), { tint: 1.1 });
    av(cil(14, 24, 18, 2), 'staal', z(s * 12, -36, 4, 0, 0, s * 0.2), { tint: 1.02 });
    av(doos(18, 16, 14, 4, 1), 'gietsel', z(s * 14, -54, 6), { tint: 1.85 });
    for (const f of [-1, 1]) av(cil(4, 16, 10, 0.8), 'staal', z(s * (14 + f * 6), -66, 9, 0.4, 0, -f * s * 0.3), { tint: 0.96 });
    pas(va.klaar());
    ag.position.set(s * 60 * MAAT, -52 * MAAT, 4 * MAAT);
    b.mKom.add(ag);
    return { g: ag, s };
  });

  const voeten = [-1, 1].map(s => {
    const vg = new THREE.Group(); vg.name = 'vliegVoet' + (s < 0 ? 'L' : 'R');
    const vf = new Verzamel(vg, mat);
    const fv = (g, soort, m, o) => { g.userData.maal = 1.8; vf.voeg(g, soort, m, o); };
    fv(cil(10, 26, 14, 1.5), 'rubber', z(0, -14, 0), { tint: 1.35 });
    fv(buis(13, 9, 5, 16, 1), 'staal', z(0, -24, 0), { tint: 0.96 });
    const kap = new THREE.SphereGeometry(28, 24, 12, 0, Math.PI * 2, 0, H); kap.scale(1, 0.9, 1.1);
    fv(kap, 'gietsel', z(0, -44, 4), { tint: 2.2, rand: 'geen' });
    fv(draai([[0, -52], [28, -52], [31, -49], [31, -42], [26, -40], [0, -40]], 28, 1.5), 'staal', z(0, 0, 4), { tint: 1.05 });
    fv(cil(27, 4, 22, 1), 'rubber', z(0, -53, 4), { tint: 0.85 });
    pas(vf.klaar());
    vg.position.set(s * 28 * MAAT, -100 * MAAT, 2 * MAAT);
    b.mKom.add(vg);
    return { g: vg, s };
  });

  return { kopGroep, rompGroep, armen, voeten, oogMesh };
}
/* ---------- houding ---------- */

const veer = (o, doel, k, d, dt) => { o.v += (k * (doel - o.x) - d * o.v) * dt; o.x += o.v * dt; return o.x; }, V = (x = 0) => ({ x, v: 0 }), kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const ROOK = 20;
const VLIEG_OOG = {
  gewoon: { ...STEMMING.rustig, boven: 0.95, onder: -0.95, pupil: 1.32, maat: 1.12, mini: 0 },
  blij:   { ...STEMMING.blij, boven: 0.95, onder: -0.88, boog: 0.25, pupil: 1.38, maat: 1.12, mini: 0 },
  schrik: { ...STEMMING.verrast, boven: 1.1, onder: -1.1, pupil: 0.85, maat: 1.14, mini: 0 },
  suf:    { ...STEMMING.moe, boven: 0.16, licht: 0.8, maat: 1.08, mini: 0 },
  vraag:  { ...STEMMING.nieuwsgierig, boven: 1.02, onder: -0.96, hoek: -0.1, pupil: 1.36, maat: 1.12, mini: 0 },
  klus:   { ...STEMMING.twijfel, boven: 0.44, onder: -0.78, hoek: 0.15, pupil: 0.9, maat: 1.08, mini: 0 },
};

export class Lijfje {
  constructor(b, mat, wortel) {
    this.b = b; this.mat = mat; this.rust = {}; for (const n of ['mBoven', 'mMast', 'mNaaf', 'mOog']) this.rust[n] = b[n].position.clone();
    this.doel = { rek: -10, mast: 0, blad: 0, poot: 0, vin: 0, lid: 0, kracht: 0 }; this.rek = V(-10); this.mast = V(); this.blad = V(); this.poten = [V(), V(), V()]; this.vin = V(); this.lid = V(); this.oogX = V(); this.oogY = V(); this.iris = V(1);
    this.toeren = 0; this.hoek = 0; this.pomp = 0; this.huiver = 0; this.knip = 0; this.volgendeKnip = 2; this.kijk = new V3(0, 0, 5); this.r = kans(808); this.slinger = new V3(); this.puls = 0; this.kwispel = 0; this.trap = 0;
    this.waas = new THREE.Mesh(new THREE.RingGeometry(0.16, 1, 64, 4).rotateX(-H), mat.waas); this.waas.scale.setScalar(124 * MAAT); this.waas.frustumCulled = false; this.waas.renderOrder = 5; wortel.add(this.waas);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = ROOK; this.rp = new THREE.InstancedBufferAttribute(new Float32Array(ROOK * 4), 4); this.rs = new THREE.InstancedBufferAttribute(new Float32Array(ROOK * 2), 2); g.setAttribute('aPlek', this.rp); g.setAttribute('aStaat', this.rs);
    this.rook = new THREE.Mesh(g, mat.rook); this.rook.frustumCulled = false; this.rook.renderOrder = 6; wortel.add(this.rook); this.wolk = Array.from({ length: ROOK }, () => ({ t: 9, duur: 1, p: new V3(), v: new V3(), s: 1, h: 0 })); this.wolkNr = 0;
    this.broerDelen = null;
  }
  bouwBroer(meshes) { this.broerDelen = bouwVliegBroer(this.b, this.mat, meshes); }
  puf(n = 1, hard = 1) {
    const p = UITLAAT.clone().multiplyScalar(MAAT).applyMatrix4(this.b.mBoven.matrixWorld.clone()), q = this.b.mBoven.getWorldQuaternion(new THREE.Quaternion()), d = new V3(0.75, 0.55, -0.35).applyQuaternion(q);
    for (let i = 0; i < n; i++) { const w = this.wolk[this.wolkNr++ % ROOK], r = this.r; w.t = -i * 0.05; w.duur = 1 + r() * 0.7; w.p.copy(p); w.v.copy(d).multiplyScalar((1.3 + r() * 0.9) * hard).add(new V3(r() - 0.5, r() * 0.5, r() - 0.5).multiplyScalar(0.7)); w.s = (0.13 + r() * 0.1) * (0.8 + hard * 0.3); w.h = r() * 6.28; }
    this.rek.v -= 60 * hard;
  }
  stap(dt, kalm) {
    const b = this.b, d = this.doel, r = this.r, n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
    this.pomp += dt * (4.2 + d.kracht * 4.6); const slag = Math.sin(this.pomp), zet_ = Math.max(0, Math.sin(this.pomp - 1.1)) ** 3; this.puls = zet_ * d.kracht;
    const wT = d.kracht > 0.02 ? 16 + d.kracht * 52 * (0.72 + 0.6 * zet_) : 0; this.toeren += (wT - this.toeren) * (1 - Math.exp(-dt * (wT > this.toeren ? 2.6 : 1.9)));
    if (d.kracht <= 0.02 && this.toeren < 3 && d.blad < 0.5) { const doel = Math.round(this.hoek / Math.PI) * Math.PI; this.hoek += (doel - this.hoek) * (1 - Math.exp(-dt * 6)); this.toeren *= Math.exp(-dt * 6); }
    this.hoek += this.toeren * dt;
    this.huiver = Math.max(0, this.huiver - dt); const hv = Math.min(1, this.huiver * 5) * (kalm ? 0.3 : 1);
    for (let i = 0; i < n; i++) {
      veer(this.rek, kl(d.rek + slag * (d.kracht > 0.02 ? 3.5 + d.kracht * 4.5 : 0.4) * (kalm ? 0.4 : 1), -10, 22), 240, 12, h); veer(this.mast, d.mast, 120, 15, h); veer(this.blad, d.blad, 90, 13, h); veer(this.vin, d.vin, 100, 11, h); this.poten.forEach((p, j) => veer(p, d.poot, 70 + j * 16, 9, h));
    }
    this.rek.x = kl(this.rek.x, -11, 24);
    if ((this.volgendeKnip -= dt) < 0) { this.knip = 0.2; this.volgendeKnip = r() < 0.25 ? 0.3 : 1.8 + r() * 3.5; } this.knip = Math.max(0, this.knip - dt); veer(this.lid, d.lid, 260, 26, Math.min(dt, 0.02));
    const tr = hv * Math.sin(this.pomp * 31), tr2 = hv * Math.cos(this.pomp * 37);
    b.mBoven.position.set(this.rust.mBoven.x + tr * 0.011, this.rust.mBoven.y + (this.rek.x * 0.45 + tr2 * 2.0) * MAAT, this.rust.mBoven.z);
    const k = this.kijk, dx = k.x, dy = k.y - 36 * MAAT, dz = Math.max(0.2, k.z);
    veer(this.oogX, kl(Math.atan2(dx, dz), -0.38, 0.38), 160, 20, Math.min(dt, 0.02));
    veer(this.oogY, kl(-Math.atan2(dy, Math.hypot(dx, dz)), -0.28, 0.28), 160, 20, Math.min(dt, 0.02));
    b.mBoven.rotation.set(this.oogY.x * 0.55 + this.slinger.x * 0.1 + tr2 * 0.03, this.oogX.x * 0.55 + tr * 0.05, this.slinger.z * 0.14 + tr * 0.04, 'YXZ');
    b.mMast.position.y = this.rust.mMast.y + (Math.min(this.mast.x, 1) - 1) * 62 * MAAT;
    b.mNaaf.position.y = this.rust.mNaaf.y + ((Math.min(this.mast.x, 1) - 1) * 14 + Math.max(0, this.mast.x - 1) * 42) * MAAT;
    b.mNaaf.rotation.y = this.hoek;
    const kegel = this.toeren > 12 ? 0.05 + 0.05 * Math.sin(this.pomp) : -0.05;
    for (const i of [0, 1]) b['mBlad' + i].rotation.z = (i ? -1 : 1) * (-(1 - this.blad.x) * 1.5 + this.blad.x * kegel);
    const w = kl((this.toeren - 15) / 22, 0, 1); this.waasK = w; for (const i of [0, 1]) b['mBlad' + i].scale.setScalar(w > 0.85 ? 0.001 : 1);
    if (this.broerDelen) {
      const pUit = this.poten[0].x, zwaai = this.kwispel * Math.sin(this.pomp * 2.6), trp = this.trap * Math.sin(this.pomp * 4.8);
      for (const { g, s } of this.broerDelen.armen) {
        const op = pUit * (0.35 + this.kwispel * 0.95 + this.trap * 1.15);
        g.rotation.set(-0.25 * pUit + this.slinger.x * 0.45 + trp * s * 0.65, 0, s * (0.12 + op + zwaai * 0.35 * s) - this.slinger.z * 0.3);
      }
      for (const { g, s } of this.broerDelen.voeten) {
        const bungel = Math.sin(this.pomp * 1.7 + s * 1.5) * 0.16 * pUit;
        g.position.y = mix(-74, -100, pUit) * MAAT;
        g.rotation.set(mix(-1.15, 0.18, pUit) + this.slinger.x * 0.55 + bungel + trp * s * 0.7, s * 0.16 * pUit, s * mix(0.18, 0.08, pUit) + this.slinger.z * 0.35);
      }
    }
    this.dampf(dt);
  }
  stofje(p, d, hard = 1) { const w = this.wolk[this.wolkNr++ % ROOK], r = this.r; w.t = 0; w.duur = 0.8 + r() * 0.8; w.p.copy(p); w.v.copy(d).multiplyScalar((0.7 + r() * 0.8) * hard).add(new V3(r() - 0.5, r() * 0.4, r() - 0.5).multiplyScalar(0.6)); w.s = (0.07 + r() * 0.08) * (0.7 + hard * 0.5); w.h = r() * 6.28; }
  dampf(dt) { this.wolk.forEach((w, i) => { w.t += dt; const f = w.t / w.duur; if (f < 0 || f > 1) { this.rs.array[i * 2] = 0; return; } w.v.multiplyScalar(Math.exp(-dt * 2.2)); w.v.y += dt * 0.9; w.p.addScaledVector(w.v, dt); w.h += dt * 0.6; this.rp.array.set([w.p.x, w.p.y, w.p.z, w.s * (0.5 + f * 2.4)], i * 4); this.rs.array.set([0.75 * Math.min(1, f * 8) * (1 - f) ** 1.3, w.h], i * 2); }); this.rp.needsUpdate = this.rs.needsUpdate = true; }
  schrijf() { const n = this.b.mNaaf; n.updateWorldMatrix(true, false); n.matrixWorld.decompose(this.waas.position, this.waas.quaternion, new V3()); this.b.mMast.getWorldQuaternion(this.waas.quaternion); const u = this.waas.material.uniforms; if (u?.uSterk) { u.uSterk.value = this.waasK * 0.9; u.uHoek.value = this.hoek * 0.11; } this.waas.visible = this.waasK > 0.01; }
}
/* ---------- karakter ---------- */

const UIT = new V3(44, 8, 196), KLAAR = new V3(46, 10, 214), OP = new V3(0, 1, 0), v1 = new V3(), v2 = new V3(), v3 = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, 'YXZ');
const STAAN = 1.62 * 100 * MAAT;

export class Maatje {
  constructor(robot, garage, lijfje) {
    Object.assign(this, { robot, garage, lijf: lijfje }); this.b = robot.botten; this.wortel = this.b.mKom; this.fase = 'dicht'; this.ft = 0; this.L = garage ? new V3(52, -7, -100) : null; this.thuis = this.L.clone(); this.r = kans(4242);
    this.p = new V3(); this.v = new V3(); this.a = new V3(); this.psi = 0; this.psiV = 0; this.kantel = { x: V(), z: V() }; this.rol = 0; this.t = 0; this.doen = null; this.kijkpunt = new V3(0, 6, 20); this.kaak = 1; this.armL = this.L.clone(); this.eens = {}; this.rust = 3; this.laatste = ''; this.zitK = 0; this.vastgepakt = null; this.gebaarGezien = 'rust';
    this.klus = new Klussen(this); garage.kaak = 1; this.q = new THREE.Quaternion(); this.duwen = new V3();
    this.oog = robot.ogen.los;
    this.lijf.bouwBroer(robot.meshes);
  }
  get buiten() { return !['dicht', 'scherm', 'rol', 'luik', 'slaap', 'dichtrollen'].includes(this.fase); }
  naar(f) { this.fase = f; this.ft = 0; this.eens = {}; this.opFase?.(f); }
  keer(naam, t) { if (this.ft >= t && !this.eens[naam]) { this.eens[naam] = true; return true; } return false; }
  lanceer() { if (this.fase === 'dicht') { this.naar('scherm'); return true; } return false; }
  terug() { if (this.fase === 'vrij') { this.klus.stop(); this.doen = null; this.zitK = 0; if (this.robot.gebaar.naam === 'landen') this.robot.doe('rust'); this.naar('aanvlieg'); return true; } return false; }
  wissel() { return this.lanceer() || this.terug(); }
  opBeeld(x, y, camera) { v1.copy(this.p).project(camera); v2.copy(this.p).add(v3.set(0, 1.15, 0).applyQuaternion(camera.quaternion)).project(camera); return [Math.hypot((v1.x - x) * camera.aspect, v1.y - y), Math.max(0.05, Math.hypot((v2.x - v1.x) * camera.aspect, v2.y - v1.y))]; }
  aandacht(uit) {
    if (this.fase === 'dicht') return null;
    if (this.fase !== 'vrij') return this.b.borst.localToWorld(uit.set(0, -0.35, 3.6));
    if (this.doen?.naam === 'klus') { const d = this.doen; if (d.k.kijk === 'recht') return d.stap === 'heen' ? uit.copy(this.p) : uit.copy(this.robot.oog).multiplyScalar(0.4).setY(8); const w = d.w % 4.6; return d.stap === 'werk' && w > 1.6 && w < 3.7 ? uit.copy(this.robot.oog).multiplyScalar(0.4).setY(7) : uit.copy(d.stap === 'heen' ? this.p : this.klus.punt); }
    if (this.doen?.kijkmee) return uit.copy(this.p); return null;
  }
  schrik(hard = 1) { const l = this.lijf; l.huiver = 0.55 + hard * 0.35; l.puf(hard > 0.6 ? 3 : 1, hard); l.knip = 0.2; this.v.addScaledVector(v1.set(this.r() - 0.5, 0.7, 0.3 * (this.r() - 0.2)), 3.4 * hard); this.schrikT = 1.1; }
  tik() { if (this.fase !== 'vrij') return; this.schrik(1); if (this.doen?.naam === 'hand') this.begin('naast'); else if (this.r() < 0.4) this.volgende = 'hoest'; }

  begin(naam, wat) {
    if (this.doen?.naam === 'klus') this.klus.stop();
    const R = this.robot, r = this.r, d = { naam, t: 0, duur: 5, s: r() < 0.5 ? -1 : 1, a: r() * 6.28, f: 0 }; this.laatste = naam; if (this.doen?.naam === 'hand' && R.gebaar.naam === 'landen') R.doe('rust');
    if (naam === 'naast') d.duur = 4 + r() * 4; if (naam === 'rond') { d.duur = 6.5; d.kijkmee = true; } if (naam === 'bezoeker') d.duur = 4.5; if (naam === 'inspecteer') { d.duur = 5; d.bot = ['plaat', 'handL', 'schouderR', 'voetR', 'hoofd'][Math.floor(r() * 5)]; d.kijkmee = r() < 0.6; }
    if (naam === 'hand') { d.duur = 13; d.kijkmee = true; R.doe('landen', 14); } if (naam === 'huiver') { d.duur = 1.6; this.lijf.huiver = 1; } if (naam === 'hoest') { d.duur = 3.4; d.kijkmee = true; } if (naam === 'salto') d.duur = 1.7; if (naam === 'repareer') { d.duur = 6; d.kijkmee = false; } if (naam === 'wek') d.duur = 4.5; if (naam === 'wijs') d.duur = 5; if (naam === 'dans') d.duur = 3.5; if (naam === 'plaag') d.duur = 6.8; if (naam === 'help') d.duur = 18; if (naam === 'speelBroers') { d.duur = 6.4; d.kijkmee = true; }
    if (naam === 'klus') this.klus.begin(d, wat); this.doen = d;
  }
  kies() {
    const R = this.robot, r = this.r, g = R.gebaar.naam; if (this.volgende) { const n = this.volgende; this.volgende = null; return n; }
    if (R.naam === 'storing') return 'repareer'; if (R.naam === 'moe') return 'wek';
    const kl_ = this.klus, nood = kl_.kapot || kl_.los > 0.4 || kl_.stof > 0.6;
    const l = [
      ['klus', R.vast || g !== 'rust' ? 0 : nood ? 14 : 3.0],
      ['speelBroers', 2.4],
      ['plaag', R.draadje.bezig || ['opkomst', 'stil', 'klim', 'been', 'kiekeboe', 'raam', 'beamer'].includes(R.draadje.doen.naam) ? 0 : 1.4],
      ['naast', 2.6], ['rond', 1.6], ['bezoeker', 1.8], ['inspecteer', 1.8],
      ['hand', g === 'rust' && !R.vast ? 1.3 : 0], ['huiver', 0.6], ['hoest', 0.6], ['salto', 1.0],
    ].filter(([n]) => n !== this.laatste);
    let s = l.reduce((q, x) => q + x[1], 0) * r(); for (const [n, w] of l) if ((s -= w) <= 0) return n; return 'naast';
  }
  hoofdPunt(x, y, z, uit) { return this.b.hoofd.localToWorld(uit.set(x, y, z)); }
  palm(uit, op_) { const a = this.robot.arm.R.r, h = this.b.handR, f = 1.55 / 100; uit.copy(a.P).addScaledVector(a.neer, -92 * f).addScaledVector(a.n, -22 * f).sub(h.userData.rust); h.localToWorld(uit); op_.copy(a.n).negate().transformDirection(h.matrixWorld); return uit; }
  gedrag(dt, doel) {
    const d = this.doen, R = this.robot, l = this.lijf, L = l.doel, t = (d.t += dt), k = this.kijkpunt; L.kracht = 0.62; L.rek = 6; L.lid = 1; L.iris = 1; l.kwispel = 0; let klaar = t > d.duur;
    
    switch (d.naam) {
      case 'naast': this.hoofdPunt(d.s * 7.2, 2.6 + Math.sin(t * 0.8) * 0.4, 2.2, doel); k.copy(R.punt); l.kwispel = 0.45; break;
      case 'klus': klaar = this.klus.werk(d, dt, doel); break;
      case 'speelBroers': {
        const br = d.s > 0 ? R.broertje : R.draadje, h = br.hoofd(v1), a = d.a + t * 1.75 * d.s;
        doel.set(h.x + Math.cos(a) * 2.3, h.y + 1.55 + Math.sin(t * 3.2) * 0.45, Math.max(3.2, h.z + Math.sin(a) * 1.8));
        k.copy(h); l.kwispel = 1.0; L.kracht = 0.76; break;
      }
      case 'rond': { const a = d.a + d.s * t * 1.15; const Q = R.ruimte, rx = kl(Q.x(3) - 2, 8.4, 13), lucht = kl(Q.top(0) - 17, 0, 8); doel.set(R.pos.x * 0.5 + Math.sin(a) * rx, 9.5 + lucht * 0.45 + Math.sin(a * 0.5) * (4 + lucht * 0.35), Math.cos(a) * 9); k.copy(doel).add(v1.set(Math.cos(a) * d.s, 0, -Math.sin(a) * d.s).multiplyScalar(6)); L.kracht = 0.85; break; }
      case 'bezoeker': { v1.copy(R.oog).sub(v2.set(0, 7, 0)); const D = v1.length(); doel.set(0, 7, 0).addScaledVector(v1.normalize(), Math.min(D * 0.5, 27)); doel.x += Math.sin(t * 0.7) * 1 + 1.6 * d.s; doel.y += D < 40 ? 1.4 : 0.5; k.copy(R.oog); L.iris = 1.5; l.kwispel = 0.6; L.rek = 6 + 6 * Math.max(0, Math.sin(t * 2.2)); this.scheef = 0.3 * d.s * Math.sin(Math.min(1, t) * 1.57); break; }
      case 'inspecteer': { const b = this.b[d.bot]; b.getWorldPosition(v1); if (d.bot === 'hoofd') this.hoofdPunt(-5.2, 3, 1, v1); if (d.bot === 'plaat') this.b.plaat.localToWorld(v1.set(0.4, 0.2, 0.8)); const weg = v2.set((v1.x * 0.35 + d.s * 0.8) * (1 - R.ruimte.smal), 0.5, 4.2).normalize(); doel.copy(v1).addScaledVector(weg, 2.6 - 0.5 * Math.max(0, Math.sin(t * 1.4))); doel.y = Math.max(doel.y, -14.2); k.copy(v1); L.iris = 0.7; this.scheef = 0.28 * Math.sin(t * 1.1); break; }
      case 'plaag': { const D = R.draadje, s = Math.sin(D.psi), c = Math.cos(D.psi), h = D.hoofd(v1); doel.set(h.x - s * 1.85, h.y + 0.55 + 0.25 * Math.sin(t * 5), h.z - c * 1.85); if (doel.z < 3.4 && Math.abs(doel.x) < 7) doel.z = 3.4; k.copy(h); l.kwispel = 1; L.iris = 1.4; L.kracht = 0.8; if (t > d.duur - 0.25 && !d.f) { d.f = 1; l.puf(4, 1.4); this.volgende = 'salto'; } if (D.bezig) klaar = true; break; }
      case 'help': {
        const D = R.draadje, u = D.doen, h = this.klus.haak, top = D.top(new V3()); d.o ??= 'heen'; d.ot = (d.ot ?? 0) + dt; k.copy(top); L.kracht = 0.85; L.rek = 8; doel.copy(top); doel.y += 3.9; if (u.naam !== 'val' && d.o !== 'los') { d.o = 'los'; d.ot = 0; }
        if (d.o === 'heen') { if (this.p.distanceTo(doel) < 0.6 || d.ot > 5) { d.o = 'werp'; d.ot = 0; d.mis = this.r() < 0.45; } }
        else if (d.o === 'werp') { h.aan = 1; h.max = 5; h.wil = top; L.iris = 0.7; if (d.mis) { h.wil = top.clone().add(v2.set(0.75 * d.s, 0.1, 0.3)); h.wilDicht = d.ot > 1.1 && d.ot < 1.9 ? 1 : 0; if (d.ot > 1.2 && !(d.f & 1)) { d.f |= 1; l.huiver = 0.5; l.puf(1, 0.8); } if (d.ot > 2) { d.mis = false; d.ot = 0.4; } } else if (d.ot > 0.6 && h.p.distanceTo(top) < 0.3) { h.vast = q => D.top(q); h.wilDicht = 1; d.o = 'hijs'; d.ot = 0; d.y = this.p.y; } else if (d.ot > 5) { h.vast = q => D.top(q); h.wilDicht = 1; d.o = 'hijs'; d.ot = 0; } }
        else if (d.o === 'hijs') { L.kracht = 1; L.rek = 14; L.lid = 0.7; if (d.ot > 0.45) { u.hulp = Math.min(2, (u.hulp ?? 1) + dt / 3); if (this.r() < dt * 5) l.puf(1, 0.9); l.rek.v += (this.r() - 0.5) * 50; doel.y += 0.25 + 0.12 * Math.sin(d.ot * 9); doel.x += 0.2 * Math.sin(d.ot * 3.1); } }
        else { this.klus.lierIn(); L.kracht = 1; doel.y += 1; if (d.ot > 1) { klaar = true; this.volgende = 'dans'; } }
        break; }
      case 'huiver': doel.copy(this.p); L.rek = -8; if (this.r() < dt * 5) l.puf(1, 0.5); break;
      case 'hoest': { doel.copy(d.p ??= this.p.clone()); if (t < 1.5) { L.kracht = 0.16 + 0.3 * Math.max(0, Math.sin(t * 17)); doel.y -= Math.min(1.7, t * 1.5); L.iris = 1.8; for (const q of [0.15, 0.55, 0.95, 1.3]) if (t > q && !(d.f & (1 << (q * 10)))) { d.f |= 1 << (q * 10); l.puf(2, 1); l.huiver = 0.3; } if (t > 0.5 && !d.r) { d.r = 1; if (R.naam === 'rustig') R.mood('nieuwsgierig', 2.6); } } else { L.kracht = 1; L.rek = 12; doel.y += 0.6; } break; }
      case 'salto': { const f = Math.min(1, t / 1.25); d.p ??= this.p.clone(); const a = f * 6.283; doel.copy(d.p).add(v1.set(0, 1.5 * (1 - Math.cos(a)), 1.2 * Math.sin(a))); this.rol = glad_(f) * 6.283; L.kracht = 1; if (f >= 1) this.rol = 0; break; }
      case 'dans': { doel.copy(d.p ??= this.p.clone()); doel.x += Math.sin(t * 6) * 0.5; doel.y += Math.abs(Math.sin(t * 6)) * 0.5; this.scheef = Math.sin(t * 6) * 0.45; k.copy(R.oog); l.kwispel = 1; L.rek = 6 + 8 * Math.sin(t * 12); break; }
      case 'wijs': { v1.copy(R.punt).sub(v2.set(2, 4, 0)).normalize(); const f = Math.sin(Math.min(1, t / 3.6) * Math.PI); doel.set(5, 4.5, 4).addScaledVector(v1, 3 + 8 * f); k.copy(R.punt).addScaledVector(v1, 10); L.kracht = 0.9; break; }
      case 'wek': { this.hoofdPunt(0.5, 1.6, 7 - Math.min(1, t * 0.5), doel); this.hoofdPunt(0, 2.4, 2, k); if (t > 1.8 && !(d.f & 1)) { d.f |= 1; l.puf(5, 1.5); } if (t > 2.2 && !(d.f & 2)) { d.f |= 2; R.stil = 0; R.zelfMoe = false; R.mood('verrast', 1.6); this.v.z += 3; } break; }
      case 'repareer': {
        const f = t % 1.5, dicht = t > 1.3 && f < 0.32; this.hoofdPunt(0.2, 2.8, dicht ? 2.75 : 4.4, doel); this.hoofdPunt(0, 2.7, 1.9, k); L.kracht = 0.9; if (dicht && f > 0.2 && d.n !== Math.floor(t / 1.5)) { d.n = Math.floor(t / 1.5); R.kop.pitch.v -= 26; R.kop.yaw.v += 14 * d.s; l.huiver = 0.35; l.rek.v -= 220; this.v.z += 4; R.ogen.knipper(); d.f++; if (d.f >= 2) { R.mood('blij', 2.6); this.volgende = 'salto'; klaar = true; } } break; }
      case 'hand': {
        const op_ = v3; this.palm(v1, op_); k.copy(R.oog); const z = t > 2.1 && t < d.duur - 1.7;
        if (t < 1.7) { doel.copy(v1).add(v2.set(0, 3.4, 0.6)); } else if (z || t < 2.6) { doel.copy(v1).addScaledVector(op_, STAAN + Math.max(0, 2.4 - t) * 1.2); this.zitK = Math.min(1, this.zitK + dt * 2.4); L.kracht = this.zitK > 0.8 ? 0.0 : 0.3; L.rek = this.zitK > 0.8 ? -5 + 3 * Math.sin(t * 1.7) : 0; if (this.zitK > 0.8) { l.kwispel = 0.7; if (t > 5 && !(d.f & 1)) { d.f |= 1; l.huiver = 0.7; } if (t > 7 && !(d.f & 2)) { d.f |= 2; l.puf(2, 0.7); R.mood('blij', 3); } k.lerp(R.punt, 0.5 + 0.5 * Math.sin(t * 0.9)); this.hoofdPunt(0, 3, 2, v2); if (Math.sin(t * 0.9) < -0.2) k.copy(v2); } }
        else { this.zitK = Math.max(0, this.zitK - dt * 1.6); L.kracht = 1; L.rek = 14; doel.copy(v1).add(v2.set(0.5, 4.5, 1)); }
        if (R.gebaar.naam !== 'landen' && t < d.duur - 1.7) { d.t = d.duur - 1.7; }
      }
    }
    return klaar;
  }
  duw(p, v) {
    const b = this.b, m = 0.95, uit = this.duwen.set(0, 0, 0);
    const ei = (c, rx, ry, rz, bot) => { const l = v1.copy(p); if (bot) bot.worldToLocal(l); l.sub(c); const f = Math.sqrt((l.x / (rx + m)) ** 2 + (l.y / (ry + m)) ** 2 + (l.z / (rz + m)) ** 2); if (f < 1 && f > 1e-3) { l.multiplyScalar(1 / f).add(c); if (bot) bot.localToWorld(l); v2.copy(l).sub(p); p.add(v2); v2.normalize(); const s = v.dot(v2); if (s < 0) v.addScaledVector(v2, -s); uit.add(v2); } };
    ei(E1, 5.2, 4.0, 2.7, b.hoofd); ei(E2, 4.8, 4.2, 2.5, b.borst); ei(E3, 3.2, 4.0, 2.2, b.heup);
    const st = (n1, n2, r) => { b[n1].getWorldPosition(v1); b[n2].getWorldPosition(v2); v2.sub(v1); const f = kl(v3.copy(p).sub(v1).dot(v2) / v2.lengthSq(), 0, 1.25); v1.addScaledVector(v2, f); v3.copy(p).sub(v1); const l = v3.length(); if (l < r + m && l > 1e-3) { v3.divideScalar(l); p.addScaledVector(v3, r + m - l); const s = v.dot(v3); if (s < 0) v.addScaledVector(v3, -s); } };
    const bo = (n, x, y, z, r) => { b[n].localToWorld(v1.set(x, y, z)); v3.copy(p).sub(v1); const l = v3.length(); if (l < r + m && l > 1e-3) { v3.divideScalar(l); p.addScaledVector(v3, r + m - l); const s = v.dot(v3); if (s < 0) v.addScaledVector(v3, -s); } };
    bo('camera', 0.05, 0.1, 0.1, 1.3); if (this.doen?.naam !== 'help') { bo('dHoofd', -0.1, 1.05, 0, 1.22); bo('dRomp', 0, 0.8, 0, 0.75); } if (b.bHoofd) { bo('bHoofd', 0, 0.85, 0, 1.02); bo('bRomp', 0, 0.45, 0, 0.65); }
    for (const s of ['L', 'R']) { st('arm' + s, 'onderarm' + s, 0.95); st('onderarm' + s, 'hand' + s, 0.85); st('hand' + s, `v${s}20`, 0.95); st('hand' + s, `v${s}12`, 0.95); bo('schouder' + s, 0, -0.1, 0.2, 1.75); bo('voet' + s, 0, -0.45, 0.9, 1.4); st('dij' + s, 'scheen' + s, 1.05); st('scheen' + s, 'voet' + s, 1); }
    if (p.y < -15.0) { p.y = -15.0; v.y = Math.max(0, v.y); }
  }
  omweg(doel) {
    for (const [c, rx, ry, rz, bot] of [[E1, 5.2, 4.0, 2.7, this.b.hoofd], [E2, 4.8, 4.2, 2.5, this.b.borst]]) {
      const w = bot ? bot.localToWorld(v1.copy(c)) : v1.copy(c), a = v2.copy(this.p).sub(w), d = v3.copy(doel).sub(this.p), l2 = d.lengthSq(); if (l2 < 0.5) continue; const f = kl(-a.dot(d) / l2, 0, 1); a.addScaledVector(d, f); const u = Math.sqrt((a.x / (rx + 1.6)) ** 2 + (a.y / (ry + 1.6)) ** 2 + (a.z / (rz + 1.6)) ** 2);
      if (u < 1 && f > 0.02 && f < 0.98) { if (u < 0.15) a.set(0.3, 0.6, 1); a.z += 0.8; const n = Math.sqrt((a.x / (rx + 1.9)) ** 2 + (a.y / (ry + 1.9)) ** 2 + (a.z / (rz + 1.9)) ** 2); return doel.copy(w).addScaledVector(a, 1.06 / n); }
    } return doel;
  }
  vlieg(dt, doel, kr = 9, dmp = 4.4, vast = false) {
    const l = this.lijf, a = this.a, n = Math.max(1, Math.ceil(dt / 0.0167)), h = dt / n; if (!vast) { const Q = this.robot.ruimte, m = 1.5 + 0.7 * Q.smal; doel.x = kl(doel.x, -Q.rand(-1, doel.z, m), Q.rand(1, doel.z, m)); doel.y = Math.min(doel.y, Q.top(doel.z) - 1.9); this.omweg(doel); }
    for (let i = 0; i < n; i++) { a.copy(doel).sub(this.p); const s = a.length(); if (s > 4.2) a.multiplyScalar(4.2 / s); a.multiplyScalar(kr).addScaledVector(this.v, -dmp); a.y += (l.puls - 0.22) * 4.8; const m = a.length(); if (m > 34) a.multiplyScalar(34 / m); this.v.addScaledVector(a, h); this.p.addScaledVector(this.v, h); if (!vast) this.duw(this.p, this.v); }
    v1.copy(this.kijkpunt).sub(this.p); const wil = Math.atan2(v1.x, v1.z); let e = ((wil - this.psi + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; if (Math.abs(e) < 0.10) e *= 0.4; this.psiV += (28 * e - 9.0 * this.psiV) * dt; this.psi += this.psiV * dt;
    const c = Math.cos(this.psi), s = Math.sin(this.psi), ax = a.x * c - a.z * s + this.v.x * c * 1.15 - this.v.z * s * 1.15, az = a.x * s + a.z * c + this.v.x * s * 1.15 + this.v.z * c * 1.15;
    veer(this.kantel.x, kl(az * 0.030, -0.52, 0.52), 62, 11.5, dt);
    veer(this.kantel.z, kl(-ax * 0.032 - this.psiV * 0.065, -0.55, 0.55) + (this.scheef ?? 0), 62, 11.5, dt);
    this.scheef = 0;
    e1.set(this.kantel.x.x - this.rol, this.psi, this.kantel.z.x); this.q.setFromEuler(e1);
    l.slinger.lerp(v2.set(kl(-az * 0.055, -1, 1), 0, kl(ax * 0.055, -1, 1)), 1 - Math.exp(-dt * 6.5));
  }
  oogStap(dt) {
    const o = this.oog, f = this.fase, l = this.lijf;
    let stNaam = 'gewoon';
    if (f === 'dicht' || f === 'slaap' || f === 'dichtrollen') stNaam = 'suf';
    else if (this.schrikT > 0 || this.vastgepakt || this.doen?.naam === 'hoest') stNaam = 'schrik';
    else if (this.doen?.naam === 'klus') stNaam = 'klus';
    else if (['dans', 'salto', 'speelBroers', 'bezoeker', 'plaag'].includes(this.doen?.naam)) stNaam = 'blij';
    else if (['wakker', 'inspecteer', 'help'].includes(f) || this.doen?.naam === 'inspecteer') stNaam = 'vraag';
    const doel = VLIEG_OOG[stNaam];
    if (o.doel !== doel && !o.straks) { o.straks = doel; o.over = 0.04; }
    o.aan = f === 'dicht' ? 0 : Math.min(1, l.lid.x * 1.4 + (f === 'vrij' ? 1 : 0));
    if (l.knip > 0.16 && o.knip <= 0) o.knipOver = 0;
    const lk = l.kijk;
    const dx = lk.x * 4.5, dy = (lk.y - 36 * MAAT) * 4.5, dz = Math.max(1.2, lk.z * 2.2);
    this.robot.ogen.een(o, dt, dx, dy, dz, this.robot);
  }
  stap(dt) {
    const g = this.garage, l = this.lijf, R = this.robot, L = l.doel, f = this.fase, kalm = R.kalm; this.t += dt; this.ft += dt; const t = this.ft; let vast = true; L.lid = 0; L.iris = 1; l.trap = Math.max(0, l.trap - dt * 1.4); const gl = glad_;
    if (f === 'dicht') { Object.assign(L, { rek: -10, mast: 0, blad: 0, poot: 0, vin: 0, kracht: 0 }); g.rol = 0; g.luik = 0; g.licht = 0; this.armL.copy(this.thuis); }
    if (f === 'scherm') { if (this.keer('tik', 0)) R.kop.pitch.v += 12; if (t > 0.28) this.naar('rol'); }
    if (f === 'rol') { g.rol = gl(t / 1.05); g.licht = gl((t - 0.3) / 0.6) * 0.65; if (t > 1.1) this.naar('luik'); }
    if (f === 'luik') { g.rol = 1; g.luik = gl(t / 0.55); g.licht = t < 0.25 ? 0.65 : t < 0.35 && !kalm ? 0.45 : 1; if (t > 0.7) this.naar('wakker'); }
    if (f === 'wakker') { g.rol = 1; g.luik = 1; g.licht = 1; L.lid = t < 0.35 ? 0 : t < 0.75 ? 0.5 : t < 1.0 ? 0.1 : 1; L.rek = t < 0.6 ? -10 : t < 1.2 ? 3 : -4; this.borstLokaal(t < 1.3 ? 0 : t < 1.8 ? -3 : t < 2.2 ? 3 : 0, 0, 5); if (this.keer('h', 1.2)) l.huiver = 0.55; if (this.keer('p', 1.45)) l.puf(2, 0.5); if (t > 2.3) this.naar('takel'); }
    if (f === 'takel' || f === 'binnen') { g.rol = 1; g.luik = 1; g.licht = 1; L.lid = f === 'takel' ? 1 : 0.6; const u = gl(t / 2.0), w = f === 'takel' ? u : 1 - u, zz = mix(this.thuis.z, UIT.z, w), k2 = gl((zz - 70) / 110); this.armL.set(mix(this.thuis.x, UIT.x, k2), mix(this.thuis.y, UIT.y, k2) + 7 * gl((zz + 95) / 35) * (1 - gl((zz - 45) / 60)), zz); if (f === 'takel') { L.poot = zz > 80 ? 1 : 0; L.rek = zz > 90 ? 4 : -9; this.kijkpunt.copy(R.oog); if (t > 2.2) this.naar('start'); } else { L.poot = 0; L.rek = -10; if (t > 2.2) this.naar('slaap'); } l.slinger.z = Math.sin(t * 7) * 0.45 * Math.exp(-Math.abs(t - 1.9) * 1.4); }
    if (f === 'start') {
      g.rol = 1; g.luik = 1; g.licht = 1;
      L.lid = 1; L.poot = 1; L.rek = 6; L.vin = t > 0.45 ? 1 : 0; L.mast = t < 1.05 ? 2 : 1; L.blad = t > 0.5 ? 1 : 0; L.kracht = t < 1.35 ? 0 : t < 1.95 ? 0.3 : t < 2.5 ? 0 : 0.95; this.kijkpunt.copy(R.oog);
      if (this.keer('k', 1.95)) { l.puf(4, 1.2); l.huiver = 0.6; if (R.naam === 'rustig') R.mood('verrast', 1.2); }
      if (this.keer('b', 2.55)) { l.puf(2, 0.8); l.rek.v += 180; }
      if (t > 3.55) { this.kaak = 0; if (t > 3.75) this.los(); }
    }
    if (f === 'vrij') { vast = false; Object.assign(L, { mast: 1, blad: 1, poot: 1, vin: 1 }); this.leef(dt); }
    if (f === 'aanvlieg' || f === 'grijp') {
      vast = false; Object.assign(L, { mast: 1, blad: 1, poot: 1, vin: 1, kracht: 0.55, lid: 1, rek: 4 });
      g.rol = Math.min(1, g.rol + dt * 1.1); g.luik = Math.min(1, g.luik + dt * 1.0); g.licht = Math.min(1, g.licht + dt * 2.2);
      const D = g.wereld(KLAAR.x, KLAAR.y, KLAAR.z, new V3()); this.borstVooruit(this.kijkpunt, 30);
      const ver = this.p.distanceTo(D); if (ver > 3.2 && f === 'aanvlieg') D.z += 1.6; this.vlieg(dt, D, 11, 5.2, ver < 1.6);
      if (f === 'aanvlieg') { if (ver < 0.8 && g.rol >= 0.95) this.dichtbij = (this.dichtbij ?? 0) + dt; else this.dichtbij = 0; if (this.dichtbij > 0.35) this.naar('grijp'); }
      else {
        const L_ = g.naarKader(this.p, new V3()), mis = t < 1.0; if (mis) L_.x -= 24 * Math.sin(Math.min(1, t / 1.0) * Math.PI); this.armL.lerp(L_, 1 - Math.exp(-dt * 7)); if (this.keer('s', 0.5)) { l.huiver = 0.7; l.puf(1, 0.7); }
        if (!mis && this.armL.distanceTo(L_) < 16) { this.kaak = 1; this.bij = 0; this.pv = this.p.clone(); this.qv = this.q.clone(); this.naar('beet'); l.huiver = 0.5; l.trap = 1; l.puf(2, 1); }
        if (t > 4.6) this.naar('aanvlieg');
      }
    }
    if (f === 'beet') {
      g.rol = 1; g.luik = 1; g.licht = 1;
      this.armL.lerp(UIT, 1 - Math.exp(-dt * 3.2)); L.lid = t < 1.5 ? 1 : 0.55; Object.assign(L, { kracht: 0, rek: t < 1.3 ? 0 : -10, vin: t > 1.8 ? 0 : 1, mast: t < 1.4 ? 1 : t < 2.3 ? 2 : 0, blad: t < 1.8 ? 1 : 0, poot: t > 2.3 ? 0 : 1 }); if (this.keer('z', 1.4)) l.puf(2, 0.5); if (t > 3.1) this.naar('binnen');
    }
    if (f === 'slaap') { Object.assign(L, { lid: t < 0.4 ? 0.3 : 0, rek: -10 }); g.luik = 1 - gl(t / 0.8); g.licht = t > 0.6 ? 0 : 1 - t / 0.6; if (t > 0.9) this.naar('dichtrollen'); }
    if (f === 'dichtrollen') { g.rol = 1 - gl(t / 1.05); g.luik = 0; g.licht = 0; if (t > 1.15) this.naar('dicht'); }
    if (f === 'vrij' || f === 'aanvlieg') {
      this.armL.z += (this.thuis.z - this.armL.z) * (1 - Math.exp(-dt * 3.2)); this.armL.x += (this.thuis.x - this.armL.x) * (1 - Math.exp(-dt * 5)); this.armL.y += (this.thuis.y - this.armL.y) * (1 - Math.exp(-dt * 5));
      if (f === 'vrij' && this.armL.z < -76) {
        g.rol = Math.max(0, g.rol - dt * 0.95); g.luik = Math.max(0, g.luik - dt * 1.1); g.licht = Math.max(0, g.licht - dt * 1.6);
      }
    }
    g.kaak += (this.kaak - g.kaak) * (1 - Math.exp(-dt * 16)); Object.assign(g.arm, g.mik(g.greep(this.armL))); g.zetLuik(); g.zetArm();
    if (vast) { const w = g.gegrepen(v1); g.wereld(w.x, w.y, w.z, this.p); this.b.borst.getWorldQuaternion(this.q); if (f === 'beet') { const u = gl(t / 0.4); this.p.lerpVectors(this.pv, v2.copy(this.p), u); this.q.slerpQuaternions(this.qv, q1.copy(this.q), u); } this.v.set(0, 0, 0); this.psi = new THREE.Euler().setFromQuaternion(this.q, 'YXZ').y; }
    this.wortel.visible = f !== 'dicht';
    this.wortel.position.copy(this.p); this.wortel.quaternion.copy(this.q); this.wortel.updateMatrixWorld(true); if (f !== 'dicht') this.wortel.worldToLocal(l.kijk.copy(this.kijkpunt));
    l.stap(dt, kalm); this.wortel.updateMatrixWorld(true); this.oogStap(dt); this.klus.stap(dt);
  }
  borstLokaal(x, y, z) { this.b.borst.localToWorld(this.kijkpunt.set(x, y, z + 2)); }
  borstVooruit(uit, d) { uit.set(0, 0, 1).transformDirection(this.b.borst.matrixWorld).multiplyScalar(d).add(this.p); return uit; }
  los() { this.naar('vrij'); this.v.set(0, 0.4, 2.5).transformDirection(this.b.borst.matrixWorld).multiplyScalar(2.4); this.begin('naast'); this.doen.duur = 2.6; this.volgende = 'salto'; if (this.robot.naam !== 'storing') this.robot.mood('blij', 2.5); }
  leef(dt) {
    const R = this.robot, l = this.lijf, doel = new V3(); if (!this.doen) this.begin(this.kies()); this.schrikT = Math.max(0, (this.schrikT ?? 0) - dt);
    const g = R.gebaar.naam; if (g !== this.gebaarGezien) { this.gebaarGezien = g; const n = { zwaaien: 'dans', juichen: 'salto', applaus: 'dans', wijzen: 'wijs' }[g]; if (n && this.doen.naam !== 'klus') this.begin(n); }
    if (R.naam === 'storing' && this.doen.naam !== 'repareer') this.begin('repareer'); if (R.naam === 'moe' && this.doen.naam !== 'wek' && R.zelfMoe && this.doen.t > 1) this.begin('wek');
    if (this.vastgepakt) { l.trap = 1; l.doel.kracht = 1; l.doel.rek = 12; l.doel.lid = 1; l.doel.iris = 0.6; this.kijkpunt.copy(R.oog); if (this.r() < dt * 3) l.puf(1, 0.8); doel.copy(this.vastgepakt); doel.x += Math.sin(this.t * 23) * 0.12; this.vlieg(dt, doel, 60, 12); this.zitK = 0; return; }
    if (this.gedrag(dt, doel)) { this.zitK = 0; this.begin(this.kies()); }
    if (this.schrikT > 0) { l.doel.iris = 0.55; l.doel.rek = 16; }
    if (this.zitK > 0) { const v = this.zitK; this.vlieg(dt, doel, 26, 9, true); this.p.lerp(doel, 1 - Math.exp(-dt * 20 * v)); this.palm(v1, v3); q1.setFromUnitVectors(OP, v3.lerp(OP, 0.35).normalize()); q2.setFromAxisAngle(OP, this.psi); this.q.slerp(q1.multiply(q2), v); this.v.multiplyScalar(1 - v * 0.6); l.slinger.multiplyScalar(1 - v); return; }
    if (this.doen.naam === 'klus') return this.vlieg(dt, doel, this.doen.dicht ? 24 : 10, this.doen.dicht ? 9.5 : 4.8, this.doen.dicht);
    this.vlieg(dt, doel, this.doen.naam === 'help' || this.doen.naam === 'plaag' ? 20 : this.doen.naam === 'salto' ? 34 : this.doen.naam === 'repareer' ? 30 : 9, this.doen.naam === 'salto' ? 9 : this.doen.naam === 'repareer' ? 9 : 4.4, ['repareer'].includes(this.doen.naam));
  }
  schrijf() { this.garage.schrijf(); this.lijf.schrijf(); }
}
const glad_ = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); }, E1 = new V3(0, 2.9, -0.1), E2 = new V3(0, 0.1, -0.3), E3 = new V3(0, 0.8, 0);
