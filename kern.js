// De kern: een buigzaam doorzichtig vlies om de ruggengraat, gevuld met donkere vloeistof, belletjes en tekens.
// Alles beweegt mee met heup, wervels en borst. Maten in werelden van 100 beeldpunten.
import * as THREE from 'three';
import { W, kans } from './vorm.js';
import { LIJF } from './figuur.js';

const V3 = THREE.Vector3, kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
export const VLIES = { boven: 1652, onder: 1910, z: -0.12, rz: 0.49, macht: 2.6, // rx per hoogte, van boven naar onder
  rx: [2.46, 2.47, 2.36, 2.34, 2.43, 2.54, 2.56, 2.5, 2.47] };
const RIJEN = 26, VAK = 56, TEKENS = 15, BEL = 96, KERN = 0.62;
export const rand = (hoek, rx, m = VLIES.macht) => { const c = Math.cos(hoek), s = Math.sin(hoek); return [Math.sign(c) * Math.abs(c) ** (2 / m) * rx, Math.sign(s) * Math.abs(s) ** (2 / m) * rx * VLIES.rz]; };
export const breed = t => { const l = VLIES.rx, f = kl(t, 0, 1) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(f)), u = f - i, a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(l.length - 1, i + 2)]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); };

/* ---------- beeld ---------- */

// Eigen tekens voor wat de modellen kunnen: taal, beeld, geluid, code, denken, geheugen, zoeken, idee, kennis, gegevens.
function tekenvel() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 7.5; x.lineCap = x.lineJoin = 'round';
  const l = (...p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); }, o = (a, b, r, vol) => { x.beginPath(); x.arc(a, b, r, 0, 7); vol ? x.fill() : x.stroke(); }, vak = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.stroke(); };
  const T = [
    () => { x.beginPath(); x.roundRect(22, 28, 84, 58, 16); x.stroke(); l([44, 87], [40, 106], [62, 88]); for (const q of [46, 64, 82]) o(q, 57, 5, 1); },
    () => { vak(20, 28, 88, 72, 9); o(46, 52, 8); l([24, 92], [52, 70], [66, 80], [84, 58], [105, 80]); },
    () => [[24, 14], [40, 34], [56, 22], [72, 42], [88, 28], [104, 12]].forEach(([q, h]) => l([q, 64 - h], [q, 64 + h])),
    () => { l([42, 38], [18, 64], [42, 90]); l([86, 38], [110, 64], [86, 90]); l([72, 30], [56, 98]); },
    () => { const a = [[26, 36], [26, 64], [26, 92]], b = [[64, 48], [64, 80]], q = [102, 64]; x.lineWidth = 4; a.forEach(i => b.forEach(j => l(i, j))); b.forEach(j => l(j, q)); x.lineWidth = 7.5; [...a, ...b, q].forEach(i => o(...i, 8.5, 1)); },
    () => { vak(34, 34, 60, 60, 7); vak(51, 51, 26, 26, 3); for (const q of [48, 64, 80]) { l([q, 34], [q, 18]); l([q, 94], [q, 110]); l([34, q], [18, q]); l([94, q], [110, q]); } },
    () => { o(56, 54, 32); l([80, 79], [106, 106]); l([42, 48], [50, 38]); },
    () => { x.beginPath(); x.arc(64, 50, 31, 2.3, 0.84); x.lineTo(78, 90); x.lineTo(50, 90); x.closePath(); x.stroke(); l([53, 103], [75, 103]); l([64, 88], [64, 62], [54, 50]); l([64, 62], [74, 50]); },
    () => { l([64, 42], [64, 100]); l([64, 42], [50, 32], [18, 32], [18, 88], [50, 88], [64, 100], [78, 88], [110, 88], [110, 32], [78, 32], [64, 42]); },
    () => { for (const y of [32, 64, 96]) { x.beginPath(); x.ellipse(64, y, 38, 13, 0, 0, y === 32 ? 7 : Math.PI); x.stroke(); } l([26, 32], [26, 96]); l([102, 32], [102, 96]); },
  ];
  T.forEach((f, i) => { x.save(); x.translate((i % 4) * 128, Math.floor(i / 4) * 128); f(); x.restore(); });
  { const X = 3 * 128 + 64, g = x.createRadialGradient(X, X, 20, X, X, 56); g.addColorStop(0, '#bbbbbb10'); g.addColorStop(0.72, '#dddddd30'); g.addColorStop(0.9, '#ffffffd0'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(384, 384, 128, 128); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X - 18, X - 20, 11, 7, -0.8, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// Eigen bestanden uit de map tekens: elk bestand strak bijgesneden in een vakje, kleur en transparantie blijven.
export async function eigenVel(map = 'tekens/') {
  let lijst; try { const a = await fetch(map + 'tekens.json'); lijst = a.ok ? await a.json() : []; } catch { return null; } if (!Array.isArray(lijst) || !lijst.length) return null;
  const V = 256, c = document.createElement('canvas'), h = document.createElement('canvas'); c.width = c.height = V * 4; h.width = h.height = V; const x = c.getContext('2d'), y = h.getContext('2d', { willReadFrequently: true }); let n = 0;
  const beelden = lijst.slice(0, 15).map(naam => { const b = new Image(); b.src = map + naam; return [naam, b, b.decode().then(() => 1, () => 0)]; }); // allemaal tegelijk ophalen
  for (const [naam, b, klaar] of beelden) try {
    if (!await klaar) throw 0; const w = b.naturalWidth || V, g = b.naturalHeight || V, k = V / Math.max(w, g); y.clearRect(0, 0, V, V); y.drawImage(b, (V - w * k) / 2, (V - g * k) / 2, w * k, g * k);
    const d = y.getImageData(0, 0, V, V).data; let l = V, r = -1, t = V, o = -1, som = 0, licht = 0; for (let i = 0; i < V * V; i++) { const a = d[i * 4 + 3]; if (a < 16) continue; const p = i % V, q = (i / V) | 0; l = Math.min(l, p); r = Math.max(r, p); t = Math.min(t, q); o = Math.max(o, q); som += a; licht += a * (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255; }
    if (r < l) continue; const B = r - l + 1, H = o - t + 1, X = (n % 4) * V, Y = (n >> 2) * V, donker = licht / som < 0.3, f = V * (donker ? 0.6 : 0.82) / Math.max(B, H);
    if (donker) { const m = x.createRadialGradient(X + V / 2, Y + V / 2, V * 0.28, X + V / 2, Y + V / 2, V * 0.47); m.addColorStop(0, '#f2f2f2'); m.addColorStop(0.75, '#f2f2f2'); m.addColorStop(1, '#f2f2f200'); x.fillStyle = m; x.fillRect(X, Y, V, V); }
    x.drawImage(h, l, t, B, H, X + (V - B * f) / 2, Y + (V - H * f) / 2, B * f, H * f); n++;
  } catch { console.warn('teken niet geladen: ' + naam); }
  if (!n) return null; { const oud = tekenvel().image; x.clearRect(V * 3, V * 3, V, V); x.drawImage(oud, 384, 384, 128, 128, V * 3, V * 3, V, V); } const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return { t, n };
}
const vochtStof = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { uPuls: { value: 0 } },
  vertexShader: 'attribute vec3 aLok, aKijk; varying vec3 vL, vK, vN, vW; void main(){ vL = aLok; vK = aKijk; vN = normal; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vL, vK, vN, vW; uniform float uPuls;
    void main(){
      vec3 d = normalize(vK), p = vL;
      // lengte door de vloeistof: tot de overkant, of zachtjes tot de ruggengraat
      vec2 S = 1.0 / vec2(2.52, 1.24), o = p.xz * S, k = d.xz * S; float A = dot(k, k) + 1e-5, B = dot(o, k), uit = clamp((-B + sqrt(max(0.0, B * B - A * (dot(o, o) - 1.06)))) / A, 0.0, 3.2);
      float a2 = dot(d.xz, d.xz) + 1e-5, tm = -dot(p.xz, d.xz) / a2, dicht = length(p.xz + d.xz * tm), rug = max(0.05, tm - sqrt(max(0.0, 0.30 - dicht * dicht)));
      float tegen = tm > 0.0 ? smoothstep(0.66, 0.44, dicht) : 0.0, weg = mix(uit, min(uit, rug), tegen);
      vec3 n = normalize(vN), kijk = normalize(cameraPosition - vW), r = reflect(-kijk, n); float nv = max(0.0, dot(n, kijk)), f = 0.04 + 0.96 * pow(1.0 - nv, 4.0);
      // buitenkant: glanslichten van de lampen en een heldere rand
      float glans = f * 0.42 + pow(max(0.0, dot(r, normalize(vec3(-0.62, 0.42, 0.66)))), 160.0) * 0.08 + pow(max(0.0, dot(r, normalize(vec3(0.72, 0.3, 0.6)))), 200.0) * 0.07;
      float rnd = smoothstep(0.0, 0.10, ${((1402 - VLIES.boven) / 100).toFixed(2)} - vL.y) * smoothstep(0.0, 0.10, vL.y + ${((VLIES.onder - 1402) / 100).toFixed(2)});
      float basis = (1.0 - exp(-weg * mix(1.05, 0.55, tegen))) * 0.88 + 0.04; float a = clamp(basis + glans, 0.0, 1.0);
      vec3 kleur = (vec3(0.014 + 0.02 * uPuls) * basis + vec3(0.8) * glans) * mix(0.35, 1.0, rnd) / max(a, 0.02);
      gl_FragColor = vec4(kleur, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
const zweefStof = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tV: { value: null }, uKleur: { value: 0 } },
  vertexShader: `attribute vec4 aPlek, aZin; varying vec2 vU; varying float vL, vB; void main(){ vec2 h = position.xy; vL = aZin.z; vB = step(14.5, aZin.x); vec2 c = vec2(mod(aZin.x, 4.0), floor(aZin.x / 4.0 + 0.001)); vU = vec2((c.x + h.x * 0.5 + 0.5) / 4.0, 1.0 - (c.y + 0.5 - h.y * 0.5) / 4.0);
    float s = sin(aZin.y), k = cos(aZin.y); vec4 m = viewMatrix * vec4(aPlek.xyz, 1.0); m.xy += mat2(k, -s, s, k) * vec2(h.x * aZin.w, h.y) * aPlek.w; gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying vec2 vU; varying float vL, vB; uniform float uKleur; uniform sampler2D tV; void main(){ vec4 t = texture2D(tV, vU); float a = t.a * min(1.0, vL); if (a < 0.01) discard; gl_FragColor = vec4(vec3(1.9 * vL), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      if (uKleur > 0.5 && vB < 0.5) gl_FragColor = vec4(t.rgb * clamp(0.45 + 0.5 * vL, 0.0, 1.0), t.a * min(1.0, 0.5 + 0.6 * vL));
    }` });

/* ---------- natuurkunde ---------- */

export class Kern {
  constructor(b, wortel) {
    this.b = b; this.r = kans(313); this.t = 0; const T = LIJF.taille, n = 5, st = (T.onder - T.boven) / n, hoogte = y => W(561, y).y, r = this.r;
    const tree = [['borst', 1630], ...Array.from({ length: n }, (_, i) => ['taille' + i, T.boven + st * (i + 0.5)]), ['heup', 1980]]; this.H = (VLIES.onder - VLIES.boven) / 100; this.y0 = hoogte(VLIES.boven);
    this.rij = Array.from({ length: RIJEN }, (_, i) => { const t = i / (RIJEN - 1), y = VLIES.boven + t * (VLIES.onder - VLIES.boven); let k = 0; while (k < tree.length - 2 && y > tree[k + 1][1]) k++; const f = kl((y - tree[k][1]) / (tree[k + 1][1] - tree[k][1]), 0, 1); return { t, y: hoogte(y), a: b[tree[k][0]], b: b[tree[k + 1][0]], f: f * f * (3 - 2 * f), rx: breed(t), c: new V3(), x: new V3(), z: new V3(), u: new V3() }; });
    const N = RIJEN * (VAK + 1), g = (this.geo = new THREE.BufferGeometry()), lok = new Float32Array(N * 3), idx = []; this.pos = new Float32Array(N * 3); this.nor = new Float32Array(N * 3); this.kijk = new Float32Array(N * 3); this.hoek = [];
    for (let j = 0; j <= VAK; j++) this.hoek.push(rand(j / VAK * Math.PI * 2, 1));
    this.rij.forEach((q, i) => { for (let j = 0; j <= VAK; j++) { const [x, z] = this.hoek[j]; lok.set([x * q.rx, q.y, z * q.rx], (i * (VAK + 1) + j) * 3); if (i < RIJEN - 1 && j < VAK) { const a = i * (VAK + 1) + j, c = a + VAK + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } } }); this.lok = lok;
    for (const [q, l] of [['position', this.pos], ['normal', this.nor], ['aKijk', this.kijk]]) g.setAttribute(q, new THREE.BufferAttribute(l, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aLok', new THREE.BufferAttribute(lok, 3)); g.setIndex(idx);
    this.vlies = new THREE.Mesh(g, vochtStof()); this.vlies.frustumCulled = false; this.vlies.renderOrder = 2; wortel.add(this.vlies);
    const z = new THREE.InstancedBufferGeometry(); z.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); z.setIndex([0, 1, 2, 0, 2, 3]); z.instanceCount = TEKENS + BEL; this.zp = new THREE.InstancedBufferAttribute(new Float32Array((TEKENS + BEL) * 4), 4); this.zz = new THREE.InstancedBufferAttribute(new Float32Array((TEKENS + BEL) * 4), 4); z.setAttribute('aPlek', this.zp); z.setAttribute('aZin', this.zz);
    this.zweef = new THREE.Mesh(z, zweefStof()); this.zweef.frustumCulled = false; this.zweef.renderOrder = 3; wortel.add(this.zweef);
    this.tekens = Array.from({ length: TEKENS }, (_, i) => { const a = i / TEKENS * 6.283 + r(), s = 0.175 + r() * 0.05; return { soort: i % 10, s, p: new V3(Math.cos(a) * 1.8, this.y0 - 0.35 - (i * 0.618 % 1) * (this.H - 0.7), Math.sin(a) * 0.85), v: new V3(), rot: (r() - 0.5) * 0.5, w: 0, fase: r() * 6.28, kantel: r() * 6.28 }; });
    this.bellen = Array.from({ length: BEL }, () => this.bel({ p: new V3() }, true)); this.slinger = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 } }; this.om = 0.2; this.deuk = { x: 0, v: 0, p: new V3(0, 0, 0) }; this.schok = 0;
    this.hart = { fase: 0, slag: 0, golf: 9, extra: 0 }; if (typeof document !== 'undefined') { this.zweef.material.uniforms.tV.value = tekenvel(); }
  }
  // vervangt de ingebouwde tekens door eigen bestanden, als die er zijn
  async eigen(map) { const v = await eigenVel(map); if (!v) return 0; const U = this.zweef.material.uniforms; U.tV.value?.dispose(); U.tV.value = v.t; U.uKleur.value = 1; this.tekens.forEach((q, i) => { q.soort = i % v.n; q.s = 0.27 + (i % 3) * 0.02; }); return v.n; }
  bel(q, vrij) { const r = this.r, a = r() * 6.283, d = Math.sqrt(r()) * 0.9; q.p.set(Math.cos(a) * d * 2.35, this.y0 - this.H + (vrij ? r() * this.H : 0.05), Math.sin(a) * d * 1.12); q.s = 0.016 + r() ** 3 * 0.055; q.op = 0.3 + q.s * 9 + r() * 0.12; q.f = r() * 6.28; return q; }
  // stroming op plek p, plaatselijke maten
  veld(p, f, uit) { const t = this.t; return uit.set(-p.z / 1.22 * this.om * 2.5 + 0.16 * Math.sin(p.y * 2.1 + t * 0.41 + f), 0.2 * Math.sin(p.x * 1.5 + t * 0.37 + f) * Math.cos(t * 0.23 + p.z), p.x / 2.5 * this.om * 1.22 + 0.06 * Math.sin(p.y * 3 - t * 0.5 + f)); }
  prik(w) { // tik op het vlies: deuk, golf en opgeschrikte tekens
    const p = this.naarBinnen(w); this.deuk.p.copy(p); this.deuk.v += 5; this.schok = 1; for (const q of this.tekens) { const d = q.p.clone().sub(p), l = Math.max(0.3, d.length()); q.v.addScaledVector(d, 2.6 / (l * l)); q.w += (this.r() - 0.5) * 9 / l; } for (let i = 0; i < 14; i++) { const q = this.bellen[Math.floor(this.r() * BEL)]; q.p.set(p.x + (this.r() - 0.5) * 0.4, p.y + (this.r() - 0.5) * 0.4, kl(p.z, -0.9, 0.9)); }
  }
  naarBinnen(w) { let best = this.rij[0], d0 = 1e9; for (const q of this.rij) { const d = Math.abs(w.clone().sub(q.c).dot(q.u)); if (d < d0) { d0 = d; best = q; } } const v = w.clone().sub(best.c); return new V3(v.dot(best.x), best.y, v.dot(best.z)); }
  // midden en assen van elke rij volgen de botten
  frames() {
    const M = new V3(), A = new V3(), v = (bot, x, y, z, uit) => { const r = bot.userData.rust; return bot.localToWorld(uit.set(x - r.x, y - r.y, z - r.z)); };
    for (const q of this.rij) { const z = VLIES.z; v(q.a, 0, q.y, z, q.c).lerp(v(q.b, 0, q.y, z, M), q.f); v(q.a, 1, q.y, z, q.x).lerp(v(q.b, 1, q.y, z, A), q.f).sub(q.c).normalize(); v(q.a, 0, q.y, z + 1, q.z).lerp(v(q.b, 0, q.y, z + 1, A), q.f).sub(q.c).normalize(); q.u.crossVectors(q.z, q.x).normalize(); const s = Math.sin(q.t * Math.PI); q.c.addScaledVector(q.x, this.slinger.x.x * s * 0.06).addScaledVector(q.z, this.slinger.z.x * s * 0.03); }
    this.rekking = this.rij[0].c.distanceTo(this.rij.at(-1).c) / this.H; this.bol = 1 / Math.sqrt(kl(this.rekking, 0.7, 1.4));
  }
  plek(p, uit) { const f = kl((this.y0 - p.y) / this.H, 0, 1) * (RIJEN - 1), i = Math.min(RIJEN - 2, Math.floor(f)), u = f - i, a = this.rij[i], b = this.rij[i + 1]; return uit.set(mix(a.c.x, b.c.x, u) + mix(a.x.x, b.x.x, u) * p.x + mix(a.z.x, b.z.x, u) * p.z, mix(a.c.y, b.c.y, u) + mix(a.x.y, b.x.y, u) * p.x + mix(a.z.y, b.z.y, u) * p.z, mix(a.c.z, b.c.z, u) + mix(a.x.z, b.x.z, u) * p.x + mix(a.z.z, b.z.z, u) * p.z); }
  stap(dt, R) {
    this.t += dt; const t = this.t, l = R.lijf, f = new V3(), kalm = R.kalm ? 0.35 : 1, D = Math.min(dt, 0.034);
    // hartslag van het schild: dub dub, sneller bij schrik en plezier
    const h = this.hart, bpm = { moe: 34, verrast: 96, blij: 74, storing: 88, denken: 60 }[R.naam] ?? 50; h.tempo = (h.tempo ?? 50) + (bpm - (h.tempo ?? 50)) * (1 - Math.exp(-dt * 1.2)); h.fase += dt * h.tempo / 60; if (h.fase >= 1) { h.fase -= 1; h.golf = -0.6; }
    const g = (c, w) => Math.exp(-(((h.fase - c) / w) ** 2)); h.extra *= Math.exp(-dt * 1.3); h.slag = (0.75 * g(0.08, 0.07) + 0.5 * g(0.3, 0.09)) * (R.naam === 'storing' && Math.sin(t * 31) > 0.3 ? 0.2 : 1) + h.extra; h.golf += dt * 3.4;
    // klotsen: draaien en wiegen van het lijf
    const ax = R.heup.x.v * 5 + l.roll.v * 0.09, az = l.pitch.v * 0.12; for (const [s, a] of [[this.slinger.x, ax], [this.slinger.z, az]]) { s.v += (-26 * s.x - 3.2 * s.v - a * 6) * D; s.x += s.v * D; }
    this.om += ((0.17 + 0.16 * Math.sin(t * 0.11)) * kalm - l.yaw.v * 0.03 - this.om) * (1 - Math.exp(-dt * 0.9)); this.schok *= Math.exp(-dt * 1.7); this.deuk.v += (-150 * this.deuk.x - 7 * this.deuk.v) * D; this.deuk.x += this.deuk.v * D;
    for (const q of this.tekens) {
      this.veld(q.p, q.fase, f); f.x += this.slinger.x.v * 0.25; q.v.lerp(f, 1 - Math.exp(-dt * 1.5)); for (const o of this.tekens) if (o !== q) { const dx = q.p.x - o.p.x, dy = q.p.y - o.p.y, dz = q.p.z - o.p.z, d2 = dx * dx + dy * dy + dz * dz, m2 = Math.max(0.25, 1.3 * (q.s + o.s) ** 2); if (d2 < m2) { const k = dt * 1.6 * (m2 - d2) / (d2 + 0.02); q.v.x += dx * k; q.v.y += dy * k; q.v.z += dz * k; } }
      q.p.addScaledVector(q.v, dt); q.w += (-q.rot * 0.9 - q.w * 0.9 + 0.5 * Math.sin(t * 0.6 + q.fase * 3) + q.v.x * 0.5) * D; q.rot += q.w * D; q.kantel += dt * 0.35; this.binnen(q.p, q.v, q.s);
    }
    for (const q of this.bellen) { this.veld(q.p, q.f, f); q.p.x += (f.x + 0.06 * Math.sin(t * 5 + q.f)) * dt; q.p.z += f.z * dt; q.p.y += (0.12 + q.s * 7 + f.y * 0.4) * dt * (0.4 + 0.6 * kalm); if (q.p.y > this.y0 - 0.06) this.bel(q); else this.binnen(q.p, null, q.s); }
  }
  binnen(p, v, s) { // niet door het vlies en niet door de ruggengraat
    const rx = 2.36 - s * 1.5, rz = 1.16 - s * 1.5, e = Math.hypot(p.x / rx, p.z / rz); if (e > 1) { p.x /= e; p.z /= e; if (v) { v.x *= 0.7; v.z *= 0.7; } } const d = Math.hypot(p.x, p.z), m = KERN + 0.03 + s * 0.8; if (d < m) { const k = m / Math.max(d, 0.01); p.x *= k; p.z *= k; }
    const a = this.y0 - 0.05 - s, b = this.y0 - this.H + 0.05 + s; if (p.y > a) { p.y = a; if (v) v.y = -Math.abs(v.y); } if (p.y < b) { p.y = b; if (v) v.y = Math.abs(v.y); }
  }
  schrijf(oog, R) {
    this.frames(); const n = VAK + 1, P = this.pos, K = this.kijk, bol = this.bol * (1 + R.adem * 0.008), d = this.deuk, p = new V3(), k = new V3(), B = this.nor;
    this.rij.forEach((q, i) => {
      const s = Math.sin(q.t * Math.PI), bl = 1 + (bol - 1) * s;
      for (let j = 0; j < n; j++) { const [x0, z0] = this.hoek[j], o = (i * n + j) * 3; let r = q.rx * bl * (1 + s * 0.006 * Math.sin(q.y * 5 + this.t * 1.9 + x0 * 3)); const ex = x0 * q.rx - d.p.x, ey = q.y - d.p.y, ez = z0 * q.rx - d.p.z, e2 = ex * ex + ey * ey + ez * ez * 0.4; r -= s * d.x * 1.6 * Math.exp(-e2 * 2.4) * Math.cos(Math.sqrt(e2) * 2.4);
        p.copy(q.c).addScaledVector(q.x, x0 * r).addScaledVector(q.z, z0 * r); P[o] = p.x; P[o + 1] = p.y; P[o + 2] = p.z; k.copy(p).sub(oog); K[o] = k.dot(q.x); K[o + 1] = k.dot(q.u); K[o + 2] = k.dot(q.z); }
    });
    const a = new V3(), c = new V3(); for (let i = 0; i < RIJEN; i++) for (let j = 0; j < n; j++) { const o = (i * n + j) * 3, l = (i * n + (j ? j - 1 : VAK - 1)) * 3, r = (i * n + (j < VAK ? j + 1 : 1)) * 3, u = (Math.max(0, i - 1) * n + j) * 3, w = (Math.min(RIJEN - 1, i + 1) * n + j) * 3; a.set(P[r] - P[l], P[r + 1] - P[l + 1], P[r + 2] - P[l + 2]); c.set(P[u] - P[w], P[u + 1] - P[w + 1], P[u + 2] - P[w + 2]); a.cross(c).normalize().negate(); B[o] = a.x; B[o + 1] = a.y; B[o + 2] = a.z; }
    for (const q of ['position', 'normal', 'aKijk']) this.geo.attributes[q].needsUpdate = true;
    const U = this.vlies.material.uniforms; U.uPuls.value = this.hart.slag;
    // zwevers: licht neemt af met de diepte in de vloeistof
    const mid = this.rij[RIJEN >> 1]; k.copy(oog).sub(mid.c); const kx = k.dot(mid.x), kz = k.dot(mid.z), kl_ = Math.hypot(kx, kz) || 1, ux = kx / kl_ / 2.45, uz = kz / kl_ / 1.2, A = ux * ux + uz * uz;
    const zet = (i, q, soort, s, rot, l, w) => { const X = q.p.x / 2.45, Z = q.p.z / 1.2, bb = X * ux + Z * uz, cc = X * X + Z * Z - 1, diep = (-bb + Math.sqrt(Math.max(0, bb * bb - A * cc))) / A, golf = Math.exp(-(((this.y0 - q.p.y) * 1.1 - this.hart.golf) ** 2) * 1.6); this.plek(q.p, p); this.zp.array.set([p.x, p.y, p.z, s], i * 4); this.zz.array.set([soort, rot, l * Math.exp(-Math.max(0, diep - 0.15) * 0.6) * (1 + 0.7 * golf), w], i * 4); };
    this.tekens.forEach((q, i) => zet(i, q, q.soort, q.s, q.rot, 1.25, 0.86 + 0.14 * Math.cos(q.kantel))); this.bellen.forEach((q, i) => zet(TEKENS + i, q, 15, q.s, 0, q.op, 1)); this.zp.needsUpdate = this.zz.needsUpdate = true;
  }
}
