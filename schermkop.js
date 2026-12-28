// Asymmetrische multi-scherm robotkoppen met gemengde verticale (staand) en horizontale (liggend) schermen
// van verschillende afmetingen:
// - 'groot'    : 6 schermen (3 verticaal + 3 horizontaal, sterk uiteenlopende maten) + camera + sensoren + kabels
// - 'draadje'  : 4 schermen (2 verticaal + 2 horizontaal, variërende maten)
// - 'broertje' : 3 schermen (1 hoog verticaal + 1 breed horizontaal + 1 klein compact)
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, plaat, rondVak, slang, Verzamel, kans } from './vorm.js';

const V3 = THREE.Vector3, H = Math.PI / 2;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));

// Elk scherm: { x, y, w, h, z, slot } gecentreerd rond (0, 0)
export const KOP_LAYOUT = {
  groot: {
    kast: [820, 530, 240],
    schermen: [
      { x: -332, y: 122, w: 184, h: 290, z: 188, slot: 0 }, // hoog verticaal linksboven
      { x: 24,   y: 174, w: 438, h: 194, z: 208, slot: 1 }, // groot panoramisch horizontaal middenboven
      { x: 356,  y: 148, w: 162, h: 224, z: 184, slot: 2 }, // compact verticaal rechtsboven
      { x: -294, y: -130, w: 280, h: 150, z: 192, slot: 3 }, // medium horizontaal linksonder
      { x: 10,   y: -132, w: 228, h: 334, z: 218, slot: 4 }, // dominant hoog verticaal middenonder
      { x: 274,  y: -98,  w: 178, h: 112, z: 198, slot: 5 }, // klein horizontaal rechtsonder
    ],
    mini: { x: 184, y: 226, w: 72, h: 52, z: 224 },
    camera: [-318, 354, 56], sensor: [-146, 336, 50], koel: [126, 356, 22], halsStam: false,
  },
  draadje: {
    kast: [650, 440, 225],
    schermen: [
      { x: -112, y: 120,  w: 374, h: 184, z: 178, slot: 1 }, // groot breed horizontaal linksboven
      { x: 214,  y: 18,   w: 184, h: 336, z: 192, slot: 4 }, // lang slank verticaal rechts
      { x: -236, y: -114, w: 148, h: 214, z: 168, slot: 0 }, // klein verticaal linksonder
      { x: -22,  y: -118, w: 226, h: 136, z: 176, slot: 3 }, // compact horizontaal middenonder
    ],
    mini: { x: 22, y: 174, w: 64, h: 46, z: 194 },
    camera: [-238, 286, 48], sensor: [-88, 272, 44], koel: [126, 286, 22], halsStam: true,
  },
  broertje: {
    kast: [560, 390, 215],
    schermen: [
      { x: -176, y: 8,   w: 196, h: 316, z: 182, slot: 4 }, // hoog opvallend verticaal links
      { x: 112,  y: 88,  w: 318, h: 166, z: 176, slot: 1 }, // breed panoramisch rechtsboven
      { x: 84,   y: -96, w: 192, h: 118, z: 170, slot: 5 }, // klein compact rechtsonder
    ],
    mini: { x: 216, y: 134, w: 58, h: 42, z: 190 },
    camera: null, sensor: [-126, 232, 42], koel: [84, 236, 18], halsStam: true,
  },
};

function pasAO(meshes, schaal, func) {
  const p = new V3(), n = new V3();
  for (const m of meshes) {
    const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, merk = m.geometry.attributes.merk;
    if (!merk) continue;
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).divideScalar(schaal);
      if (nor) n.fromBufferAttribute(nor, i); else n.set(0, 1, 0);
      merk.setZ(i, kl(func(p, n), 0.38, 1.0));
    }
    merk.needsUpdate = true;
  }
}

function vlakGlas(w, h, slot) {
  const g = new THREE.PlaneGeometry(w, h);
  const merk = new Float32Array(4 * 3);
  for (let i = 0; i < 4; i++) { merk[i * 3 + 1] = slot; merk[i * 3 + 2] = 1; }
  g.setAttribute('merk', new THREE.Float32BufferAttribute(merk, 3));
  return g;
}

export function bouwSchermKop(mat, { variant = 'draadje', schaal = 0.0028, zaad = 31 } = {}) {
  const L = KOP_LAYOUT[variant] ?? KOP_LAYOUT.draadje;
  const S = schaal, B = new THREE.Matrix4().makeScale(S, S, S), z = (...a) => zet(B, ...a);
  const pt = (x, y, q = 0) => new V3(x * S, y * S, q * S), r = kans(zaad);
  const groep = new THREE.Group(); groep.name = 'schermKop_' + variant;

  const v = new Verzamel(groep, mat);
  const voeg = (g, soort, m, o) => { g.userData.maal = variant === 'groot' ? 1.25 : 1.5; v.voeg(g, soort, m, o); };
  const punt = (soort, m, x, y, q, sc = 1) => v.punt(soort, m, x, y, q, sc * (S / 0.01) * 0.95);
  const lijn = (pts, rad, soort, tint, o = {}) => voeg(slang(pts.map(q => pt(...q)), rad * S, { rond: 7, dicht: 0.75, ...o }), soort, null, { tint });

  const [kw, kh, kd] = L.kast;
  // Optionele geribbelde halsstam voor Draadje & Broertje (Grote robot heeft zijn eigen 7-ring nek!)
  if (L.halsStam) {
    const baseY = -kh * 0.5 - 42;
    voeg(cil(64, 175, 22, 3), 'donker', z(0, baseY, -16), { tint: 1.05 });
    for (let i = 0; i < 4; i++) voeg(buis(76, 58, 15, 22, 2), 'staal', z(0, baseY + 46 - i * 32, -16), { tint: 0.92 });
  }

  // Massieve donkere achterbehuizing + achterpaneel met koelsleuven
  voeg(doos(kw, kh, kd, 68, 3), 'gietsel', z(0, 0, -14), { tint: 1.05 });
  voeg(doos(kw * 0.84, kh * 0.82, 105, 52, 3), 'gietsel', z(0, -10, -kd * 0.5 - 48), { tint: 1.25 });
  const achterZ = -kd * 0.5 - 102;
  const achterM = z(0, 0, achterZ, 0, Math.PI, 0);
  voeg(plaat(rondVak(kw * 0.56, kh * 0.56, 26), 18, 4, Array.from({ length: 7 }, (_, i) => rondVak(13, kh * 0.28, 5, -96 + i * 32, 0, THREE.Path))), 'staal', achterM, { tint: 0.85 });
  voeg(plaat(rondVak(kw * 0.42, kh * 0.36, 12), 4, 0), 'zwart', zet(achterM, 0, 0, -12));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) punt('schroef', achterM, sx * kw * 0.23, sy * kh * 0.21, 0, 1.05);

  // Zijbeugels links en rechts
  const zx = kw * 0.5 + 32;
  for (const s of [-1, 1]) {
    voeg(doos(42, kh * 0.48, 86, 12, 2), 'staal', z(s * zx, -8, 14), { tint: 0.92 });
    voeg(cil(32, 40, 22, 2), 'donker', z(s * (zx + 24), 38, 16, 0, 0, H), { tint: 1.05 });
    voeg(cil(18, 22, 16, 1.5), 'chroom', z(s * (zx + 40), 38, 16, 0, 0, H), { tint: 0.85 });
    voeg(doos(30, 88, 52, 8, 2), 'gietsel', z(s * (zx + 6), -96, 8), { tint: 1.4 });
  }

  // Bovenbouw: optionele camera linksboven + dubbele sensor + koelblok
  if (L.camera) {
    const camM = z(...L.camera);
    voeg(doos(150, 130, 130, 22, 3), 'staal', camM, { tint: 0.96 });
    voeg(draai([[0, 0], [54, 0], [56, 18], [50, 34], [42, 40], [0, 40]], 26, 2), 'donker', zet(camM, 0, 0, 60, H), { tint: 1.05 });
    voeg(buis(44, 30, 16, 24, 1.5), 'staal', zet(camM, 0, 0, 94, H), { tint: 0.9 });
    voeg(cil(28, 6, 22, 0), 'zwart', zet(camM, 0, 0, 90, H));
    voeg(new THREE.SphereGeometry(24, 18, 12, 0, Math.PI * 2, 0, 1.15), 'spiegel', zet(camM, 0, 0, 78, H), { rand: 'geen' });
  }
  if (L.sensor) {
    const senM = z(...L.sensor);
    voeg(doos(136, 78, 92, 14, 2), 'staal', senM, { tint: 0.92 });
    for (const sx of [-26, 26]) {
      voeg(buis(22, 14, 12, 18, 1.2), 'donker', zet(senM, sx, 0, 46, H), { tint: 1.0 });
      voeg(cil(14, 4, 16, 0), 'zwart', zet(senM, sx, 0, 46, H));
    }
  }
  if (L.koel) {
    const topM = z(...L.koel);
    voeg(plaat(rondVak(240, 108, 16), 104, 6, Array.from({ length: 6 }, (_, i) => rondVak(10, 52, 4, 14 + i * 19, 0, THREE.Path))), 'staal', zet(topM, 0, 0, 52), { tint: 0.92 });
    voeg(plaat(rondVak(130, 68, 8), 4, 0), 'zwart', zet(topM, 60, 0, 38));
  }

  // Karakteristieke kabelboogjes bovenop, tussen de schermen en onder de kaken
  const tx = kw * 0.44, ty = kh * 0.56;
  lijn([[-tx, ty + 20, 40], [-tx - 46, ty + 34, 28], [-tx - 62, ty - 28, 16], [-tx - 38, ty - 110, 12]], 13, 'rubber', 1.35, { ribbel: 0.16 });
  lijn([[42, ty + 46, 36], [58, ty + 98, 24], [104, ty + 104, 20], [136, ty + 62, 24]], 14, 'rubber', 1.4, { ribbel: 0.14 });
  for (const s of [-1, 1]) {
    lijn([[s * (kw * 0.42), -kh * 0.42, 46], [s * (kw * 0.34), -kh * 0.58, 24], [s * (kw * 0.2), -kh * 0.65, -8], [s * 72, -kh * 0.68, -16]], 13, 'rubber', 1.35);
    lijn([[s * (kw * 0.3), -kh * 0.44, 66], [s * (kw * 0.24), -kh * 0.6, 40], [s * (kw * 0.12), -kh * 0.68, 10], [s * 54, -kh * 0.7, 2]], 12, 'rubber', 1.45);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 7 - 0.5) * 2.1;
    lijn([[Math.sin(a) * kw * 0.46, kh * 0.42 + (r() - 0.5) * 44, -22], [Math.sin(a) * kw * 0.5, 40, -56], [Math.sin(a) * kw * 0.42, -kh * 0.36, -48]], 11, 'rubber', 0.9 + r() * 0.6);
  }

  // Alle schermen in deze layout (staand én liggend, variërende groottes!)
  const hitVakken = [];
  for (const sc of L.schermen) {
    const { x: mx, y: my, w, h: g, z: sz, slot } = sc;
    const gw = w - 34, gh = g - 34, mz = sz - 24;
    const fm = z(mx, my, mz);
    voeg(plaat(rondVak(w - 4, g - 4, 16), 28, 5, [rondVak(gw + 10, gh + 10, 14, 0, 0, THREE.Path)]), 'staal', fm, { tint: 0.98 });
    voeg(plaat(rondVak(gw + 14, gh + 14, 15), 12, 3, [rondVak(gw, gh, 10, 0, 0, THREE.Path)]), 'donker', zet(fm, 0, 0, -4), { tint: 0.78 });
    voeg(doos(w + 4, g + 4, 48, 14, 2), 'gietsel', zet(fm, 0, 0, -36), { tint: 1.35 });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) punt('schroef', fm, sx * (w / 2 - 14), sy * (g / 2 - 14), 0, 0.95);
    const gl = new THREE.Mesh(vlakGlas((gw + 4) * S, (gh + 4) * S, slot), mat.glas);
    gl.position.set(mx * S, my * S, (mz - 9) * S);
    gl.frustumCulled = false;
    groep.add(gl);
    hitVakken.push({
      slot,
      min: new V3((mx - gw / 2) * S, (my - gh / 2) * S, (mz - 9) * S),
      max: new V3((mx + gw / 2) * S, (my + gh / 2) * S, (mz - 9) * S),
      mid: new V3(mx * S, my * S, (mz - 9) * S),
    });
  }

  // Mini-signaalschermpje (slot 6)
  if (L.mini) {
    const { x: mx, y: my, w, h: g, z: sz } = L.mini;
    const fm = z(mx, my, sz - 24);
    voeg(plaat(rondVak(w, g, 6), 6, 1.6, [rondVak(w - 14, g - 14, 4, 0, 0, THREE.Path)]), 'donker', fm, { tint: 1.5 });
    const gl = new THREE.Mesh(vlakGlas((w - 12) * S, (g - 12) * S, 6), mat.glas);
    gl.position.set(mx * S, my * S, (sz - 27) * S);
    gl.frustumCulled = false;
    groep.add(gl);
  }

  pasAO(v.klaar(), S, (p, n) => {
    let ao = 0.80 + 0.20 * kl(n.y * 0.5 + 0.5, 0, 1);
    if (p.y < -kh * 0.45) ao *= 0.72;
    return ao;
  });

  return { groep, hitVakken };
}
