// Bouwstenen: geometrie in beeldpunten van de afbeelding, texturen en materiaal.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CAMERA, STOF } from './figuur.js';
import { hoeken } from './botsing.js';

const { afstand: D, cx: CX, cy: CY } = CAMERA;
export const k = z => (D - z) / D;

// Punt in de afbeelding plus diepte naar wereld. 100 beeldpunten is 1 eenheid.
export function P(px, py, z = 0) {
  const s = k(z) / 100;
  return new THREE.Vector3((px - CX) * s, CY / 100 + (CY - py) * s, z / 100);
}

// Lokale ruimte op een plek in de afbeelding, met draaiing en schuinte.
export function plek(px, py, z = 0, { yaw = 0, pitch = 0, roll = 0, hel = 0, helZ = 0 } = {}) {
  const r = Math.PI / 180, s = k(z) / 100;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch * r, yaw * r, roll * r, 'YXZ'));
  m.multiply(new THREE.Matrix4().set(1, 0, 0, 0, hel, 1, helZ, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  m.premultiply(new THREE.Matrix4().makeScale(s, s, s));
  return m.setPosition(P(px, py, z));
}
export const zet = (m, x, y, z, rx = 0, ry = 0, rz = 0) =>
  m.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));

// Onder het beeld: gewone maten, zonder verkleining door diepte.
export const W = (x, y, z = 0) => new THREE.Vector3((x - CX) / 100, (2 * CY - y) / 100, z / 100);
export function naar(x, y, z = 0, { yaw = 0, pitch = 0, roll = 0, hel = 0 } = {}) {
  const r = Math.PI / 180, m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch * r, yaw * r, roll * r, 'YXZ'));
  if (hel) m.multiply(new THREE.Matrix4().set(1, 0, 0, 0, hel, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  return m.premultiply(new THREE.Matrix4().makeScale(0.01, 0.01, 0.01)).setPosition(W(x, y, z));
}
// Ruimte langs een bot: oorsprong bovenaan, min y naar het volgende gewricht. dik schaalt alleen de dwarsmaat.
export function stuk(a, b, dik = 1, as = null) {
  const y = a.clone().sub(b), L = y.length() * 100; y.normalize(); const x = (as ? as.clone().addScaledVector(y, -as.dot(y)) : new THREE.Vector3().crossVectors(y, new THREE.Vector3(0, 0, 1))).normalize(), z = new THREE.Vector3().crossVectors(x, y);
  return [new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(dik / 100, 0.01, dik / 100)).setPosition(a), L];
}
// Zuiger tussen twee vaste punten. buis en stang zijn eigen botten die zich per beeld op elkaar richten.
// bereik: kortste stand als deel van de rustlengte.
export function zuiger(v, na, nb, a, b, r, kort = 0.72) {
  const d = b.clone().sub(a), L = d.length() * 100, m = langs(a, d), T = kort * L - r * 1.75, S = kort * L - r * 1.35, i = v.lijf.zuigers.length;
  const va = v.lijf.deel(`buis${i}`), vb = v.lijf.deel(`stang${i}`);
  const oog = (w, y) => { w.voeg(cil(r * 0.8, r * 1.7, 18, 1.2), 'donker', zet(m, 0, y, 0, Math.PI / 2), { tint: 1.1 }); w.voeg(cil(r * 0.36, r * 2.1, 12, 1), 'chroom', zet(m, 0, y, 0, Math.PI / 2), { tint: 0.7 }); };
  oog(va, 0); oog(vb, L);
  va.voeg(draai([[0, r * 0.5], [r * 0.8, r * 0.5], [r, r * 0.8], [r, T - r * 0.8], [r * 1.14, T - r * 0.8], [r * 1.14, T - r * 0.2], [r * 0.6, T], [0, T]], 24, 1.2), 'donker', m, { tint: 0.8 });
  va.voeg(buis(r * 1.12, r * 0.95, r * 0.5, 24, 1), 'staal', zet(m, 0, L * 0.16, 0), { tint: 0.9 });
  vb.voeg(cil(r * 0.5, S, 18, 0.6), 'chroom', zet(m, 0, L - S / 2 - r * 0.4, 0), { tint: 1.1 }); vb.voeg(cil(r * 0.72, r * 0.7, 6, 1), 'chroom', zet(m, 0, L - r * 1.1, 0), { tint: 0.7 });
  v.lijf.zuigers.push({ i, na, nb, a: a.clone(), b: b.clone(), L: L / 100, min: kort * L / 100, max: (T + S + r * 0.4 - r * 1.2) / 100 });
}

export function kans(zaad) {
  let a = zaad >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- vormen ---------- */

export const doos = (w, h, d, r = 4, seg = 1) =>
  new RoundedBoxGeometry(w, h, d, Math.min(2, seg), Math.min(r, w / 2.01, h / 2.01, d / 2.01));

export function rondVak(w, h, r, x = 0, y = 0, Soort = THREE.Shape) {
  const s = new Soort(), a = x - w / 2, b = y - h / 2, c = x + w / 2, d = y + h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(a + r, b).lineTo(c - r, b).absarc(c - r, b + r, r, -Math.PI / 2, 0, false)
    .lineTo(c, d - r).absarc(c - r, d - r, r, 0, Math.PI / 2, false)
    .lineTo(a + r, d).absarc(a + r, d - r, r, Math.PI / 2, Math.PI, false)
    .lineTo(a, b + r).absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
export function veelhoek(punten, r = 0) {
  const s = new THREE.Shape(), n = punten.length;
  punten.forEach((p, i) => {
    if (!r) return i ? s.lineTo(...p) : s.moveTo(...p);
    const v = punten[(i + n - 1) % n], w = punten[(i + 1) % n];
    const stap = q => {
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), t = Math.min(r, l / 2.1) / l;
      return [p[0] + dx * t, p[1] + dy * t];
    };
    const a = stap(v), b = stap(w);
    i ? s.lineTo(...a) : s.moveTo(...a);
    s.quadraticCurveTo(p[0], p[1], ...b);
  });
  s.closePath();
  return s;
}
// Plaat met echte gaten. Voorkant ligt op z = 0.
export function plaat(vorm, d = 8, schuin = 2, gaten = []) {
  vorm.holes.push(...gaten);
  const g = new THREE.ExtrudeGeometry(vorm, {
    depth: Math.max(0.1, d - 2 * schuin), bevelEnabled: schuin > 0, bevelThickness: schuin,
    bevelSize: schuin, bevelOffset: -schuin, bevelSegments: 1, curveSegments: 5,
  });
  g.translate(0, 0, -d + schuin);
  g.userData.rand = 'plaat';
  return g;
}

// Draaideel om de y as. Scherpe hoeken krijgen een kleine schuine kant.
export function draai(prof, seg = 24, schuin = 1.5) {
  seg = Math.max(6, Math.round(seg * 0.75));
  const pts = [];
  prof.forEach((p, i) => {
    const a = prof[i - 1], b = prof[i + 1];
    if (!a || !b || !schuin) return pts.push([...p, 0]);
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const c = Math.min(schuin, la * 0.4, lb * 0.4);
    const hoek = Math.abs(((a[0] - p[0]) * (b[1] - p[1]) - (a[1] - p[1]) * (b[0] - p[0])) / (la * lb || 1));
    if (hoek < 0.35 || c < 0.05) return pts.push([...p, 0]);
    pts.push([p[0] + (a[0] - p[0]) * c / la, p[1] + (a[1] - p[1]) * c / la, 0]);
    pts.push([p[0] + (b[0] - p[0]) * c / lb, p[1] + (b[1] - p[1]) * c / lb, 1]);
  });
  const pos = [], nor = [], uv = [], rnd = [], idx = [];
  for (let i = 1; i < pts.length; i++) {
    const [r0, y0] = pts[i - 1], [r1, y1, e] = pts[i];
    const dx = r1 - r0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nr = dy / l, ny = -dx / l, b = pos.length / 3;
    for (let j = 0; j <= seg; j++) {
      const t = (j / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), m = Math.max(r0, r1);
      for (const [r, y] of [[r0, y0], [r1, y1]]) {
        pos.push(r * s, y, r * c); nor.push(nr * s, ny, nr * c); rnd.push(e);
        if (Math.abs(ny) > 0.7) uv.push(r * s / 100, r * c / 100); else uv.push(t * m / 100, y / 100);
      }
      if (j < seg) { const a = b + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('rnd', new THREE.Float32BufferAttribute(rnd, 1));
  g.setIndex(idx);
  g.userData.uv = 'houd';
  return g;
}
export const cil = (r, h, seg, schuin) => draai([[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], seg, schuin);
export const buis = (r, ri, h, seg, schuin) =>
  draai([[ri, -h / 2], [r, -h / 2], [r, h / 2], [ri, h / 2], [ri, -h / 2]], seg, schuin);
export const moer = (r, h) => { const g = draai([[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], 8, 2); return hoekig(g); };
function hoekig(g) {
  const n = g.toNonIndexed(); n.computeVertexNormals(); n.userData = g.userData; return n;
}

// Slang langs punten in wereldruimte. Zelfde aantal punten op elk apparaat.
export function slang(punten, straal, { rond = 8, dicht = 1, ribbel = 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(punten, false, 'centripetal');
  let l = 0; for (let i = 1; i < punten.length; i++) l += punten[i].distanceTo(punten[i - 1]);
  const n = Math.max(6, Math.min(140, Math.round(l / (straal * (ribbel ? 0.45 : 1.5)) * dicht)));
  c.arcLengthDivisions = n * 4;
  const f = c.computeFrenetFrames(n, false), pos = [], nor = [], uv = [], idx = [];
  const p = new THREE.Vector3(), v = new THREE.Vector3(), lengte = c.getLength();
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, p);
    const r = straal * (1 + (ribbel ? (i % 2 ? ribbel : 0) : 0));
    for (let j = 0; j <= rond; j++) {
      const t = (j / rond) * Math.PI * 2;
      v.copy(f.normals[i]).multiplyScalar(-Math.cos(t)).addScaledVector(f.binormals[i], Math.sin(t));
      nor.push(v.x, v.y, v.z); pos.push(p.x + r * v.x, p.y + r * v.y, p.z + r * v.z);
      uv.push(j / rond, (i / n) * lengte * 0.8);
      if (i < n && j < rond) {
        const a = i * (rond + 1) + j, b = a + rond + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.userData = { uv: 'houd', rand: 'geen', kromme: c };
  return g;
}
export const ring = (r, d, seg = 28) => {
  const g = new THREE.TorusGeometry(r, d, 6, seg); g.userData.rand = 'geen'; return g;
};
export const langs = (p, richting, s = 0.01) => new THREE.Matrix4().compose(p,
  new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), richting.clone().normalize()),
  new THREE.Vector3(s, s, s));

/* ---------- verzamelen per bot en materiaal ---------- */

let teller = 0;
export function klaarmaken(g, m, { tint = 1, rand } = {}) {
  const u = g.userData; rand ??= u.rand ?? 'vak';
  const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
  const merk = new Float32Array(n * 3), bron = g.attributes.rnd;
  const uv = u.uv === 'houd' ? g.attributes.uv.array.slice() : new Float32Array(n * 2);
  const ox = (teller * 0.37) % 1, oy = (teller++ * 0.61) % 1;
  for (let i = 0; i < n; i++) {
    const x = Math.abs(nor.getX(i)), y = Math.abs(nor.getY(i)), z = Math.abs(nor.getZ(i));
    let e = 0;
    if (bron) e = bron.getX(i);
    else if (rand === 'vak') e = Math.min(1, (x + y + z - Math.max(x, y, z)) * 1.7);
    else if (rand === 'plaat') e = Math.min(1, Math.min(z, Math.hypot(x, y)) * 1.7);
    merk[i * 3] = e; merk[i * 3 + 1] = tint; merk[i * 3 + 2] = 1;
    if (u.uv !== 'houd') {
      const a = pos.getX(i) / 100, b = pos.getY(i) / 100, c = pos.getZ(i) / 100;
      if (z >= x && z >= y) { uv[i * 2] = a; uv[i * 2 + 1] = b; }
      else if (x >= y) { uv[i * 2] = c; uv[i * 2 + 1] = b; }
      else { uv[i * 2] = a; uv[i * 2 + 1] = c; }
    }
    if (u.uv === 'vast') { uv[i * 2] = g.attributes.uv.getX(i); uv[i * 2 + 1] = g.attributes.uv.getY(i); }
    else { uv[i * 2] = uv[i * 2] * (u.maal ?? 1) + ox; uv[i * 2 + 1] = uv[i * 2 + 1] * (u.maal ?? 1) + oy; }
  }
  const h = new THREE.BufferGeometry();
  h.setAttribute('position', pos.clone()); h.setAttribute('normal', nor.clone());
  h.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  h.setAttribute('merk', new THREE.BufferAttribute(merk, 3));
  h.setIndex(g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i));
  if (m) h.applyMatrix4(m);
  return h;
}

export class Verzamel {
  constructor(bot, mat) { this.bot = bot; this.mat = mat; this.delen = {}; this.klein = {}; this.vormen = []; }
  voeg(g, soort, m, opt) {
    (this.delen[soort] ??= []).push(klaarmaken(g, m, opt));
    if (g.userData.rand !== 'geen' && opt?.rand !== 'geen') this.vormen.push(hoeken(g, m));
    return this;
  }
  // schroef, bout of gat op lokale plek (x, y, z) van matrix m, kijkend langs as
  punt(soort, m, x, y, z = 0, s = 1, as = 'z') {
    const p = new THREE.Vector3(x, y, z).applyMatrix4(m);
    const e = m.elements, a = { x: 0, y: 4, z: 8 }[as];
    let n = new THREE.Vector3(e[a], e[a + 1], e[a + 2]);
    if (as === 'z') n.crossVectors(new THREE.Vector3(e[0], e[1], e[2]), new THREE.Vector3(e[4], e[5], e[6]));
    n.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (teller++ * 1.7) % 6.28));
    const f = s * k(p.z * 100) / 100;
    (this.klein[soort] ??= []).push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(f, f, f)));
    return this;
  }
  klaar() {
    this.bot.updateWorldMatrix(true, false);
    const terug = this.bot.matrixWorld.clone().invert(), uit = [];
    for (const [soort, lijst] of Object.entries(this.delen)) {
      const g = mergeGeometries(lijst); g.applyMatrix4(terug);
      const mesh = new THREE.Mesh(g, this.mat[soort]);
      mesh.castShadow = soort !== 'glas' && soort !== 'rubber'; mesh.receiveShadow = true; mesh.name = soort;
      this.bot.add(mesh); uit.push(mesh);
    }
    for (const [soort, lijst] of Object.entries(this.klein)) {
      const mesh = new THREE.InstancedMesh(kleinGoed(soort), this.mat[soort === 'gat' ? 'zwart' : 'schroef'], lijst.length);
      lijst.forEach((m, i) => mesh.setMatrixAt(i, m.premultiply(terug)));
      mesh.receiveShadow = true; mesh.name = soort; this.bot.add(mesh);
    }
    return uit;
  }
}

// Buigzame delen: elk punt hangt aan twee botten. gewicht(p) geeft [bot, bot, deel van de tweede].
export class VerzamelHuid extends Verzamel {
  constructor(ouder, botten, mat) { super(ouder, mat); this.botten = botten; }
  voeg(g, soort, m, opt, gewicht) {
    const h = g.userData.klaar ? g : klaarmaken(g, m, opt), n = h.attributes.position.count, p = new THREE.Vector3();
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const [a, b, f] = gewicht(p.fromBufferAttribute(h.attributes.position, i)); si[i * 4] = a; si[i * 4 + 1] = b; sw[i * 4] = 1 - f; sw[i * 4 + 1] = f; }
    h.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); h.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    (this.delen[soort] ??= []).push(h); return this;
  }
  klaar() {
    this.botten.forEach(b => b.updateWorldMatrix(true, false)); const s = new THREE.Skeleton(this.botten), uit = [];
    for (const [soort, lijst] of Object.entries(this.delen)) {
      const mesh = new THREE.SkinnedMesh(mergeGeometries(lijst), this.mat[soort]);
      mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = soort; this.bot.add(mesh); mesh.bind(s); uit.push(mesh);
    }
    return uit;
  }
}

// Hele lijf in een keer: stijve delen hangen voor vol gewicht aan een bot, slangen aan twee.
export class Lijfhuid extends VerzamelHuid {
  constructor(ouder, botten, namen, mat) { super(ouder, botten, mat); this.nr = Object.fromEntries(namen.map((n, i) => [n, i])); this.zuigers = []; this.per = {}; }
  deel(naam) {
    const i = this.nr[naam]; if (i === undefined) throw new Error('geen bot ' + naam); const vol = () => [i, i, 0], vormen = (this.per[naam] ??= []);
    return {
      vormen,
      voeg: (g, soort, m, opt, gewicht) => { if (!gewicht && g.userData.rand !== 'geen' && opt?.rand !== 'geen') vormen.push(hoeken(g, m)); this.voeg(g, soort, m, opt, gewicht ?? vol); },
      punt: (soort, m, x, y, z = 0, s = 1, as = 'z') => {
        const t = { klein: {}, punt: Verzamel.prototype.punt }; t.punt(soort, m, x, y, z, s, as);
        const g = kleinGoed(soort, true).clone(); g.applyMatrix4(t.klein[soort][0]); g.userData = { klaar: true };
        this.voeg(g, soort === 'gat' ? 'zwart' : 'schroef', null, {}, vol);
      },
    };
  }
}

const kleinCache = {};
function kleinGoed(soort, licht = false) {
  const sleutel = soort + licht, N = licht ? 11 : 24; if (kleinCache[sleutel]) return kleinCache[sleutel];
  const op = new THREE.Matrix4().makeRotationX(Math.PI / 2), d = [];
  const ster = (r, n) => {
    const s = new THREE.Shape();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * 6.2832, q = i % 2 ? r * 0.55 : r;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
    }
    return new THREE.ShapeGeometry(s);
  };
  if (soort === 'schroef') {
    d.push(klaarmaken(draai([[11.5, -1], [11.5, 0.3], [9, 0.3]], N, 0), op, { tint: 0.12 }));
    d.push(klaarmaken(draai([[9, -1], [9, 2], [7.4, 4], [5.5, 4.8], [0, 4.8]], N, licht ? 0 : 0.6), op));
    d.push(klaarmaken(ster(4.6, 5), new THREE.Matrix4().makeTranslation(0, 0, 5), { tint: 0.02 }));
  } else if (soort === 'bout') {
    d.push(klaarmaken(draai([[13, -1], [13, 2.5], [9, 2.5], [9, 13], [5.5, 13], [5.5, 11]], N, 1), op));
    d.push(klaarmaken(new THREE.CircleGeometry(5.6, 6), new THREE.Matrix4().makeTranslation(0, 0, 11), { tint: 0.03 }));
  } else {
    d.push(klaarmaken(new THREE.CircleGeometry(5, licht ? 9 : 14), new THREE.Matrix4().makeTranslation(0, 0, 0.6), { tint: 0.4 }));
  }
  return (kleinCache[sleutel] = mergeGeometries(d));
}

/* ---------- texturen ---------- */

const mod = (a, n) => ((a % n) + n) % n;
function ruis(zaad) {
  const r = kans(zaad), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r();
  return (x, y, per) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const q = (a, b) => t[(mod(a, per) + mod(b, per) * 251 + per * 7) & 65535];
    const a = q(xi, yi), b = q(xi + 1, yi), c = q(xi, yi + 1), d = q(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
function naarTextuur(data, n) {
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
function normaalUit(h, n, kracht) {
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    const dx = (h[y * n + mod(x - 1, n)] - h[y * n + mod(x + 1, n)]) * kracht;
    const dy = (h[mod(y - 1, n) * n + x] - h[mod(y + 1, n) * n + x]) * kracht;
    const l = 1 / Math.hypot(dx, dy, 1);
    d[i * 4] = (dx * l * 0.5 + 0.5) * 255; d[i * 4 + 1] = (dy * l * 0.5 + 0.5) * 255;
    d[i * 4 + 2] = (l * 0.5 + 0.5) * 255; d[i * 4 + 3] = 255;
  }
  return naarTextuur(d, n);
}
export function maakTexturen() {
  // metaal: kristalvlakken, deuken, putjes en krassen
  const N = 512, C = 26, h = new Float32Array(N * N), slijt = new Uint8Array(N * N * 4);
  const r = kans(11), n1 = ruis(5), cel = Array.from({ length: C * C }, () => [r(), r(), r() - 0.5, r() - 0.5, r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    const wu = u * C + (n1(u * 16, v * 16, 16) - 0.5) * 0.7, wv = v * C + (n1(u * 16 + 5, v * 16 + 3, 16) - 0.5) * 0.9;
    const cx = Math.floor(wu), cy = Math.floor(wv); let best = 9, tw = 9, bc = null, bx = 0, by = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const c = cel[mod(cy + j, C) * C + mod(cx + i, C)], dx = cx + i + c[0] - wu, dy = cy + j + c[1] - wv;
      const d = Math.abs(dx) + Math.abs(dy) * 0.8 + Math.hypot(dx, dy) * 0.4;
      if (d < best) { tw = best; best = d; bc = c; bx = dx; by = dy; } else if (d < tw) tw = d;
    }
    const grof = n1(u * 5, v * 5, 5) * 0.55 + n1(u * 11, v * 11, 11) * 0.3 + n1(u * 27, v * 27, 27) * 0.15;
    const fijn = n1(u * 60, v * 60, 60) * 0.6 + n1(u * 128, v * 128, 128) * 0.4;
    const i = y * N + x;
    h[i] = (bx * bc[2] + by * bc[3]) * 0.8 * Math.min(1, (tw - best) * 3) + grof * 0.8 + fijn * 0.06;
    slijt[i * 4 + 1] = Math.min(255, Math.max(0, (grof * 1.5 - 0.25 + (fijn - 0.5) * 0.35 + (bc[4] - 0.5) * 0.3) * 255));
    slijt[i * 4 + 2] = 30 + bc[4] * 120 + grof * 75 + fijn * 30;
    slijt[i * 4 + 3] = 0;
  }
  const stip = (x, y, s, diep, licht) => {
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const w = Math.max(0, 1 - Math.hypot(i, j) / s); if (!w) continue;
      const q = mod(y + j, N) * N + mod(x + i, N);
      h[q] -= diep * w; slijt[q * 4] = Math.max(slijt[q * 4], licht * Math.min(1, w * 2.2));
    }
  };
  for (let i = 0; i < 900; i++) stip((r() * N) | 0, (r() * N) | 0, 0.9 + r() * r() * 3.2, 0.25, 90 + r() * 165);
  for (let i = 0; i < 90; i++) {
    let x = r() * N, y = r() * N; const a = r() * 6.28, l = 12 + r() * r() * 120, s = 0.4 + r() * 0.6;
    for (let t = 0; t < l; t++) {
      const q = mod(Math.round(y), N) * N + mod(Math.round(x), N), f = Math.sin(Math.PI * t / l) * s;
      h[q] -= 0.16 * f; slijt[q * 4 + 3] = Math.max(slijt[q * 4 + 3], 230 * f);
      x += Math.cos(a + t * 0.002); y += Math.sin(a + t * 0.002);
    }
  }
  // rubber: rimpels in de lengte met barstjes
  const M = 256, g = new Float32Array(M * M), n2 = ruis(9);
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const u = x / M, v = y / M;
    const w = n2(u * 6, v * 10, 6) * 1.2, a = n2(u * 12 + w, v * 34, 64), b = n2(u * 40, v * 20, 40);
    g[y * M + x] = Math.pow(Math.abs(a - 0.5) * 2, 0.6) * 1.1 + b * 0.45 + n2(u * 4, v * 4, 4) * 1.4;
  }
  // geweven band
  const W = 128, b = new Float32Array(W * W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const s = (y >> 2) & 1, t = Math.abs(((x + s * 4) % 8) - 3.5) / 4;
    b[y * W + x] = (1 - t * t) * 0.35 + Math.sin((y / 4) * Math.PI) ** 2 * 1.5 + n2(x / 8, y / 8, 16) * 0.7;
  }
  return { metaal: normaalUit(h, N, 2.4), slijt: naarTextuur(slijt, N), rubber: normaalUit(g, M, 1.6), weef: normaalUit(b, W, 1.3) };
}

/* ---------- materiaal ---------- */

// Twee lampjes in de garage. Ze geven alleen dichtbij licht.
export const LAMP = { p: [new THREE.Vector3(), new THREE.Vector3()], k: { value: 0 } };
const grijs = v => new THREE.Color().setRGB(v, v, v);
const KOP = `attribute vec3 merk; varying vec3 vMerk;\n`;
export function maakMateriaal(tex) {
  const uit = {};
  for (const [naam, s] of Object.entries(STOF)) {
    const m = new THREE.MeshStandardMaterial({
      color: grijs(s.kleur), roughness: s.ruw, metalness: s.metaal ?? 0,
      normalMap: tex[s.normaal ?? 'metaal'], normalScale: new THREE.Vector2(s.diep ?? 0.5, s.diep ?? 0.5),
      envMapIntensity: s.spiegel ?? 1, side: s.dubbel ? THREE.DoubleSide : THREE.FrontSide,
    });
    const eigen = {
      tSlijt: { value: tex.slijt }, uKaal: { value: s.kaal ?? s.kleur }, uRuwKaal: { value: s.ruwKaal ?? s.ruw },
      uSlijt: { value: new THREE.Vector4(s.rand ?? 0, s.vlek ?? 9, s.stip ?? 0, s.kras ?? 0) },
      uVlam: { value: s.vlam ?? 0.3 }, uUv: { value: new THREE.Vector2(...(s.uv ?? [0.5, 0.5])) }, uLamp: { value: LAMP.p }, uLampK: LAMP.k,
    };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, eigen);
      sh.vertexShader = KOP + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMerk = merk;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvNormalMapUv = uv * uUv;').replace('#include <common>', '#include <common>\nuniform vec2 uUv;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vMerk; uniform sampler2D tSlijt; uniform vec4 uSlijt; uniform float uKaal, uRuwKaal, uVlam; uniform vec3 uLamp[2]; uniform float uLampK; float kaal;`)
        .replace('#include <map_fragment>', `
          vec4 sa = texture2D(tSlijt, vNormalMapUv), sb = texture2D(tSlijt, vNormalMapUv * 0.31 + 0.17);
          float vlek = sa.g * 0.55 + sb.g * 0.45;
          kaal = smoothstep(0.42, 0.62, vMerk.x * (0.35 + 0.75 * vlek) * uSlijt.x);
          kaal = max(kaal, smoothstep(uSlijt.y, uSlijt.y + 0.03, vlek + vMerk.x * 0.18));
          kaal = max(kaal, max(sa.r * uSlijt.z, sa.a * uSlijt.w));
          diffuseColor.rgb *= 1.0 - uVlam + 2.0 * uVlam * (sa.b * 0.6 + sb.g * 0.4);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(uKaal), kaal) * vMerk.y;`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(roughness * (0.8 + 0.4 * sb.g), uRuwKaal, kaal);`)
        .replace('#include <metalnessmap_fragment>', `float metalnessFactor = mix(metalness, max(metalness, 0.9), kaal);`)
        .replace('#include <aomap_fragment>', `
          float ao = vMerk.z; reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao * ao;
          reflectedLight.directDiffuse *= mix(0.35, 1.0, ao); reflectedLight.directSpecular *= mix(0.15, 1.0, ao);
          if (uLampK > 0.001) for (int i = 0; i < 2; i++) { vec3 lv = (viewMatrix * vec4(uLamp[i], 1.0)).xyz + vViewPosition; float d2 = dot(lv, lv); if (d2 < 9.0) { vec3 ld = lv / sqrt(d2 + 1e-5); float nl = max(0.0, dot(normal, ld)), sp = pow(max(0.0, dot(normal, normalize(ld + geometryViewDir))), 22.0); reflectedLight.directDiffuse += diffuseColor.rgb * uLampK * (nl * 0.62 + sp * 0.9 + 0.05) * smoothstep(9.0, 0.0, d2) / (0.22 + d2 * 1.1) * mix(0.55, 1.0, ao); } }`);
    };
    m.customProgramCacheKey = () => 'stof';
    m.name = naam; uit[naam] = m;
  }
  uit.glas = maakGlas(); uit.zwart = new THREE.MeshBasicMaterial({ color: grijs(0.0025) }); uit.licht = maakLicht(); uit.lamp = new THREE.MeshBasicMaterial({ color: 0x000000 }); uit.waas = maakWaas(); uit.rook = maakRook(); uit.gloed = maakGloed();
  return uit;
}
// Waas van draaiende bladen: twee uitgesmeerde vegen.
function maakWaas() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uSterk: { value: 0 }, uHoek: { value: 0 } },
    vertexShader: 'varying vec2 v; uniform float uHoek; void main(){ v = position.xz; float r = length(v), a = atan(v.y, v.x) - uHoek; vec3 p = position; p.y += r * 0.07 + sin(a * 2.0) * 0.13 * smoothstep(0.1, 0.7, r) * r; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float uSterk, uHoek; void main(){ float r = length(v) * 1.0, a = atan(v.y, v.x) - uHoek, l = pow(abs(cos(a)), 7.0), s = 0.5 + 0.5 * sin(r * 34.0 + sin(a * 2.0) * 1.5);
      float m = smoothstep(0.24, 0.42, r) * smoothstep(1.0, 0.90, r); gl_FragColor = vec4(vec3(0.05 + 0.13 * l + 0.04 * s), m * (0.13 + 0.8 * l) * uSterk);
      #include <colorspace_fragment>
    }` });
}
// Zilveren gloed die op de hartslag aanzwelt.
function maakGloed() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPuls: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float uPuls; void main(){ float d = length((v - vec2(0.0, 1.25)) * vec2(1.0, 0.85)); gl_FragColor = vec4(vec3((0.03 + 0.55 * uPuls) * exp(-d * d * 0.75) + 0.05 * uPuls), 1.0); }` });
}
// Rookwolkjes: zachte bolletjes die uitzetten en oplossen.
function maakRook() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 aPlek; attribute vec2 aStaat; varying vec2 v; varying vec2 vS; void main(){ v = position.xy; vS = aStaat; vec4 c = viewMatrix * vec4(aPlek.xyz, 1.0); float s = sin(aStaat.y), k = cos(aStaat.y); c.xy += mat2(k, -s, s, k) * position.xy * aPlek.w; gl_Position = projectionMatrix * c; }',
    fragmentShader: `varying vec2 v; varying vec2 vS; void main(){ float r = length(v), b = 0.5 + 0.25 * sin(v.x * 5.0 + vS.y * 9.0) * sin(v.y * 6.0 + vS.y * 5.0); float a = smoothstep(1.0, 0.15, r + b * 0.35); if (a * vS.x < 0.004) discard;
      gl_FragColor = vec4(vec3(0.34 + 0.34 * smoothstep(-0.8, 0.9, v.y * 0.8 - v.x * 0.4)), a * vS.x);
      #include <colorspace_fragment>
    }` });
}
// Stralend vlak: helderheid staat in de tint.
function maakLicht() {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 merk; varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = merk.y;'); s.fragmentShader = 'varying float vL;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= vL * vL * 1.6;'); }; return m;
}
// Bol zwart glas met lichte pixels eronder. De softbox spiegelt mee met kijkhoek en stand van het hoofd.
function maakGlas() {
  return new THREE.ShaderMaterial({
    uniforms: { uLicht: { value: 1 }, tBeeld: { value: null }, uAtlas: { value: new THREE.Vector2(256, 248) }, uVak: { value: Array.from({ length: 11 }, () => new THREE.Vector4()) } },
    vertexShader: `attribute vec3 merk; uniform vec4 uVak[11]; varying vec2 vU; varying vec3 vN, vW; flat varying vec4 vVak; void main(){ vU = uv; vN = mat3(modelMatrix) * normal;
      vVak = uVak[int(merk.y + 0.5)]; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vN, vW; flat varying vec4 vVak; uniform float uLicht; uniform sampler2D tBeeld; uniform vec2 uAtlas;
      float vak(vec2 q, vec2 c, float a, vec2 h, vec2 s){ q -= c; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
        vec2 e = smoothstep(h + s, h - s, abs(q)); return e.x * e.y; }
      float pix(vec2 c){ c = clamp(c, vec2(0.5), vVak.zw - 0.5); return texture2D(tBeeld, (vVak.xy + c) / uAtlas).r; }
      void main(){
        vec2 p = vU * 2.0 - 1.0; vec3 n = normalize(vN), x = normalize(cross(vec3(0.0, 1.0, 0.0), n)), y = cross(n, x);
        n = normalize(n + (x * p.x + y * p.y) * 0.3);
        vec3 i = normalize(vW - cameraPosition), r = reflect(i, n); vec2 q = r.xy / max(0.2, r.z);
        float f = 0.04 + 0.96 * pow(1.0 - max(0.0, dot(-i, n)), 5.0);
        float l = vak(q, vec2(0.40, 0.56), 0.30, vec2(0.12, 0.01), vec2(0.24, 0.08)) * 0.30;
        l += f * (0.10 + 0.25 * smoothstep(-0.2, 1.2, q.y));
        float rand = smoothstep(1.0, 0.93, max(abs(p.x), abs(p.y)));
        // raster: elk beeldpunt is een klein vlakje, ver weg vloeit het samen
        vec2 c = vU * vVak.zw, g = fract(c) - 0.5; float w = max(fwidth(c.x), fwidth(c.y));
        vec2 m = smoothstep(vec2(0.46 + w * 0.5), vec2(0.40 - w * 0.5), abs(g)); float stip = mix(m.x * m.y, 0.72, smoothstep(0.35, 0.8, w));
        float b = pix(floor(c) + 0.5), gloed = (pix(c + vec2(2.5, 0.0)) + pix(c - vec2(2.5, 0.0)) + pix(c + vec2(0.0, 2.5)) + pix(c - vec2(0.0, 2.5))) * 0.25;
        float e = b * b * stip * 1.15 + gloed * 0.045;
        gl_FragColor = vec4(vec3(0.0012 + (l * rand + e * smoothstep(1.0, 0.97, max(abs(p.x), abs(p.y)))) * uLicht), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
