// Slangen en bundels.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { P, k, slang, draai, cil, langs, kans, plek, zet, doos, plaat, rondVak, klaarmaken } from './vorm.js';
import { SLANGEN_KOP, SLANGEN_HALS, SLANGEN_ROMP, KOP, HALS, KLEMMEN, taps } from './figuur.js';

const V3 = THREE.Vector3;
const dop = r => draai([[r * 0.9, 0], [r * 1.35, 0], [r * 1.35, r * 1.5], [r * 1.12, r * 1.8], [r * 1.12, r * 2.6], [r * 0.9, r * 2.6]], 16, 0.8);
const klem = r => draai([[r * 0.9, -6.5], [r + 2, -6.5], [r + 2, 6.5], [r * 0.9, 6.5]], 24, 1);

/* ---------- waar hangt een punt aan ---------- */
// Volgorde van de botten in de huid: romp, ringen van onder naar boven, hoofd, camera.
export const HUID = ['borst', ...HALS.ringen.map((_, i) => 'hals' + i).reverse(), 'hoofd', 'camera'];
const HOOGTE = [P(0, 1090).y, ...HALS.ringen.map(([a, b]) => P(0, (a + b) / 2).y).reverse(), P(0, 742).y];
export function opHals(p) {
  const n = HOOGTE.length - 1; if (p.y <= HOOGTE[0]) return [0, 0, 0]; if (p.y >= HOOGTE[n]) return [n, n, 0];
  let i = 0; while (p.y > HOOGTE[i + 1]) i++;
  const f = (p.y - HOOGTE[i]) / (HOOGTE[i + 1] - HOOGTE[i]); return [i, i + 1, f * f * (3 - 2 * f)];
}
const HOOFD = HUID.indexOf('hoofd'), CAM = HOOFD + 1, OOR = P(216, 62, 90);
const opCamera = p => { const f = Math.max(0, Math.min(1, 1.15 - p.distanceTo(OOR) / 0.9)); return [HOOFD, CAM, f * f * (3 - 2 * f)]; };

function leg(v, [r, tint, punten, o = {}], ...rest) {
  const p = punten.map(q => P(...q)), f = k(punten[punten.length >> 1][2]);
  const g = slang(p, r * f / 100, { rond: r > 9 ? 11 : 9, ribbel: o.ribbel }), c = g.userData.kromme;
  v.voeg(g, 'rubber', null, { tint }, ...rest);
  for (const t of o.ring ?? []) v.voeg(klem(r), 'donker', langs(c.getPointAt(t), c.getTangentAt(t), f / 100), { tint: 1.6, rand: 'geen' }, ...rest);
  if (o.dop?.[0]) v.voeg(dop(r), 'gietsel', langs(c.getPointAt(0), c.getTangentAt(0), f / 100), { tint: 2.2, rand: 'geen' }, ...rest);
  if (o.dop?.[1]) v.voeg(dop(r), 'gietsel', langs(c.getPointAt(1), c.getTangentAt(1).negate(), f / 100), { tint: 2.2, rand: 'geen' }, ...rest);
}

/* ---------- hangende slangen ---------- */

const w4 = u => { const a = u * u, b = a * u; return [(-b + 2 * a - u) / 2, (3 * b - 5 * a + 2) / 2, (-3 * b + 4 * a + u) / 2, (b - a) / 2]; };
const A = new V3(), B = new V3(), C = new V3(), T = new V3(), N = new V3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), ZW = new V3();
const OP = new V3(0, 1, 0), S = new V3();

// Keten van punten met vaste lengte. Elk punt wil terug naar zijn rustplek, die met de botten meedraait.
class Keten {
  constructor(rust, bind, { stijf = 60, demp = 4.6, zwaar = 26, vast = [0, -1], straal = 0.08 } = {}) {
    const n = (this.n = rust.length); this.rust = rust; this.bind = rust.map(bind);
    this.p = rust.map(q => q.clone()); this.oud = rust.map(q => q.clone()); this.doel = rust.map(q => q.clone());
    this.lengte = rust.slice(1).map((q, i) => q.distanceTo(rust[i])); this.straal = straal;
    this.stijf = new Float32Array(n).fill(stijf); this.demp = demp; this.zwaar = zwaar;
    this.los = new Float32Array(n).fill(1); for (const i of vast) this.los[(i + n) % n] = 0;
    this.trek = -1; this.hand = new V3();
  }
  volg(m) { // rustplek volgens de botten
    for (let i = 0; i < this.n; i++) {
      const [a, b, f] = this.bind[i], d = this.doel[i], r = this.rust[i];
      d.copy(r).applyMatrix4(m[a]); if (f) d.lerp(A.copy(r).applyMatrix4(m[b]), f);
    }
  }
  stap(h, m, botsen) {
    const { p, oud, doel, los } = this, d = Math.exp(-this.demp * h);
    for (let i = 0; i < this.n; i++) {
      if (!los[i]) { oud[i].copy(p[i]); p[i].copy(doel[i]); continue; }
      const e = m[this.bind[i][0]].elements, s = Math.min(this.stijf[i], 0.5 / (h * h)) * h * h, g = this.zwaar * h * h; // zwaarte die in rust al in de vorm zit telt niet mee
      const x = p[i].x, y = p[i].y, z = p[i].z;
      p[i].x += (x - oud[i].x) * d + (doel[i].x - x) * s + e[4] * g;
      p[i].y += (y - oud[i].y) * d + (doel[i].y - y) * s + (e[5] - 1) * g;
      p[i].z += (z - oud[i].z) * d + (doel[i].z - z) * s + e[6] * g;
      oud[i].set(x, y, z);
    }
    for (let r = 0; r < 16; r++) {
      if (this.trek >= 0) p[this.trek].lerp(this.hand, 0.5);
      for (let i = 0; i < this.n - 1; i++) {
        const a = p[i], b = p[i + 1], wa = los[i], wb = los[i + 1]; if (!(wa + wb)) continue;
        A.subVectors(b, a); const l = A.length() || 1e-6, c = (l - this.lengte[i]) / l / (wa + wb); a.addScaledVector(A, c * wa); b.addScaledVector(A, -c * wb);
      }
      if (botsen && r % 4 === 2) botsen(this);
    }
  }
}

class Hangend {
  constructor(ouder, mat) { this.ouder = ouder; this.mat = mat; this.lijst = []; this.geo = []; this.doppen = []; this.klemmen = []; }
  voeg([r, tint, punten, o = {}], bind, opt) {
    const f = k(punten[punten.length >> 1][2]), c = new THREE.CatmullRomCurve3(punten.map(q => P(...q)), false, 'centripetal'); c.arcLengthDivisions = 300;
    const L = c.getLength(), n = Math.max(6, Math.min(17, Math.round(L / 0.36) + 1)), straal = r * f / 100, rond = r > 9 ? 10 : 8;
    const keten = new Keten(Array.from({ length: n }, (_, i) => c.getPointAt(i / (n - 1))), bind, { straal, ...opt });
    if (opt?.klem) keten.rust.forEach((q, i) => { for (const [x, y, b, z] of KLEMMEN) if (keten.los[i] && Math.abs(P(x, y, z).y - q.y) < 0.24 && q.z > 0.4) keten.stijf[i] = 900; });
    const M_ = (n - 1) * 3, pos = new Float32Array((M_ + 1) * (rond + 1) * 3), uv = [], idx = [];
    for (let i = 0; i <= M_; i++) for (let j = 0; j <= rond; j++) {
      uv.push(j / rond, (i / M_) * L * 0.8); if (i < M_ && j < rond) { const a = i * (rond + 1) + j, b = a + rond + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const k_ = { keten, M: M_, rond, straal, r, f, pos, nor: new Float32Array(pos.length), cen: Array.from({ length: M_ + 1 }, () => new V3()), tan: Array.from({ length: M_ + 1 }, () => new V3()) };
    c.computeFrenetFrames(2, false).normals[0].toArray((k_.n0 = [])); this.lijst.push(k_); this.vorm(k_, null);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(k_.nor.slice(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.userData = { uv: 'houd', rand: 'geen' };
    this.geo.push(klaarmaken(g, null, { tint }));
    for (const t of o.ring ?? []) this.klemmen.push([k_, Math.round(t * M_), 1]);
    if (o.dop?.[0]) this.doppen.push([k_, 0, 1]); if (o.dop?.[1]) this.doppen.push([k_, M_, -1]);
  }
  vorm(q, draai_) { // buis om de keten
    const { keten: { p, n }, M: m, rond, straal, pos, nor, cen, tan } = q; let v = 0;
    for (let i = 0; i <= m; i++) {
      const s = Math.min(n - 2, Math.floor(i / 3)), w = w4(i / 3 - s), c = cen[i].set(0, 0, 0);
      const p0 = s ? p[s - 1] : A.copy(p[0]).multiplyScalar(2).sub(p[1]), p3 = s < n - 2 ? p[s + 2] : B.copy(p[n - 1]).multiplyScalar(2).sub(p[n - 2]);
      c.addScaledVector(p0, w[0]).addScaledVector(p[s], w[1]).addScaledVector(p[s + 1], w[2]).addScaledVector(p3, w[3]);
    }
    N.fromArray(q.n0); if (draai_) N.transformDirection(draai_);
    for (let i = 0; i <= m; i++) {
      T.subVectors(cen[Math.min(m, i + 1)], cen[Math.max(0, i - 1)]).normalize(); tan[i].copy(T); N.addScaledVector(T, -N.dot(T)).normalize(); C.crossVectors(T, N);
      for (let j = 0; j <= rond; j++) {
        const a = (j / rond) * 6.283185307, x = -Math.cos(a), y = Math.sin(a), nx = N.x * x + C.x * y, ny = N.y * x + C.y * y, nz = N.z * x + C.z * y;
        nor[v] = nx; nor[v + 1] = ny; nor[v + 2] = nz; pos[v] = cen[i].x + nx * straal; pos[v + 1] = cen[i].y + ny * straal; pos[v + 2] = cen[i].z + nz * straal; v += 3;
      }
    }
  }
  klaar() {
    const g = mergeGeometries(this.geo), mesh = (this.mesh = new THREE.Mesh(g, this.mat.rubber)); this.geo = null;
    g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'hangend'; this.ouder.add(mesh);
    const los = (lijst, geo, stof) => {
      const h = klaarmaken(geo, null, { tint: stof === 'donker' ? 1.6 : 2.2, rand: 'geen' }), a = h.attributes.merk; for (let i = 0; i < a.count; i++) a.setZ(i, 0.6);
      const im = new THREE.InstancedMesh(h, this.mat[stof], lijst.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.ouder.add(im); return im;
    };
    this.dopMesh = los(this.doppen, dop(10), 'gietsel'); this.klemMesh = los(this.klemmen, klem(10), 'donker'); this.schrijf();
    return [mesh];
  }
  schrijf(m) {
    const { position: p, normal: n } = this.mesh.geometry.attributes; let o = 0;
    for (const q of this.lijst) { this.vorm(q, m && m[q.keten.bind[0][0]]); p.array.set(q.pos, o); n.array.set(q.nor, o); o += q.pos.length; }
    p.needsUpdate = n.needsUpdate = true;
    for (const [lijst, im, w] of [[this.doppen, this.dopMesh, 1], [this.klemmen, this.klemMesh, 0]]) {
      lijst.forEach(([q, i, s], j) => { const e = q.f * q.r / 1000; Q.setFromUnitVectors(OP, T.copy(q.tan[i]).multiplyScalar(s)); im.setMatrixAt(j, M.compose(q.cen[i], Q, S.set(e, w ? e : q.f / 100, e))); });
      im.instanceMatrix.needsUpdate = true;
    }
  }
}

/* ---------- alles leggen ---------- */

const HANGT = new Set([4, 5, 6, 8, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30]); // uit SLANGEN_KOP: bogen die vrij hangen
const naarBinnen = ([r, t, p, o]) => { const [x, y, z] = p[p.length - 1]; return [r, t, [...p, [561 + (x - 561) * 0.6, y + 26, z - 45]], o]; }; // eind verdwijnt in de bundel
export function kabels(v, mat, wortel) {
  const hang = new Hangend(wortel, mat), kop = () => [HOOFD, HOOFD, 0];
  SLANGEN_KOP.forEach((s, i) => {
    if (i < 2) leg(v.huid, s, opCamera);
    else if (HANGT.has(i)) hang.voeg(i > 22 ? naarBinnen(s) : s, i > 22 ? opHals : kop, i > 22 ? { stijf: 46, demp: 3.4 } : { stijf: 150, demp: 5 });
    else leg(v.hoofd, s);
  });
  SLANGEN_HALS.forEach(([r, t, p, o]) => { // onderkant verdwijnt in de romp
    const [x, y, z] = p[p.length - 1], w = x < 561 ? -1 : 1;
    hang.voeg([r, t, [...p, [x + w * 8, Math.max(y + 60, 1090), z - 30], [x + w * 14, 1170, -20]], o], opHals, { stijf: 105, demp: 5.5, klem: true });
  });
  SLANGEN_ROMP.forEach(([r, t, p, o]) => { // wat onder het beeld doorloopt gaat naar de taille of de arm
    const e = p[p.length - 1], in_ = ([x, y, z]) => [561 + Math.max(-508, Math.min(508, x - 561)), y, z]; let q = p.map(in_);
    if (e[1] > 1400) q = [...q.slice(0, -1), [in_(e)[0], 1440, e[2]], [in_(e)[0], 1640, e[2] - 40]].map(taps);
    leg(v.borst, [r, t, q, o]);
  });
  bundelHoofd(v.hoofd); bundelHals(v.huid); bundelRomp(v.borst);
  return { hang };
}

const om = new V3(), plekM = new V3(), lok = new V3();
// Slangen blijven buiten de halsringen, de kraag en het hoofd.
function maakBotsen(b) {
  const R = HALS.straal * k(0) / 100, onder = P(0, 742).y, rust = b.hoofd.userData.rust, ringen = HUID.slice(1, -2).map(n => b[n]);
  return kt => {
    for (let i = 1; i < kt.n - 1; i++) {
      if (!kt.los[i]) continue; const p = kt.p[i], q = kt.rust[i], s = kt.straal;
      if (q.y < onder) for (const r of ringen) {
        plekM.setFromMatrixPosition(r.matrixWorld); const dy = p.y - plekM.y; if (Math.abs(dy) > 0.2) continue;
        om.set(p.x - plekM.x, 0, p.z - plekM.z); const l = om.length(), m = Math.min(R + s + 0.02, Math.hypot(q.x, q.z) - 0.005); if (l < m && l > 1e-4) { om.multiplyScalar((m - l) / l); p.add(om); } break;
      }
      if (kt.bind[i][0] >= HOOFD - 1 && q.y < onder) { b.hoofd.worldToLocal(lok.copy(p)); const top = Math.max(q.y, onder - s) - rust.y; if (lok.y > top) { lok.y = top; p.copy(b.hoofd.localToWorld(lok)); } }
    }
  };
}

export class KabelWerk {
  constructor(b, { hang }) {
    this.b = b; this.hang = hang; this.botten = HUID.map(n => b[n]);
    this.botten.forEach(q => { q.updateWorldMatrix(true, false); q.userData.rust = new V3().setFromMatrixPosition(q.matrixWorld); });
    this.terug = this.botten.map(q => q.matrixWorld.clone().invert()); this.m = this.botten.map(() => new THREE.Matrix4()); this.botsen = maakBotsen(b);
  }
  stap(dt) {
    this.botten.forEach((q, i) => this.m[i].multiplyMatrices(q.matrixWorld, this.terug[i]));
    const n = Math.max(1, Math.ceil(dt / 0.0125)), h = dt / n;
    for (const { keten } of this.hang.lijst) { keten.volg(this.m); for (let i = 0; i < n; i++) keten.stap(h, this.m, this.botsen); }
  }
  schrijf() { this.hang.schrijf(this.m); }
  // dichtstbijzijnde slang op het scherm, afstand in ndc
  zoek(x, y, camera, bereik) {
    let best = null, d0 = bereik; const v = camera.aspect;
    for (const kt of this.hang.lijst.map(q => q.keten)) for (let i = 1; i < kt.n - 1; i++) {
      if (!kt.los[i] || kt.stijf[i] > 800) continue; ZW.copy(kt.p[i]).project(camera); const d = Math.hypot((ZW.x - x) * v, ZW.y - y); if (d < d0) { d0 = d; best = { keten: kt, i, z: ZW.z }; }
    }
    return best;
  }
}

// Hoofd: draden over een ovaal, om en om van boven naar onder en rondom.
function bundelHoofd(v) {
  const r = kans(21), { x, y, rx, ry, rz, draden } = KOP;
  // de garage linksonder blijft leeg: alles wijkt erachter
  const vrij = (px, py, z) => { const d = Math.max(Math.abs(px - 256) - 164, Math.abs(py - 585) - 103, 0), f = Math.min(1, d / 60); return P(px, py, z > -6 ? -6 + (z + 6) * f * f * (3 - 2 * f) : z); };
  const op = (a, b, s) => { // a: om de y as, b: hoogte
    const c = Math.cos(b), q = (w, e) => Math.sign(w) * Math.abs(w) ** e;
    return vrij(x + q(Math.sin(a) * c, 0.8) * rx * s, y - q(Math.sin(b), 0.85) * ry * s, q(Math.cos(a) * c, 0.8) * rz * s - 10);
  };
  const kern = new THREE.SphereGeometry(1, 40, 24);
  for (let i = 0, p = kern.attributes.position; i < p.count; i++) {
    const w = new THREE.Vector3().fromBufferAttribute(p, i), u = op(Math.atan2(w.x, w.z), Math.asin(Math.max(-1, Math.min(1, w.y))), 0.95);
    p.setXYZ(i, u.x, u.y, u.z);
  }
  kern.computeVertexNormals(); v.voeg(kern, 'gietsel', null, { tint: 0.4, rand: 'geen' });
  for (let i = 0; i < draden; i++) {
    const pts = [], s0 = 0.96 + r() * 0.07, straal = 6 + r() * 6;
    if (i % 3) {
      const a = (i / draden) * 6.2832 * 7 % 6.2832, dr = (r() - 0.5) * 1.6, f = r() * 6;
      for (let t = 0; t <= 9; t++) { const u = t / 9; pts.push(op(a + dr * u + Math.sin(u * 5 + f) * 0.12, 1.45 - u * 2.9, s0 + Math.sin(u * 9 + f) * 0.012)); }
    } else {
      const b = -1 + 2 * r(), a = r() * 6.28, l = 1.6 + r() * 2.4, f = r() * 6;
      for (let t = 0; t <= 12; t++) { const u = t / 12; pts.push(op(a + l * u, b + Math.sin(u * 4 + f) * 0.22, s0 + 0.02 + Math.sin(u * 7 + f) * 0.012)); }
    }
    v.voeg(slang(pts, straal / 100, { rond: 6, dicht: 0.42 }), 'rubber', null, { tint: 0.7 + r() * 0.8 });
  }
  // losse stukken tussen de schermen
  for (let i = 0; i < 34; i++) {
    const a = 130 + r() * 800, b = 250 + r() * 330, z = 110 + r() * 40, l = 50 + r() * 80, d = (r() - 0.5) * 60; if (a > 60 && a < 470 && b + l > 470) continue;
    v.voeg(slang([P(a, b, z - 30), P(a + d * 0.3, b + l * 0.3, z), P(a + d, b + l * 0.7, z), P(a + d * 1.2, b + l, z - 30)], (5 + r() * 4) / 100, { rond: 7 }), 'rubber', null, { tint: 0.8 + r() * 0.7 });
  }
}

// Hals: een krans van slangen van de onderkant van het hoofd naar de romp.
function bundelHals(v) {
  const r = kans(33), n = 84;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 * 3.0 + r() * 0.2, laag = i % 3, c = Math.cos(a), s = Math.sin(a);
    if (c > 0.72) continue; // voorkant vrij voor de ringen
    const w = 1 - laag * 0.16, y = d => d + (r() - 0.5) * 24, x0 = 553, j = () => (r() - 0.5) * 16;
    const pts = [
      P(x0 + s * 250 * w + j(), y(716), c * 130 * w), P(x0 + s * 222 * w + j(), y(780), c * 125 * w), P(x0 + s * 184 * w + j(), y(850), c * 112 * w),
      P(x0 + s * 176 * w + j(), y(930), c * 108 * w - 4), P(x0 + s * 190 * w + j(), y(1010), c * 112 * w - 8), P(x0 + s * 236 * w + j(), y(1080), c * 120 * w - 12),
    ];
    v.voeg(slang(pts, (7 + r() * 5) / 100, { rond: 6, dicht: 0.55 }), 'rubber', null, { tint: 0.7 + r() * 0.9 }, opHals);
  }
  const kern = new THREE.CylinderGeometry(1.5, 1.5, 3.5, 24, 14, true); kern.userData = { uv: 'houd', rand: 'geen' };
  v.voeg(kern, 'gietsel', new THREE.Matrix4().makeScale(1, 1, 0.5).setPosition(P(553, 900, -62)), { tint: 0.12 }, opHals);
}

// Romp: donkere vulling achter de onderdelen.
function bundelRomp(v) {
  const r = kans(47);
  const top = x => x < 370 ? 900 + ((370 - x) / 370) ** 1.7 * 250 : x > 740 ? 950 + ((x - 740) / 382) ** 1.9 * 250 : 1060;
  for (let i = 0; i < 74; i++) {
    const x = 56 + (i / 73) * 1010 + (r() - 0.5) * 14, laag = i % 3, z = 34 - laag * 34 - Math.abs(x - 561) * 0.03, y = Math.max(top(x), 960) + 26 + laag * 8, uit = (x - 561) * 0.05;
    const pts = [P(x - uit * 2.4, y - 14, z - 70), P(x - uit, y + 16, z - 16)];
    for (let t = 1; t <= 6; t++) pts.push(P(...taps([x + uit * Math.min(t, 4) * 0.4 + (r() - 0.5) * 34, y + 30 + t * (1610 - y) / 6, z + (r() - 0.5) * 26])));
    v.voeg(slang(pts, (9 + r() * 6) / 100, { rond: 6, dicht: 0.42 }), 'rubber', null, { tint: 0.6 + r() * 0.8 });
  }
  for (let i = 0; i < 66; i++) { // over de schouder naar achter
    const L = i % 2 ? 1 : -1, x = 561 + L * (190 + (i / 66) * 300 + r() * 20), y = top(x) + 6 + r() * 14;
    v.voeg(slang([P(x + L * 18, y + 170, 26), P(x + L * 6, y + 60, 24), P(x, y, -30), P(x + L * 4, y + 10, -100), P(x + L * 14, y + 130, -155), P(...taps([x, 1400, -160])), P(...taps([x, 1620, -120]))], (10 + r() * 5) / 100, { rond: 6, dicht: 0.75 }), 'rubber', null, { tint: 0.7 + r() * 0.8 });
  }
  const kern = new THREE.SphereGeometry(1, 30, 18), m = (x, y, z, a, b, c, t = 0.35) =>
    v.voeg(kern.clone(), 'gietsel', plek(x, y, z).multiply(new THREE.Matrix4().makeScale(a, b, c)), { tint: t, rand: 'geen' });
  m(561, 1330, -70, 440, 260, 110); m(561, 1500, -60, 300, 170, 110); m(200, 1240, -70, 150, 230, 66); m(920, 1250, -70, 150, 220, 66); m(561, 1120, -60, 230, 130, 90);
}
