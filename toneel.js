// Renderer, licht, schaduw, camera en tijdlus.
import * as THREE from 'three';
import { CAMERA, LIJF } from './figuur.js';
import { Diepte } from './diepte.js';
import { kader, Ruimte, VLOER } from './kader.js';

export class Toneel {
  constructor(doek) {
    this.doek = doek; this.vuil = true; this.stappen = []; this.maat = [0, 0];
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' }));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    this.rem = 1; this.tel = 0; this.ruimte = new Ruimte(); this.sluip = { x: 0, y: 0, wx: 0, wy: 0, t: 0 }; this.kijk = { nr: -1, k: 0, h: 20, m: 0, x: 0 };
    this.scene = new THREE.Scene(); this.licht(); this.achtergrond(); this.vloer(); this.schaduwZ = 9; this.grof = matchMedia('(pointer: coarse)').matches; this.zuinig = this.grof; this.niveau = 0; this.geduld = 4;
    this.camera = new THREE.PerspectiveCamera(30, 1, 6, 60);
    this.blik = { yaw: 0, pitch: 0, zoom: 0, dy: 0, dp: 0, dz: 0 }; this.bediening();
    const meet = () => { this.meet(); if (this.robot && this.maat[0]) try { this.teken(); } catch (e) { console.error(e); } }; new ResizeObserver(meet).observe(doek.parentElement); window.addEventListener('orientationchange', () => setTimeout(meet, 250)); this.meet();
  }
  licht() {
    const s = new THREE.Scene(), vlak = (x, y, z, w, h, l) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(l, l, l), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    s.background = new THREE.Color().setRGB(0.05, 0.05, 0.05);
    vlak(-7, 6, 7, 6, 5, 5.5); vlak(8, 4, 6, 3, 7, 3.2); vlak(0, 10, 1, 9, 5, 3); vlak(0, 1, -10, 16, 12, 0.75);
    vlak(-9, 3, -5, 3.4, 13, 4.6); vlak(9, 2, -5, 3, 13, 3.4); vlak(0, 9, -7, 11, 3, 3); vlak(1, -1, 12, 5, 3, 0.7);
    const p = new THREE.PMREMGenerator(this.renderer); this.scene.environment = p.fromScene(s, 0.02).texture; p.dispose();
    this.scene.environmentIntensity = 0.8;
    const k = (this.sleutel = new THREE.DirectionalLight(0xffffff, 2.4));
    k.position.set(-7, 19, 15); k.target.position.set(0, 7, 0); k.castShadow = true;
    k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 3; k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03;
    Object.assign(k.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 4, far: 36 });
    this.scene.add(k, k.target);
    const v = (this.vul = new THREE.DirectionalLight(0xffffff, 0.7)); v.position.set(9, 9, 12); v.target.position.set(0, 7, 0); this.scene.add(v, v.target);
    const o = new THREE.DirectionalLight(0xffffff, 0.4); o.position.set(-3, 2, 16); o.target.position.set(0, 5, 0); this.scene.add(o, o.target);
  }
  vloer() {
    const y = CAMERA.cy / 50 - LIJF.zool / 100, v = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ opacity: 0.36 })); v.rotation.x = -Math.PI / 2; v.position.y = y; v.receiveShadow = true; this.scene.add(v);
    v.material.onBeforeCompile = s => { // schaduw vloeit uit naarmate hij verder van de voeten valt
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vVer; void main() { vVer = position.xy * vec2(1.0, -1.0);'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec2 vVer; void main() {').replace('opacity * ( 1.0 - getShadowMask() )', 'opacity * ( 1.0 - getShadowMask() ) * mix( 1.25, 0.3, smoothstep( 1.0, 24.0, length( vVer - vec2( 0.0, 3.0 ) ) ) )');
    };
    const n = 64, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const a = (i % n) / 31.5 - 1, b = Math.floor(i / n) / 31.5 - 1; d[i * 4 + 3] = 215 * Math.max(0, 1 - Math.hypot(a, b)) ** 1.7; }
    const t = new THREE.DataTexture(d, n, n); t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 8.4), new THREE.MeshBasicMaterial({ map: t, color: 0, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(s * LIJF.enkel[0] / 100, y + 0.012, LIJF.enkel[2] / 100 + 1); this.scene.add(m); }
  }
  achtergrond() {
    this.diepte = new Diepte(this.scene);
    // donkere randen over alles heen
    const r = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `varying vec2 v; void main(){ vec2 p = abs(v); float a = 0.22 * smoothstep(0.55, 1.25, length(vec2(p.x, max(0.0, -v.y - 0.2) * 1.1))); gl_FragColor = vec4(0.0, 0.0, 0.0, a * smoothstep(0.35, -0.55, v.y)); }` }));
    r.frustumCulled = false; r.renderOrder = 99; this.scene.add(r);
  }
  // Pas beginnen als er echt ruimte is.
  meet() {
    const e = this.doek.parentElement, w = e.clientWidth, h = e.clientHeight;
    if (w < 2 || h < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), s = Math.max(0.6, Math.min(dpr, Math.sqrt(6e6 / (w * h))) * this.rem); if (this.maat[0] === w && this.maat[1] === h && this.scherpte === s) return; // nooit meer dan 6 miljoen punten
    this.scherpte = s; this.maat = [w, h]; this.renderer.setPixelRatio(s); this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    const q = document.getElementById('rand'), c = q && getComputedStyle(q), n = k => parseFloat(c?.['padding' + k]) || 0; this.rand = { t: n('Top'), r: n('Right'), b: n('Bottom'), l: n('Left') }; // inkeping en thuisbalk
    this.ruimte.zet(w, h, this.rand); if (this.robot) { this.robot.vinger = this.vinger(); this.robot.tvs.stel(this.ruimte); this.robot.show.stel(this.ruimte); this.schaduwZ = 9; } this.vuil = true;
  }
  vinger() { return (matchMedia('(any-pointer: coarse)').matches ? 26 : 9) / this.maat[1] * 2; } // kleinste raakmaat in beeld
  ndc(e) { const r = this.doek.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; }
  bediening() {
    const b = this.blik, d = this.doek, vinger = new Map(); let knijp = 0, vast = false, begin = null;
    d.style.touchAction = 'none'; const c = this.camera, doe = (n, ...x) => { try { return this.robot?.[n](...x); } catch (e) { console.error(e); } };
    const los = e => {
      if (vast) doe('laat'); else if (begin && e.type === 'pointerup' && begin.weg < 8 && performance.now() - begin.t < 450) this.tik(...this.ndc(e), doe);
      if (this.sleep && begin && e.type === 'pointerup' && begin.weg < 8 && this.opShow(...this.ndc(e)) === 'doek') this.robot.show.galerie?.tik(...this.robot.show.doekUV);
      vinger.delete(e.pointerId); knijp = 0; vast = false; begin = null; this.sleep = false; d.style.cursor = '';
    };
    d.addEventListener('pointerdown', e => {
      vinger.set(e.pointerId, [e.clientX, e.clientY]); try { d.setPointerCapture(e.pointerId); } catch {}
      if (vinger.size > 1) { if (vast) doe('laat'); vast = false; begin = null; return; }
      begin = { weg: 0, t: performance.now() };
      this.sleep = !!this.robot?.show?.bezig && !this.robot.show.galerie?.inMenu && this.opShow(...this.ndc(e)) === 'doek';   // over het doek slepen rolt de pagina
      if (this.sleep) { d.style.cursor = 'grabbing'; return; }
      doe('wijs', ...this.ndc(e), c);
      vast = !!doe('pak', ...this.ndc(e), c, (e.pointerType === 'touch' ? 22 : 12) / this.maat[1] * 2); if (vast) d.style.cursor = 'grabbing';
    });
    d.addEventListener('pointermove', e => {
      const [mx, my] = this.ndc(e); if (!vast) Object.assign(this.sluip, { wx: mx, wy: my, t: 0 });
      doe('wijs', ...this.ndc(e), c); const o = vinger.get(e.pointerId);
      if (!o) {
        const S = this.robot?.show, w = S ? this.opShow(mx, my) : null, vak = S?.galerie?.wijs(w === 'doek' ? S.doekUV[0] : null, w === 'doek' ? S.doekUV[1] : 0);
        if (e.pointerType === 'mouse') d.style.cursor = w === 'knop' || vak || (!S?.bezig && this.opTv(mx, my) >= 0) ? 'pointer' : w === 'doek' ? 'grab' : '';
        return;
      }
      if (begin) begin.weg += Math.hypot(e.clientX - o[0], e.clientY - o[1]);
      if (this.sleep && vinger.size === 1) { this.robot.show.galerie?.rol((o[1] - e.clientY) / this.maat[1] * 1.7); vinger.set(e.pointerId, [e.clientX, e.clientY]); return; }
      if (this.kijk.nr !== -1 && vinger.size === 1) { vinger.set(e.pointerId, [e.clientX, e.clientY]); return; }
      if (vinger.size === 1 && !vast && (!begin || begin.weg >= 8)) {
        b.dy -= (e.clientX - o[0]) * 0.006; b.dp = Math.max(-0.25, Math.min(0.5, b.dp + (e.clientY - o[1]) * 0.004));
      }
      vinger.set(e.pointerId, [e.clientX, e.clientY]);
      if (vinger.size === 2) { const [p, q] = [...vinger.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (knijp) { this.zoom(l / knijp); } knijp = l; }
    });
    d.addEventListener('pointerup', los); d.addEventListener('pointercancel', los);
    d.addEventListener('wheel', e => { e.preventDefault(); const S = this.robot?.show; if (S?.bezig && !S.galerie?.inMenu && this.opShow(...this.ndc(e)) === 'doek') { S.galerie.wakker(); S.galerie.rol(e.deltaY / 900); return; } this.zoom(Math.exp(-e.deltaY * 0.001)); }, { passive: false });
    d.addEventListener('dblclick', () => { if (this.kijk.nr === -1) this.recht(); }); window.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const S = this.robot?.show; if (S?.bezig) { if (!S.galerie?.aan) S.sluit(); } else this.bekijk(-1); });
    d.addEventListener('webglcontextlost', e => { e.preventDefault(); });
    d.addEventListener('webglcontextrestored', () => { this.renderer.shadowMap.needsUpdate = true; });
  }
  zet(robot) { this.robot = robot; this.scene.add(robot.wortel); robot.camera = this.camera; robot.doek = this.doek; robot.opShow = () => this.bekijk('show'); robot.ruimte = this.ruimte; robot.vinger = this.vinger(); robot.tvs.stel(this.ruimte); robot.show.stel(this.ruimte); this.schaduwZ = 9; this.stappen.push(dt => robot.stap(dt)); }
  // tv's van dichtbij: tik op een scherm, tik ernaast of nog eens om terug te gaan
  opTv(x, y) { const R = this.robot; if (!R || Math.cos(this.blik.yaw) < 0.3) return -1; const c = this.camera, r = (this.straal ??= new THREE.Raycaster()); if (R.opScherm(x, y, c) >= 0 || (Math.abs(R.raak.x) < 5.4 && R.raak.y > -0.4 && R.raak.y < 7)) return -1; r.setFromCamera(this.punt2 ??= new THREE.Vector2(), c); r.setFromCamera(this.punt2.set(x, y), c); return R.tvs.raak(r.ray, 0.3); }
  // kraanbediening of beamerscherm onder de vinger
  opShow(x, y) { const S = this.robot?.show; if (!S) return null; const c = this.camera, r = (this.straal ??= new THREE.Raycaster()); r.setFromCamera((this.punt2 ??= new THREE.Vector2()).set(x, y), c); return S.raak(r.ray); }
  tik(x, y, doe) {
    const S = this.robot?.show, w = this.opShow(x, y);
    if (w === 'knop') { if (S.start()) this.bekijk('show'); return; }
    if (w === 'doek') { S.galerie?.tik(...S.doekUV); return; }
    if (S?.bezig) { S.galerie?.wakker(); return; }                // tijdens de voorstelling haalt een tik alleen de knoppen terug
    const i = this.opTv(x, y); if (i >= 0) return this.bekijk(i === this.kijk.nr ? -1 : i);
    if (this.kijk.nr !== -1) { this.bekijk(-1); return; }
    doe('tik', x, y, this.camera);
  }
  bekijk(i) {
    const k = this.kijk; if (i === k.nr || !this.robot) return;
    if (i !== -1) { const p = this.tvBeeld(i); if (k.k < 0.02) Object.assign(k, p); this.recht(); this.blik.dz = 0; }
    k.nr = i; this.robot.tvs.actief = typeof i === 'number' ? i : -1;
    if (typeof i === 'number' && i >= 0) { this.robot.draadje.roep(); if (this.robot.gebaar.naam !== 'landen') this.robot.doe('rust'); }
    this.robot.stil = 0; this.vuil = true;
  }
  tvBeeld(i) { // kader om een scherm, met de robot of Draadje ernaast nog in beeld
    if (i === 'show') return this.robot.show.kader(this);
    const [w, h] = this.maat, R = this.ruimte, q = this.robot.tvs.kast[i], b = q.k.b / 100 * q.s, H = q.k.h / 100 * q.s, f = R.D / (R.D - q.mid.z), staand = w < h; const hoog = Math.max(H * f * h / Math.min(h * (staand ? 0.3 : 0.44), 460), b * f * h / (w * (staand ? 0.62 : 0.4))), breed = hoog * w / h;
    const x = q.mid.x * f + breed * (staand ? 0.14 : 0.2), y = Math.max(R.midden + (q.mid.y - R.midden) * f + hoog * (staand ? 0.06 : 0.1), R.midden + (VLOER - R.midden) * 1.0 + hoog * 0.5 - 2.2); return { h: Math.min(hoog, R.hoog), m: y, x };
  }
  zoom(f) { if (this.kijk.nr === 'show') { if (f < 0.93) this.robot?.show?.sluit(); return; } if (this.kijk.nr >= 0) { if (f < 0.97) this.bekijk(-1); return; } this.blik.dz = Math.max(0, Math.min(1.25, this.blik.dz + Math.log(f) * 0.9)); }
  recht() { const v = Math.round(this.blik.yaw / (Math.PI * 2)) * Math.PI * 2; Object.assign(this.blik, { dy: v, dp: 0 }); }
  stap(dt) {
    const b = this.blik, f = 1 - Math.exp(-dt * 11);
    for (const [a, z] of [['yaw', 'dy'], ['pitch', 'dp'], ['zoom', 'dz']]) {
      const d = b[z] - b[a]; if (Math.abs(d) > 1e-4) { b[a] += d * f; this.vuil = true; } else b[a] = b[z];
    }
    { const k = this.kijk; if (k.nr === 'show' && !this.robot?.show?.bezig) this.bekijk(-1); k.k += ((k.nr !== -1 ? 1 : 0) - k.k) * (1 - Math.exp(-dt * 3.2)); if (k.nr !== -1) { const p = this.tvBeeld(k.nr), z = 1 - Math.exp(-dt * 4); k.h += (p.h - k.h) * z; k.m += (p.m - k.m) * z; k.x += (p.x - k.x) * z; } else if (k.k < 0.001) k.k = 0; }
    const q = this.sluip, kalm = this.robot?.kalm ? 0 : 1, zacht = 1 - Math.exp(-dt * 2.2); q.t += dt; q.n = (q.n ?? 0) + dt; if (q.t > 4) { q.wx *= Math.exp(-dt * 0.8); q.wy *= Math.exp(-dt * 0.8); } // het beeld glijdt een fractie mee met de blik
    q.x += (kalm * (q.wx * 0.75 + 0.32 * Math.sin(q.n * 0.21)) - q.x) * zacht; q.y += (kalm * (q.wy * 0.6 + 0.3 * Math.sin(q.n * 0.17 + 1)) - q.y) * zacht;
    for (const s of this.stappen) try { s(dt); } catch (e) { console.error(e); }
    this.diepte.stap(dt, this.robot);
  }
  teken() {
    if (!this.maat[0]) return;
    const b = this.blik, c = this.camera, z = b.zoom, u = Math.min(1, z), mix = (a, q) => a + (q - a) * u, top = 14.6, voet = CAMERA.cy / 50 - LIJF.zool / 100; // 0 is heel, 1 is hoofd en schouders
    const k = kader(this.maat[0], this.maat[1], this.rand, z), half0 = k.half, hoog0 = k.hoog, mid0 = k.midden; { const t = this.kijk, a = t.k; if (a > 0) { k.hoog *= Math.pow(t.h / k.hoog, a); k.midden += (t.m - k.midden) * a; k.zij += (t.x - k.zij) * a; } } const D = k.D, oy = k.midden, q = this.sluip, yaw = b.yaw + q.x * 0.05, pitch = b.pitch + q.y * 0.016; c.fov = 2 * Math.atan(k.hoog / 2 / D) * 180 / Math.PI; c.near = D * 0.3; c.far = D * 3; c.updateProjectionMatrix();
    c.position.set(Math.sin(yaw) * Math.cos(pitch) * D, oy + Math.sin(pitch) * D, Math.cos(yaw) * Math.cos(pitch) * D); c.lookAt(0, oy, 0); if (k.zij) c.translateX(k.zij); this.robot?.oog.copy(c.position);
    this.diepte.kader(c.aspect, half0, k.hoog, oy, k.hoog / this.maat[1], hoog0, mid0);
    if (Math.abs(this.schaduwZ - u) > 0.02) { this.schaduwZ = u; const k = this.sleutel, q = k.shadow.camera, sy = mix((top + voet) / 2, 7); k.target.position.y = sy; k.position.set(-7 - 6 * (1 - u), sy + mix(24, 12), mix(26, 15)); const rr = Math.max(16, this.robot ? this.robot.tvs.rechts * 0.895 + 4.4 : 16); Object.assign(q, { left: -mix(this.links = Math.max(16, this.robot ? 4.4 - this.robot.tvs.links * 0.895 + 3 : 16), 9), right: mix(rr, 9), top: mix(17, 9), bottom: -mix(19, 9), near: 2, far: mix(78, 40) }); q.updateProjectionMatrix(); const br = this.zuinig ? 2048 : Math.min(3584, Math.round(mix(this.links + rr, 18) / mix(32, 18) * 16) * 128); if (k.shadow.mapSize.x !== br) { k.shadow.mapSize.x = br; k.shadow.map?.dispose(); k.shadow.map = null; } }
    if (this.robot) { this.robot.teken(this.renderer); this.beeld = (this.beeld ?? 0) + 1; if (!this.zuinig || this.beeld % 2) this.renderer.shadowMap.needsUpdate = true; }
    this.diepte.teken(this.renderer, c, this.robot, k.hoog, D, b.yaw, [q.x * 0.05, q.y * 0.03]); this.renderer.render(this.scene, c); this.vuil = false;
  }
  start() {
    let oud = performance.now(), zag = false; this.tel = this.vlot = this.traag = 0; this.gem = 0.016; this.werk = 0.006;
    const lus = nu => {
      requestAnimationFrame(lus);
      const echt = (nu - oud) / 1000; let dt = Math.min(0.25, Math.max(0, echt)); oud = nu;
      // Alleen de snelheid meten als het beeld echt getoond wordt. Staat het venster achter een ander
      // venster of is het tabblad weg, dan komen de beelden trager binnen terwijl er niets mis is.
      const toont = !document.hidden && document.hasFocus(), tel = toont && zag && echt > 0 && echt < 0.25; zag = toont; // het eerste beeld na terugkomst telt niet mee
      if (tel) this.gem = this.gem * 0.95 + echt * 0.05; else this.tel = this.vlot = this.traag = 0;
      const w = performance.now();
      while (dt > 1e-6) { const s = Math.min(0.034, dt); this.stap(s); dt -= s; }
      if (this.vuil || this.robot) try { this.teken(); } catch (e) { console.error(e); this.vuil = false; }
      if (tel) { this.werk = this.werk * 0.95 + (performance.now() - w) / 1000 * 0.05; if (++this.tel > 50) { this.tel = 0; this.regel(); } }
    };
    requestAnimationFrame(lus);
  }
  // Kwaliteit volgt de snelheid, omlaag en weer omhoog. Omlaag pas na een paar trage beurten op rij, want een
  // venster op de achtergrond loopt ook traag. Omhoog na een poos rust, en na elke mislukte poging duurt die
  // poos twee keer zo lang, zodat het beeld niet heen en weer blijft springen.
  regel() {
    if (this.gem > 0.024) { this.vlot = 0; if (++this.traag >= 3) { this.traag = 0; if (this.klom) { this.klom = false; this.geduld = Math.min(64, this.geduld * 2); } if (this.niveau === 0 || this.scherpte > 0.75) this.kwaliteit(this.niveau + 1); } } // trager dan 42 beelden
    else if (this.gem < 0.019 && this.werk < 0.008 && this.niveau > 0) { this.traag = 0; if (++this.vlot >= this.geduld) { this.vlot = 0; this.klom = true; this.kwaliteit(this.niveau - 1); } } // ruim 52 beelden en genoeg tijd over
    else { this.traag = 0; this.vlot = 0; }
  }
  // 0 is vol, 1 is minder schaduw, daarna stap voor stap minder scherp
  kwaliteit(n) {
    n = Math.max(0, Math.min(7, n)); if (n === this.niveau) return;
    this.niveau = n; this.zuinig = n > 0 || this.grof; this.rem = Math.pow(0.8, Math.max(0, n - 1));
    this.schaduwZ = 9; this.vuil = true; this.meet();
  }
}
