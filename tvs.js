// Stapel oude televisies achter de robot. Zes schermen met elk een eigen programma, later je portfolio.
// Bouwmaten in beeldpunten (100 is een eenheid), x vanaf het midden, y omhoog vanaf de onderkant, z naar voren.
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, plaat, rondVak, slang, kans } from './vorm.js';
import { VLOER } from './kader.js';
import { MERK } from './merk.js';

const V3 = THREE.Vector3, H = Math.PI / 2, kl = (x, a, b) => Math.max(a, Math.min(b, x)), S = 0.01, glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); };
// b h d: kast. vak: plek en maat van het glas [x, y, breed, hoog]
export const KASTEN = [
  { b: 960, h: 690, d: 560, vak: [-130, 372, 590, 452] }, // grote kast met zijpaneel
  { b: 760, h: 620, d: 520, vak: [0, 352, 580, 440] },    // knoppenrij onder
  { b: 680, h: 590, d: 500, vak: [0, 332, 540, 412] },    // donkere kubus met handvat
  { b: 800, h: 570, d: 460, vak: [-110, 292, 440, 380] }, // draaiknoppen en ronde luidspreker
  { b: 670, h: 490, d: 400, vak: [-72, 250, 398, 324] },  // draagbaar, met sprietantenne
  { b: 700, h: 600, d: 500, vak: [0, 340, 520, 400] },    // bolle kast op pootjes
];
const PLEK = KASTEN.map((_, i) => new V3(-60 - i * 14, 0, 0));
export function tvBotten(bot, b) { KASTEN.forEach((_, i) => bot('tv' + i, b.wortel, PLEK[i])); }

export function bouwTvs(v) {
  KASTEN.forEach((k, i) => {
    const B = new THREE.Matrix4().makeScale(S, S, S).setPosition(PLEK[i]), z = (...a) => zet(B, ...a), D = v.lijf.deel('tv' + i), { b, h, d, vak: [sx, sy, sb, sh] } = k, V = d / 2, kast = [['lak', 1.5], ['staal', 0.62], ['gietsel', 1.3], ['staal', 0.75], ['lak', 2], ['staal', 0.5]][i];
    const voeg = (g, soort, m, tint, o = {}) => { g.userData.maal = 1.2; D.voeg(g, soort, m, { tint, ...o }); }, schroef = (x, y, q, s = 1.5) => D.punt('schroef', B, x, y, q, s);
    const knop = (x, y, r, l = 22, t = 0.7) => { voeg(cil(r + 7, 5, 26, 1.5), 'donker', z(x, y, V + 2, H), 1); voeg(draai([[0, 0], [r, 0], [r, l * 0.6], [r * 0.82, l], [0, l]], 26, 2), 'staal', z(x, y, V + 2, H), t); voeg(doos(4, r * 1.3, 4, 1), 'donker', z(x, y + r * 0.2, V + 2 + l), 0.6); };
    const toets = (x, y, w, q, t = 0.8) => voeg(doos(w, q, 16, 3), 'staal', z(x, y, V + 6), t), rooster = (x, y, w, q, n, t = 0.9) => { voeg(plaat(rondVak(w, q, 10), 12, 3, Array.from({ length: n }, (_, j) => rondVak(w - 34, q / n * 0.42, 4, 0, (j - (n - 1) / 2) * q / n * 0.94, THREE.Path))), 'donker', z(x, y, V + 9), t); voeg(plaat(rondVak(w - 12, q - 12, 6), 2, 0), 'zwart', z(x, y, V - 1), 1); };
    // kast: voorraam met gat, diepe trechter, romp en bult achterop
    const rr = i === 5 ? 120 : i === 0 ? 30 : 22, onder = i === 5 ? 60 : i === 2 ? 20 : 26, hh = h - onder, my = onder + hh / 2;
    voeg(plaat(rondVak(b, hh, rr, 0, my), 60, 9, [rondVak(sb + 74, sh + 70, 44, sx, sy, THREE.Path)]), kast[0], z(0, 0, V), kast[1]);
    voeg(doos(b - 8, hh - 8, d * 0.62, Math.min(rr, 60), 2), kast[0], z(0, my, V - 46 - d * 0.31), kast[1] * 0.92); voeg(doos(b * 0.74, hh * 0.72, d * 0.3, 40, 2), 'gietsel', z(0, my + 10, -V + d * 0.16), 1.1);
    for (const [e, q, w] of [[0, 34, 74], [1, 48, 46], [2, 62, 22]]) voeg(plaat(rondVak(sb + w, sh + w - 4, 46 - e * 4, sx, sy), 20, 3, [rondVak(sb + w - 26, sh + w - 30, 40 - e * 3, sx, sy, THREE.Path)]), e === 1 ? 'gietsel' : 'donker', z(0, 0, V - q + 16), e === 1 ? 0.8 : 0.9);
    voeg(plaat(rondVak(sb + 60, sh + 60, 30, sx, sy), 3, 0), 'zwart', z(0, 0, V - 64), 1);
    for (let j = 0; j < 7; j++) voeg(doos(b * 0.5, 7, 8, 2), 'donker', z(0, my + 60 - j * 20, -V + 2), 1.2); // luchtgleuven achter
    for (const s of [-1, 1]) for (let j = 0; j < 5; j++) voeg(doos(6, 8, d * 0.3, 2), 'donker', z(s * (b / 2 - 3), my + 50 - j * 24, -10), 1);
    for (const s of [-1, 1]) for (const q of [-1, 1]) schroef(s * (b / 2 - 24), my + q * (hh / 2 - 22), V, 1.4);
    if (i !== 5) { voeg(doos(b * 0.9, onder + 6, d * 0.72, 8), 'donker', z(0, onder / 2, -20), 0.8); for (const s of [-1, 1]) voeg(doos(90, 14, d * 0.7, 5), 'rubber', z(s * b * 0.34, 7, -10), 0.9); }
    if (i === 0) { // console: lange band, zijpaneel met schalen, rooster en messing rand
      const x = 336; voeg(plaat(rondVak(196, hh - 50, 14, x, my), 12, 4), 'gietsel', z(0, 0, V + 8), 1.7); voeg(plaat(rondVak(160, 74, 8, x, my + 246), 10, 3, [rondVak(130, 44, 5, x, my + 246, THREE.Path)]), 'staal', z(0, 0, V + 16), 0.8); voeg(doos(126, 42, 4, 1), 'zwart', z(x, my + 246, V + 6), 1); for (let j = 0; j < 9; j++) voeg(doos(3, j % 4 ? 12 : 22, 3, 0.5), 'staal', z(x - 52 + j * 13, my + 240, V + 10), 1);
      knop(x - 42, my + 158, 26); knop(x + 42, my + 158, 26); knop(x, my + 66, 46, 30, 0.8); for (let j = 0; j < 4; j++) toets(x - 57 + j * 38, my - 16, 28, 22, j === 1 ? 1.4 : 0.8); rooster(x, my - 160, 160, 208, 9);
      voeg(plaat(rondVak(b - 22, hh - 22, 22, 0, my), 5, 1.5, [rondVak(b - 40, hh - 40, 16, 0, my, THREE.Path)]), 'chroom', z(0, 0, V + 4), 0.6);
    }
    if (i === 1) { voeg(plaat(rondVak(b - 50, 86, 10, 0, 82), 10, 3), 'donker', z(0, 0, V + 7), 0.9); for (let j = 0; j < 8; j++) toets(60 + j * 28, 82, 18, 46, j === 2 ? 1.5 : 0.85); toets(312, 82, 34, 34, 1.1); for (let j = 0; j < 4; j++) { voeg(doos(6, 50, 6, 1), 'zwart', z(-60 + j * 26, 82, V + 6), 1); toets(-60 + j * 26, 74 + (j * 37 % 24), 16, 12, 1.2); } rooster(-226, 82, 200, 60, 4, 1.2); voeg(doos(b - 60, 5, 4, 1), 'chroom', z(0, 134, V + 2), 0.7); }
    if (i === 2) { for (let j = 0; j < 6; j++) toets(-226 + j * 26, 68, 16, 34, j === 3 ? 1.5 : 0.7); voeg(doos(180, 44, 8, 3), 'zwart', z(180, 68, V + 1), 1); voeg(doos(b - 30, 5, 4, 1), 'chroom', z(0, 112, V + 2), 0.8); voeg(cil(9, 6, 14, 1), 'licht', z(36, 68, V + 4, H), 0.55);
      for (const s of [-1, 1]) voeg(doos(26, 44, 60, 8), 'donker', z(s * 190, h + 14, -30), 1.2); voeg(cil(15, 400, 16, 2), 'rubber', z(0, h + 34, -30, 0, 0, H), 1.2); }
    if (i === 3) { const x = 262; voeg(plaat(rondVak(214, hh - 46, 10, x, my), 10, 3), 'gietsel', z(0, 0, V + 7), 1.9); knop(x + 40, 452, 50, 32, 0.7); for (let j = 0; j < 12; j++) { const a = j * 0.5236; voeg(doos(4, 12, 4, 1), 'staal', z(x + 40 + Math.sin(a) * 68, 452 + Math.cos(a) * 68, V + 9, 0, 0, -a), 1.2); } knop(x - 66, 488, 19, 20); knop(x - 66, 424, 19, 20); voeg(doos(190, 22, 6, 3), 'zwart', z(x, 356, V + 8), 1); toets(x - 50, 356, 24, 14, 1.4);
      const m = z(x, 194, V + 8, H); voeg(buis(104, 92, 12, 48, 3), 'staal', m, 0.75); voeg(cil(94, 2, 40, 0), 'zwart', z(x, 194, V + 4, H), 1); for (let j = 1; j < 5; j++) voeg(buis(j * 20 + 4, j * 20 - 5, 8, 40, 1.5), 'donker', m, 1.1); for (const a of [0, H]) voeg(doos(188, 8, 8, 2), 'donker', z(x, 194, V + 10, 0, 0, a), 1.2); }
    if (i === 4) { const x = 246; rooster(x, 330, 128, 190, 11, 1.3); knop(x, 160, 44, 30, 0.8); knop(x - 46, 74, 15, 18); toets(x + 34, 74, 40, 16, 1.2); voeg(plaat(rondVak(b - 14, hh - 14, 16, 0, my), 5, 1.5, [rondVak(b - 30, hh - 30, 12, 0, my, THREE.Path)]), 'chroom', z(0, 0, V + 4), 0.55);
      voeg(cil(46, 26, 30, 3), 'donker', z(40, h + 12, -40), 1); voeg(cil(26, 30, 24, 3), 'staal', z(40, h + 34, -40), 0.8); for (const [a, l] of [[-0.62, 430], [0.5, 340]]) { const q = z(40, h + 40, -40, a < 0 ? -0.14 : 0.1, 0, -a); voeg(cil(6, l * 0.55, 12, 1), 'chroom', zet(q, 0, l * 0.27, 0), 0.7); voeg(cil(4, l * 0.45, 10, 1), 'chroom', zet(q, 0, l * 0.77, 0), 0.8); voeg(new THREE.SphereGeometry(10, 14, 10), 'staal', zet(q, 0, l, 0), 0.9); } }
    if (i === 5) { for (const s of [-1, 1]) for (const q of [-1, 1]) { voeg(draai([[0, 0], [17, 0], [26, 90], [0, 90]], 18, 2), 'donker', z(s * 230, 0, q * 130, q * 0.12, 0, s * 0.14), 1); } for (let j = 0; j < 3; j++) knop(150 + j * 56, 98, 18, 18, 0.9); rooster(-150, 98, 260, 34, 2, 1); voeg(plaat(rondVak(sb + 100, sh + 96, 70, sx, sy), 12, 5, [rondVak(sb + 78, sh + 74, 58, sx, sy, THREE.Path)]), 'chroom', z(0, 0, V + 8), 0.6); }
    // snoer achter langs naar de vloer
    const kant = i % 2 ? -1 : 1; D.voeg(slang([[kant * b * 0.2, my * 0.6, -V], [kant * b * 0.3, my * 0.35, -V - 60], [kant * b * 0.36, 16, -V - 70], [kant * b * 0.5, 10, -V - 20]].map(q => new V3(...q).applyMatrix4(B)), 0.08, { rond: 7, dicht: 0.6 }), 'rubber', null, { tint: 1.2 });
  });
}

/* ---------- opstellingen: [x, y, z, draai, schaal, leun, kant] per kast. kant 0 is links van de robot, 1 is rechts ---------- */
const op = (...l) => l.reduce((y, i) => y + KASTEN[i].h * S, 0);
const STAND = {
  breed: { b: 17.1, br: 8.88, kast: [[-3.75, 0, 0, 0.02, 1], [-1.95, op(0), -0.15, 0.14, 1], [-3.55, op(0, 1), 0.1, -0.13, 1], [-0.44, 0, 0, 0, 1, 0, 1], [1.09, op(3), 0.3, -0.12, 1, 0, 1], [5.05, 0, 0.9, -0.2, 1, 0.085]] },
  twee: { b: 17.6, kast: [[3.9, 0, 0, -0.03, 0.94], [2.4, op(0) * 0.94, 0, 0.14, 1], [-4.3, op(3, 5), 0.6, 0.2, 1], [-4.5, 0, 0.9, 0.12, 1], [4.1, op(0) * 0.94 + op(1), 0, -0.1, 1], [-4.2, op(3), 0.7, 0.3, 1]] },
  toren: { b: 7.6, kast: [[0, 0, 0, 0.05, 0.79], [-0.15, op(0) * 0.79 + op(3) * 0.92 + op(5), 0.1, 0.2, 0.96], [0.1, op(0) * 0.79 + op(3) * 0.92 + op(5) + op(1) * 0.96 + op(4) * 1.04, 0, 0.12, 1.02], [0.2, op(0) * 0.79, 0.2, 0.02, 0.92], [0.2, op(0) * 0.79 + op(3) * 0.92 + op(5) + op(1) * 0.96, 0, -0.04, 1.04], [-0.1, op(0) * 0.79 + op(3) * 0.92, 0, 0.14, 1]] },
};
const ZACHT = 'varying vec2 vU; varying vec3 vN, vW; void main(){ vU = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
// programma's: 0 ruis, 1 testkaart, 2 schild, 3 webpagina, 4 golven, 5 stuiterbal, 6 spiraal
const PROG = `
  float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vk(vec2 p, vec2 c, vec2 h, float s){ vec2 e = smoothstep(h + s, h - s, abs(p - c)); return e.x * e.y; }
  float ruis(vec2 u, float t){ vec2 g = floor(u * vec2(170.0 * uA, 130.0)); return hs(g + floor(t * 24.0) * 7.3) * (0.55 + 0.45 * sin(u.y * 9.0 + t * 7.0)); }
  float beeld(vec2 u, float t){ vec2 p = (u - 0.5) * vec2(uA, 1.0); float d = length(p);
    if (uSoort == 1) { float g = max(smoothstep(0.012, 0.0, abs(fract(u.x * 12.0) - 0.5) * 0.09), smoothstep(0.012, 0.0, abs(fract(u.y * 9.0) - 0.5) * 0.11)); float b = 0.34 + 0.4 * g; if (d < 0.40) { b = 0.62; if (p.y > 0.17) b = 0.12 + 0.75 * step(0.5, fract(p.x * 9.0)); else if (p.y > 0.05) b = floor((p.x + 0.4) / 0.8 * 7.0) / 6.0; else if (p.y > -0.07) b = 0.05 + 0.9 * step(abs(p.x), 0.012) + 0.9 * step(abs(p.y + 0.01), 0.006); else if (p.y > -0.2) b = 0.5 + 0.5 * sin(p.x * (40.0 + 160.0 * (p.x + 0.4))); else b = 0.85; } return max(b, smoothstep(0.012, 0.004, abs(d - 0.40))); }
    if (uSoort == 2) { vec2 q = vec2(uA * 0.5 - 0.17, 0.30), a = abs(mod(vec2(t * 0.11, t * 0.083) + vec2(0.3, 0.9), 2.0) - 1.0) * 2.0 - 1.0; vec2 s = (p - a * q) / vec2(0.34, 0.42) + 0.5; float m = s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ? texture2D(tMerk, s).r : 0.0; return 0.05 + 0.03 * sin(u.y * 40.0 + t) + 0.95 * m; }
    if (uSoort == 3) { float c = mod(t, 14.0), y0 = 1.28 * (smoothstep(1.5, 3.5, c) * 0.3 + smoothstep(5.0, 7.0, c) * 0.4 + smoothstep(8.5, 10.0, c) * 0.3) * (1.0 - smoothstep(12.6, 13.6, c)); vec2 w = vec2(u.x, (1.0 - u.y) + y0); float b = 0.80;
      b = mix(b, 0.16 + 0.35 * smoothstep(0.0, 1.0, w.x + w.y - 0.6), vk(w, vec2(0.5, 0.48), vec2(0.46, 0.27), 0.004)); b = mix(b, 0.95, vk(w, vec2(0.28, 0.40), vec2(0.17, 0.035), 0.004)); b = mix(b, 0.7, vk(w, vec2(0.24, 0.50), vec2(0.13, 0.013), 0.004)); b = mix(b, 1.0, vk(w, vec2(0.17, 0.61), vec2(0.07, 0.03), 0.004));
      for (int i = 0; i < 3; i++) { float x = 0.19 + float(i) * 0.31; b = mix(b, 0.28 + 0.18 * float(i), vk(w, vec2(x, 1.03), vec2(0.135, 0.17), 0.004)); b = mix(b, 0.25, vk(w, vec2(x - 0.03, 1.26), vec2(0.10, 0.013), 0.004)); b = mix(b, 0.5, vk(w, vec2(x - 0.05, 1.32), vec2(0.08, 0.009), 0.004)); }
      b = mix(b, 0.14, vk(w, vec2(0.5, 1.75), vec2(0.46, 0.28), 0.004)); for (int i = 0; i < 5; i++) b = mix(b, 0.6, vk(w, vec2(0.30 - 0.02 * mod(float(i), 2.0), 1.57 + float(i) * 0.075), vec2(0.18, 0.011), 0.004)); b = mix(b, 0.75, vk(w, vec2(0.74, 1.74), vec2(0.16, 0.19), 0.004)); b = mix(b, 0.08, step(2.18, w.y));
      b = mix(b, 0.07, step(1.0 - u.y, 0.10)); b = mix(b, 0.9, vk(vec2(u.x, 1.0 - u.y), vec2(0.12, 0.05), vec2(0.06, 0.016), 0.004)); for (int i = 0; i < 3; i++) b = mix(b, 0.6, vk(vec2(u.x, 1.0 - u.y), vec2(0.66 + float(i) * 0.11, 0.05), vec2(0.035, 0.008), 0.004)); return b; }
    if (uSoort == 4) { float b = 0.04 + 0.10 * max(smoothstep(0.05, 0.0, abs(fract(u.x * 10.0) - 0.5)), smoothstep(0.05, 0.0, abs(fract(u.y * 8.0) - 0.5))); float y = 0.24 * sin(p.x * 9.0 + t * 3.1) * sin(t * 0.7 + p.x * 2.0) + 0.05 * sin(p.x * 41.0 - t * 8.0); return b + 1.1 * exp(-abs(p.y - y) * 60.0) + 0.35 * exp(-abs(p.y - y) * 12.0); }
    if (uSoort == 5) { float x = (abs(mod(t * 0.38, 2.0) - 1.0) * 2.0 - 1.0) * (uA * 0.5 - 0.17), h = abs(sin(t * 3.3)), s = smoothstep(0.22, 0.0, h); vec2 c = vec2(x, -0.29 + 0.46 * h), q = (p - c) / vec2(1.0 + 0.28 * s, 1.0 - 0.26 * s); float r = length(q), b = p.y < -0.42 ? 0.30 : 0.62 + 0.12 * p.y; b *= 1.0 - 0.5 * exp(-pow(length((p - vec2(x, -0.425)) * vec2(1.0, 7.0)) / 0.16, 2.0)) * (1.0 - 0.6 * h); b = mix(b, 0.08, smoothstep(0.142, 0.136, r)); b = mix(b, 0.98, smoothstep(0.130, 0.124, r));
      float k = step(0.06, fract(t * 0.31)); for (int i = -1; i <= 1; i += 2) b = mix(b, 0.05, smoothstep(1.0, 0.8, length((q - vec2(float(i) * 0.045, 0.03)) / vec2(0.016, 0.004 + 0.026 * k)))); return mix(b, 0.05, smoothstep(0.010, 0.005, abs(length(q - vec2(0.0, 0.005)) - 0.066)) * step(q.y, -0.018)); }
    if (uSoort == 6) { float a = atan(p.y, p.x); return 0.5 + 0.5 * tanh(6.0 * sin(a * 3.0 + log(d + 0.02) * 9.0 + t * 3.0)); }
    return ruis(u, t); }`;
const LICHT = [0.45, 0.6, 0.16, 0.72, 0.2, 0.66, 0.5], KIJKT = [0, 2, 3, 6, 2, 4, 2];

export class Tvs {
  constructor(R) {
    this.R = R; const r = (this.r = kans(404)); this.t = 0; this.t0 = r() * 50; this.basis = new V3(); this.schaal = 1; this.naam = ''; this.licht = 0.5; this.actief = -1;
    const merk = (this.merk = this.schild());
    this.kast = KASTEN.map((k, i) => {
      const [sx, sy, b, h] = k.vak, g = new THREE.PlaneGeometry(b * S * 1.02, h * S * 1.02, 14, 12), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j) / (b * S / 2), y = p.getY(j) / (h * S / 2); p.setZ(j, 0.30 * (1 - 0.55 * x * x - 0.45 * y * y)); } g.computeVertexNormals();
      const u = { uA: { value: b / h }, uSoort: { value: [3, 1, 2, 5, 4, 6][i] }, uT: { value: 0 }, uRuis: { value: 0 }, uRol: { value: 0 }, uFel: { value: 1 }, tMerk: { value: merk }, tBeeld: { value: null }, uEigen: { value: 0 }, uPas: { value: new THREE.Vector2(1, 1) }, uWeg: { value: 0 }, uOud: { value: 0 }, uVeeg: { value: 1 }, uZaad: { value: i * 3.7 } };
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: ZACHT, fragmentShader: `varying vec2 vU; varying vec3 vN, vW; uniform float uA, uT, uRuis, uRol, uFel, uEigen, uZaad, uWeg, uOud, uVeeg; uniform int uSoort; uniform sampler2D tMerk, tBeeld; uniform vec2 uPas; ${PROG}
        void main(){ vec2 c = vU - 0.5, u = c * (1.0 + 0.10 * dot(c, c)) + 0.5; vec2 e = abs(c) * vec2(uA, 1.0) - vec2(uA, 1.0) * 0.5 + 0.075; float rand = smoothstep(0.004, -0.006, length(max(e, 0.0)) - 0.068);
          float t = uT + uZaad, w = uRuis * 0.05 * sin(u.y * 34.0 + t * 30.0); vec2 q = vec2(u.x + w + 0.0012 * sin(u.y * 90.0 + t * 11.0), fract(u.y + uRol)); vec3 b; if (uEigen > 0.5) { vec2 g = (q - 0.5) * uPas + 0.5; vec2 gx = dFdx((u - 0.5) * uPas), gy = dFdy((u - 0.5) * uPas); b = textureGrad(tBeeld, vec2(g.x, g.y + (1.0 - q.y < uVeeg ? uWeg : uOud)), gx, gy).rgb * (1.0 - 0.35 * step(uVeeg, 0.999) * smoothstep(0.02, 0.0, abs(1.0 - q.y - uVeeg))); b = max(vec3(0.0), mix(vec3(dot(b, vec3(0.3, 0.6, 0.1))), b, 1.22)); } else b = vec3(beeld(q, t)); b = mix(b, vec3(ruis(u, t)), max(uRuis, 0.045));
          float lijn = 0.86 + 0.14 * sin(vU.y * 3.14159 * 2.0 * 150.0); lijn = mix(lijn, 0.93, smoothstep(0.3, 0.9, fwidth(vU.y) * 150.0)); b *= lijn * (1.0 - 1.1 * dot(c, c)) * (0.96 + 0.04 * sin(t * 31.0)) * (0.93 + 0.12 * smoothstep(0.12, 0.0, abs(fract(u.y + t * 0.13) - 0.5)));
          vec3 n = normalize(vN), i = normalize(vW - cameraPosition), r = reflect(i, n); float f = 0.05 + 0.95 * pow(1.0 - max(0.0, dot(-i, n)), 4.0), s = smoothstep(0.34, 0.0, abs(r.x + 0.36)) * smoothstep(0.42, 0.0, abs(r.y - 0.52)) * 0.20 + f * 0.16 * smoothstep(-0.3, 1.0, r.y);
          vec3 k = b * b * 1.25 * uFel + 0.012 * uFel + s; gl_FragColor = vec4(mix(vec3(0.004), k, rand), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.position.set(sx * S, sy * S, (k.d / 2 - 50) * S); m.name = 'beeld'; m.frustumCulled = false; const bot = R.botten['tv' + i]; bot.add(m);
      return { i, k, bot, m, u, soort: u.uSoort.value, volgt: 6 + r() * 14, ruis: 0, mid: new V3(), uit: new V3(), dichtbij: 0 };
    });
    // vlek op de vloer en gloed van de schermen
    const vm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; void main(){ vec2 e = max(abs(v) - vec2(0.62, 0.42), 0.0) / vec2(0.38, 0.58); float a = max(0.0, 1.0 - length(e)); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.62 * a * a); }' });
    this.vlekken = [0, 1].map(j => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), vm); m.rotation.x = -H; m.renderOrder = 1; m.visible = !j; R.wortel.add(m); return m; }); this.vlek = this.vlekken[0];
    this.lampen = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 26, 1.6); R.wortel.add(l); return l; }); this.lamp = this.lampen[0]; this.lichtL = this.lichtR = 0.5; this.tweezijdig = false;
  }
  schild() { // MNRV beeldmerk als textuur voor het zwevende logo
    if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let a = 1e9, b = -1e9, d = 1e9, e = -1e9; const l = [MERK.buiten, MERK.binnen, ...MERK.letters.flatMap(q => [q.vorm, ...(q.gaten ?? [])])]; for (const q of l) for (const [px, py] of q) { a = Math.min(a, px); b = Math.max(b, px); d = Math.min(d, py); e = Math.max(e, py); }
    const s = 244 / Math.max(b - a, e - d); x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff'; x.beginPath(); for (const q of l) { q.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](128 + (px - (a + b) / 2) * s, 128 - (py - (d + e) / 2) * s)); x.closePath(); } x.fill('evenodd'); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // Eigen beeld op een scherm: foto, video of canvas. Vult het glas, snijdt de randen bij. Met loop: een lange strook (720 breed gerekend) die langs de stops loopt.
  zet(nr, bron, loop) {
    const q = this.kast[nr], u = q.u; q.naar = undefined; q.loop = null; q.stoor = false; if (u.tBeeld.value && u.uEigen.value) u.tBeeld.value.dispose(); if (!bron) { u.uEigen.value = 0; u.tBeeld.value = null; q.soort = u.uSoort.value; q.ruis = 1; return; }
    const t = bron.isTexture ? bron : bron.tagName === 'VIDEO' ? new THREE.VideoTexture(bron) : new THREE.Texture(bron); t.needsUpdate = true; t.anisotropy = 4; const w = bron.videoWidth || bron.naturalWidth || bron.width || 4, h = bron.videoHeight || bron.naturalHeight || bron.height || 3, v = w / h / u.uA.value;
    u.uPas.value.set(v > 1 ? 1 / v : 1, v > 1 ? 1 : v); u.uWeg.value = u.uOud.value = 0; u.uVeeg.value = 1; u.tBeeld.value = t; u.uEigen.value = 1; q.ruis = 1; q.soort = 10; q.wit = [0.5];
    if (typeof document !== 'undefined' && !bron.isTexture && bron.tagName !== 'VIDEO') { const c = document.createElement('canvas'); c.width = 1; c.height = loop ? 64 : 1; const x = c.getContext('2d'); x.drawImage(bron, 0, 0, 1, c.height); const d = x.getImageData(0, 0, 1, c.height).data; q.wit = Array.from({ length: c.height }, (_, i) => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765); } // hoeveel licht het beeld geeft
    if (loop) { q.loop = { l: loop, h: h / w * 720, i: 0, t: 0, y: loop[0][0], van: loop[0][0], glij: 1, duur: 1 }; this.strook(q); }
  }
  strook(q) { const { h, y } = q.loop, f = q.u.uPas.value.y; q.u.uWeg.value = (1 - f) / 2 - Math.min(y / h, 1 - f); }
  volgende(q, zap = false) { const o = q.loop, u = q.u; o.i = (o.i + 1) % o.l.length; const [y, , hoe] = o.l[o.i]; o.t = 0; if (zap || hoe === 'zap' || !o.i) { q.ruis = 1; o.straks = y; } else if (hoe === 'rol') { u.uOud.value = u.uWeg.value; u.uVeeg.value = 0; o.y = y; this.strook(q); q.soort++; } else { o.van = o.y; o.glij = 0; o.duur = 0.8 + Math.abs(y - o.y) / 900; } }
  draai(q, dt) { const o = q.loop, u = q.u; if (u.uVeeg.value < 1) u.uVeeg.value = Math.min(1, u.uVeeg.value + dt / 1.8); if (q.stoor) return; if (o.straks !== undefined) { if (q.ruis < 0.62) { o.y = o.straks; o.straks = undefined; o.glij = 1; q.soort = q.soort > 90 || q.soort < 10 ? 10 : q.soort + 1; this.strook(q); } return; } if (o.glij < 1) { o.glij = Math.min(1, o.glij + dt / o.duur); o.y = o.van + (o.l[o.i][0] - o.van) * glad(o.glij); this.strook(q); return; } if ((o.t += dt) > o.l[o.i][1]) this.volgende(q); }
  // kies de opstelling die past bij de ruimte naast de robot. Op brede schermen staat een deel rechts van hem.
  stel(Q) {
    const z = Q.half > 13.4 ? -14.5 : -15.5, links = Q.x(z) - Q.mid, rechts = Q.x(z) + Q.mid, arm = 11.4, vrij = links - arm; let n, s, x, xr = null;   // ver naar achteren, zo blijft het rond de robot ruim
    if (vrij >= 13.5 && rechts - arm >= STAND.breed.br * 0.6 + 0.9) { n = 'breed'; s = kl((vrij + 1.6) / STAND.breed.b, 0.58, 1.02); x = Math.max(-(arm - 0.6) - STAND.breed.b * s * 0.5, -links + 0.9 + STAND.breed.b * s * 0.5); xr = Math.min(rechts - 0.9 - STAND.breed.br * s * 0.5, arm - 0.2 + STAND.breed.br * s * 0.5); }
    else if (vrij >= 5.5) { n = 'twee'; s = kl((vrij + 3) / STAND.twee.b, 0.58, 0.95); x = -links + 0.5 + STAND.twee.b * s / 2; }
    else { n = 'toren'; s = kl((Q.top(z) - VLOER - 3) / 36.5, 0.7, 1.0); x = -links + 0.45 + STAND.toren.b * s / 2; }
    this.naam = n; this.schaal = s; this.basis.set(x, VLOER, z); this.tweezijdig = xr !== null;
    const G = [n === 'breed' ? 0.16 : n === 'twee' ? 0.14 : 0.1, -0.13], BX = [x, xr ?? x];
    this.kast.forEach((o, i) => {
      const [a, y, e, d, m, leun = 0, kant = 0] = STAND[n].kast[i], g = G[kant], c = Math.cos(g), q = Math.sin(g); o.s = s * m; o.kant = kant;
      const pv = leun ? -Math.sign(leun) * o.k.b * S * o.s / 2 : 0, ax = a * s + pv * (1 - Math.cos(leun)), az = e * s; // leunend draait hij om één onderrand, zo blijft die op de vloer
      o.bot.position.set(BX[kant] + ax * c + az * q, VLOER + y * s - pv * Math.sin(leun), z - ax * q + az * c);
      o.bot.rotation.set(0, g + d, leun); o.bot.scale.setScalar(o.s); o.bot.updateMatrixWorld(true);
      o.m.getWorldPosition(o.mid); o.uit.set(0, 0, 1).transformDirection(o.m.matrixWorld); o.onder = y === 0;
    });
    const B = STAND[n].b * s, Br = (STAND[n].br ?? 0) * s;
    this.links = x - B / 2 - 1; this.rechts = this.tweezijdig ? xr + Br / 2 + 1 : x + B / 2;
    this.vlekken[0].position.set(x + 0.2, VLOER + 0.011, z + 0.5 * s); this.vlekken[0].scale.set(B * 1.26, 10.5 * s, 1);
    this.lampen[0].position.set(x + B * 0.08, VLOER + (n === 'toren' ? 13 : 7.5) * s, z + 7.4 * s);
    this.vlekken[1].visible = this.tweezijdig;
    if (this.tweezijdig) { this.vlekken[1].position.set(xr - 0.2, VLOER + 0.011, z + 0.5 * s); this.vlekken[1].scale.set(Br * 1.32, 9.5 * s, 1); this.lampen[1].position.set(xr - Br * 0.1, VLOER + 6.6 * s, z + 6.8 * s); }
  }
  // plek voor Draadje: schuin voor een scherm op de vloer, zo zie je zijn gezicht nog
  zitplek(r, i = -1) { let l = this.kast.filter(q => q.onder && !q.kant); if (i >= 0) l = [l.reduce((a, b) => Math.abs(b.mid.x - this.kast[i].mid.x) < Math.abs(a.mid.x - this.kast[i].mid.x) ? b : a)]; const q = l[Math.floor(r() * l.length)], s = this.naam === 'toren' ? 0.85 : q.i === 5 ? 0.8 : 0.5, a = Math.atan2(q.uit.x, q.uit.z) + s, af = (this.naam === 'toren' ? 6.2 : 6.6) * Math.max(0.8, this.schaal); return { nr: q.i, x: q.mid.x + Math.sin(a) * af, z: Math.min(2.4, q.mid.z + Math.cos(a) * af) }; }
  wissel(i, soort) { const q = this.kast[i]; if (q.u.uEigen.value) { q.stoor = false; q.ruis = 1; if (q.loop) this.volgende(q, true); else q.soort = q.soort < 10 ? 10 : q.soort + 1; return; } if (soort === undefined) { const l = [1, 2, 3, 4, 5, 6].filter(n => n !== q.soort && this.kast.filter(o => o !== q && (o.naar ?? o.soort) === n).length < (n === 3 ? 2 : 1)); let som = l.reduce((a, n) => a + KIJKT[n], 0) * this.r(); soort = l[0] ?? 3; for (const n of l) if ((som -= KIJKT[n]) <= 0) { soort = n; break; } } q.naar = soort; q.ruis = 1; q.volgt = 11 + this.r() * 16; }
  storing(i) { const q = this.kast[i]; if (q.u.uEigen.value) { q.stoor = true; q.stoorT = 14; q.ruis = 1; q.soort = 0; return; } q.naar = 0; q.ruis = 1; q.volgt = 99; }
  // welk scherm ligt onder de vinger
  raak(straal, marge = 0) { let w = -1, d = 1e9; const o = this._o ??= new THREE.Ray(), m = this._m ??= new THREE.Matrix4(), B = this._b ??= new THREE.Box3(), p = this._p ??= new V3(); for (const q of this.kast) { const { b, h, d: e } = q.k; o.copy(straal).applyMatrix4(m.copy(q.bot.matrixWorld).invert()); B.min.set(-b * S / 2 - marge, 0, -e * S / 2); B.max.set(b * S / 2 + marge, h * S, e * S / 2); if (o.intersectBox(B, p)) { const l = p.applyMatrix4(q.bot.matrixWorld).distanceTo(straal.origin); if (l < d) { d = l; w = q.i; } } } return w; }
  stap(dt) {
    this.t += dt; const kalm = this.R.kalm; let som = 0, somR = 0, nR = 0; for (const q of this.kast) {
      const u = q.u; if ((q.volgt -= dt) < 0 && !u.uEigen.value) this.wissel(q.i); if (q.stoor) { q.ruis = 1; if ((q.stoorT -= dt) < 0) this.wissel(q.i); } else if (q.ruis > 0) { q.ruis = Math.max(0, q.ruis - dt * 1.9); if (q.naar !== undefined && q.ruis < 0.62) { q.soort = u.uSoort.value = q.naar; q.naar = undefined; } }
      if (q.loop) this.draai(q, dt); if (q.soort > 9) { const w = q.wit, o = q.loop; q.schijn = w[o ? kl(Math.floor((o.y + 280) / o.h * w.length), 0, w.length - 1) : 0]; }
      u.uT.value = (this.t0 + this.t) * (kalm ? 0.35 : 1); u.uRuis.value = glad(q.ruis * 1.5); u.uRol.value = kalm ? 0 : glad(q.ruis * 1.3) * 0.8 * q.ruis; q.fel = (q.soort > 9 ? 0.12 + 0.6 * q.schijn : LICHT[q.soort]) * (1 - q.ruis) + 0.5 * q.ruis; if (q.soort === 5) q.fel *= 0.9 + 0.1 * Math.sin(this.t * 3.3); if (q.soort === 0 && !kalm) q.fel *= 0.85 + 0.3 * this.r(); som += q.fel; if (q.kant) { somR += q.fel; nR++; }
    }
    const k = 1 - Math.exp(-dt * 14); this.licht += (som / 6 - this.licht) * k; this.lichtL += ((som - somR) / Math.max(1, 6 - nR) - this.lichtL) * k; this.lichtR += ((nR ? somR / nR : 0) - this.lichtR) * k;
    this.lampen[0].intensity = 105 * this.lichtL * this.schaal; this.lampen[1].intensity = this.tweezijdig ? 84 * this.lichtR * this.schaal : 0;
  }
}
