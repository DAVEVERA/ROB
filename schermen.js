// Zes ogen en een klein signaal, samen op een gedeelde textuur.
import * as THREE from 'three';
import { plek, zet, doos, plaat, rondVak, kans } from './vorm.js';
import { SCHERMEN, MINI } from './figuur.js';
import { STEMMING, VEER } from './gebaren.js';
import { veer } from './mechaniek.js';

export function schermen(h) {
  Object.values(SCHERMEN).forEach((s, i) => i !== 3 && scherm(h, s, i)); // 3 is de garage
  const [a, b, c, d] = MINI.kader, m = plek((a + c) / 2, (b + d) / 2, MINI.z), w = c - a, g = d - b;
  const [e, f, i, j] = MINI.glas;
  h.voeg(plaat(rondVak(w, g, 5), 5, 1.4, [rondVak(i - e, j - f, 4, 0, 0, THREE.Path)]), 'donker', m, { tint: 1.7 });
  h.voeg(glas(i - e + 2, j - f + 2), 'glas', zet(m, 0, 0, -3), { tint: 6 });
  for (const x of [-1, 1]) for (const y of [-1, 1]) h.punt('schroef', m, x * (w / 2 - 6), y * (g / 2 - 6), 0, 0.5);
}
function glas(w, h) { const g = new THREE.PlaneGeometry(w, h); g.userData = { uv: 'vast', rand: 'geen' }; return g; }

function scherm(h, { kader: [a, b, c, d], glas: [e, f, i, j], z }, nr) {
  const w = c - a, g = d - b, x = (a + c) / 2, y = (b + d) / 2, m = plek(x, y, z);
  const gx = (e + i) / 2 - x, gy = y - (f + j) / 2, gw = i - e, gh = j - f;
  h.voeg(plaat(rondVak(w - 5, g - 5, 13), 26, 4, [rondVak(gw + 9, gh + 9, 15, gx, gy, THREE.Path)]), 'lak', m);
  h.voeg(plaat(rondVak(gw + 13, gh + 13, 16, gx, gy), 10, 2.6, [rondVak(gw, gh, 12, gx, gy, THREE.Path)]), 'donker', zet(m, 0, 0, -3), { tint: 0.75 });
  h.voeg(glas(gw + 4, gh + 4), 'glas', zet(m, gx, gy, -9), { tint: nr });
  h.voeg(doos(w + 5, g + 5, 40, 14, 3), 'gietsel', zet(m, 0, 0, -32), { tint: 1.3 });
  h.voeg(doos(w + 12, g + 12, 110, 14, 2), 'gietsel', zet(m, 0, 0, -96), { tint: 0.9 });
  for (const s of [-1, 1]) for (const t of [-1, 1]) h.punt('schroef', m, s * (w / 2 - 14), t * (g / 2 - 14), 0, 1);
}

/* ---------- ogen ---------- */

const PUNT = 2.5, LOS = { glas: [0, 0, 240, 157.5] }, RUPS = [{ glas: [0, 0, 210, 155] }, { glas: [0, 0, 110, 100] }, { glas: [0, 0, 150, 95] }], LIJST = [...Object.values(SCHERMEN), MINI, LOS, ...RUPS], VELDEN = ['boven', 'onder', 'hoek', 'boog', 'pupil', 'maat', 'licht', 'ruis'];
const PLAATS = [[159, 68], [0, 0], [77, 68], [143, 0], [0, 68], [77, 127], [160, 130], [0, 180], [100, 182], [186, 182], [190, 135]]; // hoek in de textuur
const lok = new THREE.Vector3();

export class Ogen {
  constructor() {
    const r = kans(71); this.t = 0; this.kans = r;
    this.vak = LIJST.map(({ glas: [a, b, c, d] }, i) => new THREE.Vector4(...PLAATS[i], Math.round((c - a) / PUNT), Math.round((d - b) / PUNT)));
    const maak = (s, i) => {
      const [a, b, c, d] = s.glas, x = (a + c) / 2, kant = i === 1 || i === 4 ? 0 : x < 561 ? -1 : 1;
      return { nr: i, plek: null, kant, wacht: 0.02 + r() * 0.3, nu: { ...STEMMING.rustig }, doel: STEMMING.rustig, straks: null, over: 0, px: { x: 0, v: 0 }, py: { x: 0, v: 0 }, knip: 0, knipOver: -1, knijp: 0, flits: 0, aan: 1 };
    }; this.oog = LIJST.slice(0, 6).map(maak); this.los = maak(LOS, 7); this.los.kant = 0; // los: het oog van Draadje
    this.rups = RUPS.map((q, i) => maak(q, 8 + i)); [-1, 0, 1].forEach((k, i) => { this.rups[i].kant = k; }); // de drie oogjes van het rupsje
    this.mini = 0; this.miniLicht = 0.4; this.volgendeKnip = 2; this.volgendeFlits = 9; this.weg = [0, 0];
    this.a = Array.from({ length: 11 }, () => new THREE.Vector4()); this.b = Array.from({ length: 11 }, () => new THREE.Vector4()); this.c = Array.from({ length: 11 }, () => new THREE.Vector4());
  }
  // Beeld op de gpu, een keer voor alle schermen.
  koppel(glas) {
    this.doek = new THREE.WebGLRenderTarget(256, 248, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    glas.uniforms.tBeeld.value = this.doek.texture; this.vak.forEach((v, i) => glas.uniforms.uVak.value[i].copy(v));
    const pos = [], uv = [], id = [], idx = [];
    this.vak.forEach((v, i) => {
      for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((v.x + x * v.z) / 128 - 1, (v.y + y * v.w) / 124 - 1, 0); uv.push(x, y); id.push(i); }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('nr', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    this.stof = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uVak: { value: this.vak }, uA: { value: this.a }, uB: { value: this.b }, uC: { value: this.c }, uT: { value: 0 }, uMini: { value: 0 }, uPraat: { value: 0 } },
      vertexShader: `attribute float nr; uniform vec4 uVak[11], uA[11], uB[11], uC[11]; varying vec2 vU; flat varying vec4 vV, vA, vB, vC; flat varying float vNr;
        void main(){ int i = int(nr + 0.5); vV = uVak[i]; vA = uA[i]; vB = uB[i]; vC = uC[i]; vNr = nr; vU = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: BEELD });
    const mesh = new THREE.Mesh(g, this.stof); mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(mesh); this.cam = new THREE.Camera();
  }
  teken(renderer) {
    if (!this.doek) return; const oud = renderer.getRenderTarget(), t = renderer.toneMapping, s = renderer.shadowMap.needsUpdate;
    renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(this.doek); renderer.render(this.scene, this.cam);
    renderer.setRenderTarget(oud); renderer.toneMapping = t; renderer.shadowMap.needsUpdate = s;
  }
  stemming(naam) { // kort na elkaar, niet tegelijk
    const s = STEMMING[naam]; this.mini = s.mini; this.miniLicht = 1;
    for (const o of this.oog) { o.straks = s; o.over = o.wacht; }
  }
  knipper() { for (const o of this.oog) o.knipOver = o.wacht * 0.35; }
  een(o, dt, dx, dy, dz, r) { // een oog: stemming, knipperen en blik
    if (o.straks && (o.over -= dt) <= 0) { o.doel = o.straks; o.straks = null; }
    const f = 1 - Math.exp(-dt * 13); for (const n of VELDEN) o.nu[n] += (o.doel[n] - o.nu[n]) * f;
    if (o.knipOver >= 0 && (o.knipOver -= dt) < 0) o.knip = 0.17;
    o.knip = Math.max(0, o.knip - dt); o.knijp = Math.max(0, o.knijp - dt); o.flits = Math.max(0, o.flits - dt);
    const w = o.doel.weg; let x = w ? w[0] * 0.42 : dx / dz * 0.55, y = w ? w[1] * 0.42 : dy / dz * 0.55; const l = Math.hypot(x, y); if (l > 0.42) { x *= 0.42 / l; y *= 0.42 / l; }
    veer(o.px, x, VEER.oog, dt); veer(o.py, y, VEER.oog, dt);
    const n = o.nu, dicht = Math.max(Math.sin(Math.PI * Math.min(1, o.knip / 0.17)) ** 0.6 * (o.knip > 0 ? 1 : 0), Math.min(1, o.knijp * 6)), flits = o.flits > 0.36 || (o.flits > 0.12 && o.flits < 0.22) ? 0.45 : 1;
    const boven = n.boven + o.doel.scheef * (o.kant || 0.3), mid = (Math.min(1, boven) + Math.max(-1, n.onder)) * 0.35;
    const uit = 1 - Math.min(1, o.aan * 1.6); // uitgaan: beeld zakt ineen tot een streep en dan niets
    this.a[o.nr].set(o.px.x * (1 - uit), o.py.x * (1 - uit), Math.max(boven + (mid - 0.05 - boven) * dicht, -9) * (1 - uit) + 0.05 * uit, (n.onder + (mid + 0.02 - n.onder) * dicht) * (1 - uit) - 0.05 * uit);
    this.b[o.nr].set(n.hoek * o.kant, n.boog * (1 - dicht), n.pupil * (1 + r.volume * 0.22), n.maat * (1 + r.volume * 0.07));
    this.c[o.nr].set(n.licht * flits * (0.94 + r.volume * 0.12) * Math.min(1, o.aan * 5), r.kalm ? n.ruis * 0.3 : n.ruis, o.nr * 7.3, 1 + r.volume * 0.16);
  }
  stap(dt, r, hoofd) {
    this.t += dt;
    if ((this.volgendeKnip -= dt) < 0) { this.knipper(); this.volgendeKnip = this.kans() < 0.16 ? 0.35 : 2.2 + this.kans() * 4.2; }
    if (!r.kalm && (this.volgendeFlits -= dt) < 0) { this.oog[Math.floor(this.kans() * 6)].flits = 0.5; this.volgendeFlits = 11 + this.kans() * 14; }
    hoofd.worldToLocal(lok.copy(r.punt)); const tx = lok.x, ty = lok.y, tz = lok.z;
    for (const o of this.oog) this.een(o, dt, tx - o.plek.x, ty - o.plek.y, Math.max(1.5, tz - o.plek.z), r);
    this.miniLicht += ((this.mini ? 1 : 0.4) - this.miniLicht) * Math.min(1, dt * 3);
    this.c[6].set(this.miniLicht, 0, 0, 1);
    if (this.stof) { const u = this.stof.uniforms; u.uT.value = this.t % 600; u.uMini.value = r.volume > 0.03 ? 5 : this.mini; u.uPraat.value = r.volume; }
  }
}

const BEELD = `varying vec2 vU; flat varying vec4 vV, vA, vB, vC; flat varying float vNr; uniform float uT, uMini, uPraat;
float kans(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float signaal(vec2 p){ // p in beeldpunten vanaf het midden
  float m = uMini;
  if (m < 0.5) return smoothstep(2.2, 1.2, length(p)) * (0.6 + 0.4 * sin(uT * 1.6));
  if (m < 1.5) { float r = length(p), f = fract(uT * 0.7) * 8.0; return max(smoothstep(1.8, 1.0, r), smoothstep(1.0, 0.2, abs(r - f)) * (1.0 - f / 8.0)); }
  if (m < 2.5) { float i = floor((p.x + 7.5) / 5.0), x = p.x + 5.0 - i * 5.0; return step(0.0, i) * step(i, 2.0) * smoothstep(1.7, 1.0, length(vec2(x, p.y))) * (0.25 + 0.75 * smoothstep(0.2, 1.0, sin(uT * 5.0 - i * 1.3))); }
  if (m < 3.5) { float a = abs(p.y + 1.0 - p.x * 1.0) + step(5.5, p.x) * 9.0 + step(p.x, -1.6) * 9.0, b = abs(p.y + 3.4 + p.x * 0.9 + 1.2) + step(-1.0, p.x) * 9.0 + step(p.x, -5.5) * 9.0; return smoothstep(1.5, 0.7, min(a, b)); }
  if (m < 4.5) { return step(length(p), 7.0) * smoothstep(1.5, 0.7, min(abs(p.x - p.y), abs(p.x + p.y))) * step(0.3, fract(uT * 0.8)); }
  float i = floor(p.x / 3.0), h = 1.0 + uPraat * 7.0 * (0.35 + 0.65 * abs(sin(i * 1.9 + uT * 9.0))); return step(abs(i + 0.5), 3.6) * step(0.9, mod(p.x, 3.0)) * smoothstep(h + 0.6, h - 0.4, abs(p.y));
}
void main(){
  vec2 pixel = floor(vU * vV.zw) + 0.5, q = pixel - vV.zw * 0.5; float l;
  if (vNr > 5.5 && vNr < 6.5) { l = signaal(q) * vC.x; gl_FragColor = vec4(vec3(l), 1.0); return; }
  float storing = vC.y, rij = floor(pixel.y / 3.0), tik = floor(uT * 7.0);
  if (storing > 0.02) q.x += (kans(vec2(rij, tik + vC.z)) - 0.5) * step(0.72, kans(vec2(rij * 1.7, tik))) * 26.0 * storing;
  float R = min(vV.w * 0.5, vV.z * 0.5 / 0.95) * 0.86 * min(vB.w, 1.12), ax = clamp(vV.z / vV.w, 0.92, 1.42), z = 1.0 / R;
  vec2 p = q * z - vA.xy * vec2(0.5 * max(1.0, vV.z / vV.w * 0.75), 0.24); p.y /= min(vC.w, 1.12);
  float s = pow(pow(abs(p.x) / ax, 2.7) + pow(abs(p.y), 2.7), 1.0 / 2.7), u = p.x / ax;
  float oog = smoothstep(1.0, 1.0 - z * 1.6, s);
  float boven = vA.z + vB.x * p.x - 0.10 * u * u, onder = vA.w + vB.y * (1.0 - u * u);
  oog *= smoothstep(boven, boven - z * 1.5, p.y) * smoothstep(onder, onder + z * 1.5, p.y);
  vec2 i = p - vA.xy * vec2(1.05, 0.9); float r = length(i), a = atan(i.y, i.x), P = 0.23 * vB.z;
  l = 0.90 - 0.22 * s * s;
  float vezel = 0.5 + 0.5 * sin(a * 18.0 + sin(r * 21.0) * 0.6);
  l = mix(0.34 + 0.20 * vezel * smoothstep(P, 0.6, r), l, smoothstep(0.58 - z, 0.58 + z, r));
  l = mix(0.16, l, smoothstep(0.0, z * 1.4, abs(r - 0.58)));
  l *= smoothstep(P - z, P + z, r);
  l = max(l, smoothstep(0.13 + z, 0.13 - z, length(i - vec2(0.21, 0.24))));
  l *= oog * vC.x;
  l *= 0.93 + 0.07 * sin(pixel.y * 1.7 - uT * 3.0) + (kans(pixel + tik) - 0.5) * 0.07;
  l += (kans(pixel * 1.3 + floor(uT * 5.0)) - 0.5) * 0.03 + 0.02;
  l = mix(l, l * step(0.25, kans(vec2(rij, tik * 0.5 + vC.z))) + step(0.93, kans(floor(pixel / vec2(7.0, 2.0)) + tik)) * 0.45, storing);
  gl_FragColor = vec4(vec3(clamp(l, 0.0, 1.0)), 1.0);
}`;
export const OOGPLEK = Object.values(SCHERMEN).map(({ glas: [a, b, c, d], z }) => [(a + c) / 2, (b + d) / 2, z]);
