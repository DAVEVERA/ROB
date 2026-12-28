// De voorstelling: een kraanbediening aan een kabel en een projectiescherm dat van boven uitrolt.
// De grote robot pakt de bediening en drukt op de knop, waarna het scherm het portfolio toont.
// Bouwmaten in beeldpunten: 100 is een eenheid, x naar rechts, y omhoog, z naar voren.
import * as THREE from 'three';
import { zet, doos, draai, cil, buis, plaat, rondVak, veelhoek, slang, Verzamel } from './vorm.js';
import { VLOER } from './kader.js';
import { Galerie } from './galerie.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, H = Math.PI / 2, S = 0.01;
const kl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); };
const B = new THREE.Matrix4().makeScale(S, S, S), z = (...a) => zet(B, ...a), pt = (x, y, q = 0) => new V3(x * S, y * S, q * S);
const v1 = new V3(), v2 = new V3(), v3 = new V3(), e1 = new THREE.Euler(), m1 = new THREE.Matrix4();

/* ---------- maten ---------- */
const BED = { b: 150, d: 96, top: -96, onder: -572 };     // kast van de bediening, y=0 is waar de kabel aankomt
const KNOP = { y: -164, r: 46 };                          // de grote paddestoelknop
const TOETS = [-262, -312, -362, -412, -462, -512];       // zes drukknopjes eronder
const DOEK = { b: 1800, h: 1013, band: 0.055 };           // het beamerscherm, 16:9 met een donkere strook bovenaan

/* ---------- de bediening ---------- */
function bouwBediening(mat) {
  const bot = new THREE.Group(), v = new Verzamel(bot, mat);
  const voeg = (g, soort, m, o = {}) => { g.userData.maal = 1.3; v.voeg(g, soort, m, o); };
  const { b, d, top, onder } = BED, hoog = top - onder, my = (top + onder) / 2;

  // trekontlasting: een geribbelde kous met twee bandjes eromheen
  voeg(slang([pt(0, 10), pt(0, -44), pt(0, top + 6)], 13 * S, { rond: 8, dicht: 1.2, ribbel: 0.34 }), 'rubber', null, { tint: 1.1 });
  for (const y of [-30, -66]) voeg(buis(17, 13, 9, 12, 1), 'donker', z(0, y, 0), { tint: 1.3 });
  // kap en kast; het lichtste ding op het toneel, zodat je meteen ziet waar je moet zijn
  voeg(doos(b + 16, 46, d + 14, 10, 2), 'staal', z(0, top + 14, 0), { tint: 2.1 });
  voeg(doos(b, hoog, d, 16, 3), 'staal', z(0, my, 0), { tint: 2.6 });
  voeg(plaat(rondVak(b - 26, hoog - 34, 11), 8, 2.5), 'staal', z(0, my, d / 2 - 2), { tint: 2.2 });
  voeg(doos(b + 10, 26, d + 8, 8, 2), 'donker', z(0, onder + 10, 0), { tint: 1 });
  for (const s of [-1, 1]) { voeg(doos(7, hoog - 40, d - 16, 2), 'donker', z(s * (b / 2 + 1), my, 0), { tint: 0.9 }); for (const q of [-1, 1]) v.punt('schroef', z(0, my + q * (hoog / 2 - 24), d / 2 + 3), s * (b / 2 - 20), 0, 0, 1.6); }
  // de grote knop: ring, kraag en een bolle kop die je bijna moet indrukken

  const K = z(0, KNOP.y, d / 2 + 6, H);
  voeg(buis(KNOP.r + 16, KNOP.r + 2, 14, 26, 2), 'donker', K, { tint: 1.2 });
  voeg(draai([[0, 0], [KNOP.r - 4, 0], [KNOP.r, 7], [KNOP.r, 20], [KNOP.r - 12, 30], [0, 32]], 26, 2), 'chroom', z(0, KNOP.y, d / 2 + 14, H), { tint: 1.7 });
  for (let i = 0; i < 18; i++) voeg(doos(5, 12, 9, 1.5), 'donker', z(Math.sin(i / 18 * 6.283) * (KNOP.r - 3), KNOP.y + Math.cos(i / 18 * 6.283) * (KNOP.r - 3), d / 2 + 24, 0, 0, -i / 18 * 6.283), { tint: 0.9 });

  // venstertje met een strookje tekst eronder
  voeg(plaat(rondVak(100, 38, 6), 9, 2), 'donker', z(0, -222, d / 2 + 3), { tint: 0.8 });
  voeg(doos(84, 24, 4, 1), 'zwart', z(0, -222, d / 2 + 8));
  // zes zwarte drukknopjes in een rij, met een chromen ringetje
  for (const y of TOETS) { voeg(buis(30, 23, 10, 18, 1.5), 'chroom', z(0, y, d / 2 + 2, H), { tint: 0.75 }); voeg(cil(23, 18, 18, 2), 'donker', z(0, y, d / 2 + 8, H), { tint: 1.25 }); voeg(cil(15, 3, 14, 0.6), 'zwart', z(0, y, d / 2 + 17, H)); }
  const meshes = v.klaar();
  // Beweeg alleen de knopdelen in de bestaande geometrie. De puntenvolgorde blijft gelijk.
  const knoppen = [];
  for (const mesh of meshes) {
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) > d * S / 2 + 0.045 && Math.hypot(pos.getX(i), pos.getY(i) - KNOP.y * S) < 0.61)
        knoppen.push([pos, i, pos.getZ(i)]);
    }
  }
  // de knop gloeit zacht zolang er nog niemand op gedrukt heeft
  const gloed = new THREE.Mesh(new THREE.PlaneGeometry((KNOP.r * 2 + 70) * S, (KNOP.r * 2 + 70) * S), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 v; uniform float uK; void main(){ float r = length(v); float a = pow(max(0.0, 1.0 - r), 2.2) * 0.42 + pow(max(0.0, 1.0 - r * 2.1), 6.0) * 0.8; gl_FragColor = vec4(vec3(0.86, 0.90, 1.0) * a * uK, 1.0); }' }));
  gloed.position.set(0, KNOP.y * S, (BED.d / 2 + 30) * S); gloed.renderOrder = 6; bot.add(gloed);
  // de kabel: een rechte stalen draad die we per beeld op maat zetten
  const kb = new THREE.Group(), vk = new Verzamel(kb, mat);
  vk.voeg(cil(3.6, 100, 7, 0.6), 'chroom', z(0, -50, 0), { tint: 0.7 }); vk.klaar();
  return { bot, kabel: kb, gloed, meshes, knoppen };
}

/* ---------- het beamerscherm ---------- */
const DOEKSHADER = `varying vec2 vU; uniform sampler2D tNu, tOud; uniform float uRol, uK, uT, uMix, uVak, uWeg, uVakOud, uWegOud, uHeeft, uBand;
  void main(){
    float y = 1.0 - (1.0 - vU.y) * uRol;                                   // plek op het hele doek, 1 is boven
    vec3 doek = vec3(0.74) * (0.975 + 0.025 * sin(y * 520.0)) * (1.0 - 0.10 * pow(abs(vU.x - 0.5) * 2.0, 3.0));
    float vlak = smoothstep(1.0 - uBand, 1.0 - uBand - 0.004, y);          // de donkere strook bovenaan hoort niet bij het beeld
    vec3 k = mix(vec3(0.055), doek, vlak);
    if (uHeeft > 0.5) {
      float f = max(0.0, (1.0 - uBand - y) / (1.0 - uBand));                 // 0 bovenaan het beeldvlak, 1 onderaan
      vec3 a = texture2D(tNu, vec2(vU.x, 1.0 - uWeg - f * uVak)).rgb, o = texture2D(tOud, vec2(vU.x, 1.0 - uWegOud - f * uVakOud)).rgb;
      vec3 beeld = mix(o, a, uMix);
      beeld = max(vec3(0.0), mix(vec3(dot(beeld, vec3(0.3, 0.6, 0.1))), beeld, 1.18));
      beeld *= beeld * 1.45;                                               // van schermkleur naar lineair licht
      float hot = 1.0 - 0.30 * length((vU - vec2(0.5, 0.42)) * vec2(1.0, 1.25));            // lichtvlek van de lamp
      k = mix(k, beeld * doek * 1.55 * hot, uK * vlak);
      k += uK * vlak * 0.035 * fract(sin(dot(floor(vU * 620.0), vec2(12.99, 78.23))) * 43758.5);  // korrel
    }
    k *= 0.80 + 0.20 * uRol;
    gl_FragColor = vec4(k, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function bouwScherm(mat) {
  const bot = new THREE.Group(), v = new Verzamel(bot, mat), br = DOEK.b;
  const voeg = (g, soort, m, o = {}) => { g.userData.maal = 1.1; v.voeg(g, soort, m, o); };
  // de bak waar het doek in zit, met grijze einddoppen en twee beugels naar boven
  voeg(doos(br + 90, 112, 132, 22, 3), 'lak', z(0, 76, 0), { tint: 2.7 });
  voeg(doos(br + 46, 20, 60, 4), 'zwart', z(0, 10, 0));
  for (const s of [-1, 1]) {
    voeg(doos(66, 128, 150, 16, 2), 'gietsel', z(s * (br / 2 + 56), 76, 0), { tint: 1.5 });
    voeg(doos(34, 420, 86, 6, 2), 'staal', z(s * (br / 2 + 20), 340, -36), { tint: 0.8 });
    voeg(doos(80, 26, 120, 5, 2), 'staal', z(s * (br / 2 + 20), 142, -36), { tint: 0.9 });
    for (const q of [-1, 1]) v.punt('schroef', z(s * (br / 2 + 20), 148, 26), 0, q * 26, 0, 1.8);
  }
  v.klaar();
  // de onderlat met een lipje om aan te trekken
  const lat = new THREE.Group(), vl = new Verzamel(lat, mat);
  vl.voeg(doos(br + 26, 44, 38, 9, 2), 'donker', z(0, -22, 0), { tint: 1.1 });
  vl.voeg(doos(br - 30, 12, 22, 3), 'staal', z(0, -22, 12), { tint: 0.85 });
  vl.voeg(plaat(veelhoek([[-30, 0], [30, 0], [22, -48], [-22, -48]], 7), 11, 2.5), 'staal', z(0, -42, 0), { tint: 1.4 });
  vl.klaar(); bot.add(lat);
  // het doek zelf: een vlak dat vanaf de bovenrand naar beneden groeit
  const g = new THREE.PlaneGeometry(br * S, DOEK.h * S); g.translate(0, -DOEK.h * S / 2, 0);
  const u = { tNu: { value: null }, tOud: { value: null }, uRol: { value: 0 }, uK: { value: 0 }, uT: { value: 0 }, uMix: { value: 1 }, uVak: { value: 0.1 }, uWeg: { value: 0 }, uVakOud: { value: 0.1 }, uWegOud: { value: 0 }, uHeeft: { value: 0 }, uBand: { value: DOEK.band } };
  const doek = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: DOEKSHADER }));
  doek.frustumCulled = false; doek.receiveShadow = false; bot.add(doek);
  return { bot, doek, lat, u };
}

/* ---------- regie ---------- */
const HINT = 'robot-beamer';
const FASE = { reik: 2.5, druk: 2.0, rol: 2.8, los: 1.1, toon: Infinity };

export class Show {
  constructor(R) {
    this.R = R; this.t = 0; this.fase = 'uit'; this.ft = 0; this.eens = {};
    const b = bouwBediening(R.mat), s = bouwScherm(R.mat);
    this.bed = b; this.scherm = s;
    R.wortel.add(b.bot, b.kabel, s.bot);
    this.hang = new V3(9.8, 6.4, 2.6); this.anker = new V3(9.8, 16, 2.6);   // waar de bediening hangt en waar de kabel vandaan komt
    this.zwaai = { x: { x: 0, v: 0 }, z: { x: 0, v: 0 } }; this.inHand = 0; this.pulse = 0; this.gedrukt = 0; this.op = 0; this.opWil = 0;
    this.doekP = new V3(15.5, 11, -4.2); this.doekN = new V3(0, 0, 1); this.doekB = 18; this.doekH = 10.13; this.doekRol = 0; this.doekK = 0;
    this.galerie = null; this.zicht = { h: 20, m: 0, x: 0 }; this.licht = new THREE.PointLight(0xffffff, 0, 46, 1.5); R.wortel.add(this.licht);
    this.straal = new THREE.Ray(); this.vlak = new THREE.Plane(); this.doos = new THREE.Box3(); this.doekUV = [0, 0];
    this.stel(R.ruimte);
  }
  get bezig() { return this.fase !== 'uit'; }

  /* ---------- plaats op het beeld ---------- */
  stel(Q) {
    if (!Q) return; this.Q = Q;
    const dz = -4.2, rand = Q.rand(1, dz), vrij = rand - 5;
    const br = kl(vrij, 10.5, 19), hg = br * DOEK.h / DOEK.b;
    const sx = Math.min(br / 2 + 5.4, rand - br / 2 - 0.4);
    const staand = Q.hoog > Q.half * 2, top = Math.min(Q.top(dz) - 1.2, VLOER + (staand ? 34.5 : 31));   // staand: boven zijn hoofd, daar is de enige vrije ruimte
    this.doekB = br; this.doekH = hg; this.doekP.set(sx, top - hg / 2, dz); this.doekTop = top;
    const s = this.scherm.bot; s.position.set(sx, top, dz); s.scale.setScalar(br / (DOEK.b * S));
    // de bediening hangt binnen handbereik rechts van de robot, voor het doek langs
    const hz = 3.2, hx = Math.min(9.6, Q.rand(1, hz) - 2);
    this.hang.set(hx, VLOER + 22.6, hz); this.anker.set(hx, Math.min(Q.top(hz) + 1.2, VLOER + 34), hz);   // net buiten beeld, de kabel komt van het plafond
  }
  // kader voor de camera: doek in beeld, met een stuk van de robot erbij
  kader(T) {
    const p = this.doekP, br = this.doekB, [w, h] = T.maat, Q = T.ruimte, staand = w < h;
    const klem = (x0, x1, y0, y1) => ({ h: Math.min(Math.max(y1 - y0, (x1 - x0) * h / w) * 1.06, Q.hoog), m: (y0 + y1) / 2, x: (x0 + x1) / 2 });
    if (this.fase === 'reik' || this.fase === 'druk')                          // eerst dichterbij: de robot pakt de bediening
      return klem(staand ? -5.5 : -7, this.hang.x + (staand ? 3 : 4.5), VLOER + 9, Math.min(this.doekTop + 1, VLOER + 27));
    if (staand) return klem(p.x - br / 2 - 0.5, p.x + br / 2 + 0.5, p.y - this.doekH / 2 - 1.5, this.doekTop + 1);
    return klem(-5, p.x + br / 2 + 1, Math.min(p.y - this.doekH / 2 - 2, VLOER + 9), this.doekTop + 1.4);
  }

  /* ---------- bezoeker ---------- */
  // Ligt de straal op de knop of op het doek? Geeft 'knop', 'doek' of null.
  raak(straal) {
    if (!this.bezig) {
      const q = this.bed.bot; q.updateMatrixWorld(true);
      this.straal.copy(straal).applyMatrix4(m1.copy(q.matrixWorld).invert());
      const m = 0.45;                                                          // ruime marge, ook met een vinger te raken
      this.doos.min.set(-BED.b * S / 2 - m, BED.onder * S - m, -BED.d * S / 2 - m);
      this.doos.max.set(BED.b * S / 2 + m, 0.2 + m, (BED.d / 2 + 46) * S + m);
      return this.straal.intersectBox(this.doos, v2) ? 'knop' : null;
    }
    if (this.fase === 'toon' && this.doekRol > 0.9) {
      this.vlak.setFromNormalAndCoplanarPoint(this.doekN, this.doekP);
      if (straal.intersectPlane(this.vlak, v2)) {
        const u = (v2.x - this.doekP.x) / this.doekB + 0.5, w = 0.5 - (v2.y - this.doekP.y) / this.doekH;   // 0 tot 1 over het hele doek, w van boven
        if (u > 0 && u < 1 && w > DOEK.band && w < 1) { this.doekUV = [u, (w - DOEK.band) / (1 - DOEK.band)]; return 'doek'; }
      }
    }
    return null;
  }
  start() {
    if (this.bezig) return false;
    this.naar('reik'); this.gedrukt = 0; this.R.stil = 0;
    this.galerie ??= new Galerie(this);
    return true;
  }
  sluit() {
    if (!this.bezig || this.fase === 'sluit') return;
    this.galerie?.weg(); this.R.doe('rust'); this.inHand = 0; this.naar('sluit');
  }
  naar(f) { this.fase = f; this.ft = 0; this.eens = {}; }
  keer(n, t) { if (this.ft >= t && !this.eens[n]) { this.eens[n] = true; return true; } return false; }
  // waar de grote robot naar kijkt
  kijkpunt(uit) {
    const f = this.fase;
    if (f === 'uit') return null;
    if (f === 'reik' || f === 'druk' || f === 'los') return uit.copy(this.knopWereld(v3));
    if (f === 'rol' || f === 'toon' || f === 'sluit') return uit.copy(this.doekP);
    return null;
  }
  knopWereld(uit) { this.bed.bot.updateMatrixWorld(true); return uit.set(0, KNOP.y * S, (BED.d / 2 + 24) * S).applyMatrix4(this.bed.bot.matrixWorld); }

  /* ---------- een hintje bij de knop, voor wie hem over het hoofd ziet ---------- */
  hintje(dt) {
    if (typeof document === 'undefined') return;
    const weg = () => { try { sessionStorage.setItem(HINT, '1'); } catch {} this.tip?.remove(); this.tip = null; this.tipKlaar = true; };
    if (this.bezig || this.tipKlaar) { if (this.tip) weg(); return; }
    if (!this.tip) {
      if (this.t < 9) return;
      try { if (sessionStorage.getItem(HINT) === '1') { this.tipKlaar = true; return; } } catch {}
      const e = this.tip = document.createElement('button');
      e.type = 'button'; e.textContent = 'Portfolio'; e.setAttribute('aria-label', 'Portfolio op het beamerscherm bekijken');
      e.style.cssText = 'position:fixed;z-index:4;transform:translate(-116%,-50%);padding:7px 13px;border:1px solid rgba(255,255,255,.22);border-radius:11px;'
        + 'background:rgba(18,18,18,.86);color:#f2f2f2;font:600 13px/1 system-ui,sans-serif;cursor:pointer;opacity:0;transition:opacity .5s;'
        + 'box-shadow:0 8px 24px rgba(0,0,0,.5);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)';
      e.addEventListener('click', () => { weg(); if (this.start()) this.R.opShow?.(); });
      (document.querySelector('main') ?? document.body).append(e);
      requestAnimationFrame(() => { if (this.tip) this.tip.style.opacity = '1'; });
      this.tipT = 0;
    }
    if ((this.tipT += dt) > 14) return weg();
    const c = this.R.camera, doek = this.R.doek; if (!c || !doek) return;
    const p = this.knopWereld(v3).project(c), r = doek.getBoundingClientRect();
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1) { this.tip.style.opacity = '0'; return; }
    this.tip.style.opacity = '1';
    this.tip.style.left = `${r.left + (p.x * 0.5 + 0.5) * r.width}px`;
    this.tip.style.top = `${r.top + (0.5 - p.y * 0.5) * r.height}px`;
  }

  /* ---------- per beeld ---------- */
  stap(dt) {
    this.t += dt; this.ft += dt; const R = this.R;
    this.regie(dt);
    this.bedieningStap(dt);
    this.hintje(dt);
    this.doekStap(dt);
    this.galerie?.stap(dt);
  }

  regie(dt) {
    const R = this.R, t = this.ft, f = this.fase;
    if (f === 'uit') { this.pulse = 0.35 + 0.3 * Math.sin(this.t * 1.7) * (R.kalm ? 0.2 : 1); this.inHand = 0; this.opWil = 0; this.doekWil = 0; this.doekK = 0; return; }
    this.pulse += ((this.gedrukt ? 1 : 0.55) - this.pulse) * (1 - Math.exp(-dt * 4));
    switch (f) {
      case 'reik': { // hij strekt zijn rechterarm naar de bediening en pakt hem
        if (this.keer('a', 0)) { R.doe('knopreik', 9); R.mood('nieuwsgierig', 3.5); }
        this.inHand = glad((t - 1.25) / 0.95);
        if (this.keer('b', 1.5)) R.doe('knopvast', 9);
        if (t > FASE.reik) this.naar('druk');
        break;
      }
      case 'druk': { // hij drukt met zijn duim op de knop
        this.inHand = 1;
        if (this.keer('a', 0.25)) R.doe('knopdruk', 9);
        if (this.keer('k', 1.15)) { this.gedrukt = 1; R.mood('verrast', 1.3); R.kop.pitch.v -= 16; R.lijf.pitch.v += 5; this.knopIn = 1; }
        this.knopIn = glad((t - 0.88) / 0.27) * (1 - glad((t - 1.26) / 0.38));
        if (t > FASE.druk) { this.naar('rol'); R.doe('knopvast', 9); R.mood('blij', 3); }
        break;
      }
      case 'rol': { // het doek zakt van boven naar beneden
        this.doekWil = 1; this.inHand = 1;
        if (t > FASE.rol) this.naar('los');
        break;
      }
      case 'los': { // hij laat de bediening weer los, die slingert terug
        this.inHand = Math.max(0, 1 - t / 0.7);
        if (this.keer('a', 0.1)) { R.doe('rust'); this.zwaai.x.v += 2.6; this.opWil = 1; }   // de kabel wikkelt hem weer op, uit het zicht van het doek
        if (t > FASE.los) this.naar('toon');
        break;
      }
      case 'toon': { this.doekK = 1; if (this.keer('ui', 0.2)) this.galerie?.klaar(); break; }
      case 'sluit': {
        this.doekK = Math.max(0, 1 - t / 0.55);
        if (t > 0.25 || this.doekRol < 0.02) this.doekWil = 0;
        if (t > 0.45 || this.doekRol < 0.02) this.opWil = 0;
        if (this.doekRol < 0.02 && t > 0.6) { this.naar('uit'); this.gedrukt = 0; }
        break;
      }
    }
  }

  /* ---------- de bediening: slingeren of in de hand ---------- */
  bedieningStap(dt) {
    const R = this.R, b = this.bed, kalm = R.kalm ? 0.3 : 1;
    this.hangNu ??= this.hang.clone();
    this.op += (this.opWil - this.op) * (1 - Math.exp(-dt * (this.opWil ? 1.1 : 1.6)));
    // slinger: de kast hangt aan de kabel en zwaait na
    for (const as of ['x', 'z']) { const q = this.zwaai[as]; q.v += (-q.x * 26 - q.v * 2.6) * dt; q.x += q.v * dt; }
    this.zwaai.x.v += Math.sin(this.t * 0.37) * dt * 0.22 * kalm; this.zwaai.z.v += Math.sin(this.t * 0.29 + 2) * dt * 0.16 * kalm;
    // hangend: onder de kabel, met naslinger. In de hand: vast in de vuist, met de knoppen naar de bezoeker.
    const hang = v1.copy(this.hang).lerp(v2.copy(this.anker).addScaledVector(v3.copy(this.anker).sub(this.hang), 1.1), glad(this.op));
    const hq = (this.qHang ??= new Q4()).setFromEuler(e1.set(this.zwaai.z.x, 0, -this.zwaai.x.x, 'YXZ'));
    const g = glad(this.inHand);
    if (g > 0.001) { this.vuist(v2, this.qVuist ??= new Q4()); hang.lerp(v2, g); hq.slerp(this.qVuist, g); }
    const p = this.hangNu;
    p.lerp(hang, 1 - Math.exp(-dt * (g === 1 ? Infinity : 8)));
    (this.qNu ??= hq.clone()).slerp(hq, 1 - Math.exp(-dt * (g === 1 ? Infinity : 8)));
    if (g < 0.999 && this.op < 0.95) this.houdKastVrij(p, dt, g);
    else this.uitwijk = 0;
    const a = this.anker, lang = Math.max(0.4, a.distanceTo(p));
    b.bot.position.copy(p); b.bot.quaternion.copy(this.qNu);
    b.kabel.position.copy(a); v2.copy(p).sub(a).divideScalar(lang);
    b.kabel.quaternion.setFromUnitVectors(v3.set(0, -1, 0), v2); b.kabel.scale.set(1, lang, 1);
    if (g > 0.001) this.sluitHand(g);
    const indruk = -0.13 * (this.knopIn ?? 0);
    if (indruk !== b.indruk) {
      b.indruk = indruk;
      for (const [pos, i, z] of b.knoppen) pos.setZ(i, z + indruk);
      for (const mesh of b.meshes) mesh.geometry.attributes.position.needsUpdate = true;
    }
    b.gloed.position.z = (BED.d / 2 + 30) * S + indruk;
    b.gloed.material.uniforms.uK.value = (this.bezig ? this.pulse : this.pulse * (R.kalm ? 0.6 : 1)) * (1 - (this.knopIn ?? 0) * 0.4);
  }
  // Plek en stand in de vuist. De kast blijft rechtop hangen, zoals een bediening aan zijn kabel doet;
  // de vuist pakt hem halverwege vast en de knoppen draaien naar de bezoeker toe.
  // De kast kan aan haar kabel naar voren uitwijken. Neem ook de ruimte
  // tussen de gewrichten mee, anders kan de onderarm de kast doorsnijden.
  houdKastVrij(p, dt, g) {
    const b = this.R.botten;
    const a = this._armA ??= new V3(), eind = this._armB ??= new V3();
    const rust = this.hang.z;
    let grens = rust;
    const toets = (x,y,z,r) => {
      const dx = Math.max(0, Math.abs(p.x-x) - 1.05);
      const dy = Math.max(0, y-p.y-0.25, p.y-5.95-y);
      const d = Math.hypot(dx,dy);
      if (d < r) grens = Math.max(grens, z + 0.83 + Math.sqrt(r*r-d*d));
    };
    const lijn = (van, naar, straal) => {
      van.getWorldPosition(a);
      naar.getWorldPosition(eind);
      for (let j = 0; j <= 12; j++) {
        const u = j/12;
        toets(a.x+(eind.x-a.x)*u, a.y+(eind.y-a.y)*u, a.z+(eind.z-a.z)*u, straal);
      }
    };
    lijn(b.armR, b.onderarmR, 1.45);
    lijn(b.onderarmR, b.handR, 1.5);
    lijn(b.handR, b.vR20, 1.22);
    for (let i=0; i<5; i++) {
      const naam = 'vR'+i;
      for (let j=0; j<2; j++) lijn(b[naam+j], b[naam+(j+1)], 0.42);
      b[naam+2].getWorldPosition(a);
      toets(a.x,a.y,a.z,0.96);
    }
    const nodig = Math.max(0, grens - rust);
    this.uitwijk = Math.max(nodig, (this.uitwijk ?? 0) * Math.exp(-dt * 3));
    p.z = Math.max(p.z, rust + this.uitwijk * (1 - g));
  }

  sluitHand(g) {
    const botten = this.R.botten;

    const draai = this._draai ??= new Q4();
    const recht = this._recht ??= new V3(), doel = this._doel ??= new V3();
    const druk = this.fase === 'druk' ? glad((this.ft - 0.18) / 0.74) * (1 - glad((this.ft - 1.46) / 0.48)) : 0;
    // De handpalm ligt achter de kast. Vier vingers komen om de rechterrand,
    // de duim blijft aan de kant van de knoppen.
    const raak = this._raak ??= new V3();
    for (let i = 1; i <= 4; i++) {
      const hoogte = -3.1 + (2.5 - i) * 0.48;
      for (let j = 0; j < 3; j++) {
        const bot = botten['vR' + i + j];
        const been = j === 2 ? bot.position : botten['vR' + i + (j+1)].position;
        if (j === 0) raak.set(1.05, hoogte, -0.87);
        if (j === 1) raak.set(1.06, hoogte, 0.68);
        if (j === 2) raak.set(0.74, hoogte, 0.84);
        this.bed.bot.localToWorld(raak);
        bot.parent.worldToLocal(raak).sub(bot.position).normalize();
        draai.setFromUnitVectors(recht.copy(been).normalize(), raak);
        bot.quaternion.slerp(draai,g);
        bot.updateWorldMatrix(true,false);
      }
    }
    const top = botten.vR02, tip = this._tip ??= new V3();
    const kast = this.bed.bot;
    doel.set(-0.52, -2.35, 0.82).lerp(v1.set(0,KNOP.y*S,1.08 - 0.13*(this.knopIn ?? 0)),druk);
    kast.localToWorld(doel);
    const eind = this._eind ??= new V3();
    eind.copy(top.position).normalize().multiplyScalar(0.55);
    for (let ronde = 0; ronde < 6; ronde++) {
      for (let j = 2; j >= 0; j--) {
        const bot = botten['vR0' + j];
        top.localToWorld(tip.copy(eind));
        bot.parent.worldToLocal(tip).sub(bot.position).normalize();
        bot.parent.worldToLocal(v2.copy(doel)).sub(bot.position).normalize();
        draai.setFromUnitVectors(tip,v2);
        bot.quaternion.premultiply(draai.slerp(this._nul ??= new Q4(), 1-g));
        bot.updateWorldMatrix(true,false);
      }
    }
  }

  vuist(uit, q) {
    const h = this.R.botten.handR; h.updateWorldMatrix(true, false);
    const op = this._op ??= new V3(), voor = this._voor ??= new V3();
    const zij = this._zij ??= new V3(), punt = this._punt ??= new V3();
    const wijs = this.R.botten.vR10, pink = this.R.botten.vR40;
    wijs.getWorldPosition(uit);
    pink.getWorldPosition(punt);
    op.subVectors(uit, punt).normalize();
    voor.set(0,0,1).addScaledVector(op,-op.z).normalize();
    zij.crossVectors(op,voor).normalize();
    q.setFromRotationMatrix(m1.makeBasis(zij, op, voor));
    uit.lerp(punt, 0.5).addScaledVector(op, 3.1)
      .addScaledVector(voor, 0.88).addScaledVector(zij, -0.04);
    return uit;
  }

  /* ---------- het doek ---------- */
  doekStap(dt) {
    const s = this.scherm, u = s.u, wil = this.doekWil ?? 0;
    this.doekRol += (wil - this.doekRol) * (1 - Math.exp(-dt * (wil > this.doekRol ? 1.5 : 2.2)));
    if (this.doekRol < 0.002 && wil === 0) this.doekRol = 0;
    const zien = this.doekRol > 0.004; s.doek.visible = zien; s.lat.visible = zien;
    s.doek.scale.y = Math.max(0.001, this.doekRol); s.lat.position.y = -DOEK.h * S * this.doekRol;
    u.uRol.value = Math.max(0.001, this.doekRol); u.uT.value = this.t;
    const kk = this.doekK * glad((this.doekRol - 0.55) / 0.4);
    u.uK.value += (kk - u.uK.value) * (1 - Math.exp(-dt * 5));
    this.doekP.y = this.doekTop - this.doekH / 2;
    // licht dat van het doek terugkaatst op de vloer
    this.licht.position.set(this.doekP.x, this.doekP.y, this.doekP.z + 2.2);
    this.licht.intensity = u.uK.value * 95;
  }
}
