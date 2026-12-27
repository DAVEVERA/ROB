// Klusjes van het maatje aan de grote robot: gereedschapsarm, plekken op het lijf, vonken en gloed.
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, moer, slang, kans, naar } from './vorm.js';
import { BORST, CAMERA, LIJF } from './figuur.js';
import { MAAT, B, pt, kant } from './maat.js';
import { LASPUNT } from './draadje.js';

const V3 = THREE.Vector3, H = Math.PI / 2, kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); }, VOOR = new V3(0, 0, 1);
const VLOER = CAMERA.cy / 50 - LIJF.zool / 100;

/* ---------- plekken en klussen als data ---------- */

export const BOUTJE = new V3(172, 31, 166).applyMatrix4(naar(561, BORST.boven, 0, { pitch: -4 })); // schroef in de schildrand
// plek en richting in rust, in de wereld. van: kant waar hij hangt (opzij, omhoog), zodat je hem ziet werken. veeg: halve maat van de beweging. naad: lasnaad.
export const KLUS = {
  lens:       { bot: 'scherpstel', p: [-3.23, 12.28, 1.52], n: [0, 0, 1], kop: 'doek', veeg: [0.12, 0.12], tempo: 5.5, van: [-1, 0.35], af: [0.5, 1.3], duur: 3.4, kijk: 'recht' },
  scherm:     { bot: 'hoofd', p: [0.05, 10.75, 2.1], n: [0, 0, 1], kop: 'doek', veeg: [1.1, 0.5], tempo: 3.2, van: [0.25, 1], duur: 4.2, kijk: 'recht' },
  ventilator: { bot: 'schouderL', p: [-3.84, 3.07, 1.36], n: [-0.12, 0.02, 1], kop: 'kwast', veeg: [0.3, 0.34], tempo: 8, van: [-1, 0.12], duur: 4, kijk: 'plek' },
  boutje:     { bot: 'losBoutje', p: [BOUTJE.x, BOUTJE.y, BOUTJE.z + 0.1], n: [0, 0.07, 1], kop: 'draai', van: [0.2, 1], duur: 3.4, kijk: 'plek' },
  schild:     { bot: 'plaat', p: [0, 0.35, 1.88], n: [0, 0.07, 1], kop: 'doek', veeg: [0.95, 0.8], tempo: 2.6, van: [1, -0.1], duur: 4.6, kijk: 'plek' },
  scheen:     { bot: 'scheenR', p: [2.95, -12.1, 1.16], n: [0.12, 0, 1], kop: 'las', naad: [0.02, 0.42], van: [1, 0.1], duur: 4.8, kijk: 'plek', laag: true },
  dij:        { bot: 'dijL', p: [-2.65, -8.0, 1.42], n: [-0.1, 0.05, 1], kop: 'las', naad: [0.36, 0.04], van: [-1, 0.1], duur: 4.4, kijk: 'plek', laag: true },
  onderarm:   { bot: 'draaiL', p: [-7.4, -4.48, 0.74], n: [0.2, 0.1, 0.97], kop: 'las', naad: [0.03, 0.36], van: [-1, 0.05], duur: 4, kijk: 'plek', laag: true },
  draad:      { bot: 'dHoofd', p: LASPUNT.toArray(), n: [0.35, -0.1, 1], kop: 'las', naad: [0.05, 0.03], van: [1, 0.1], duur: 3.6, kijk: 'plek', laag: true },
};
const LENGTE = { las: 30, kwast: 27, draai: 25, doek: 12 }, KOPPEN = Object.keys(LENGTE), VOET = kant(26, -34, 97);

/* ---------- vorm ---------- */

export function gereiBotten(bot, b) {
  bot('mGerei', b.mKom, pt(VOET.x, VOET.y, VOET.z)); bot('mStang', b.mGerei, pt(VOET.x, VOET.y, VOET.z)); for (const n of KOPPEN) bot('mKop' + n, b.mStang, pt(VOET.x, VOET.y, VOET.z + 92)); bot('mKabel', b.wortel, pt(0, -104, 0)); bot('mHaak', b.wortel, pt(0, -204, 0)); for (let i = 0; i < 3; i++) bot('mTang' + i, b.mHaak, pt(Math.sin(i * 2.094) * 9, -222, Math.cos(i * 2.094) * 9)); bot('losBoutje', b.plaat, BOUTJE);
}
export function bouwGerei(v) {
  const D = n => { const d = v.lijf.deel(n); return (g, q, m, o) => { g.userData.maal = 1.9; d.voeg(g, q, m, { rand: undefined, ...o }); }; }, z = (x, y, d, ...r) => zet(B, VOET.x + x, VOET.y + y, VOET.z + d, ...r), G = D('mGerei'), S = D('mStang'), r = kans(91);
  D('mKom')(cil(13, 10, 22, 1.4), 'donker', zet(B, VOET.x * 0.97, VOET.y * 0.97, VOET.z * 0.97, H + 0.6, 0.45, 0), { tint: 1.3 });
  G(new THREE.SphereGeometry(9, 18, 12), 'chroom', z(0, 0, 0), { tint: 0.6 }); G(cil(6.6, 50, 18, 1), 'donker', z(0, 0, 32, H), { tint: 1.2 }); G(buis(8.6, 5, 7, 20, 1), 'chroom', z(0, 0, 55, H), { tint: 0.7 });
  S(cil(3.8, 112, 14, 0.6), 'chroom', z(0, 0, 36, H), { tint: 0.9 }); S(cil(6.4, 8, 16, 1), 'donker', z(0, 0, 90, H), { tint: 1.4 });
  // lier onder de bodem: kabel, blok en drie grijpvingers
  { const w = (...a) => zet(B, ...a); D('mKom')(buis(15, 6, 10, 22, 1.4), 'donker', w(0, -108, 0), { tint: 1.2 }); D('mKabel')(cil(2.3, 100, 8, 0), 'chroom', w(0, -154, 0), { tint: 0.7, rand: 'geen' }); const h = D('mHaak'); h(cil(10, 14, 20, 1.6), 'donker', w(0, -210, 0), { tint: 1.3 }); h(buis(12, 7, 5, 20, 1), 'chroom', w(0, -219, 0), { tint: 0.7 }); h(cil(4, 10, 12, 1), 'chroom', w(0, -201, 0), { tint: 0.6 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094, X = Math.sin(a), Z = Math.cos(a), t = D('mTang' + i); t(cil(3.6, 8, 12, 0.8), 'chroom', w(X * 9, -222, Z * 9, 0, a, 0).multiply(new THREE.Matrix4().makeRotationZ(H)), { tint: 0.7 }); t(slang([[9, -222], [22, -232], [25, -246], [16, -260], [5, -266]].map(([q, y]) => pt(X * q, y, Z * q)), 2.9 * MAAT, { rond: 7 }), 'staal', null, { tint: 1.5 }); } }
  const las = D('mKoplas'), kw = D('mKopkwast'), dr = D('mKopdraai'), dk = D('mKopdoek');
  las(draai([[0, 0], [7.5, 0], [7.5, 9], [5.5, 12], [5.5, 18], [3, 26], [0, 26]], 20, 0.8), 'glad', z(0, 0, 92, H), { tint: 0.8 }); las(cil(1.3, 8, 8, 0.2), 'chroom', z(0, 0, 118, H), { tint: 1 }); las(slang([[0, 6, 96], [4, 16, 84], [2, 18, 66], [0, 9, 50]].map(([x, y, d]) => pt(VOET.x + x, VOET.y + y, VOET.z + d)), 2.4 * MAAT, { rond: 7 }), 'rubber', null, { tint: 2 });
  kw(cil(7.5, 7, 18, 1), 'staal', z(0, 0, 96, H), { tint: 1.2 }); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = Math.sqrt(i / 34) * 6.5, e = q * 1.75; kw(slang([[Math.cos(a) * q, Math.sin(a) * q, 98], [Math.cos(a) * (q + e) / 2, Math.sin(a) * (q + e) / 2, 108 + r() * 2], [Math.cos(a) * e, Math.sin(a) * e, 117 + r() * 3]].map(([x, y, d]) => pt(VOET.x + x, VOET.y + y, VOET.z + d)), 0.75 * MAAT, { rond: 4, dicht: 0.05 }), 'rubber', null, { tint: 5 + r() * 5 }); }
  dr(cil(6, 10, 18, 1), 'donker', z(0, 0, 97, H), { tint: 1.4 }); dr(moer(9, 13), 'chroom', z(0, 0, 109, H), { tint: 0.8 }); dr(cil(5.4, 1, 6, 0), 'zwart', z(0, 0, 116, H));
  dk(cil(7, 5, 18, 1), 'donker', z(0, 0, 94, H), { tint: 1.3 }); dk(draai([[0, 0], [15, 0], [18, 2.5], [17, 6], [13, 8], [0, 8]], 22, 0.6), 'rubber', z(0, 0, 96, H), { tint: 9 });
  { const d = v.lijf.deel('losBoutje'), m = naar(561, BORST.boven, 0, { pitch: -4 }), q = zet(m, 172, 31, 166, H); d.voeg(cil(13.5, 3, 24, 1), 'donker', zet(q, 0, 1.5, 0), { tint: 1.2 }); d.voeg(moer(10.5, 9), 'chroom', zet(q, 0, 7, 0), { tint: 0.85 }); d.voeg(cil(4.6, 24, 12, 0), 'chroom', zet(q, 0, -9, 0), { tint: 0.5 }); }
}
const N = 110;
export const vonkStof = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec4 aA, aB; varying vec2 v; varying float vL, vR; void main(){ vec4 a = viewMatrix * vec4(aA.xyz, 1.0), b = viewMatrix * vec4(aB.xyz, 1.0); vec2 d = b.xy - a.xy; float l = length(d); d = l > 1e-4 ? d / l : vec2(1.0, 0.0); float w = aA.w; vec4 p = mix(a, b, position.x * 0.5 + 0.5);
    p.xy += d * position.x * w + vec2(-d.y, d.x) * position.y * w; v = vec2(position.x * (l * 0.5 + w), position.y * w) / w; vR = l * 0.5 / w; vL = aB.w; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `varying vec2 v; varying float vL, vR; void main(){ float r = length(vec2(max(0.0, abs(v.x) - vR), v.y)), k = max(0.0, 1.0 - r); gl_FragColor = vec4(vec3(vL * (k * k * 0.55 + pow(k, 7.0) * 1.6)), 1.0); }` });

/* ---------- werk ---------- */

export class Klussen {
  constructor(m) { // m: het maatje
    this.m = m; this.b = m.b; this.r = kans(606); this.uit = 0; this.kop = null; this.ext = 0; this.dir = new V3(0, -0.3, 1).normalize(); this.tip = new V3(); this.doel = new V3(); this.punt = new V3(); this.n = new V3(); this.aan = 0; this.licht = 0; this.gloeiT = 0; this.draaiing = 0; this.stof = 0.15; this.los = 0; this.kapot = null; this.fut = 0; this.t = 0;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N; this.A = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('aA', this.A); g.setAttribute('aB', this.B);
    this.beeld = new THREE.Mesh(g, vonkStof()); this.beeld.frustumCulled = false; this.beeld.renderOrder = 7; m.robot.wortel.add(this.beeld); this.v = Array.from({ length: N - 14 }, () => ({ t: 9, duur: 1, p: new V3(), q: new V3() })); this.vi = 0; this.gloed = Array.from({ length: 12 }, () => ({ t: 9, bot: null, p: new V3() })); this.gi = 0; this.ster = { t: 9, p: new V3() };
  }
  // plek van een klus nu, met uitwaartse richting
  plek(k, uit, n) { const b = this.b[k.bot], r = b.userData.rust; b.localToWorld(uit.set(k.p[0] - r.x, k.p[1] - r.y, k.p[2] - r.z)); n?.set(...k.n).normalize().transformDirection(b.matrixWorld); return uit; }
  vonk(p, n, hard = 1) { const q = this.v[this.vi++ % this.v.length], r = this.r; q.t = 0; q.duur = 0.35 + r() * 0.75; q.p.copy(p); q.q.copy(n).multiplyScalar(1 + r() * 2.2).add(new V3(r() - 0.5, r() * 0.7 - 0.15, r() - 0.5).multiplyScalar(5.5)).multiplyScalar(hard); }
  kies() { // eerst wat echt stuk is
    const D = this.m.robot.draadje; if (this.kapot) return this.kapot; if (D.los && !D.bezig && D.doen.naam !== 'opkomst' && D.p.z > 3.6 && this.r() < 0.3) return 'draad'; if (this.los > 0.4) return 'boutje'; if (this.stof > 0.6) return 'ventilator'; const l = Object.keys(KLUS).filter(n => n !== this.vorige && n !== 'boutje' && n !== 'draad'); return l[Math.floor(this.r() * l.length)];
  }
  begin(d, naam) { const R = this.m.robot; d.klus = naam ?? this.kies(); d.k = KLUS[d.klus]; d.duur = 99; d.w = 0; d.stap = 'heen'; d.st = 0; d.kijkmee = false; this.vorige = d.klus; if (R.gebaar.naam !== 'rust') R.doe('rust'); this.opKlus?.(d.klus, d.k); }
  lierIn() { const h = this.haak; h.aan = 0; h.vast = null; h.wilDicht = 0; h.wil = null; }
  stop() { this.aan = 0; this.wilUit = 0; }
  // Vult doel, geeft true als hij klaar is. d.dicht: bij het lijf, dan geen uitwijken.
  werk(d, dt, doel) {
    const m = this.m, R = m.robot, k = d.k, L = m.lijf.doel, P = this.punt, n = this.n; d.st += dt; this.plek(k, P, n); this.wilUit = 0; this.aan = 0; const zij = new V3().crossVectors(new V3(0, 1, 0), n).normalize(), op = new V3().crossVectors(n, zij);
    const vl = Math.hypot(...k.van), ver = (s, u) => { m.kijkpunt.copy(P); doel.copy(P).addScaledVector(n, s).addScaledVector(zij, k.van[0] / vl * u).addScaledVector(op, k.van[1] / vl * u); doel.y += 0.14; return m.p.distanceTo(doel); }; L.kracht = 0.7; L.rek = 5; L.iris = 0.7; d.dicht = false;
    if (d.stap === 'heen') { const a = ver(2.7, 2.4); if (a < 0.8 || d.st > 7) { d.stap = 'bij'; d.st = 0; } return false; }
    if (d.stap === 'terug') { d.dicht = d.st < 0.7; ver(2.9, 2.6); L.kracht = 0.95; L.rek = 13; if (d.st > 1.1) { this.klaar(d); return true; } return false; }
    d.dicht = true; this.wilUit = 1; this.kop = k.kop; const u = d.w * (k.tempo ?? 3); let vx = 0, vy = 0; if (k.veeg) { vx = k.veeg[0] * Math.sin(u); vy = k.veeg[1] * Math.sin(u * 0.73 + 0.6); } if (k.naad) { const f = Math.min(1, d.w / k.duur) * 2 - 1; vx = k.naad[0] * f + 0.02 * Math.sin(d.w * 19); vy = k.naad[1] * f; }
    this.doel.copy(P).addScaledVector(zij, vx).addScaledVector(op, vy); ver(...(k.af ?? [0.76, 1.08])); doel.addScaledVector(zij, vx * 0.92).addScaledVector(op, vy * 0.92); m.kijkpunt.lerp(this.doel, 0.8);
    const raak = this.uit > 0.9 && this.tip.distanceTo(this.doel) < (k.kop === 'doek' ? 0.2 : 0.14); if (d.stap === 'bij') { if (raak || d.st > 3.5) { d.stap = 'werk'; d.st = 0; this.start(d); } return false; }
    if (raak) { d.w += dt; this.aan = 1; } this.bezig(d, dt, raak, zij); if (d.w > k.duur || d.st > k.duur * 2.2) { d.stap = 'terug'; d.st = 0; } return false;
  }
  start(d) { const R = this.m.robot; if (d.k.kop === 'las') { R.mood('verrast', 0.8); } else if (d.klus === 'ventilator') R.mood('nieuwsgierig', 4); else if (d.klus === 'schild') R.mood('blij', 5); }
  bezig(d, dt, raak, zij) {
    const m = this.m, R = m.robot, L = m.lijf.doel, r = this.r, k = d.k; if (!raak) return;
    if (k.kop === 'las') { // vlagen licht, oog bijna dicht
      const vlaag = Math.sin(d.w * 5.1) > -0.72; L.lid = 0.34; L.iris = 0.5; if (vlaag) { this.licht = 0.55 + r() * 0.9; for (let i = dt * 70; i > r(); i--) this.vonk(this.tip, this.n); if (r() < dt * 7) m.lijf.stofje(this.tip, this.n, 0.5); if ((this.gloeiT -= dt) < 0) { this.gloeiT = 0.17; const g = this.gloed[this.gi++ % 12], b = this.b[k.bot]; g.t = 0; g.bot = b; b.worldToLocal(g.p.copy(this.doel).addScaledVector(this.n, 0.02)); } } if (r() < dt * 1.3) R.kop.roll.v += (r() - 0.5) * 9;
    } else if (d.klus === 'ventilator') { this.stof = Math.max(0, this.stof - dt / k.duur * 1.1); if (r() < dt * 15) m.lijf.stofje(this.tip, new V3(r() - 0.5, r() * 0.4, 0.8), 0.9); if (r() < dt * 2) R.kop.roll.v += (r() - 0.5) * 16;
    } else if (d.klus === 'boutje') { this.los = Math.max(0, this.los - dt / k.duur * 1.15); this.draaiing += dt * 9; m.scheef = 0.1 * Math.sin(d.w * 9); if (r() < dt * 3) R.kop.pitch.v += 5;
    } else if (d.klus === 'lens' || d.klus === 'scherm') { this.draaiing += dt * 5; if (d.klus === 'scherm') { const o = R.ogen.oog[1]; if (r() < dt * 1.8) o.knijp = Math.max(o.knijp, 0.35); } else if (r() < dt * 0.9) R.ogen.knipper(); if (R.naam === 'rustig' && d.w > 1) R.mood('blij', 3); L.lid = 0.8;
    } else { this.draaiing += dt * 6; R.kern.hart.extra = Math.max(R.kern.hart.extra, 0.35); }
  }
  klaar(d) { // de grote robot laat merken dat het hielp
    const m = this.m, R = m.robot; if (d.klus === this.kapot) this.kapot = null; if (d.klus === 'draad') { const D = R.draadje; D.los = false; D.losT = 9 + this.r() * 16; if (!D.bezig) D.begin('dans'); } m.volgende = this.r() < 0.5 ? 'dans' : 'salto';
    if (d.klus === 'ventilator') { this.stof = 0; this.nies = 0.9; } else if (d.k.kop === 'las') { R.mood('blij', 3); R.kop.pitch.v += 24; } else if (d.klus === 'boutje') { this.los = 0; R.mood('blij', 2.5); R.kop.roll.v += 24; } else { if (d.klus !== 'scherm') { this.ster.t = 0; this.ster.bot = this.b[d.k.bot]; this.ster.bot.worldToLocal(this.plek(d.k, this.ster.p).add(new V3(0.12, 0.12, 0.12))); } R.mood('blij', 2.6); if (d.klus === 'schild') R.kern.hart.extra = 1.1; }
  }
  /* ---------- lier ---------- */
  // haak: { aan, L, p, v, dicht, wil: plek, vast: functie die de plek geeft }
  lier(dt) {
    const b = this.b, h = (this.haak ??= { aan: 0, L: 0, p: new V3(), v: new V3(), dicht: 0, wilDicht: 0, wil: null, vast: null }), A = b.mKom.localToWorld(new V3(0, -112 * MAAT, 0)); h.L += ((h.aan ? h.max ?? 3 : 0) - h.L) * (1 - Math.exp(-dt * (h.aan ? 3.4 : 5))); if (!h.aan && h.L < 0.04) h.L = 0; h.dicht += (h.wilDicht - h.dicht) * (1 - Math.exp(-dt * 14));
    if (h.vast) { h.v.set(0, 0, 0); h.vast(h.p); h.L = Math.max(0.3, A.distanceTo(h.p)); } else { h.v.y -= 16 * dt; if (h.wil && h.aan) h.v.addScaledVector(h.wil.clone().sub(h.p), dt * 34); h.v.multiplyScalar(Math.exp(-dt * 4.2)); h.p.addScaledVector(h.v, dt); const d = h.p.clone().sub(A), l = d.length(); if (l > h.L) { h.p.copy(A).addScaledVector(d, h.L / Math.max(l, 1e-4)); const n = d.normalize(), s = h.v.dot(n); if (s > 0) h.v.addScaledVector(n, -s); } }
    const zicht = h.L > 0.04 ? 1 : 0.001, k = b.mKabel, d = h.p.clone().sub(A), l = d.length(); k.position.copy(A); if (l > 1e-3) k.quaternion.setFromUnitVectors(new V3(0, -1, 0), d.divideScalar(l)); k.scale.set(zicht, Math.max(0.001, l / (100 * MAAT)), zicht); b.mHaak.position.copy(h.p); b.mHaak.quaternion.copy(k.quaternion); b.mHaak.scale.setScalar(zicht); for (let i = 0; i < 3; i++) { const a = i * 2.094; b['mTang' + i].quaternion.setFromAxisAngle(new V3(Math.cos(a), 0, -Math.sin(a)), mix(-0.75, 0.12, h.dicht)); } k.updateMatrixWorld(true); b.mHaak.updateMatrixWorld(true);
  }
  /* ---------- per beeld ---------- */
  arm(dt) { // richt de telescooparm; na de stand van het lijfje
    const b = this.b, m = this.m, wil = m.fase === 'vrij' && !m.vastgepakt ? this.wilUit ?? 0 : 0; this.uit += (wil - this.uit) * (1 - Math.exp(-dt * (wil ? 6 : 8))); if (wil < 0.5 && this.uit < 0.02) this.uit = 0; const u = glad(this.uit), G = b.mGerei; G.scale.setScalar(Math.max(0.001, Math.min(1, this.uit * 3))); for (const n of KOPPEN) b['mKop' + n].scale.setScalar(n === this.kop && this.uit > 0.05 ? 1 : 0.001);
    if (this.uit > 0) {
      const base = new V3(VOET.x, VOET.y, VOET.z).multiplyScalar(MAAT), t = b.mKom.worldToLocal(this.doel.clone()).sub(base), l = t.length() / MAAT, d = t.normalize(); if (d.z < 0.45) { d.z = 0.45; d.normalize(); } this.dir.lerp(wil ? d : new V3(0.1, -0.35, 1).normalize(), 1 - Math.exp(-dt * 60)).normalize(); this.ext += ((wil ? kl(l - 92 - LENGTE[this.kop], -36, 78) : -36) - this.ext) * (1 - Math.exp(-dt * 60));
      G.quaternion.setFromUnitVectors(VOOR, this.dir); b.mStang.position.z = mix(-36, this.ext, u) * MAAT; b['mKop' + this.kop].rotation.z = this.kop === 'las' || this.kop === 'kwast' ? 0.3 * Math.sin(this.draaiing) : this.draaiing;
    }
    G.updateMatrixWorld(true); this.tip.set(0, 0, LENGTE[this.kop ?? 'las'] * MAAT).applyMatrix4(b['mKop' + (this.kop ?? 'las')].matrixWorld); if (this.uit < 0.3) this.tip.set(0, 99, 0);
  }
  stap(dt) {
    const R = this.m.robot, r = this.r, b = this.b; this.t += dt; this.arm(dt); this.lier(dt); if (!['help', 'beamer'].includes(this.m.doen?.naam)) this.lierIn(); this.licht *= Math.exp(-dt * 16);
    // boutje draait echt in en uit
    const B_ = b.losBoutje; B_.position.z = (B_.userData.z0 ??= B_.position.z) + this.los * 0.13; B_.rotation.z = this.los * 9; if (this.los > 0.3) B_.rotation.y = 0.1 * Math.sin(this.t * 17) * this.los; else B_.rotation.y = 0;
    // kapotte plek knettert af en toe
    if (this.kapot && !(this.m.doen?.stap === 'werk')) { if ((this.fut -= dt) < 0) { this.fut = 0.5 + r() * 2.2; const p = this.plek(KLUS[this.kapot], new V3(), this.n); for (let i = 0; i < 9; i++) this.vonk(p, this.n, 0.8); this.licht = 0.8; this.lichtP = p; } }
    if (this.nies > 0) { const o = this.nies; this.nies -= dt; const T = x => o > x && this.nies <= x; if (T(0.8)) { R.kop.pitch.v -= 34; R.ogen.oog.forEach(q => { q.knijp = Math.max(q.knijp, 0.75); }); } if (T(0.25)) { R.kop.pitch.v += 95; R.lijf.pitch.v += 14; this.m.schrik(1); this.m.v.addScaledVector(new V3(0, 0.3, 1), 5); for (let i = 0; i < 5; i++) this.m.lijf.stofje(b.hoofd.localToWorld(new V3((r() - 0.5) * 2, 0.4, 2.4)), new V3((r() - 0.5) * 0.8, -0.2, 2.2), 1.3); } if (T(0)) R.mood('blij', 2.4); }
    const A = this.A.array, C = this.B.array; let i = 0; const zet_ = (p, w, q, l) => { A.set([p.x, p.y, p.z, w], i * 4); C.set([q.x, q.y, q.z, l], i * 4); i++; }, NUL = new V3(0, -99, 0), q1 = new V3();
    for (const q of this.v) { q.t += dt; const f = q.t / q.duur; if (f > 1) { zet_(NUL, 0.001, NUL, 0); continue; } q.q.y -= 13 * dt; q.q.multiplyScalar(Math.exp(-dt * 0.9)); q.p.addScaledVector(q.q, dt); if (q.p.y < VLOER + 0.03 && q.q.y < 0) { q.p.y = VLOER + 0.03; q.q.y *= -0.38; q.q.x *= 0.6; q.q.z *= 0.6; } zet_(q.p, 0.022, q1.copy(q.p).addScaledVector(q.q, -0.035), 1.9 * (1 - f) ** 0.7); }
    for (const g of this.gloed) { g.t += dt; if (g.t > 3 || !g.bot) { zet_(NUL, 0.001, NUL, 0); continue; } g.bot.localToWorld(q1.copy(g.p)); zet_(q1, 0.085, q1, 1.1 * Math.exp(-g.t * 1.6)); }
    const L = this.licht, p = this.aan ? this.tip : this.lichtP ?? this.tip; zet_(p, 0.42 + 0.4 * L, p, L * 0.95); const s = this.ster; s.t += dt; if (s.t < 0.9 && s.bot) { s.bot.localToWorld(q1.copy(s.p)); const f = Math.sin(s.t / 0.9 * Math.PI); zet_(q1, 0.42 * f + 0.01, q1, 1.3 * f); } else zet_(NUL, 0.001, NUL, 0);
    this.A.needsUpdate = this.B.needsUpdate = true;
  }
  lampen(LAMP) { if (this.licht < 0.02) return; const p = this.aan ? this.tip : this.lichtP; if (!p) return; for (const q of LAMP.p) q.copy(p).addScaledVector(this.n, 0.45); LAMP.k.value = this.licht * 1.5; }
}
