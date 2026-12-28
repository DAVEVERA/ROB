// Zwerm van 5 extra mini vliegende robotjes (samen met Maatje een levendige zwerm van 6!).
// Gebouwd met Verzamel + pasAO (identiek aan Maatje) zodat alle 5 in echt geborsteld staal & gietijzer glanzen.
// Boids-zwermgedrag: vliegen in formatie om de grote robot, begeleiden de BMW X5 & Go-Kart,
// en zwermen direct toe om mee te helpen met lassen en repareren zodra een broertje klimt of er iets hapert.
import * as THREE from 'three';
import { MAAT } from './maat.js';
import { VLOER } from './kader.js';
import { zet, doos, draai, cil, buis, plaat, rondVak, kans, Verzamel } from './vorm.js';
import { STEMMING } from './gebaren.js';

const V3 = THREE.Vector3, H = Math.PI / 2;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));

function gebogenZwermOog(breed, hoog, S, bol = 9, nx = 10, ny = 8) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny, py = (v - 0.5) * 2;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, px = (u - 0.5) * 2;
      const dome = Math.max(0, (1 - px * px) * (1 - py * py));
      pos.push((u - 0.5) * breed * S, (v - 0.5) * hoog * S, bol * Math.pow(dome, 0.7) * S);
      uv.push(u, v);
      if (i < nx && j < ny) {
        const a = j * (nx + 1) + i, b = a + nx + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const merk = new Float32Array((nx + 1) * (ny + 1) * 3);
  for (let i = 0; i < (nx + 1) * (ny + 1); i++) { merk[i * 3 + 1] = 8; merk[i * 3 + 2] = 1; }
  g.setAttribute('merk', new THREE.Float32BufferAttribute(merk, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function pasAO(ms) {
  const n = new V3();
  for (const m of ms) {
    const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, mk = m.geometry.attributes.merk;
    if (!mk) continue;
    for (let i = 0; i < pos.count; i++) {
      if (nor) n.fromBufferAttribute(nor, i); else n.set(0, 1, 0);
      mk.setZ(i, kl(0.76 + 0.24 * kl(n.y * 0.5 + 0.5, 0, 1), 0.52, 1.0));
    }
    mk.needsUpdate = true;
  }
}

function bouwZwermBot(mat, schaal, nr) {
  const S = MAAT * schaal;
  const M = new THREE.Matrix4().makeScale(S, S, S);
  const z = (...a) => zet(M, ...a);
  const bol = (r, a = 14, c = 10) => new THREE.SphereGeometry(r, a, c);
  const g = new THREE.Group(); g.name = 'zwermBot' + nr;

  // 1. KOP (CRT-monitor kopje in echt geborsteld staal & gietijzer met persoonlijke antenne-variant)
  const kop = new THREE.Group(); g.add(kop);
  {
    const vk = new Verzamel(kop, mat);
    const kv = (geo, soort, m, o) => { geo.userData.maal = 1.75; vk.voeg(geo, soort, m, o); };
    const kp = (soort, m, x, y, q, sc = 1) => vk.punt(soort, m, x, y, q, sc * (S / 0.01) * 0.85);
    const cm = z(0, 38, 2);
    kv(doos(150, 122, 94, 20, 3), 'gietsel', zet(cm, 0, 0, -10), { tint: 1.9 });
    kv(doos(132, 104, 38, 16, 2), 'gietsel', zet(cm, 0, 0, -54), { tint: 1.55 });
    kv(plaat(rondVak(158, 130, 22), 14, 4, [rondVak(122, 94, 15, 0, 0, THREE.Path)]), 'staal', zet(cm, 0, 0, 42), { tint: 1.12 });
    kv(plaat(rondVak(126, 98, 14), 10, 2, [rondVak(114, 86, 11, 0, 0, THREE.Path)]), 'donker', zet(cm, 0, 0, 38), { tint: 0.82 });
    kv(plaat(rondVak(116, 88, 10), 4, 0), 'zwart', zet(cm, 0, 0, 28));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) kp('schroef', zet(cm, 0, 0, 44), sx * 64, sy * 49, 0, 0.72);
    // Zij-draaiknop + ventilatierooster achter
    const oR = zet(cm, 76, -2, -6, 0, H, 0), oL = zet(cm, -76, -2, -6, 0, -H, 0);
    kv(draai([[0, 0], [26, 0], [26, 12], [20, 18], [13, 22], [0, 22]], 20, 1.2), 'staal', zet(oR, 0, 0, 0, H), { tint: 1.02 });
    kv(cil(9, 7, 12, 1), 'chroom', zet(oR, 0, 0, 22, H), { tint: 0.9 });
    kv(plaat(rondVak(40, 62, 9), 7, 2), 'staal', zet(oL, 0, 0, 4), { tint: 0.98 });
    kv(plaat(rondVak(78, 56, 9), 6, 2, Array.from({ length: 3 }, (_, i) => rondVak(46, 5, 2, 0, 14 - i * 14, THREE.Path))), 'staal', zet(cm, 0, 0, -72, 0, Math.PI, 0), { tint: 0.9 });
    // Rotorkraag + mast
    kv(draai([[0, 92], [30, 92], [32, 100], [22, 108], [15, 112], [0, 112]], 22, 1.4), 'staal', M, { tint: 1.0 });
    kv(cil(7, 60, 12, 1), 'donker', z(0, 138, 0), { tint: 1.0 });
    kv(cil(10, 6, 14, 1), 'chroom', z(0, 152, 0), { tint: 0.85 });
    // Unieke extra mini-antennes per nummer voor eigen karakter
    if (nr % 3 === 0) {
      kv(cil(4.5, 42, 10, 0.8), 'chroom', z(-56, 114, -8, 0, 0, 0.28), { tint: 0.92 });
      kv(bol(11, 12, 10), 'staal', z(-63, 135, -8), { tint: 1.15 });
    } else if (nr % 3 === 1) {
      for (const s of [-1, 1]) {
        kv(cil(3.8, 32, 8, 0.6), 'chroom', z(s * 54, 110, -6, 0, 0, -s * 0.32), { tint: 0.9 });
        kv(bol(8.5, 10, 8), 'staal', z(s * 60, 126, -6), { tint: 1.1 });
      }
    } else {
      kv(cil(5, 36, 10, 0.8), 'staal', z(52, 112, -10, -0.2, 0, -0.22), { tint: 1.05 });
      kv(buis(12, 7, 5, 14, 1), 'chroom', z(56, 130, -14, 0.2, 0, -0.22), { tint: 0.95 });
    }
    pasAO(vk.klaar());
  }
  const oog = new THREE.Mesh(gebogenZwermOog(116, 88, S, 10), mat.glas);
  oog.position.set(0, 38 * S, 36 * S); oog.frustumCulled = false; kop.add(oog);

  // 2. DRAAIENDE ROTOR + MOTION-BLUR WAAS
  const naaf = new THREE.Group();
  {
    const vn = new Verzamel(naaf, mat);
    const nv = (geo, soort, m, o) => { geo.userData.maal = 1.75; vn.voeg(geo, soort, m, o); };
    nv(cil(15, 16, 16, 1.5), 'donker', z(0, 0, 0), { tint: 1.15 });
    nv(cil(8, 8, 12, 1), 'chroom', z(0, 11, 0), { tint: 0.95 });
    for (const s of [-1, 1]) {
      nv(doos(86, 4, 16, 1.5, 1), 'staal', z(s * 48, 0, 0, 0.22, 0, 0), { tint: 1.1 });
    }
    pasAO(vn.klaar());
  }
  naaf.position.set(0, 170 * S, 0); kop.add(naaf);
  const waas = new THREE.Mesh(new THREE.RingGeometry(18 * S, 114 * S, 32).rotateX(-H), mat.waas);
  waas.position.set(0, 172 * S, 0); waas.renderOrder = 5; kop.add(waas);

  // 3. COMPACT BOL GIETIJZEREN LIJFJE + STALEN BORSTPLAATJE
  const romp = new THREE.Group(); g.add(romp);
  {
    const vr = new Verzamel(romp, mat);
    const rv = (geo, soort, m, o) => { geo.userData.maal = 1.75; vr.voeg(geo, soort, m, o); };
    const rp = (soort, m, x, y, q, sc = 1) => vr.punt(soort, m, x, y, q, sc * (S / 0.01) * 0.8);
    rv(cil(26, 24, 18, 1.5), 'donker', z(0, -24, 2), { tint: 0.95 });
    rv(buis(32, 24, 7, 18, 1.2), 'staal', z(0, -32, 2), { tint: 1.0 });
    const prof = [];
    for (let i = 0; i <= 10; i++) { const a = -H + i / 10 * Math.PI; prof.push([52 * Math.pow(Math.max(0.001, Math.cos(a)), 0.58), -68 + Math.sin(a) * 36]); }
    const lGeo = draai([[0, -104], ...prof, [0, -32]], 26, 0); lGeo.scale(1.04, 1, 0.9);
    rv(lGeo, 'gietsel', M, { tint: 1.95, rand: 'geen' });
    const bp = z(0, -68, 47);
    rv(plaat(rondVak(58, 52, 8), 7, 2, [-1, 0, 1].map(i => rondVak(4.2, 20, 2, 5 + i * 8.5, 4, THREE.Path))), 'staal', bp, { tint: 1.12 });
    rv(plaat(rondVak(34, 26, 3, 5, 4), 2, 0), 'zwart', zet(bp, 0, 0, -5));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) rp('schroef', bp, sx * 21, sy * 18, 0, 0.5);
    pasAO(vr.klaar());
  }

  // 4. TWEE ZWAAIENDE ARMPJES + BUNGELENDE MINI-BOLVOETJES
  const armen = [-1, 1].map(s => {
    const ag = new THREE.Group();
    const va = new Verzamel(ag, mat);
    const av = (geo, soort, m, o) => { geo.userData.maal = 1.8; va.voeg(geo, soort, m, o); };
    av(bol(16, 12, 10), 'gietsel', z(0, 0, 0), { tint: 1.9 });
    av(cil(8.5, 26, 12, 1), 'donker', z(s * 6, -17, 2, 0, 0, s * 0.24), { tint: 1.05 });
    av(cil(13, 22, 14, 1.5), 'staal', z(s * 11, -34, 4, 0, 0, s * 0.2), { tint: 1.08 });
    av(doos(16, 14, 12, 3, 1), 'gietsel', z(s * 13, -50, 6), { tint: 1.9 });
    pasAO(va.klaar());
    ag.position.set(s * 56 * S, -50 * S, 4 * S);
    g.add(ag); return { g: ag, s };
  });

  const voeten = [-1, 1].map(s => {
    const vg = new THREE.Group();
    const vf = new Verzamel(vg, mat);
    const fv = (geo, soort, m, o) => { geo.userData.maal = 1.8; vf.voeg(geo, soort, m, o); };
    fv(cil(9, 24, 12, 1.2), 'rubber', z(0, -13, 0), { tint: 1.35 });
    const kap = new THREE.SphereGeometry(26, 18, 10, 0, Math.PI * 2, 0, H); kap.scale(1, 0.9, 1.1);
    fv(kap, 'gietsel', z(0, -40, 4), { tint: 2.2, rand: 'geen' });
    fv(draai([[0, -48], [26, -48], [29, -45], [29, -38], [24, -36], [0, -36]], 22, 1.2), 'staal', z(0, 0, 4), { tint: 1.08 });
    pasAO(vf.klaar());
    vg.position.set(s * 26 * S, -96 * S, 2 * S);
    g.add(vg); return { g: vg, s };
  });

  return { g, kop, naaf, waas, armen, voeten };
}

const v1 = new V3(), v2 = new V3(), v3 = new V3(), e1 = new THREE.Euler(0, 0, 0, 'YXZ');
const ZWERM_OOG = { ...STEMMING.blij, boven: 0.96, onder: -0.92, boog: 0.2, pupil: 1.34, maat: 1.12, mini: 0 };

export class Zwerm {
  constructor(R, aantal = 5) {
    this.R = R; this.r = kans(7771); this.t = 0;
    this.oog = R.ogen.broer; // gedeeld levend zwerm-oog (slot 8)
    this.bots = [];
    for (let i = 0; i < aantal; i++) {
      const schaal = 0.78 + (i % 3) * 0.08;
      const model = bouwZwermBot(R.mat, schaal, i);
      R.wortel.add(model.g);
      const a = (i / aantal) * Math.PI * 2 + 0.4;
      this.bots.push({
        id: i, model, schaal,
        p: new V3(Math.cos(a) * 8.5, 5.5 + (i % 3) * 2.6, Math.sin(a) * 4.5 + 1.5),
        v: new V3(-Math.sin(a) * 2.2, 0, Math.cos(a) * 2.2),
        psi: a, rol: 0, saltoT: 0, rotor: i * 1.3,
        fase: i * 1.25, radius: 7.4 + (i % 3) * 2.2, hoogte: 3.5 + (i % 4) * 2.5,
        snel: 0.78 + (i % 2) * 0.24, kant: i % 2 ? 1 : -1, vonkT: 0.4 + i * 0.3,
      });
    }
  }

  // Tik op een van de 5 zwermrobotjes -> enthousiaste salto + stoomwolkje!
  tik(x, y, camera) {
    for (const b of this.bots) {
      v1.copy(b.p).project(camera);
      if (Math.hypot((v1.x - x) * camera.aspect, v1.y - y) < 0.085) {
        b.saltoT = 1.15; b.v.y += 4.2;
        this.R.maat?.lijf?.stofje(b.p, new V3(0, 0.5, 0.5), 1.0);
        return true;
      }
    }
    return false;
  }

  stap(dt) {
    const D = Math.min(dt, 0.034), R = this.R, t = (this.t += dt);
    const kalm = R.kalm ? 0.35 : 1;

    // Bepaal of er gerepareerd wordt (grote robot stuk of Draadje/Broertje aan het klimmen/repareren!)
    const klus = R.maat?.klus;
    const klimActief = ['klim', 'repareerGrote'].includes(R.draadje?.doen?.naam) || R.broertje?.doen?.naam === 'klimRepareer';
    const repareerDoel = (klus?.kapot && R.botten[klus.kapot === 'scheen' ? 'scheenR' : klus.kapot === 'dij' ? 'dijL' : 'draaiL'])
      ? R.botten[klus.kapot === 'scheen' ? 'scheenR' : klus.kapot === 'dij' ? 'dijL' : 'draaiL'].getWorldPosition(v3)
      : klimActief ? R.botten.scheenL.getWorldPosition(v3) : null;

    // Check of een van de auto's actief rondrijdt
    const rijdAuto = R.voertuigen?.lijst.find(x => x.bezet && Math.abs(x.auto.v) > 0.6)?.auto ?? null;

    // Werk gedeeld zwerm-oog bij (slot 8)
    if (this.oog) {
      if (this.oog.doel !== ZWERM_OOG) this.oog.doel = ZWERM_OOG;
      this.oog.aan = 1;
      if ((this.knipT = (this.knipT ?? 2.4) - dt) < 0) { this.knipT = 2.0 + this.r() * 3.0; this.oog.knipOver = 0; }
      R.ogen.een(this.oog, dt, Math.sin(t * 1.1) * 1.4, Math.cos(t * 0.8) * 0.6, 5, R);
    }

    for (let idx = 0; idx < this.bots.length; idx++) {
      const b = this.bots[idx];
      const doel = v1;

      if (repareerDoel && idx < 3) {
        // 3 zwermrobotjes vliegen direct naar de reparatieplek op de grote robot en helpen mee lassen!
        const a = t * 1.9 + idx * 2.1;
        doel.set(repareerDoel.x + Math.cos(a) * 1.75, repareerDoel.y + 0.6 + Math.sin(t * 3 + idx) * 0.45, repareerDoel.z + 1.85 + Math.sin(a) * 0.7);
        if ((b.vonkT -= dt) < 0 && b.p.distanceTo(doel) < 1.6) {
          b.vonkT = 0.25 + this.r() * 0.5;
          klus?.vonk(repareerDoel, new V3((this.r() - 0.5) * 0.8, 0.3, 1).normalize(), 0.75);
        }
      } else if (rijdAuto && idx >= 3) {
        // 2 zwermrobotjes vliegen vrolijk in escorte mee boven de rijdende BMW X5 / Go-Kart!
        const a = t * 2.2 + idx * 3.1;
        doel.set(rijdAuto.p.x + Math.cos(a) * 2.2, VLOER + 4.4 + Math.sin(t * 3.5 + idx) * 0.55, rijdAuto.p.z + Math.sin(a) * 2.0);
      } else {
        // Vrije boids-vlucht in elegante 3D-linten rond de grote robot en het industriële terrein
        const a = b.fase + t * b.snel * b.kant * kalm;
        const rx = b.radius + Math.sin(t * 0.45 + idx) * 2.2;
        doel.set(
          R.pos.x * 0.65 + Math.cos(a) * rx,
          b.hoogte + Math.sin(a * 1.5 + idx) * 2.8,
          R.pos.z * 0.5 + Math.sin(a) * 5.2 + 0.8
        );
      }

      // Boids-stuurkracht + onderlinge scheiding (separation)
      const acc = v2.copy(doel).sub(b.p);
      const dLen = acc.length();
      if (dLen > 5.0) acc.multiplyScalar(5.0 / dLen);
      acc.multiplyScalar(6.5).addScaledVector(b.v, -3.1);

      // Scheiding t.o.v. andere zwermrobotjes én Maatje
      for (const ander of this.bots) {
        if (ander === b) continue;
        const dx = b.p.x - ander.p.x, dy = b.p.y - ander.p.y, dz = b.p.z - ander.p.z;
        const l2 = dx * dx + dy * dy + dz * dz;
        if (l2 < 4.4 && l2 > 1e-4) {
          const l = Math.sqrt(l2), duw = (2.1 - l) * 9.5 / l;
          acc.x += dx * duw; acc.y += dy * duw; acc.z += dz * duw;
        }
      }
      if (R.maat?.buiten) {
        const dx = b.p.x - R.maat.p.x, dy = b.p.y - R.maat.p.y, dz = b.p.z - R.maat.p.z, l2 = dx * dx + dy * dy + dz * dz;
        if (l2 < 5.0 && l2 > 1e-4) {
          const l = Math.sqrt(l2), duw = (2.25 - l) * 10 / l;
          acc.x += dx * duw; acc.y += dy * duw; acc.z += dz * duw;
        }
      }
      // Blijf netjes uit de romp en het hoofd van de grote robot
      const rx = b.p.x - R.pos.x, rz = b.p.z - R.pos.z, rh = Math.hypot(rx, rz);
      if (rh < 4.6 && b.p.y < 14.5 && b.p.y > VLOER + 1.5 && rh > 1e-3) {
        acc.x += (rx / rh) * (4.6 - rh) * 12;
        acc.z += (rz / rh) * (4.6 - rh) * 12;
      }

      b.v.addScaledVector(acc, D);
      const maxS = 9.5;
      if (b.v.lengthSq() > maxS * maxS) b.v.setLength(maxS);
      b.p.addScaledVector(b.v, D);
      b.p.y = kl(b.p.y, VLOER + 2.1, 14.8);
      b.p.z = kl(b.p.z, -7.2, 10.5);
      b.p.x = kl(b.p.x, -18.5, 19.5);

      const kijk = repareerDoel && idx < 3 ? repareerDoel : (rijdAuto && idx >= 3 ? rijdAuto.p : R.oog);
      const wilPsi = Math.atan2(kijk.x - b.p.x, kijk.z - b.p.z);
      const pe = ((wilPsi - b.psi + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI;
      b.psi += kl(pe * 5.2, -5.5, 5.5) * D;
      if (b.saltoT > 0) {
        b.saltoT = Math.max(0, b.saltoT - D);
        b.rol = (1 - b.saltoT / 1.15) * Math.PI * 2;
      } else b.rol = 0;

      const c = Math.cos(b.psi), s = Math.sin(b.psi);
      const vxL = b.v.x * c - b.v.z * s, vzL = b.v.x * s + b.v.z * c;
      const pitch = kl(vzL * 0.055, -0.42, 0.42) - b.rol;
      const bank = kl(-vxL * 0.065, -0.48, 0.48);

      const m = b.model;
      m.g.position.copy(b.p);
      m.g.rotation.copy(e1.set(pitch, b.psi, bank, 'YXZ'));
      b.rotor += D * (48 + idx * 4);
      m.naaf.rotation.y = b.rotor;
      m.waas.rotation.z = b.rotor * 0.15;
      const zwaai = Math.sin(t * 7.5 + idx * 1.7);
      for (const { g: ag, s: as } of m.armen) ag.rotation.set(-0.2 + zwaai * 0.22 * as, 0, as * (0.45 + 0.35 * Math.abs(zwaai)));
      for (const { g: fg, s: fs } of m.voeten) fg.rotation.set(0.22 + vzL * 0.05 + Math.sin(t * 5 + idx + fs) * 0.18, fs * 0.14, fs * 0.08 - vxL * 0.04);
    }
  }
}
