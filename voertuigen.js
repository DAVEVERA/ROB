// Realistische elektrische kindervoertuigen exact gebaseerd op de referentiefoto's:
// 1) Zwarte BMW X5 elektrische kinderauto (voor Draadje / garagebox 01)
// 2) Witte/zwarte BMW M-Sport elektrische Go-Kart met vlag (voor Broertje / garagebox 02)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { VLOER } from './kader.js';

const V3 = THREE.Vector3, H = Math.PI / 2;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- scherpe procedurele merk- & kentekentexturen ---------- */

function maakBmwLogoTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fillStyle = '#dce0e6'; g.fill();
  g.beginPath(); g.arc(64, 64, 53, 0, Math.PI * 2); g.fillStyle = '#0d0e10'; g.fill();
  g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.fillStyle = '#e2e6ec'; g.fill();
  const kw = (a0, a1, klr) => { g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 31, a0, a1); g.closePath(); g.fillStyle = klr; g.fill(); };
  kw(Math.PI, Math.PI * 1.5, '#0074cc');
  kw(Math.PI * 1.5, Math.PI * 2, '#f8fafc');
  kw(0, Math.PI * 0.5, '#0074cc');
  kw(Math.PI * 0.5, Math.PI, '#f8fafc');
  g.fillStyle = '#f2f4f7'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('B', 30, 34); g.fillText('M', 64, 18); g.fillText('W', 98, 34);
  return new THREE.CanvasTexture(c);
}

function maakKentekenTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#eef0f3'; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = '#181a1c'; g.lineWidth = 5; g.strokeRect(3, 3, 250, 58);
  g.fillStyle = '#003c96'; g.fillRect(5, 5, 34, 54);
  g.fillStyle = '#ffffff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('D', 22, 48);
  g.fillStyle = '#111316'; g.font = '900 34px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('BMW X5', 146, 34);
  return new THREE.CanvasTexture(c);
}

function maakMStreepTex(wit = true) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = wit ? '#f2f4f7' : '#181a1d'; g.fillRect(0, 0, 256, 128);
  const streep = (x, w, klr) => {
    g.fillStyle = klr;
    g.beginPath(); g.moveTo(x, 128); g.lineTo(x + w, 128); g.lineTo(x + w + 56, 0); g.lineTo(x + 56, 0); g.closePath(); g.fill();
  };
  streep(72, 26, '#009ada');
  streep(102, 26, '#00387b');
  streep(132, 26, '#dc1f26');
  return new THREE.CanvasTexture(c);
}

function maakVlagTex(logoTex) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 160);
  g.fillStyle = '#15171a';
  g.beginPath(); g.moveTo(0, 8); g.lineTo(248, 80); g.lineTo(0, 152); g.closePath(); g.fill();
  g.drawImage(logoTex.image, 36, 40, 80, 80);
  return new THREE.CanvasTexture(c);
}

function maakDashboardTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#151618'; g.fillRect(0, 0, 256, 96);
  for (const cx of [74, 182]) {
    g.beginPath(); g.arc(cx, 48, 34, 0, Math.PI * 2); g.fillStyle = '#08090a'; g.fill();
    g.strokeStyle = '#c2c6cc'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#e53828'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx, 48); g.lineTo(cx + 16, 28); g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

// Open-geboorde realistische velg + holle rubberen band (buitenzijde wijst altijd naar +x!)
function bouwWiel(R, breed, spaken, naafKleur, velgKleur, logoMat, mSchijf, slick = false) {
  const g = new THREE.Group();
  const mBand = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: slick ? 0.54 : 0.78, metalness: 0.08 });
  const mVelg = new THREE.MeshStandardMaterial({ color: velgKleur, roughness: 0.22, metalness: 0.88 });
  const mNaaf = new THREE.MeshStandardMaterial({ color: naafKleur, roughness: 0.28, metalness: 0.85 });
  const mBinnen = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.55, metalness: 0.62 });
  const velgR = R * 0.73;

  // Holle loopvlak-cilinder (openEnded = true zodat de velg nooit door een dichte schijf wordt afgedekt!)
  const loop = new THREE.Mesh(new THREE.CylinderGeometry(R, R, breed * 0.80, 32, 1, true), mBand);
  loop.rotation.z = H; loop.castShadow = true; loop.receiveShadow = true; g.add(loop);
  const wangR = (R + velgR) * 0.5, buisR = (R - velgR) * 0.52;
  for (const sx of [-1, 1]) {
    const wang = new THREE.Mesh(new THREE.TorusGeometry(wangR, buisR, 12, 32), mBand);
    wang.rotation.y = H; wang.position.x = sx * (breed * 0.5 - buisR * 0.85);
    wang.castShadow = true; wang.receiveShadow = true; g.add(wang);
  }
  if (!slick) {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const p = new THREE.Mesh(new RoundedBoxGeometry(breed * 0.72, 0.015, 0.05, 1, 0.004), mBand);
      p.position.set(0, Math.sin(a) * (R + 0.002), Math.cos(a) * (R + 0.002));
      p.rotation.x = -a; g.add(p);
    }
  }

  // Diepliggend velgbed + verzonken remschijf
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(velgR, velgR, breed * 0.76, 28, 1, true), mBinnen);
  bed.rotation.z = H; g.add(bed);
  const schijf = new THREE.Mesh(new THREE.CylinderGeometry(velgR * 0.76, velgR * 0.76, breed * 0.14, 24), mSchijf);
  schijf.rotation.z = H; schijf.position.x = -breed * 0.08; g.add(schijf);
  const achter = new THREE.Mesh(new THREE.CircleGeometry(velgR * 0.96, 24), mBinnen);
  achter.rotation.y = -H; achter.position.x = -breed * 0.36; g.add(achter);

  // Gepolijste buitenste velgrand op +x
  const ring = new THREE.Mesh(new THREE.TorusGeometry(velgR, R * 0.055, 10, 32), mVelg);
  ring.rotation.y = H; ring.position.x = breed * 0.41; g.add(ring);

  // Scherpe Y-spaken (dubbele spaken voor echte BMW X5 / M-Sport lichtmetalen look!)
  for (let i = 0; i < spaken; i++) {
    const a = (i / spaken) * Math.PI * 2;
    for (const d of [-0.16, 0.16]) {
      const sp = new THREE.Mesh(new RoundedBoxGeometry(0.055, velgR * 0.90, 0.042, 1, 0.01), mVelg);
      const midA = a + d * 0.55;
      sp.position.set(breed * 0.35, Math.sin(midA) * velgR * 0.48, Math.cos(midA) * velgR * 0.48);
      sp.rotation.x = H - (a + d * 0.85); g.add(sp);
    }
  }

  // Centrale naafdop + BMW-logo of koperen center-lock race-moer
  const dop = new THREE.Mesh(new THREE.CylinderGeometry(velgR * 0.27, velgR * 0.31, 0.09, 20), mNaaf);
  dop.rotation.z = H; dop.position.x = breed * 0.38; g.add(dop);
  if (logoMat) {
    const lg = new THREE.Mesh(new THREE.CircleGeometry(velgR * 0.21, 20), logoMat);
    lg.rotation.y = H; lg.position.x = breed * 0.43; g.add(lg);
  } else {
    const moer = new THREE.Mesh(new THREE.CylinderGeometry(velgR * 0.16, velgR * 0.19, 0.06, 6), mNaaf);
    moer.rotation.z = H; moer.position.x = breed * 0.44; g.add(moer);
  }
  return g;
}

/* ---------- 1. ELEKTRISCHE BMW X5 SUV (voor Draadje, exact naar afb. 1-6) ---------- */
export class BmwX5 {
  constructor(wortel, gedeeld) {
    this.naam = 'x5';
    this.groep = new THREE.Group(); this.groep.name = 'bmwX5';
    this.schaal = 1.16;
    this.groep.scale.setScalar(this.schaal);
    wortel.add(this.groep);
    this.p = new V3(10.6, 0, -12.2); this.psi = 0; this.v = 0; this.stuur = 0;
    this.wielHoek = 0; this.deurOpen = 0; this.deurWil = 0; this.lichtAan = 0;

    const mLak = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.12, metalness: 0.78 });
    const mMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.68, metalness: 0.22 });
    const mChroom = new THREE.MeshStandardMaterial({ color: 0xecf0f5, roughness: 0.14, metalness: 0.96 });
    const mZilver = new THREE.MeshStandardMaterial({ color: 0xc2c7cf, roughness: 0.28, metalness: 0.86 });
    const mLeer = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.56, metalness: 0.12 });
    const mGlas = new THREE.MeshStandardMaterial({ color: 0x9cb4c4, roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.32, depthWrite: false });
    const mLampGlas = new THREE.MeshStandardMaterial({ color: 0xdcecff, roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.22, depthWrite: false });
    const mRefl = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.2, metalness: 0.92 });
    const mSchijf = new THREE.MeshStandardMaterial({ color: 0x454950, roughness: 0.36, metalness: 0.82 });
    const mLed = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff0ff, emissiveIntensity: 0.9, roughness: 0.1 });
    const mAchter = new THREE.MeshStandardMaterial({ color: 0x9e1216, emissive: 0xcc1418, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.3 });
    this.mLed = mLed; this.mAchter = mAchter;

    const body = new THREE.Group(); this.body = body;
    this.groep.add(body);
    const zetB = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      m.castShadow = cast; m.receiveShadow = true; body.add(m); return m;
    };

    // Onderchassis + vloerplaat + zij-dorpels met zilveren X5-strip
    zetB(new RoundedBoxGeometry(2.14, 0.24, 4.18, 2, 0.06), mMat, 0, 0.34, 0);
    for (const s of [-1, 1]) {
      zetB(new RoundedBoxGeometry(0.18, 0.24, 1.85, 2, 0.05), mMat, s * 1.12, 0.44, 0.0);
      zetB(new RoundedBoxGeometry(0.05, 0.065, 1.52, 1, 0.015), mChroom, s * 1.22, 0.42, 0.02);
    }

    // Neus, motorkap met power-domes en voorbumperschort (z > 0 is voorkant!)
    zetB(new RoundedBoxGeometry(2.34, 0.76, 1.62, 3, 0.18), mLak, 0, 0.90, 1.32);
    zetB(new RoundedBoxGeometry(2.04, 0.18, 1.46, 3, 0.08), mLak, 0, 1.25, 1.24, 0.13);
    for (const s of [-1, 1]) zetB(new RoundedBoxGeometry(0.12, 0.06, 1.24, 2, 0.025), mLak, s * 0.46, 1.33, 1.20, 0.13, s * -0.14);
    zetB(new RoundedBoxGeometry(2.26, 0.38, 0.36, 3, 0.1), mLak, 0, 0.56, 2.02);
    zetB(new RoundedBoxGeometry(1.48, 0.09, 0.22, 2, 0.03), mZilver, 0, 0.35, 2.08);
    zetB(new RoundedBoxGeometry(1.16, 0.24, 0.08, 1, 0.02), mMat, 0, 0.52, 2.18);
    for (const s of [-1, 1]) {
      zetB(new RoundedBoxGeometry(0.46, 0.20, 0.12, 2, 0.04), mMat, s * 0.84, 0.52, 2.13, 0, s * 0.2);
      zetB(new RoundedBoxGeometry(0.42, 0.035, 0.04, 1, 0.01), mChroom, s * 0.84, 0.54, 2.19, 0, s * 0.2);
      zetB(new THREE.TorusGeometry(0.088, 0.016, 8, 20), mChroom, s * 0.68, 0.73, 2.18);
      zetB(new THREE.CircleGeometry(0.078, 16), mLed, s * 0.68, 0.73, 2.182, 0, 0, 0, false);
    }

    // ICONISCHE DUBBELE BMW-NIERENGRILLE (chroom lijst + 7 verticale spijlen per nier!)
    for (const s of [-1, 1]) {
      const gx = s * 0.34, gy = 0.99, gz = 2.13;
      zetB(new RoundedBoxGeometry(0.58, 0.36, 0.09, 2, 0.09), mChroom, gx, gy, gz, -0.08, s * 0.08);
      zetB(new RoundedBoxGeometry(0.49, 0.27, 0.10, 2, 0.06), mMat, gx, gy, gz + 0.01, -0.08, s * 0.08);
      for (let i = -3; i <= 3; i++) {
        zetB(new RoundedBoxGeometry(0.024, 0.25, 0.05, 1, 0.008), mChroom, gx + i * 0.064, gy, gz + 0.045, -0.08, s * 0.08);
      }
    }
    // BMW-embleem trots boven de nieren + kentekenplaat 'D BMW X5'
    const logoOnder = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.122, 0.022, 24), mChroom);
    logoOnder.position.set(0, 1.255, 2.04); logoOnder.rotation.x = 0.42; body.add(logoOnder);
    const logoVoor = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), gedeeld.logoMat);
    logoVoor.position.set(0, 1.268, 2.046); logoVoor.rotation.x = -1.15; body.add(logoVoor);
    const plaatVoor = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.19), gedeeld.kentekenMat);
    plaatVoor.position.set(0, 0.52, 2.225); body.add(plaatVoor);

    // KRISTALHELDERE KOPLAMPEN: donkere reflectorbehuizing + 2 scherpe LED Angel-Eye halo's + helder glas!
    for (const s of [-1, 1]) {
      const lx = s * 0.90, ly = 1.01, lz = 2.02, ry = s * 0.26;
      zetB(new RoundedBoxGeometry(0.54, 0.24, 0.14, 2, 0.05), mRefl, lx, ly, lz - 0.05, 0, ry, 0, false);
      for (const ox of [-0.12, 0.12]) {
        const px = lx + ox * Math.cos(ry), pz = lz + 0.085 - ox * Math.sin(ry);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 10, 24), mLed);
        halo.position.set(px, ly, pz); halo.rotation.y = ry; body.add(halo);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), mChroom);
        lens.position.set(px, ly, pz - 0.015); body.add(lens);
      }
      const glas = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.27, 0.24, 2, 0.09), mLampGlas);
      glas.position.set(lx, ly, lz + 0.02); glas.rotation.y = ry; body.add(glas);
    }

    // Wielkasten + achtersectie / kofferbak + rode LED achterlichten
    for (const sz of [1.32, -1.28]) for (const sx of [-1, 1]) {
      const boog = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.12, 10, 20, Math.PI), mLak);
      boog.position.set(sx * 1.15, 0.58, sz); boog.rotation.y = H; body.add(boog);
    }
    zetB(new RoundedBoxGeometry(2.32, 0.96, 1.28, 3, 0.18), mLak, 0, 1.02, -1.48);
    zetB(new RoundedBoxGeometry(2.14, 0.34, 0.24, 2, 0.08), mLak, 0, 0.56, -2.06);
    zetB(new RoundedBoxGeometry(1.42, 0.11, 0.18, 2, 0.03), mZilver, 0, 0.38, -2.12);
    for (const s of [-1, 1]) {
      zetB(new RoundedBoxGeometry(0.56, 0.28, 0.14, 2, 0.06), mAchter, s * 0.86, 1.14, -2.10, 0, s * -0.18);
      zetB(new RoundedBoxGeometry(0.16, 0.82, 0.72, 2, 0.06), mLak, s * 1.08, 1.66, -1.52, -0.26);
      zetB(new RoundedBoxGeometry(0.14, 0.14, 2.38, 2, 0.05), mLak, s * 1.06, 2.02, -0.58);
      zetB(new RoundedBoxGeometry(0.05, 0.06, 0.22, 1, 0.015), mChroom, s * 1.19, 1.08, 0.88);
    }
    const plaatAchter = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.17), gedeeld.kentekenMat);
    plaatAchter.position.set(0, 0.98, -2.14); plaatAchter.rotation.y = Math.PI; body.add(plaatAchter);

    // VOORRUIT + DASHBOARD + 3-SPAAKS STUUR + LEDEREN ZETEL
    zetB(new RoundedBoxGeometry(2.16, 0.11, 0.12, 2, 0.04), mLak, 0, 1.98, 0.56);
    for (const s of [-1, 1]) zetB(new RoundedBoxGeometry(0.11, 0.88, 0.12, 2, 0.04), mLak, s * 1.04, 1.62, 0.74, -0.46);
    zetB(new THREE.PlaneGeometry(2.02, 0.78), mGlas, 0, 1.62, 0.75, -0.46, 0, 0, false);
    zetB(new RoundedBoxGeometry(2.04, 0.42, 0.54, 2, 0.08), mMat, 0, 1.14, 0.68);
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.28), gedeeld.dashMat);
    dash.position.set(0, 1.24, 0.40); dash.rotation.y = Math.PI; body.add(dash);

    this.stuurWiel = new THREE.Group();
    this.stuurWiel.position.set(0, 1.36, 0.34); this.stuurWiel.rotation.x = 0.42;
    this.stuurWiel.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 10, 24), mLeer));
    const naaf = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.08, 16), mMat); naaf.rotation.x = H; this.stuurWiel.add(naaf);
    for (const a of [0, 2.2, -2.2]) {
      const sp = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.28, 0.04, 1, 0.01), mZilver);
      sp.position.set(Math.sin(a) * 0.15, -Math.cos(a) * 0.15, 0); sp.rotation.z = a; this.stuurWiel.add(sp);
    }
    const stLogo = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), gedeeld.logoMat);
    stLogo.position.set(0, 0, -0.044); stLogo.rotation.y = Math.PI; this.stuurWiel.add(stLogo);
    this.stuurL = new THREE.Group(); this.stuurL.position.set(-0.30, 0.06, 0); this.stuurWiel.add(this.stuurL);
    this.stuurR = new THREE.Group(); this.stuurR.position.set(0.30, 0.06, 0); this.stuurWiel.add(this.stuurR);
    body.add(this.stuurWiel);

    zetB(new RoundedBoxGeometry(1.16, 0.22, 0.92, 2, 0.08), mLeer, 0, 0.54, -0.44);
    zetB(new RoundedBoxGeometry(1.12, 1.02, 0.24, 2, 0.09), mLeer, 0, 1.12, -0.86, -0.14);
    zetB(new RoundedBoxGeometry(0.64, 0.42, 0.22, 2, 0.10), mLeer, 0, 1.76, -0.96, -0.08);
    for (const s of [-1, 1]) zetB(new RoundedBoxGeometry(0.18, 0.86, 0.28, 2, 0.07), mLeer, s * 0.56, 1.04, -0.78, -0.14);

    // OPENGAANDE ZIJDEUREN met zijspiegels & raamkaders
    this.deuren = [-1, 1].map(s => {
      const scharnier = new THREE.Group();
      scharnier.position.set(s * 1.12, 0.88, 0.62);
      const paneel = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.72, 1.34, 2, 0.06), mLak);
      paneel.position.set(0, 0, -0.66); paneel.castShadow = true; paneel.receiveShadow = true; scharnier.add(paneel);
      const lijstB = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.09, 1.24, 1, 0.03), mLak);
      lijstB.position.set(0, 0.94, -0.68); scharnier.add(lijstB);
      const stijlM = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.62, 0.09, 1, 0.02), mLak);
      stijlM.position.set(0, 0.62, -0.68); scharnier.add(stijlM);
      const ruit = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.56), mGlas);
      ruit.rotation.y = s * H; ruit.position.set(s * 0.02, 0.62, -0.68); scharnier.add(ruit);
      const spg = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.20, 0.22, 2, 0.07), mLak);
      spg.position.set(s * 0.22, 0.44, -0.14); scharnier.add(spg);
      const klink = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.06, 0.22, 1, 0.02), mZilver);
      klink.position.set(s * 0.10, 0.22, -1.02); scharnier.add(klink);
      body.add(scharnier);
      return { g: scharnier, s };
    });

    // 4 GROTE MULTI-SPAKE BMW LICHTMETALEN WIELEN (open velg, spaken wijzen altijd naar BUITEN!)
    this.wielen = []; this.stuurPivot = [];
    for (const [iz, wz] of [[0, 1.32], [1, -1.28]]) {
      for (const s of [-1, 1]) {
        const piv = new THREE.Group();
        piv.position.set(s * 1.16, 0.56, wz);
        const w = bouwWiel(0.56, 0.36, 5, 0x1a1c20, 0xd8dce3, gedeeld.logoMat, mSchijf, false);
        if (s < 0) w.rotation.y = Math.PI;
        piv.add(w);
        this.groep.add(piv);
        this.wielen.push({ w, s });
        if (iz === 0) this.stuurPivot.push(piv);
      }
    }

    this.koplicht = new THREE.PointLight(0xeef6ff, 0, 14, 1.6);
    this.koplicht.position.set(0, 1.0, 2.8);
    this.groep.add(this.koplicht);

    this.zitPlek = new THREE.Group();
    this.zitPlek.position.set(0, 0.60, -0.46);
    this.groep.add(this.zitPlek);
  }

  werkBij(dt) {
    this.deurOpen += (this.deurWil - this.deurOpen) * (1 - Math.exp(-dt * 4.5));
    for (const { g, s } of this.deuren) g.rotation.y = -s * this.deurOpen * 0.92;
    this.wielHoek += (this.v * dt) / (0.56 * this.schaal);
    for (const { w, s } of this.wielen) w.rotation.x = s > 0 ? this.wielHoek : -this.wielHoek;
    for (const p of this.stuurPivot) p.rotation.y = this.stuur;
    this.stuurWiel.rotation.z = -this.stuur * 2.2;
    this.mLed.emissiveIntensity = 0.65 + this.lichtAan * 1.85;
    this.mAchter.emissiveIntensity = 0.35 + this.lichtAan * 1.25;
    this.koplicht.intensity = this.lichtAan * 14;
    this.body.rotation.z = kl(-this.stuur * this.v * 0.015, -0.07, 0.07);
    this.body.position.y = Math.sin(this.wielHoek * 2) * Math.min(0.018, Math.abs(this.v) * 0.004);
    this.groep.position.set(this.p.x, VLOER, this.p.z);
    this.groep.rotation.set(0, this.psi, 0);
    this.groep.updateMatrixWorld(true);
  }
}

/* ---------- 2. ELEKTRISCHE BMW M-SPORT GO-KART (voor Broertje, exact naar afb. 7-9) ---------- */
export class BmwKart {
  constructor(wortel, gedeeld) {
    this.naam = 'kart';
    this.groep = new THREE.Group(); this.groep.name = 'bmwKart';
    this.schaal = 1.12;
    this.groep.scale.setScalar(this.schaal);
    wortel.add(this.groep);
    this.p = new V3(16.0, 0, -12.0); this.psi = 0; this.v = 0; this.stuur = 0;
    this.wielHoek = 0; this.lichtAan = 0; this.t = 0;

    const mWit = new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.2, metalness: 0.12 });
    const mZwart = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.38, metalness: 0.38 });
    const mFrame = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.52, metalness: 0.68 });
    const mZilver = new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.22, metalness: 0.9 });
    const mRood = new THREE.MeshStandardMaterial({ color: 0xd91d24, roughness: 0.3, metalness: 0.28 });
    const mBlauwL = new THREE.MeshStandardMaterial({ color: 0x009ada, roughness: 0.3, metalness: 0.25 });
    const mBlauwD = new THREE.MeshStandardMaterial({ color: 0x00387b, roughness: 0.3, metalness: 0.25 });
    const mSchijf = new THREE.MeshStandardMaterial({ color: 0x62676f, roughness: 0.34, metalness: 0.86 });
    const mMStreep = new THREE.MeshStandardMaterial({ map: gedeeld.mStreepTex, roughness: 0.24, metalness: 0.16 });
    const mRemLicht = new THREE.MeshStandardMaterial({ color: 0xcc1418, emissive: 0xff1c22, emissiveIntensity: 0.8, roughness: 0.2 });
    this.mRemLicht = mRemLicht;

    const body = new THREE.Group(); this.body = body;
    this.groep.add(body);
    const zetK = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      m.castShadow = cast; m.receiveShadow = true; body.add(m); return m;
    };

    // Laag buizenframe + bodemplaat + aero-voorvleugel
    zetK(new RoundedBoxGeometry(1.18, 0.13, 2.75, 2, 0.04), mZwart, 0, 0.24, 0.05);
    for (const s of [-1, 1]) {
      zetK(new THREE.CylinderGeometry(0.05, 0.05, 2.45, 12), mFrame, s * 0.48, 0.29, 0.08, H);
      zetK(new THREE.CylinderGeometry(0.042, 0.042, 0.96, 10), mFrame, s * 0.32, 0.62, 0.72, -0.58);
    }
    zetK(new RoundedBoxGeometry(1.84, 0.10, 0.44, 2, 0.03), mZwart, 0, 0.20, 1.54);
    for (const s of [-1, 1]) zetK(new RoundedBoxGeometry(0.08, 0.24, 0.46, 1, 0.02), mZwart, s * 0.90, 0.29, 1.52);

    // DUBBELE HOEKIGE BMW-NIEREN AERO-INLATEN OP DE NEUS
    for (const s of [-1, 1]) {
      const nx = s * 0.39, ny = 0.40, nz = 1.48;
      zetK(new RoundedBoxGeometry(0.68, 0.25, 0.24, 2, 0.06), mZilver, nx, ny, nz, 0.16, s * -0.14, s * -0.08);
      zetK(new RoundedBoxGeometry(0.58, 0.17, 0.26, 2, 0.04), mZwart, nx, ny, nz + 0.01, 0.16, s * -0.14, s * -0.08);
      zetK(new RoundedBoxGeometry(0.46, 0.052, 0.12, 1, 0.015), mRood, nx, ny - 0.048, nz + 0.08, 0.16, s * -0.14, s * -0.08);
      zetK(new RoundedBoxGeometry(0.24, 0.042, 0.12, 1, 0.015), mBlauwL, nx - s * 0.12, ny + 0.04, nz + 0.07, 0.16, s * -0.14, s * -0.08);
    }

    // SLANKE AERODYNAMISCHE WITTE NEUSKAP (taps toelopend naar het stuur met BMW M-strepen & BMW-badge!)
    zetK(new RoundedBoxGeometry(0.52, 0.15, 0.72, 2, 0.05), mWit, 0, 0.56, 1.18, -0.52);
    zetK(new RoundedBoxGeometry(0.38, 0.14, 0.78, 2, 0.05), mMStreep, 0, 0.90, 0.76, -0.68);
    zetK(new RoundedBoxGeometry(0.18, 0.06, 1.05, 2, 0.02), mZwart, 0, 0.80, 0.92, -0.62);
    const neusLogo = new THREE.Mesh(new THREE.CircleGeometry(0.092, 20), gedeeld.logoMat);
    neusLogo.position.set(0, 0.58, 1.44); neusLogo.rotation.x = -0.78; body.add(neusLogo);
    for (const s of [-1, 1]) {
      zetK(new RoundedBoxGeometry(0.14, 0.26, 0.06, 2, 0.02), s > 0 ? mRood : mBlauwD, s * 0.35, 0.44, 0.96, -0.35);
    }

    // PLATTE F1/M-SPORT RACESTUUR MET RODE 12-UUR STREEP
    this.stuurWiel = new THREE.Group();
    this.stuurWiel.position.set(0, 1.22, 0.34); this.stuurWiel.rotation.x = 0.46;
    const krans = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.04, 10, 24), mZwart);
    krans.scale.set(1.16, 0.86, 1); this.stuurWiel.add(krans);
    const roodTop = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.085, 0.085, 1, 0.015), mRood);
    roodTop.position.set(0, 0.225, 0); this.stuurWiel.add(roodTop);
    this.stuurWiel.add(new THREE.Mesh(new RoundedBoxGeometry(0.30, 0.13, 0.075, 2, 0.03), mFrame));
    body.add(this.stuurWiel);

    // WITTE GEKUIPTE RACESTOEL MET HARNAS-OPENINGEN & M-STREEP ZIJ-PODS
    zetK(new RoundedBoxGeometry(1.10, 0.16, 0.94, 2, 0.06), mWit, 0, 0.38, -0.38);
    zetK(new RoundedBoxGeometry(1.06, 0.90, 0.18, 3, 0.08), mWit, 0, 0.82, -0.84, -0.26);
    for (const s of [-1, 1]) {
      zetK(new RoundedBoxGeometry(0.16, 0.70, 0.46, 2, 0.06), mWit, s * 0.55, 0.70, -0.60, -0.22);
      zetK(new RoundedBoxGeometry(0.24, 0.12, 0.08, 1, 0.02), mZwart, s * 0.24, 1.10, -0.82, -0.26);
      zetK(new RoundedBoxGeometry(0.34, 0.32, 1.08, 2, 0.07), mMStreep, s * 0.76, 0.46, -0.36);
      zetK(new RoundedBoxGeometry(0.38, 0.12, 1.14, 2, 0.04), mZwart, s * 0.76, 0.26, -0.36);
    }

    // ACHTERVLEUGEL / SPOILER MET M-STREEP ENDPLATES + DUBBELE UITLAAT + F1 REGENLICHT
    zetK(new RoundedBoxGeometry(1.22, 0.54, 0.68, 2, 0.09), mZwart, 0, 0.56, -1.24);
    zetK(new RoundedBoxGeometry(1.56, 0.065, 0.26, 2, 0.02), mZwart, 0, 1.22, -1.44, 0.18);
    for (const s of [-1, 1]) {
      zetK(new RoundedBoxGeometry(0.08, 0.42, 0.16, 1, 0.02), mZwart, s * 0.36, 1.00, -1.36, -0.2);
      zetK(new RoundedBoxGeometry(0.06, 0.38, 0.44, 1, 0.02), mZwart, s * 0.79, 1.16, -1.42);
      zetK(new RoundedBoxGeometry(0.075, 0.10, 0.34, 1, 0.01), mBlauwL, s * 0.79, 1.26, -1.42, 0.32);
      zetK(new RoundedBoxGeometry(0.075, 0.10, 0.34, 1, 0.01), mBlauwD, s * 0.79, 1.16, -1.42, 0.32);
      zetK(new RoundedBoxGeometry(0.075, 0.10, 0.34, 1, 0.01), mRood,   s * 0.79, 1.06, -1.42, 0.32);
      zetK(new THREE.CylinderGeometry(0.075, 0.08, 0.18, 14), mFrame, s * 0.11, 0.62, -1.58, H);
    }
    zetK(new RoundedBoxGeometry(0.11, 0.22, 0.06, 1, 0.015), mRemLicht, 0, 0.30, -1.58);

    // HOGE FLEXIBELE ZWEEP-VLAGGENMAST MET ZWARTE DRIEHOEKIGE BMW-VLAG
    this.vlagMast = new THREE.Group();
    this.vlagMast.position.set(0.46, 0.86, -1.34);
    const stok = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 2.35, 10), mFrame);
    stok.position.y = 1.17; this.vlagMast.add(stok);
    const bolTop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), mZwart);
    bolTop.position.y = 2.36; this.vlagMast.add(bolTop);
    const vlag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 0.62),
      new THREE.MeshStandardMaterial({ map: gedeeld.vlagTex, transparent: true, side: THREE.DoubleSide, roughness: 0.55 })
    );
    vlag.position.set(0.0, 2.02, -0.48); vlag.rotation.y = H;
    this.vlagMesh = vlag;
    this.vlagMast.add(vlag);
    body.add(this.vlagMast);

    // 4 GLADDE BREDE RACE-SLICKS MET GUNMETAL Y-SPAKEN & KOPEREN CENTER-LOCK NAAF!
    this.wielen = []; this.stuurPivot = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.94, 0.38, 1.06);
      const w = bouwWiel(0.38, 0.30, 5, 0xd47438, 0x9aa2ad, null, mSchijf, true);
      if (s < 0) w.rotation.y = Math.PI;
      piv.add(w); this.groep.add(piv); this.wielen.push({ w, s, R: 0.38 }); this.stuurPivot.push(piv);
    }
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 1.02, 0.48, -1.04);
      const w = bouwWiel(0.48, 0.42, 5, 0xd47438, 0x9aa2ad, null, mSchijf, true);
      if (s < 0) w.rotation.y = Math.PI;
      piv.add(w); this.groep.add(piv); this.wielen.push({ w, s, R: 0.48 });
    }

    this.zitPlek = new THREE.Group();
    this.zitPlek.position.set(0, 0.42, -0.44);
    this.groep.add(this.zitPlek);
  }

  werkBij(dt) {
    this.t += dt;
    for (const { w, s, R } of this.wielen) {
      w.rotation.x += (s > 0 ? 1 : -1) * (this.v * dt) / (R * this.schaal);
    }
    for (const p of this.stuurPivot) p.rotation.y = this.stuur;
    this.stuurWiel.rotation.z = -this.stuur * 1.8;
    this.mRemLicht.emissiveIntensity = 0.5 + this.lichtAan * 1.4;
    this.vlagMast.rotation.x = kl(-this.v * 0.045, -0.36, 0.18) + Math.sin(this.t * 4.2) * 0.03;
    this.vlagMast.rotation.z = kl(this.stuur * this.v * 0.04, -0.25, 0.25) + Math.cos(this.t * 3.1) * 0.03;
    this.vlagMesh.rotation.y = H + Math.sin(this.t * (5 + Math.abs(this.v) * 2.5)) * (0.12 + Math.min(0.28, Math.abs(this.v) * 0.04));
    this.body.rotation.z = kl(-this.stuur * this.v * 0.018, -0.08, 0.08);
    this.groep.position.set(this.p.x, VLOER, this.p.z);
    this.groep.rotation.set(0, this.psi, 0);
    this.groep.updateMatrixWorld(true);
  }
}

/* ---------- 3. GEZAMENLIJK VOERTUIGBEHEER (RIJDEN, PARKEREN IN BOX 01/02, KLIK-DISPATCH) ---------- */

const v1 = new V3();

export class Voertuigen {
  constructor(R) {
    this.R = R;
    const logoTex = maakBmwLogoTex();
    const gedeeld = {
      logoMat: new THREE.MeshBasicMaterial({ map: logoTex, transparent: true }),
      kentekenMat: new THREE.MeshBasicMaterial({ map: maakKentekenTex() }),
      dashMat: new THREE.MeshBasicMaterial({ map: maakDashboardTex() }),
      mStreepTex: maakMStreepTex(true),
      vlagTex: maakVlagTex(logoTex),
    };
    this.x5 = new BmwX5(R.wortel, gedeeld);
    this.kart = new BmwKart(R.wortel, gedeeld);
    // Start beide auto's mooi schuin geparkeerd voor garagebox 01 & 02 (deuren iets omhoog zodat 01 & 02 zichtbaar zijn!)
    const b1 = R.omgeving.box['01'], b2 = R.omgeving.box['02'];
    this.x5.p.set(b1.x - 0.5, 0, b1.zVoor + 3.1); this.x5.psi = -0.32;
    this.kart.p.set(b2.x - 0.3, 0, b2.zVoor + 2.8); this.kart.psi = -0.44;
    R.omgeving.zetDeur('01', 0.12); R.omgeving.zetDeur('02', 0.12);
    this.x5.werkBij(0.016); this.kart.werkBij(0.016);
    this.lijst = [
      { auto: this.x5, box: '01', eigenaar: 'draadje', bezet: false, doel: null, fase: 'buiten', t: 0 },
      { auto: this.kart, box: '02', eigenaar: 'broertje', bezet: false, doel: null, fase: 'buiten', t: 0 },
    ];
  }

  info(naam) { return this.lijst.find(x => x.auto.naam === naam || x.box === naam || x.eigenaar === naam); }

  tikBox(nr) {
    const it = this.info(nr); if (!it) return false;
    const br = this.R[it.eigenaar]; if (!br || br.hand) return false;
    if (br.doen.naam === 'rijAuto') {
      br.doen.terug = 1;
    } else {
      br.begin('rijAuto');
    }
    return true;
  }

  raak(straal) {
    for (const it of this.lijst) {
      const a = it.auto, d = new THREE.Box3(
        new V3(a.p.x - 1.8, VLOER, a.p.z - 2.6),
        new V3(a.p.x + 1.8, VLOER + 2.6, a.p.z + 2.6)
      );
      if (straal.intersectBox(d, v1)) return it.box;
    }
    return null;
  }

  rijNaar(auto, tx, tz, maxV, achteruit, dt) {
    const dx = tx - auto.p.x, dz = tz - auto.p.z, dist = Math.hypot(dx, dz);
    if (dist < 0.35) {
      auto.v *= Math.exp(-dt * 7);
      auto.stuur *= Math.exp(-dt * 6);
      return true;
    }
    const doelPsi = Math.atan2(dx, dz) + (achteruit ? Math.PI : 0);
    let err = ((doelPsi - auto.psi + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI;
    const wilStuur = kl((achteruit ? -err : err) * 1.45, -0.58, 0.58);
    auto.stuur += (wilStuur - auto.stuur) * (1 - Math.exp(-dt * 8));
    const richting = achteruit ? -1 : 1;
    const doelV = richting * maxV * kl(dist / 2.2, 0.35, 1) * Math.max(0.32, Math.cos(err));
    auto.v += (doelV - auto.v) * (1 - Math.exp(-dt * 4.2));
    for (const bn of this.R.been) {
      const rx = auto.p.x - bn.voet.x, rz = auto.p.z - bn.voet.z, l = Math.hypot(rx, rz);
      if (l < 3.4 && l > 0.01) { auto.p.x += rx / l * (3.4 - l) * dt * 4; auto.p.z += rz / l * (3.4 - l) * dt * 4; }
    }
    const ander = auto === this.x5 ? this.kart : this.x5;
    {
      const rx = auto.p.x - ander.p.x, rz = auto.p.z - ander.p.z, l = Math.hypot(rx, rz);
      if (l < 3.8 && l > 0.01) { auto.p.x += rx / l * (3.8 - l) * dt * 3; auto.p.z += rz / l * (3.8 - l) * dt * 3; }
    }
    const wielbasis = auto.naam === 'x5' ? 2.9 : 2.3;
    auto.psi += (auto.v / wielbasis) * Math.tan(auto.stuur) * dt;
    auto.p.x += Math.sin(auto.psi) * auto.v * dt;
    auto.p.z += Math.cos(auto.psi) * auto.v * dt;
    if (auto.p.z > -7.2) {
      auto.p.x = kl(auto.p.x, -16.5, 18.2);
      auto.p.z = kl(auto.p.z, -7.2, 8.2);
    }
    return false;
  }

  stap(dt) {
    const om = this.R.omgeving;
    for (const it of this.lijst) {
      const a = it.auto, b = om.box[it.box];
      if (!it.bezet) {
        a.v *= Math.exp(-dt * 6);
        a.stuur *= Math.exp(-dt * 4);
        a.lichtAan += (0 - a.lichtAan) * (1 - Math.exp(-dt * 3));
        if (a.deurWil !== undefined) a.deurWil = 0;
        const inBox = Math.abs(a.p.x - b.x) < 1.8 && a.p.z < b.zVoor - 1.5;
        if (inBox) om.zetDeur(it.box, 0);
      }
      a.werkBij(dt);
    }
  }
}
