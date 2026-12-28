// Scherm linksonder (bouwGarage behouden voor schaduw.txt) + echte borsthangar achter het MNRV-schild:
// het MNRV-schild zwaait als een gepantserde luikdeur open, de verlichte borsthangar licht op
// en de schaararm takelt het vliegende derde broertje naar buiten en weer veilig naar binnen.
import * as THREE from 'three';
import { plek, zet, doos, draai, cil, buis, moer, plaat, rondVak, veelhoek, k, Verzamel } from './vorm.js';
import { SCHERMEN } from './figuur.js';
import { GREEP, MAAT } from './maatje.js';

const H = Math.PI / 2, V3 = THREE.Vector3, S = SCHERMEN.linksonder;
const [ka, kb, kc, kd] = S.kader, [ga, gb, gc, gd] = S.glas, X = (ka + kc) / 2, Y = (kb + kd) / 2, GX = (ga + gc) / 2 - X, GY = Y - (gb + gd) / 2, GW = gc - ga, GH = gd - gb;
const F = plek(X, Y, S.z), U = k(S.z) / 100, E = MAAT / U;
export const THUISPLEK = new V3(52, -7, -100);
const LAT = 8, LH = 19, LZ = -29, LO = -77, LR = 12, LB = 62;
const ARM = { x: -62, y: -31, z: -164, n: 7, l: 56 };
const parkeer = i => new V3(40 + i * 5, 0, 0), Q = i => new THREE.Matrix4().makeScale(U, U, U).setPosition(parkeer(i));

export function garageBotten(bot, b) {
  for (let i = 0; i < LAT; i++) bot('gLat' + i, b.wortel, parkeer(i)); bot('gBalk', b.wortel, parkeer(LAT));
  for (let i = 0; i < ARM.n * 2; i++) bot('gS' + i, b.wortel, parkeer(10 + i)); for (const [i, n] of ['gVoet', 'gPols', 'gVingA', 'gVingB'].entries()) bot(n, b.wortel, parkeer(26 + i));
}

export function bouwGarage(v) {
  const fijn = d => ({ ...d, voeg: (g, ...x) => { g.userData.maal = 1.7; d.voeg(g, ...x); } }), h = { voeg: (g, ...x) => { g.userData.maal = 1.5; v.hoofd.voeg(g, ...x); }, punt: (...x) => v.hoofd.punt(...x) }, D = n => fijn(v.lijf.deel(n)), z = (...a) => zet(F, ...a), w = kc - ka, g = kd - kb;
  // kader zoals de andere schermen (ongewijzigd voor schaduw.txt; oog 3 krijgt een eigen vast glas)
  h.voeg(plaat(rondVak(w - 5, g - 5, 13), 12, 4, [rondVak(GW + 9, GH + 9, 15, GX, GY, THREE.Path)]), 'lak', F);
  h.voeg(plaat(rondVak(GW + 13, GH + 13, 16, GX, GY), 7, 2.6, [rondVak(GW, GH, 12, GX, GY, THREE.Path)]), 'donker', z(0, 0, -3), { tint: 0.75 });
  for (const s of [-1, 1]) for (const t of [-1, 1]) h.punt('schroef', F, s * (w / 2 - 14), t * (g / 2 - 14), 0, 1);
  // wanden
  const W2 = w / 2 + 6, H2 = g / 2 + 6, diep = 190; h.voeg(doos(12, H2 * 2, diep, 5), 'gietsel', z(-W2 + 6, 0, -12 - diep / 2), { tint: 1.2 }); h.voeg(doos(12, H2 * 2, diep, 5), 'gietsel', z(W2 - 6, 0, -12 - diep / 2), { tint: 1.2 });
  h.voeg(doos(W2 * 2, 10, diep, 5), 'gietsel', z(0, H2 - 5, -12 - diep / 2), { tint: 1.2 }); h.voeg(doos(W2 * 2, 18, diep, 5), 'gietsel', z(0, -H2 + 9, -12 - diep / 2), { tint: 1.2 });
  h.voeg(doos(W2 * 2, H2 * 2, 8, 3), 'gietsel', z(0, 0, -200), { tint: 1 });
  // achterwand
  h.voeg(plaat(rondVak(190, 118, 6), 5, 2), 'donker', z(10, 0, -190), { tint: 0.45 }); h.voeg(plaat(rondVak(168, 98, 4), 3, 1.2), 'donker', z(10, 0, -188), { tint: 0.3 });
  for (const x of [-104, 124]) { h.voeg(doos(16, 150, 10, 2), 'staal', z(x, 0, -188), { tint: 0.45 }); h.voeg(doos(24, 60, 6, 2), 'donker', z(x + Math.sign(x) * 2, -8, -184), { tint: 0.6 }); }
  // vloer: planken en twee rails
  for (let i = 0; i < 7; i++) h.voeg(doos(290, 6, 20, 1.5), 'staal', z(0, -81, -42 - i * 21.5), { tint: 0.5 + (i % 2) * 0.12 }); for (const x of [22, 84]) h.voeg(doos(13, 3, 150, 1), 'staal', z(x, -77, -108), { tint: 0.85 });
  // zijwanden: paneel, roosters, tandheugel, schuine lampbakken
  for (const s of [-1, 1]) {
    const x = s * 145, m = z(x, 0, -110, 0, -s * H, 0); h.voeg(doos(130, 122, 6, 2), 'staal', zet(m, 0, -4, 0), { tint: 0.5 }); h.voeg(plaat(rondVak(58, 66, 5), 5, 1.8), 'donker', zet(m, -s * 8, -10, 6), { tint: 0.8 }); for (let i = 0; i < 6; i++) h.voeg(doos(38, 3.4, 3, 0.8), 'zwart', zet(m, -s * 8, 12 - i * 8, 6)); for (const [a, b] of [[-24, 18], [24, 18], [-24, -38], [24, -38]]) h.punt('schroef', zet(m, -s * 8, 0, 6), a, b, 0, 0.35);
    h.voeg(doos(9, 142, 10, 1.6), 'staal', z(s * 137, -2, -37), { tint: 0.7 }); for (let i = 0; i < 22; i++) h.voeg(doos(5, 3, 4, 0.5), 'donker', z(s * 131.5, 62 - i * 6.2, -37), { tint: 0.9 });
    h.voeg(doos(18, 18, 14, 3), 'staal', z(s * 130, -66, -46), { tint: 0.85 }); h.voeg(cil(6, 6, 16, 1), 'chroom', z(s * 130, -66, -38, H), { tint: 0.7 });
    h.voeg(doos(26, 15, 34, 4), 'donker', z(s * 126, 53, -78, 0, 0, -s * 0.7), { tint: 0.9 }); const l = doos(17, 2, 22, 0.8); l.userData.rand = 'geen'; h.voeg(l, 'lamp', z(s * 121.5, 47, -78, 0, 0, -s * 0.7), { tint: 1 });
  }
  // rol voor het scherm
  h.voeg(cil(3.4, 284, 14, 0.8), 'chroom', z(0, 87.5, -19, 0, 0, H), { tint: 0.6 });
  // latten
  for (let i = 0; i < LAT; i++) {
    const d = D('gLat' + i), m = Q(i); d.voeg(doos(270, LH - 0.8, 4.4, 1.2), 'staal', m, { tint: 0.78 }); d.voeg(doos(270, 3, 6.4, 1), 'staal', zet(m, 0, LH / 2 - 2, 0), { tint: 0.95 }); d.voeg(doos(270, 1.2, 5, 0.3), 'donker', zet(m, 0, -LH / 2 + 0.9, 0), { tint: 0.5 });
    for (const x of [-124, 124]) d.punt('schroef', zet(m, 0, 0, 2.2), x, 0, 0, 0.3);
    if (i === LAT - 1) { for (let j = 0; j < 9; j++) d.voeg(plaat(veelhoek([[-8, -7.6], [3, -7.6], [10, 5.4], [-1, 5.4]].reverse()), 0.9, 0), 'gietsel', zet(m, -88 + j * 22, 0, 3), { tint: 0.7, rand: 'geen' }); d.voeg(doos(272, 4, 9, 1.4), 'rubber', zet(m, 0, -LH / 2, 0), { tint: 1.6 }); }
    if (i === LAT - 2) for (const x of [-84, 84]) { d.voeg(doos(26, 17, 5, 1.6), 'staal', zet(m, x, -3, 4), { tint: 0.95 }); d.voeg(doos(28, 3.6, 9, 1.2), 'staal', zet(m, x, -10, 6), { tint: 0.8 }); for (const y of [-1, 1]) d.punt('schroef', zet(m, x, 1, 6.5), y * 8, 0, 0, 0.26); }
  }
  D('gBalk').voeg(doos(274, 4.4, 4.4, 1.2), 'donker', Q(LAT), { tint: 1.2 });
  // schaararm
  { const d = D('gVoet'), m = Q(26); d.voeg(doos(18, 60, 14, 3), 'gietsel', m, { tint: 2.2 }); d.voeg(cil(7, 22, 18, 1.4), 'chroom', zet(m, 0, 0, 8, 0, 0, H), { tint: 0.7 }); }
  for (let i = 0; i < ARM.n * 2; i++) { const d = D('gS' + i), m = Q(10 + i), s = i % 2 ? 2.1 : -2.1; d.voeg(doos(3, 5.6, ARM.l + 4, 1.2), 'staal', zet(m, s, 0, 0), { tint: i % 2 ? 0.95 : 0.7 }); for (const q of [-ARM.l / 2, 0, ARM.l / 2]) d.voeg(cil(3, 6.4, 12, 0.7), 'donker', zet(m, s * 0.6, 0, q, 0, 0, H), { tint: 1.3 }); }
  { const m = Q(27), d = D('gPols'); d.voeg(doos(15, 24, 12, 3), 'gietsel', zet(m, 0, 0, 2), { tint: 2.4 }); d.voeg(cil(5, 30, 16, 1), 'chroom', zet(m, 18, 0, 3, 0, 0, H), { tint: 0.75 }); d.voeg(draai([[0, -6], [10, -6], [11, -4], [11, 4], [10, 6], [0, 6]], 24, 1), 'donker', zet(m, 33, 0, 3, 0, 0, H), { tint: 1.3 }); d.voeg(moer(6, 5), 'chroom', zet(m, 41, 0, 3, 0, 0, H), { tint: 0.7 });
    for (const [i, s] of [[28, 1], [29, -1]]) { const q = Q(i), f = D(s > 0 ? 'gVingA' : 'gVingB'); f.voeg(cil(3.6, 12, 12, 0.8), 'donker', q, { tint: 1.3 }); f.voeg(plaat(veelhoek([[-2, -3 * s], [2, 4 * s], [10, 10 * s], [20, 10 * s], [26, 4 * s], [24, 2 * s], [18, 5.4 * s], [11, 5 * s], [5, -2 * s]].slice()[s > 0 ? 'reverse' : 'slice'](), 1), 9, 1.4), 'staal', zet(q, 0, 4.5, 0, -H), { tint: 0.95 }); f.voeg(doos(7, 8, 2.4, 0.8), 'rubber', zet(q, 20, 0, -s * 4.4, 0, s * 0.35, 0), { tint: 2 }); } }
}

/* ---------- verlichte borsthangar achter het MNRV-schild ---------- */

function bouwBorstHangar(mat) {
  const kast = new THREE.Group(); kast.name = 'borstHangar';
  const v = new Verzamel(kast, mat), M = new THREE.Matrix4().makeScale(0.01, 0.01, 0.01), z = (...a) => zet(M, ...a);
  const voeg = (g, soort, m, o) => { g.userData.maal = 1.4; v.voeg(g, soort, m, o); };
  const BW = 296, BH = 286, BD = 166;
  // Donkere pantserwanden rond de borsthangar
  voeg(doos(14, BH, BD, 4), 'gietsel', z(-BW / 2, 0, 0), { tint: 1.1 });
  voeg(doos(14, BH, BD, 4), 'gietsel', z(BW / 2, 0, 0), { tint: 1.1 });
  voeg(doos(BW, 14, BD, 4), 'gietsel', z(0, BH / 2, 0), { tint: 1.1 });
  voeg(doos(BW, 18, BD, 4), 'gietsel', z(0, -BH / 2, 0), { tint: 1.1 });
  voeg(doos(BW, BH, 10, 3), 'donker', z(0, 0, -BD / 2), { tint: 0.45 });
  // Achterwand-details en lanceerrails op de vloer
  voeg(plaat(rondVak(210, 170, 10), 6, 2), 'donker', z(0, 6, -BD / 2 + 8), { tint: 0.65 });
  for (let i = 0; i < 6; i++) voeg(doos(276, 6, 18, 1.5), 'staal', z(0, -BH / 2 + 12, -BD / 2 + 22 + i * 24), { tint: 0.55 + (i % 2) * 0.12 });
  for (const x of [-42, 42]) voeg(doos(12, 5, BD - 22, 1.5), 'staal', z(x, -BH / 2 + 16, 4), { tint: 0.9 });
  // Zijwand-roosters + schuine hangarlampen
  for (const s of [-1, 1]) {
    const sm = z(s * (BW / 2 - 9), -12, -10, 0, -s * H, 0);
    voeg(doos(112, 118, 6, 2), 'staal', sm, { tint: 0.55 });
    for (let i = 0; i < 5; i++) voeg(doos(72, 6, 4, 1), 'zwart', zet(sm, 0, 34 - i * 17, 5));
    // Lampbak bovenin
    voeg(doos(28, 16, 42, 4), 'donker', z(s * (BW / 2 - 22), BH / 2 - 26, 8, 0, 0, -s * 0.65), { tint: 0.95 });
    const lp = doos(18, 3, 30, 0.8); lp.userData.rand = 'geen';
    voeg(lp, 'lamp', z(s * (BW / 2 - 28), BH / 2 - 33, 8, 0, 0, -s * 0.65), { tint: 1.1 });
  }
  // Stevige scharnierbussen aan de linkerrand voor het openslaande MNRV-schild
  for (const y of [-96, 86]) {
    voeg(cil(14, 46, 18, 2), 'staal', z(-BW / 2 - 14, y, BD / 2 + 4), { tint: 0.92 });
    voeg(cil(8, 56, 14, 1), 'chroom', z(-BW / 2 - 14, y, BD / 2 + 4), { tint: 0.78 });
  }
  v.klaar();
  kast.position.set(0, -0.06, 0.16);
  kast.visible = false;
  return kast;
}

/* ---------- beweging ---------- */

const glad = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export { glad };

export class Garage {
  constructor(b, mat) {
    this.b = b; this.anker = b.borst; this.hoofd = b.borst;
    this.G = new THREE.Matrix4().makeTranslation(-0.42, 0.02, 0.85); // direct achter het MNRV-schild
    this.lamp = mat.lamp; this.rol = 0; this.luik = 0; this.deur = 0; this.licht = 0;
    this.arm = { yaw: 0, pitch: 0, len: 1 }; this.kaak = 0; this.tipNu = new V3(); this.werk = new THREE.Matrix4();
    this.plaatRust = b.plaat.position.clone();
    this.kast = bouwBorstHangar(mat);
    b.borst.add(this.kast);
    // Leeg dummy-glas (oog 3 krijgt een eigen vast glas op b.hoofd)
    this.glas = new THREE.Group(); this.glas.visible = false;
    for (const q in b) if (/^g[A-Z]/.test(q)) b[q].matrixAutoUpdate = false;
  }
  wereld(x, y, z, uit = new V3()) { return uit.set(x * U, y * U, z * U).applyMatrix4(this.G).applyMatrix4(this.anker.matrixWorld); }
  naarKader(p, uit = new V3()) { return uit.copy(p).applyMatrix4(this.werk.copy(this.anker.matrixWorld).multiply(this.G).invert()).divideScalar(U); }
  zetBot(n, i, x, y, z, m3) {
    const T = this.werk.identity(); if (m3) T.copy(m3); T.setPosition(x * U, y * U, z * U);
    const o = this.b[n]; o.matrix.multiplyMatrices(this.anker.matrixWorld, this.G).multiply(T); o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false;
  }
  // Het MNRV-schild zwaait op zijn linkerscharnier naar buiten open; oude hoofdlatten blijven onzichtbaar.
  zetLuik() {
    for (let i = 0; i < LAT; i++) { const o = this.b['gLat' + i]; o.matrix.makeScale(0.001, 0.001, 0.001); o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; }
    { const o = this.b.gBalk; o.matrix.makeScale(0.001, 0.001, 0.001); o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; }
    const open = glad(Math.max(this.rol, this.luik));
    this.deur = open;
    this.kast.visible = open > 0.015;
    const pl = this.b.plaat, r = this.plaatRust;
    const hx = -1.84, hz = 1.24, dx = r.x - hx, dz = r.z - hz;
    const th = -open * 1.46; // zwaait tot ~84° naar links-voren open als een gepantserde hangar-deur
    pl.rotation.set(0, th, 0);
    pl.position.set(hx + dx * Math.cos(th) + dz * Math.sin(th), r.y, hz - dx * Math.sin(th) + dz * Math.cos(th));
    pl.updateMatrixWorld(true);
  }
  // Schaararm: len is de lengte van voet tot pols in kadermaten.
  zetArm() {
    const { yaw, pitch } = this.arm, len = Math.max(ARM.n * 9, Math.min(ARM.n * ARM.l * 0.965, this.arm.len)), be = Math.acos(len / (ARM.n * ARM.l)), R = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), d = new V3().setFromMatrixColumn(R, 2), M = new THREE.Matrix4();
    this.zetBot('gVoet', 26, ARM.x, ARM.y, ARM.z - 6);
    for (let i = 0; i < ARM.n; i++) { const c = d.clone().multiplyScalar((i + 0.5) * len / ARM.n); for (const s of [0, 1]) this.zetBot('gS' + (i * 2 + s), 0, ARM.x + c.x, ARM.y + c.y, ARM.z + c.z, M.copy(R).multiply(new THREE.Matrix4().makeRotationX(s ? be : -be))); }
    const t = this.tipNu.copy(d).multiplyScalar(len).add(new V3(ARM.x, ARM.y, ARM.z)); this.zetBot('gPols', 27, t.x, t.y, t.z);
    const o = 0.62 * (1 - this.kaak); for (const [n, s] of [['gVingA', 1], ['gVingB', -1]]) this.zetBot(n, 0, t.x + 38, t.y, t.z + 3 + s * 6 * 0.6, M.makeRotationY(-s * o)); this.beta = be;
  }
  mik(q) { const x = q.x - 57 - ARM.x, y = q.y - ARM.y, z = q.z - 3 - ARM.z, l = Math.hypot(x, y, z); return { yaw: Math.max(-0.4, Math.min(0.4, Math.atan2(x, z))), pitch: Math.max(-0.3, Math.min(0.3, -Math.asin(y / l))), len: l }; }
  gegrepen(uit = new V3()) { return uit.set(this.tipNu.x + 57 - GREEP.x * E, this.tipNu.y - GREEP.y * E, this.tipNu.z + 3 - GREEP.z * E); }
  greep(p) { return new V3(p.x + GREEP.x * E, p.y + GREEP.y * E, p.z + GREEP.z * E); }
  lampen(LAMP) { this.wereld(118, 42, -78, LAMP.p[1]); this.wereld(-118, 42, -78, LAMP.p[0]); LAMP.k.value = this.licht * 1.65; this.lamp?.color?.setScalar(this.licht * 1.7); }
  schrijf() {}
}
