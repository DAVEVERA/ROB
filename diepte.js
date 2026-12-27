// Oneindige achtergrond met diepte: licht uit een hoek, reliëf achter de robots en zwevend stof.
import * as THREE from 'three';
import { CAMERA, LIJF } from './figuur.js';
import { kans } from './vorm.js';

const VLOER = CAMERA.cy / 50 - LIJF.zool / 100, N = 24, STOF = 190, V3 = THREE.Vector3, a = new V3(), b = new V3();
// waar de robots zijn: [bot, plek, bot, plek, straal]
const VORM = [
  ['hoofd', [-2.2, 2.5, 0], 'hoofd', [2.6, 2.5, 0], 3], ['borst', [-3.2, 1.6, 0], 'borst', [3.2, 1.6, 0], 2.5], ['borst', [0, 0, 0], 'heup', [0, 0, 0], 2.4],
  ...['L', 'R'].flatMap(s => [['arm' + s, [0, 0, 0], 'onderarm' + s, [0, 0, 0], 0.95], ['onderarm' + s, [0, 0, 0], 'hand' + s, [0, 0, 0], 0.85], ['hand' + s, [0, 0, 0], `v${s}21`, [0, 0, 0], 0.9], ['dij' + s, [0, 0, 0], 'scheen' + s, [0, 0, 0], 1.25], ['scheen' + s, [0, 0, 0], 'voet' + s, [0, 0, 0], 1.15], ['voet' + s, [0, -1, 0], 'voet' + s, [0, -1.2, 2.2], 1]]),
  ...[[960, 690], [760, 620], [680, 590], [800, 570], [670, 490], [700, 600]].map(([b, h], i) => ['tv' + i, [-(b - h) / 200, h / 200, 0], 'tv' + i, [(b - h) / 200, h / 200, 0], h / 230]),
  ['dRomp', [0, 0, 0], 'dHoofd', [0, 0.8, 0], 1.15], ['mKom', [0, 0, 0], 'mBoven', [0, 0, 0], 0.95],
];
const VOL = 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }';

export class Diepte {
  constructor(scene) {
    this.scene = scene; this.A = Array.from({ length: N }, () => new THREE.Vector4(0, 9, 0, 0.1)); this.B = Array.from({ length: N }, () => new THREE.Vector2(0, 9)); this.t = 0;
    const vlak = new THREE.PlaneGeometry(2, 2);
    // 1. klein veld met de zachte omtrek van alle robots
    this.veld = new THREE.WebGLRenderTarget(64, 96, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.veldM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uA: { value: this.A }, uB: { value: this.B }, uV: { value: 1 } }, vertexShader: VOL, fragmentShader: `varying vec2 v; uniform vec4 uA[${N}]; uniform vec2 uB[${N}]; uniform float uV;
      void main(){ vec2 p = v * 1.25 * vec2(uV, 1.0); float r = 1.0; for (int i = 0; i < ${N}; i++) { vec2 e = uB[i] - uA[i].xy, q = p - uA[i].xy; float d = length(q - e * clamp(dot(q, e) / max(dot(e, e), 1e-6), 0.0, 1.0)) - uA[i].z * 0.6; d = max(0.0, d) / uA[i].w; r *= 1.0 - 0.97 * exp(-d * d); } gl_FragColor = vec4(1.0 - r, 0.0, 0.0, 1.0); }` });
    this.veldS = new THREE.Scene(); const q = new THREE.Mesh(vlak, this.veldM); q.frustumCulled = false; this.veldS.add(q); this.veldC = new THREE.Camera();
    // 2. achtergrond
    this.u = { uV: { value: 1 }, uVeld: { value: this.veld.texture }, uLicht: { value: new THREE.Vector2(-1, 1) }, uSchuif: { value: new THREE.Vector2() }, uOog: { value: new V3() }, uM: { value: new THREE.Matrix4() }, uT: { value: 0 }, uTv: { value: new THREE.Vector4(0, 0, 0, 10) }, uTv2: { value: new THREE.Vector4(0, 0, 0, 10) } };
    const m = new THREE.Mesh(vlak, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: VOL, fragmentShader: `varying vec2 v; uniform float uV, uT; uniform sampler2D uVeld; uniform vec2 uLicht, uSchuif; uniform vec3 uOog; uniform mat4 uM; uniform vec4 uTv, uTv2;
      float veld(vec2 p){ return texture2D(uVeld, p / vec2(uV, 1.0) / 1.25 * 0.5 + 0.5).r; }
      void main(){
        vec2 p = v * vec2(uV, 1.0), w = v * vec2(min(uV, 1.25), 1.0) + uSchuif;
        float hoek = length((w - vec2(-0.75, 1.15)) * vec2(0.8, 0.72));
        float g = mix(0.42, 0.135, smoothstep(0.0, 1.95, hoek));
        g += 0.23 * exp(-dot((w - vec2(0.0, 0.12)) * vec2(1.0, 0.72), (w - vec2(0.0, 0.12)) * vec2(1.0, 0.72)) * 0.95);
        vec4 f = uM * vec4(v, 1.0, 1.0); vec3 d = normalize(f.xyz / f.w - uOog); float t = (${VLOER.toFixed(3)} - uOog.y) / min(d.y, -1e-4);
        vec2 k = uOog.xz + d.xz * t; float ver = length((k - vec2(-1.0, 2.0)) * vec2(1.0, 0.62)); g += 0.17 * exp(-ver * ver / 210.0) * step(d.y, -1e-4) * smoothstep(0.0, 0.10, -d.y); { vec2 a = (k - uTv.xy) * vec2(1.0, 0.8); g += uTv.z * exp(-dot(a, a) / (uTv.w * uTv.w)) * step(d.y, -1e-4) * smoothstep(0.0, 0.08, -d.y); } // schijnsel van de tv's op de vloer
        { vec2 a = (k - uTv2.xy) * vec2(1.0, 0.8); g += uTv2.z * exp(-dot(a, a) / (uTv2.w * uTv2.w)) * step(d.y, -1e-4) * smoothstep(0.0, 0.08, -d.y); } // en van de groep rechts

        float licht = 0.5 * veld(p - uLicht * 0.07) + 0.5 * veld(p - uLicht * 0.2), donker = 0.45 * veld(p + uLicht * 0.08) + 0.55 * veld(p + uLicht * 0.24), hier = veld(p), lucht = smoothstep(-0.75, -0.25, v.y);
        g += 0.15 * max(0.0, licht - 0.3 * hier) * (0.5 + g) * mix(0.35, 1.0, lucht); g *= 1.0 - 0.40 * max(0.0, donker - 0.45 * licht) * lucht;
        g += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 80.0;
        gl_FragColor = vec4(vec3(g), 1.0); }` }));
    m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
    // 3. stof in de lucht, scherp rond de robots en wazig ervoor en erachter
    const r = (this.r = kans(77)), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', vlak.attributes.position); g.setIndex(vlak.index); g.instanceCount = STOF;
    this.plek = new THREE.InstancedBufferAttribute(new Float32Array(STOF * 3), 3); this.plek.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aPlek', this.plek); const z = new Float32Array(STOF * 4); this.snel = new Float32Array(STOF * 3); for (let i = 0; i < STOF; i++) { z.set([r(), r(), r(), r()], i * 4); this.plek.array.set([(r() - 0.5) * 2, r(), r()], i * 3); } g.setAttribute('aZaad', new THREE.InstancedBufferAttribute(z, 4)); this.zaad = z; this.vers = true;
    this.stofU = { uT: { value: 0 }, uPx: { value: 0.03 }, uSchaal: { value: 1 } };
    this.stof = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.stofU, vertexShader: `attribute vec3 aPlek; attribute vec4 aZaad; uniform float uT, uPx, uSchaal; varying vec2 q; varying float vA, vW;
      void main(){ vec4 m = viewMatrix * vec4(aPlek, 1.0); float z = aPlek.z, wazig = min(1.0, abs(z - 1.5) / 24.0); vW = wazig;
        float maat = mix(0.045, 0.085, aZaad.x) * uSchaal, coc = wazig * mix(0.18, 0.95, aZaad.y * aZaad.y) * uSchaal, lang = mix(1.0 + 1.9 * aZaad.z, 1.0, smoothstep(0.0, 0.25, wazig)); float s = max(maat + coc, uPx);
        float h = aZaad.w * 6.28 + uT * (aZaad.z - 0.5) * 1.6, c = cos(h), n = sin(h); q = position.xy; vec2 o = position.xy * vec2(s * lang, s); m.xy += vec2(c * o.x - n * o.y, n * o.x + c * o.y);
        float tw = 0.55 + 0.45 * sin(uT * (0.5 + aZaad.y * 1.7) + aZaad.x * 40.0); vA = tw * mix(0.55, 0.026, pow(wazig, 0.38)) * mix(0.35, 1.0, aZaad.w * aZaad.w) * smoothstep(8.0, 20.0, -m.z) * (0.55 + 0.45 * smoothstep(-16.0, 14.0, aPlek.y - aPlek.x * 0.5)); if (z > 6.0) vA *= 0.7;
        gl_Position = projectionMatrix * m; }`, fragmentShader: `varying vec2 q; varying float vA, vW; void main(){ float d = length(q); float scherp = max(0.0, 1.0 - d), schijf = smoothstep(1.0, 0.62, d) * (0.9 + 0.12 * smoothstep(0.4, 0.8, d)); float k = mix(scherp * scherp * 1.6, schijf, smoothstep(0.03, 0.3, vW)); if (k < 0.004) discard; gl_FragColor = vec4(vec3(k * vA), 1.0); }` }));
    this.stof.frustumCulled = false; this.stof.renderOrder = 20; scene.add(this.stof); this.half = [14, 18, 0];
  }
  kader(aspect, half, hoog, oy, px, hoog0 = hoog, oy0 = oy) { this.u.uV.value = this.veldM.uniforms.uV.value = aspect; const h = 96, w = Math.max(24, Math.min(256, Math.round(h * aspect))); if (this.veld.width !== w) this.veld.setSize(w, h); this.half = [Math.min(half, 34), hoog0 / 2, oy0]; this.stofU.uPx.value = px * 0.75; this.stofU.uSchaal.value = Math.min(1.35, Math.max(1, hoog / 36)); }
  stap(dt, robot) { // stof drijft, de propeller en Draadje blazen het weg
    this.t += dt; const p = this.plek.array, s = this.snel, z = this.zaad, [hx, hy, oy] = this.half, kalm = robot?.kalm ? 0.3 : 1, t = this.t, X = hx + 5, Y0 = VLOER + 0.2, Y1 = oy + hy + 3, H = Y1 - Y0;
    if (this.vers) { this.vers = false; for (let i = 0; i < STOF; i++) { p[i * 3] *= X; p[i * 3 + 1] = Y0 + p[i * 3 + 1] * H; p[i * 3 + 2] = -30 + p[i * 3 + 2] * 56; } }
    const m = robot?.maat, wind = m?.buiten && m.fase === 'vrij' ? m.p : null, D = robot?.draadje, rem = Math.exp(-dt * 0.9);
    for (let i = 0; i < STOF; i++) { const j = i * 3, q = i * 4; let x = p[j], y = p[j + 1], c = p[j + 2]; const f = z[q] * 40;
      if (wind) { const ex = x - wind.x, ey = y - wind.y, ez = c - wind.z, l2 = ex * ex + ey * ey + ez * ez; if (l2 < 30) { const k = dt * 9 * (1 - l2 / 30) / Math.sqrt(l2 + 0.3); s[j] += ex * k; s[j + 1] += (ey * 0.4 - 1.1) * k; s[j + 2] += ez * k; } }
      if (D && D.v > 0.5) { const ex = x - D.p.x, ey = y - VLOER - 1, ez = c - D.p.z, l2 = ex * ex + ey * ey + ez * ez; if (l2 < 8) { const k = dt * 3 * (1 - l2 / 8); s[j] += ex * k; s[j + 1] += k; s[j + 2] += ez * k; } }
      s[j] *= rem; s[j + 1] *= rem; s[j + 2] *= rem; const g = dt * kalm;
      x += s[j] * dt + g * (0.20 * Math.sin(t * 0.17 + f) + 0.13 * Math.sin(y * 0.3 + t * 0.23) + 0.10); y += s[j + 1] * dt + g * (0.16 * Math.sin(t * 0.21 + f * 1.7) + 0.10 * Math.cos(x * 0.27 + t * 0.19) - 0.05); c += s[j + 2] * dt + g * 0.18 * Math.sin(t * 0.13 + f * 2.3);
      if (x > X) x -= 2 * X; else if (x < -X) x += 2 * X; if (y > Y1) y -= H; else if (y < Y0) y += H; if (c > 26) c -= 56; else if (c < -30) c += 56; p[j] = x; p[j + 1] = y; p[j + 2] = c; }
    this.plek.needsUpdate = true; this.u.uT.value = this.stofU.uT.value = t;
  }
  teken(renderer, camera, robot, hoog, D, blik, schuif) {
    const v = this.u.uV.value; camera.updateMatrixWorld(); if (robot) { const B = robot.botten; VORM.forEach(([n1, p1, n2, p2, r], i) => { const A = this.A[i], C = this.B[i]; if (n1[0] === 'm' && !robot.maat.buiten || !B[n1] || !B[n2]) { A.set(0, 90, 0, 0.1); C.set(0, 90); return; }
      a.set(...p1).applyMatrix4(B[n1].matrixWorld); b.set(...p2).applyMatrix4(B[n2].matrixWorld); const e = 2 / hoog * r * (n1.startsWith('tv') ? robot.tvs.schaal : 1) * D / Math.max(1, a.distanceTo(camera.position)); a.project(camera); b.project(camera); A.set(a.x * v, a.y, e, e * 1.7 + 0.06); C.set(b.x * v, b.y); }); }
    this.u.uLicht.value.set(-0.8 * (Math.cos(blik) >= 0 ? 1 : -1) * Math.max(0.25, Math.abs(Math.cos(blik))), 0.75); this.u.uSchuif.value.set(schuif[0], schuif[1]); this.u.uOog.value.copy(camera.position); if (robot) { const T = robot.tvs, l = T.lampen[0].position, p = T.lampen[1].position; this.u.uTv.value.set(l.x, l.z - 1.5, 0.16 * T.lichtL, 8.5 * T.schaal); this.u.uTv2.value.set(p.x, p.z - 1.5, T.tweezijdig ? 0.15 * T.lichtR : 0, 7 * T.schaal); } this.u.uM.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    renderer.setRenderTarget(this.veld); renderer.render(this.veldS, this.veldC); renderer.setRenderTarget(null);
  }
}
