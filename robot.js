// Het brein: bouwt de figuur en stuurt per beeld alles aan.
import * as THREE from 'three';
import { Ruimte, VLOER } from './kader.js';
import { LAMP, Verzamel, VerzamelHuid, Lijfhuid, W, maakMateriaal, maakTexturen, kans, P, plek, k } from './vorm.js';
import { botten, romp, houding, Arm, richtZuigers } from './skelet.js';
import { Been } from './benen.js';
import { Maatje, Lijfje } from './maatje.js';
import { Garage } from './garage.js';
import { Kern } from './kern.js';
import { Regie } from './regie.js';
import { Draadje } from './draadje.js';
import { Broertje } from './broertje.js';
import { bouwAnatomie } from './anatomie.js';
import { bouwSchermKop } from './schermkop.js';
import { Omgeving } from './omgeving.js';
import { Voertuigen } from './voertuigen.js';
import { Zwerm } from './zwerm.js';
import { hoofdMechaniek, hals, klemmen, maakMechaniek, beweegMechaniek, veer } from './mechaniek.js';
import { schermen, Ogen, OOGPLEK } from './schermen.js';
import { kabels, KabelWerk, HUID, opHals } from './kabels.js';
import { HALS, SCHERMEN } from './figuur.js';
import { GRENS, VEER, STEMMING, GEBAAR, VINGERS } from './gebaren.js';

const G = Math.PI / 180, klem = (x, a, b) => Math.max(a, Math.min(b, x));
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), straal = new THREE.Ray(), vlak = new THREE.Plane(), terugM = new THREE.Matrix4();

export function bouw(mat) {
  const b = botten(), v = {};
  for (const n of ['borst', 'plaat', 'schouderL', 'schouderR', 'rotor', 'hoofd', 'camera', 'scherpstel']) v[n] = new Verzamel(b[n], mat);
  v.huid = new VerzamelHuid(b.wortel, HUID.map(n => b[n]), mat);
  const los = Object.keys(b).filter(n => !/^(wortel|plaat|schouder.|rotor|hals\d|hoofd|camera|scherpstel)$/.test(n)); v.lijf = new Lijfhuid(b.wortel, los.map(n => b[n]), los, mat);
  const ringen = HALS.ringen.map((_, i) => new Verzamel(b['hals' + i], mat));
  hoofdMechaniek(v); hals(b, ringen, v.borst); klemmen(ringen); schermen(v.hoofd); v.opHals = opHals; romp(v); delete v.opHals;
  const werk = kabels(v, mat, b.wortel), vormen = {};
  for (const [n, q] of Object.entries(v)) vormen[n] = q.vormen; ringen.forEach((q, i) => { vormen['hals' + i] = q.vormen; });
  Object.assign(vormen, v.lijf.per); const zuigers = v.lijf.zuigers;
  const meshes = [...Object.values(v), ...ringen].flatMap(x => x.klaar());
  meshes.push(...werk.hang.klaar());
  return { mat, wortel: b.wortel, botten: b, meshes, vormen, werk, zuigers };
}

const bo_ = (bot, w, sp) => bot.worldToLocal(w).add(bot.userData.rust).sub(sp);

export class Robot {
  constructor(delen, { kalm = false, zaad = 5 } = {}) {
    Object.assign(this, delen); this.kalm = kalm; this.kans = kans(zaad); this.data = { GRENS, VEER };
    for (const q of Object.values(this.botten)) { q.updateWorldMatrix(true, false); q.userData.rust = new THREE.Vector3().setFromMatrixPosition(q.matrixWorld); }
    this.kabel = new KabelWerk(this.botten, this.werk); this.mech = maakMechaniek(this.botten); this.ogen = new Ogen();
    const h = this.botten.hoofd.userData.rust; this.ogen.oog.forEach((o, i) => { o.plek = P(...OOGPLEK[i]).sub(h); });
    this.vak = Object.values(SCHERMEN).map(({ glas: [a, b, c, d], z }) => [P(a, d, z).sub(h), P(c, b, z).sub(h)]);
    this.kopGroot = this.vervangGrootHoofd();
    const w = () => ({ x: 0, v: 0 }); this.kop = { yaw: w(), pitch: w(), roll: w() }; this.lijf = { yaw: w(), pitch: w(), roll: w() };
    this.arm = { L: new Arm(this.botten, 'L', -1), R: new Arm(this.botten, 'R', 1) }; this.been = [new Been(this.botten, 'L', -1), new Been(this.botten, 'R', 1)];
    this.anatomie = bouwAnatomie(this);
    this.vormBijstellen();
    this.heup = { x: w(), y: w(), z: w(), yaw: w(), rust: this.botten.heup.position.clone() }; this.hef = w(); this.schrust = ['L', 'R'].map(n => this.botten['schouder' + n].position.clone()); this.gebaar = { naam: 'rust', tot: Infinity, t0: 0 };
    this.pos = new THREE.Vector3(); this.yaw = 0; this.loopDoel = null; this.stapBezig = null; this.laatsteVoet = 1; this.loopZwaai = 0; this.hurk = 0; this.hurkT = 0;
    this.maat = new Maatje(this, new Garage(this.botten, this.mat), new Lijfje(this.botten, this.mat, this.wortel));
    this.kern = new Kern(this.botten, this.wortel); this.regie = new Regie(this, zaad); this.stilK = 0; this.schudt = 0; this.ruimte = new Ruimte(); this.vinger = 0; this.til = { L: 0, R: 0 }; this.omgeving = new Omgeving(this.wortel); this.voertuigen = new Voertuigen(this); this.zwerm = new Zwerm(this, 5); this.draadje = new Draadje(this); this.broertje = new Broertje(this);
    this.t = 0; this.punt = new THREE.Vector3(0, 7, 14); this.oog = new THREE.Vector3(0, 7, 24); this.wil = { yaw: 0, pitch: 0, by: 0 };
    this.naam = 'rustig'; this.tot = Infinity; this.volume = 0; this.stem = 0; this.adem = 0; this.spanning = 0;
    this.stil = 0; this.dwaal = { over: 2, p: new THREE.Vector3(0, 7, 16) }; this.tikken = []; this.aan = true; this.volgt = null; this.laatste = null; this.vast = null; this.gewicht = 1; this.wissel = 9;
  }
  // Vervangt de oude gelijkvormige kop door de nieuwe asymmetrische 6-schermenkop (verticaal + horizontaal, variërende maten; schaduw.txt blijft 100% heel)
  vervangGrootHoofd() {
    const b = this.botten;
    for (const n of ['hoofd', 'camera', 'scherpstel']) for (const c of b[n].children) if (c.isMesh || c.isInstancedMesh) c.visible = false;
    const camIdx = HUID.indexOf('camera'), kopIdx = HUID.indexOf('hoofd');
    for (const m of this.meshes) {
      if (!m.isSkinnedMesh || m.skeleton?.bones[camIdx]?.name !== 'camera') continue;
      const si = m.geometry.attributes.skinIndex, pos = m.geometry.attributes.position;
      if (!si) continue;
      let hit = false;
      for (let i = 0; i < si.count; i++) if (si.getX(i) === camIdx || si.getY(i) === camIdx) { pos.setXYZ(i, 0, 9.2, 0); hit = true; }
      if (hit) pos.needsUpdate = true;
    }
    const hang = this.werk.hang, verborgen = new Set();
    for (const q of hang.lijst) if (q.keten.bind[0][0] === kopIdx) { q.straal = 0; verborgen.add(q); }
    hang.doppen = hang.doppen.filter(([q]) => !verborgen.has(q));
    hang.klemmen = hang.klemmen.filter(([q]) => !verborgen.has(q));
    if (hang.dopMesh) hang.dopMesh.count = hang.doppen.length;
    if (hang.klemMesh) hang.klemMesh.count = hang.klemmen.length;

    const kop = bouwSchermKop(this.mat, { variant: 'groot', schaal: 0.0094, zaad: 17 });
    kop.groep.position.set(0, 2.55, -0.05);
    b.hoofd.add(kop.groep);
    // Update hitboxes en oogposities 1-op-1 op de 6 nieuwe verticale/horizontale schermen
    this.vak = kop.hitVakken.map(v => [v.min.clone().add(kop.groep.position), v.max.clone().add(kop.groep.position)]);
    for (const v of kop.hitVakken) {
      if (this.ogen.oog[v.slot]) this.ogen.oog[v.slot].plek = v.mid.clone().add(kop.groep.position);
    }
    return kop;
  }
  /* ---------- gebalanceerd, atletisch en minder creepy silhouet (na schaduw.txt) ---------- */
  vormBijstellen() {
    const b = this.botten;
    for (const c of b.borst.children) if (c.isMesh || c.isInstancedMesh) c.scale.x = 0.78;
    b.plaat.scale.set(0.92, 0.94, 0.96);
    const IN = 1.05;
    b.schouderL.position.x += IN; b.schouderR.position.x -= IN;
    for (const n of ['schouderL', 'schouderR']) for (const c of b[n].children) if (c.isMesh || c.isInstancedMesh) c.scale.x = 0.80;
    if (b.rotor) b.rotor.position.x *= 0.80;
    b.wortel.updateMatrixWorld(true);
  }
  bezigMetKlim() { return ['klim', 'been'].includes(this.draadje?.doen?.naam) || this.broertje?.doen?.naam === 'klimRepareer' || this.maat?.doen?.naam === 'klus'; }
  gaNaar(x, zPos, yaw = 0, opt = {}) {
    const mx = Math.max(1.8, Math.min(9.5, (this.ruimte?.x(zPos, 5.2) ?? 11.5)));
    const maxR = Math.min(mx, 5.4);
    this.loopDoel = { x: klem(x, -mx, maxR), z: klem(zPos, -3.2, 4.4), yaw: klem(yaw, -0.95, 0.95), ...opt };
  }
  thuis() { this.loopDoel = { x: 0, z: 0, yaw: 0, snel: true }; }
  doelVoet(i, px, pz, yaw, uit) {
    const r = this.been[i].rust, c = Math.cos(yaw), s = Math.sin(yaw);
    return uit.set(px + r.x * c + r.z * s, r.y, pz - r.x * s + r.z * c);
  }
  beweegLijf(dt) {
    const blok = this.bezigMetKlim();
    
    if (this.loopDoel && !blok) {
      const d = this.loopDoel, dx = d.x - this.pos.x, dz = d.z - this.pos.z, dist = Math.hypot(dx, dz);
      const rijYaw = dist > 1.7 ? klem(Math.atan2(dx, Math.max(0.8, dz + 3.2)) * 0.65, -0.92, 0.92) : d.yaw;
      const dy = rijYaw - this.yaw;
      const sn = d.snel ? 3.8 : 2.35;
      if (dist > 0.08) { const s = Math.min(dist, sn * dt); this.pos.x += dx / dist * s; this.pos.z += dz / dist * s; }
      this.yaw += klem(dy, -1.35 * dt, 1.35 * dt);
      if (dist < 0.1 && Math.abs(d.yaw - this.yaw) < 0.05 && !this.stapBezig) {
        const cb = d.naAankomst; this.loopDoel = null; cb?.();
      }
    }
    // Stappen met om-en-om 2-bone IK + echte hiel-teen afwikkeling op de 3-teen precisievoeten!
    if (this.stapBezig) {
      const st = this.stapBezig; st.t += dt;
      const u = Math.min(1, st.t / st.duur), g = u * u * (3 - 2 * u), bn = this.been[st.i];
      bn.voet.lerpVectors(st.van, st.naar, g);
      bn.voet.y = bn.rust.y + Math.sin(u * Math.PI) * (st.groot ? 1.28 : 0.84);
      bn.yaw = st.yaw0 + (st.yaw1 - st.yaw0) * g;
      // Hiel-teen rol: afzet (u < 0.35: tenen duwen af), midden (vlak), landing (u > 0.68: hiel eerst!)
      const afzet = u < 0.38 ? Math.sin(u / 0.38 * Math.PI) : 0;
      const land = u > 0.62 ? Math.sin((u - 0.62) / 0.38 * Math.PI) : 0;
      bn.tilt = afzet * 0.24 - land * 0.18;
      if (this.anatomie?.voeten?.[st.i]) this.anatomie.voeten[st.i].teenPivot.rotation.x = -afzet * 0.34 + land * 0.08;
      this.loopZwaai = (st.i ? 1 : -1) * Math.sin(u * Math.PI);
      if (u >= 1) {
        bn.voet.copy(st.naar); bn.yaw = st.yaw1; bn.tilt = 0;
        if (this.anatomie?.voeten?.[st.i]) this.anatomie.voeten[st.i].teenPivot.rotation.x = 0;
        this.stapBezig = null; this.laatsteVoet = st.i; this.loopZwaai = 0;
        this.heup.y.v -= 2.2; this.kop.pitch.v += 8.5; this.kop.roll.v += (st.i ? 1 : -1) * 5.0;
        const l = this.maat?.lijf;
        if (l) for (let k = 0; k < 5; k++) { const a = k * 1.25; l.stofje(v1.set(bn.voet.x + Math.cos(a) * 1.1, bn.rust.y - 1.65, bn.voet.z + Math.sin(a) * 1.1), v2.set(Math.cos(a), 0.25, Math.sin(a)), 0.78); }
      }
    } else if (!blok) {
      for (const vf of this.anatomie?.voeten ?? []) vf.teenPivot.rotation.x *= Math.exp(-dt * 12);
      const e0 = this.doelVoet(0, this.pos.x, this.pos.z, this.yaw, v1).distanceTo(this.been[0].voet) + Math.abs(this.yaw - this.been[0].yaw) * 2.2;
      const e1 = this.doelVoet(1, this.pos.x, this.pos.z, this.yaw, v2).distanceTo(this.been[1].voet) + Math.abs(this.yaw - this.been[1].yaw) * 2.2;
      const kies = e0 > e1 ? 0 : 1, err = Math.max(e0, e1);
      if (err > 0.34) {
        const i = (e0 > 0.34 && e1 > 0.34) ? 1 - this.laatsteVoet : kies;
        const naar = this.doelVoet(i, this.pos.x, this.pos.z, this.yaw, new THREE.Vector3());
        const bn = this.been[i];
        this.stapBezig = { i, van: bn.voet.clone(), naar, yaw0: bn.yaw, yaw1: this.yaw, t: 0, duur: this.loopDoel?.snel ? 0.36 : 0.52, groot: err > 0.75 };
      }
    }
  }
  /* ---------- aansturing ---------- */
  mood(naam, sec = Infinity) {
    if (!STEMMING[naam]) return; if (naam !== this.naam) this.ogen.stemming(naam); this.naam = naam; this.tot = this.t + sec; this.opNaam?.(naam);
    if (naam === 'verrast') { this.kop.pitch.v -= 34; this.ogen.knipper(); } if (naam === 'storing') this.kop.yaw.v += 26;
  }
  doe(naam, sec = 3, daarna = 'rust') {
    const g = GEBAAR[naam]; if (!g) return; this.gebaar = { naam, tot: naam === 'rust' ? Infinity : this.t + sec, daarna, t0: this.t };
    if (g.stem) this.mood(g.stem, sec); for (const n of ['L', 'R']) this.arm[n].nieuw = true; this.opGebaar?.(naam);
  }
  lookAt(p) { this.volgt = p ? new THREE.Vector3(p.x, p.y, p.z) : null; this.stil = 0; }
  talk(volume) { this.stem = klem(volume, 0, 1); this.stemTot = this.t + 0.25; }
  weg() { this.aan = false; this.wortel.removeFromParent(); this.wortel.traverse(m => { m.geometry?.dispose(); }); this.ogen.doek?.dispose(); }
  /* ---------- bezoeker ---------- */
  wijs(x, y, camera) {
    straal.origin.setFromMatrixPosition(camera.matrixWorld); straal.direction.set(x, y, 0.5).unproject(camera).sub(straal.origin).normalize();
    camera.getWorldDirection(v1); vlak.setFromNormalAndCoplanarPoint(v1, v2.set(0, 7, 0).addScaledVector(v1, -6.2));
    if (this.vast?.draadje) { const D = this.draadje; if (!D.hand && Math.hypot(x - this.vastXY[0], y - this.vastXY[1]) > 0.035) D.pak(); vlak.setFromNormalAndCoplanarPoint(v1.setY(0).normalize(), this.vast.start); if (D.hand && straal.intersectPlane(vlak, v2)) D.hand.set(this.ruimte.klem(v2.x, 5), klem(v2.y, -9, 12), Math.max(4.4, D.p.z)); this.stil = 0; return; }
    if (this.vast?.broertje) { const B = this.broertje; if (!B.hand && Math.hypot(x - this.vastXY[0], y - this.vastXY[1]) > 0.035) B.pak(); vlak.setFromNormalAndCoplanarPoint(v1.setY(0).normalize(), this.vast.start); if (B.hand && straal.intersectPlane(vlak, v2)) B.hand.set(this.ruimte.klem(v2.x, 5), klem(v2.y, -9, 12), Math.max(4.4, B.p.z)); this.stil = 0; return; }
    if (this.vast?.maat) { vlak.setFromNormalAndCoplanarPoint(v1, this.vast.start); if (straal.intersectPlane(vlak, v2)) this.maat.vastgepakt.copy(v2); this.stil = 0; return; }
    const m = this.maat; if (m.fase === 'vrij') { const [d, r] = m.opBeeld(x, y, camera), sn = this.wijsV ? Math.hypot(x - this.wijsV[0], y - this.wijsV[1]) : 0; if (d < r * 1.25 && sn > 0.05 && !(m.schrikT > 0)) m.schrik(0.6); } this.wijsV = [x, y];
    const p = new THREE.Vector3(); if (!straal.intersectPlane(vlak, p)) return;
    const snel = this.laatste ? p.distanceTo(this.laatste) : 0; this.laatste = p; this.volgt = p;
    this.spanning = Math.min(1, this.spanning + snel * 0.02);
    if (this.stil > 26 || this.naam === 'moe' && this.tot === Infinity && this.zelfMoe) { this.zelfMoe = false; this.mood('verrast', 1.1); }
    this.stil = 0;
    if (this.vast) { vlak.setFromNormalAndCoplanarPoint(v1, this.vast.start); if (straal.intersectPlane(vlak, v2)) { v2.sub(this.vast.start); const l = v2.length(); if (l > 1.5) v2.multiplyScalar(1.5 / l); this.vast.keten.hand.copy(this.vast.start).add(v2); } }
  }
  pak(x, y, camera, bereik) {
    if (this.maat.fase === 'vrij') { const [d, r] = this.maat.opBeeld(x, y, camera); if (d < Math.max(r, this.vinger)) { this.vast = { maat: true, start: this.maat.p.clone() }; this.maat.vastgepakt = this.maat.p.clone(); this.vastT = this.t; this.maat.zitK = 0; return true; } }
    { const [d, r] = this.broertje.opBeeld(x, y, camera); if (d < Math.max(r, this.vinger) && this.opScherm(x, y, camera) < 0) { this.vast = { broertje: true, start: this.broertje.hoofd() }; this.vastT = this.t; this.vastXY = [x, y]; return true; } }
    { const [d, r] = this.draadje.opBeeld(x, y, camera); if (d < Math.max(r, this.vinger) && this.opScherm(x, y, camera) < 0) { this.vast = { draadje: true, start: this.draadje.hoofd() }; this.vastT = this.t; this.vastXY = [x, y]; return true; } }
    if (this.opScherm(x, y, camera) >= 0) return false; const g = this.kabel.zoek(x, y, camera, bereik); if (!g) return false;
    this.vast = { ...g, start: g.keten.p[g.i].clone() }; g.keten.trek = g.i; g.keten.hand.copy(this.vast.start); this.mood('twijfel', 60); return true;
  }
  laat() {
    if (this.vast?.broertje) { const B = this.broertje; this.vast = null; if (B.hand) { B.laat(); this.mood('nieuwsgierig', 1.6); } else B.tik(); return; }
    if (this.vast?.draadje) { const D = this.draadje; this.vast = null; if (D.hand) { D.laat(); this.mood('twijfel', 1.8); } else D.tik(); return; }
    if (this.vast?.maat) { const kort = this.t - this.vastT < 0.25; this.vast = null; this.maat.vastgepakt = null; this.maat.begin('naast'); if (kort) this.maat.tik(); else { this.maat.schrik(0.8); this.mood('nieuwsgierig', 1.6); } return; }
    if (!this.vast) return; this.vast.keten.trek = -1; this.vast = null; this.mood('nieuwsgierig', 1.6);
  }
  opScherm(x, y, camera) {
    camera.updateMatrixWorld(); straal.origin.setFromMatrixPosition(camera.matrixWorld); straal.direction.set(x, y, 0.5).unproject(camera).sub(straal.origin).normalize();
    straal.applyMatrix4(terugM.copy(this.botten.hoofd.matrixWorld).invert());
    let w = -1; this.vak.forEach(([a, b], i) => { const t = (a.z - straal.origin.z) / straal.direction.z; if (t < 0) return; straal.at(t, v1); if (v1.x > a.x && v1.x < b.x && v1.y > a.y && v1.y < b.y) w = i; });
    this.raak = straal.at((2 - straal.origin.z) / straal.direction.z, new THREE.Vector3()); return w;
  }
  opSchild(x, y, camera) {
    camera.updateMatrixWorld(); straal.origin.setFromMatrixPosition(camera.matrixWorld); straal.direction.set(x, y, 0.5).unproject(camera).sub(straal.origin).normalize();
    straal.applyMatrix4(terugM.copy(this.botten.plaat.matrixWorld).invert());
    const t = (0.52 - straal.origin.z) / straal.direction.z; if (t < 0) return false;
    straal.at(t, v1);
    return Math.abs(v1.x) < 2.15 && v1.y > -1.35 && v1.y < 2.35;
  }
  tik(x, y, camera) {
    this.wijs(x, y, camera);
    if (this.zwerm?.tik(x, y, camera)) return;
    const i = this.opScherm(x, y, camera), r = this.raak;
    if (i >= 0 || (Math.abs(r.x) <= 5.2 && r.y >= -0.4 && r.y <= 7.2)) {
      this.kop.yaw.v += klem(r.x, -4, 4) * -9; this.kop.pitch.v += klem(3 - r.y, -3, 3) * 6; this.kop.roll.v += klem(r.x, -4, 4) * 4; this.spanning = 1;
      this.tikken = this.tikken.filter(t => this.t - t < 2.6); this.tikken.push(this.t);
      if (i >= 0) this.ogen.oog[i].knijp = 0.75;
      if (this.tikken.length > 3) { this.tikken = []; this.mood('storing', 2.6); } else if (i >= 0) this.mood('verrast', 1.5); else this.mood('blij', 2.2);
      return;
    }
    // Tik op het MNRV-borstschild: klapt de borsthangar open of roept het vliegende 3e broertje terug!
    if (this.opSchild(x, y, camera) && this.maat.wissel()) { this.mood('blij', 2.2); return; }
    // Tik op de gloeiende maag-kern: kietelt!
    const kn = this.kern, mid = kn.rij[13].c, st = straal;
    st.origin.setFromMatrixPosition(camera.matrixWorld); st.direction.set(x, y, 0.5).unproject(camera).sub(st.origin).normalize();
    const q = st.at(((mid.z + 1) - st.origin.z) / st.direction.z, new THREE.Vector3());
    if (Math.abs(q.x - mid.x) < 2.5 && Math.abs(q.y - mid.y) < 1.45) { kn.prik(q); this.lijf.roll.v += 9 * Math.sign(q.x - mid.x || 1); this.kop.pitch.v += 20; return this.mood('blij', 2.2); }
    for (const n of ['L', 'R']) { v1.setFromMatrixPosition(this.botten[`v${n}20`].matrixWorld).project(camera); if (Math.hypot((v1.x - x) * camera.aspect, v1.y - y) < Math.max(0.12, this.vinger)) return this.doe('zwaaien', 3); }
    // Tik op de vrije vloer: de grote robot loopt er brutaal naartoe!
    const autoBox = this.voertuigen?.raak(st) || this.omgeving?.raak(st);
    if (autoBox && this.voertuigen?.tikBox(autoBox)) return;
    if (!this.bezigMetKlim() && st.direction.y < -0.02) {
      const tf = (VLOER - st.origin.y) / st.direction.y;
      if (tf > 0) {
        st.at(tf, v1);
        if (Math.abs(v1.x) < 15 && v1.z > -5 && v1.z < 9) {
          this.gaNaar(v1.x, v1.z, Math.atan2(this.oog.x - v1.x, this.oog.z - v1.z) * 0.42);
          this.mood('nieuwsgierig', 2.4);
        }
      }
    }
  }
  /* ---------- per beeld ---------- */
  stap(dt) {
    if (!this.aan) return; this.t += dt; this.stil += dt; this.regie.stap(dt); this.stilK += ((this.maat.doen?.naam === 'klus' && this.maat.doen.stap !== 'heen' ? 1 : 0) - this.stilK) * (1 - Math.exp(-dt * 3));
    if (this.t > this.tot) this.mood('rustig');
    if (this.naam === 'rustig' && this.stil > 70) { this.zelfMoe = true; this.mood('moe'); }
    this.volume += ((this.t < (this.stemTot ?? 0) ? this.stem : 0) - this.volume) * (1 - Math.exp(-dt * 22)); this.spanning *= Math.exp(-dt * 0.9);
    this.blik(dt);
    const s = STEMMING[this.naam], k = this.kop, l = this.lijf, L = GRENS.lijf, H = GRENS.hals, leven = (this.kalm ? 0.15 : 1) * (1 - 0.8 * this.stilK), t = this.t;
    const gb = GEBAAR[this.gebaar.naam], gk = gb.kop ?? [0, 0, 0];
    this.beweegLijf(dt);
    this.hurkT = Math.max(0, this.hurkT - dt);
    const wilHurk = (this.hurkT > 0 && !this.stapBezig ? 0.85 : 0) + (gb.buig ? 0.65 : 0);
    this.hurk += (wilHurk - this.hurk) * (1 - Math.exp(-dt * 3.8));
    v1.copy(this.punt).sub(v2.setFromMatrixPosition(this.botten.hoofd.matrixWorld)); v1.y -= 2.2;
    const wy = klem(Math.atan2(v1.x, Math.max(1.2, v1.z)) / G - this.yaw / G, -75, 75), wp = -Math.atan2(v1.y, Math.hypot(v1.x, Math.max(1.2, v1.z))) / G;
    const f = 1 - Math.exp(-dt * 7), g = 1 - Math.exp(-dt * 2.2);
    this.wil.yaw += (wy - this.wil.yaw) * f; this.wil.pitch += (wp - this.wil.pitch) * f; this.wil.by += (wy - this.wil.by) * g;
    if ((this.wissel -= dt) < 0) { this.gewicht = -this.gewicht; this.wissel = 8 + this.kans() * 9; }
    this.adem = Math.sin(t * 1.35 + Math.sin(t * 0.31) * 0.5) * (this.kalm ? 0.4 : 1);
    veer(l.yaw, klem(this.wil.by * 0.28 + this.loopZwaai * 3.8, -L.yaw, L.yaw), VEER.lijf, dt);
    veer(l.roll, klem(this.gewicht * 1.6 * leven + Math.sin(t * 0.65) * 0.65 * leven - this.loopZwaai * 3.4, -L.roll, L.roll), VEER.lijf, dt);
    veer(l.pitch, klem(1.1 * leven * Math.sin(t * 0.52 + 1) + this.wil.pitch * 0.08 + Math.abs(this.loopZwaai) * 1.5 + (gb.buig ? 11 : 0) + this.hurk * 4.5, -L.pitch, L.pitch), VEER.lijf, dt);
    const zw = (a, b) => Math.sin(t * a + b) * leven, knik = this.volume * (Math.sin(t * 7.3) * 1.6 + 1.2), nee = this.schudt > 0 && this.schudt < 1.9 ? Math.sin(this.schudt * 8.6) * 9 : 0; this.schudt = Math.max(0, this.schudt - dt);
    veer(k.yaw, klem(this.wil.yaw * 0.78 - l.yaw.x + s.kop[0] + gk[0] + nee + zw(0.53, 0) * 0.8, -H.yaw, H.yaw), VEER.hoofd, dt);
    veer(k.pitch, klem(this.wil.pitch * 0.72 + s.kop[1] + gk[1] + zw(0.71, 2) * 0.6 + this.adem * 0.25 + knik, -H.pitch, H.pitch), VEER.hoofd, dt);
    veer(k.roll, klem(this.wil.yaw * -0.05 + s.kop[2] * (this.kant ?? 1) + gk[2] - l.roll.x * 0.7 + zw(0.39, 4) * 0.7, -H.roll, H.roll), VEER.hoofd, dt);
    this.grens(k);
    houding(this.botten, { yaw: l.yaw.x, pitch: l.pitch.x, roll: l.roll.x }, { yaw: k.yaw.x, pitch: k.pitch.x, roll: k.roll.x });
    const h = this.heup, bo = this.botten, midX = (this.been[0].voet.x + this.been[1].voet.x) * 0.5, midZ = (this.been[0].voet.z + this.been[1].voet.z) * 0.5 - (this.been[0].rust.z + this.been[1].rust.z) * 0.5;
    const steun = this.stapBezig ? (this.stapBezig.i ? -0.72 : 0.72) : this.gewicht * 0.42 * leven;
    veer(h.x, midX + steun, VEER.heup, dt); veer(h.z, midZ, VEER.heup, dt);
    veer(h.y, -0.14 - Math.abs(steun) * 0.12 - Math.abs(this.loopZwaai) * 0.24 - this.hurk * 1.15 + this.adem * 0.04, VEER.heup, dt);
    veer(h.yaw, this.yaw, VEER.heup, dt);
    bo.heup.position.set(h.rust.x + h.x.x, h.rust.y + h.y.x, h.rust.z + h.z.x); bo.heup.rotation.set(0, h.yaw.x + l.yaw.x * 0.14 * G, -(h.x.x - midX) * 0.055);
    veer(this.hef, (gb.hef ?? 0) + this.adem * 0.06, VEER.arm, dt); ['L', 'R'].forEach((n, i) => bo['schouder' + n].position.copy(this.schrust[i]).y += this.hef.x * 0.13);
    beweegMechaniek(this.mech, bo, this, dt);
    this.armen(dt); bo.heup.updateMatrixWorld(true);
    for (const q of this.been) { q.stap(); q.b[0].updateMatrixWorld(true); }
    richtZuigers(bo, this.zuigers); this.omgeving.stap(dt); this.voertuigen.stap(dt); this.draadje.stap(dt); this.broertje.stap(dt); this.maat.stap(dt); this.zwerm.stap(dt); this.maat.garage.lampen(LAMP); this.maat.klus.lampen(LAMP); this.kabel.stap(dt); this.kern.stap(dt, this); this.ogen.stap(dt, this, bo.hoofd);
  }
  armen(dt) {
    const g = this.gebaar; if (this.t > g.tot) this.doe(g.daarna, 3); const gb = GEBAAR[this.gebaar.naam], t = this.t - this.gebaar.t0, leven = this.kalm ? 0.2 : 1;
    for (const [n, s] of [['L', -1], ['R', 1]]) {
      const a = this.arm[n], d = gb[n]; let vorm = VINGERS.los;
      if (!d) {
        const f = s * 1.1, ls = this.loopZwaai * s * 0.28; a.doel.set([(0.05 * Math.sin(this.t * 0.95 + f) + this.lijf.yaw.x * s * -0.004) * leven + ls, 0.03 * leven * Math.sin(this.t * 0.65 + f) + Math.abs(this.loopZwaai) * 0.06, 0, 0.08 + this.til[n] + Math.max(0, ls * 0.95) + 0.05 * leven * Math.sin(this.t * 0.75 + f), 0.05 * leven * Math.sin(this.t * 0.5 + f), 0.04 * leven * Math.sin(this.t * 0.9), 0]);
        // Levendige subtiele vingergolf in rust zodat de handen nooit stijf hangen
        vorm = { b: VINGERS.los.b.map((v, idx) => klem(v + 0.055 * leven * Math.sin(this.t * 1.45 + idx * 0.65 + s), 0.04, 0.85)), spreid: 0.32 + 0.08 * Math.sin(this.t * 0.8 + s) };
      } else {
        const sp = a.r.S, v = q => v2.set(q[0] * s, q[1], q[2]).clone().normalize(), w = new THREE.Vector3(); let f, kantel = 0;
        if (d.naar) { w.copy(this.punt); bo_(this.botten['schouder' + n], w, sp); f = w.clone().normalize(); f.z = Math.max(f.z, 0.25); f.normalize(); w.copy(f).multiplyScalar(d.naar * (a.r.S.distanceTo(a.r.E) + a.r.E.distanceTo(a.r.P))); }
        else { w.copy(W(561 + s * d.pols[0] * (1 - (d.pols[0] > 900 ? 0.2 : d.pols[0] > 800 ? 0.12 : 0) * this.ruimte.smal), d.pols[1], d.pols[2] + (d.pols[0] > 900 ? 130 * this.ruimte.smal : 0))).sub(sp); f = v(d.vingers); }
        for (const [as, m, sn, fa] of d.beweeg ?? []) { const q = Math.sin(t * sn + fa) * Math.min(1, t * 1.5) * leven; if (as === 'kantel') kantel += q * m * (1 - 0.35 * this.ruimte.smal); else w[as] += q * m / 100 * (as === 'x' ? s : 1); }
        { const Q = this.ruimte, top = s * (w.x + sp.x + f.x * 4.3), dwars = Math.abs(f.y * v(d.palm).z - f.z * v(d.palm).y), over = top - Q.rand(s, w.z + sp.z + f.z * 4.3, 0.5 + 0.5 * Q.smal + 1.5 * dwars); if (over > 0) w.x -= s * over; }
        const el = v([d.elleboog[0] * (1 - 0.75 * this.ruimte.smal), d.elleboog[1], d.elleboog[2]]);
        const y = f.clone().negate(), z = v(d.palm).negate(); if (kantel) y.applyAxisAngle(z, kantel * s); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new THREE.Vector3().crossVectors(y, z);
        const H = new THREE.Quaternion().setFromRotationMatrix(terugM.makeBasis(x, y, z)); if (a.nieuw) { a.zoek(w, H, el); a.nieuw = false; } else a.los(w, H, el, 4); vorm = VINGERS[d.vorm];
      }
      if (n === 'R' && ['knopreik', 'knopvast', 'knopdruk'].includes(this.gebaar.naam)) {
        a.doel.set([1.27, -0.17, -1.30, 1.29, 0.73, -0.34, 0.29]);
      }
      a.stap(dt, VEER.arm, vorm, VEER.vinger);
    }
  }
  grens(k) {
    const H = GRENS.hals; for (const n in H) { const m = H[n]; if (Math.abs(k[n].x) > m) { k[n].x = Math.sign(k[n].x) * m; k[n].v = 0; } }
    const q = Math.hypot(Math.max(0, k.pitch.x) / H.pitch, k.roll.x / H.roll); if (q > 1) { k.pitch.x > 0 && (k.pitch.x /= q); k.roll.x /= q; }
  }
  blik(dt) {
    const d = this.dwaal;
    
    const am = this.maat.aandacht(v2), da = am ? null : this.draadje.aandacht(v2), ba = am || da ? null : this.broertje.aandacht(this._bv ??= new THREE.Vector3());
    if (this.vast?.maat) this.punt.copy(this.maat.p); else if (this.vast?.draadje) this.draadje.hoofd(this.punt); else if (this.vast?.broertje) this.broertje.hoofd(this.punt);
    else if (this.vast) this.punt.copy(this.vast.keten.p[this.vast.i]).z += 1.2;
    else if (am && (this.maat.fase !== 'vrij' || this.stil > 1.4 || this.stilK > 0.3)) { this.punt.lerp(am, 1 - Math.exp(-dt * 9)); if (this.maat.fase !== 'vrij') this.stil = Math.min(this.stil, 20); }
    else if (da && (this.stil > 1.4 || this.vast?.draadje)) { this.punt.lerp(da, 1 - Math.exp(-dt * 7)); this.stil = Math.min(this.stil, 40); }
    else if (ba && this.stil > 1.4) { this.punt.lerp(ba, 1 - Math.exp(-dt * 7)); this.stil = Math.min(this.stil, 40); }
    else if (this.volgt && this.stil < 5) this.punt.copy(this.volgt);
    else if ((d.over -= dt) < 0) {
      const r = this.kans; d.over = 1.1 + r() * (this.naam === 'moe' ? 6 : 3.4);
      if (r() < 0.45) this.punt.copy(this.oog); else this.punt.set((r() - 0.5) * 15, 6 + (r() - 0.45) * 8, 8 + r() * 5); this.kant = r() < 0.5 ? -1 : 1;
    }
  }
  teken(renderer) { this.kabel.schrijf(); this.kern.schrijf(this.oog, this); const gl = this.mat?.gloed; if (gl) gl.uniforms.uPuls.value = this.kern.hart.slag; this.maat.schrijf(); this.ogen.teken(renderer); }
}

export async function load(licht, opties) {
  const mat = maakMateriaal(maakTexturen()), delen = bouw(mat);
  if (licht) try {
    const s = await (await fetch(licht)).text(), d = Uint8Array.from(s, c => Math.round((c.charCodeAt(0) - 48) * 255 / 63));
    if (d.length === delen.meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0)) {
      let i = 0;
      for (const m of delen.meshes) { const a = m.geometry.attributes.merk; for (let j = 0; j < a.count; j++) a.setZ(j, d[i++] / 255); }
    } else console.warn('schaduw past niet bij de vorm');
  } catch (e) { console.warn(e); }
  const robot = new Robot(delen, opties); robot.ogen.koppel(mat.glas); robot.kern.eigen().catch(e => console.warn(e)); return robot;
}
