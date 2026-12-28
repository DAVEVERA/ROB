// Fotorealistisch industrieel binnenterrein op basis van terrein.jpg met echte 3D-uitgesneden
// garageboxen 01 & 02, werkende UV-gematchte stalen roldeuren, 3D binnenruimtes en
// perspectief-geprojecteerde betonnen binnenplaatsvloer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { VLOER } from './kader.js';

const V3 = THREE.Vector3;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));

// Exacte UV-coördinaten uit terrein.jpg (1451 x 672, v = 1 - y/H):
const ASPECT = 1451 / 672;
const V_BASE = 1 - 0.742;      // 0.258: exacte stoeprand / vloer-overgang
const V_TOP  = 1 - 0.646;      // 0.354: exacte bovenrand roldeuren 01 & 02 (net onder de lampen)
const U1_L   = 0.725, U1_R = 0.774; // Garagebox 01 opening
const U2_L   = 0.806, U2_R = 0.855; // Garagebox 02 opening

// Wereldmaten op Z_VOOR = -8.6 (1:1 beeldverhouding van terrein.jpg, ruime doorrijhoogte voor BMW X5 & Go-Kart)
const Z_VOOR = -8.6;
const Z_DIEP = 7.8;
const W_WALL = 82.0;
const X_LEFT = -50.0;                 // x = -50 .. +32 -> box 01 op +11.46, box 02 op +18.10
const H_FULL = W_WALL / ASPECT;       // ~37.98 eenheden totaalbeeld
const H_WALL = H_FULL * (1 - V_BASE); // ~28.18 eenheden gevel + skyline + lucht boven VLOER

const uNaarX = u => X_LEFT + u * W_WALL;
const vNaarY = v => VLOER + ((v - V_BASE) / (1 - V_BASE)) * H_WALL;

// Hulpfunctie: bouw een vlak met exacte UV-uitsnede uit terrein.jpg
function maakPaneel(u0, u1, v0, v1, z, segX = 1, segY = 1) {
  const x0 = uNaarX(u0), x1 = uNaarX(u1);
  const y0 = vNaarY(v0), y1 = vNaarY(v1);
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, segX, segY);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const tu = uv.getX(i), tv = uv.getY(i);
    uv.setXY(i, u0 + tu * (u1 - u0), v0 + tv * (v1 - v0));
  }
  uv.needsUpdate = true;
  g.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5, z);
  return g;
}

export class Omgeving {
  constructor(wortel) {
    this.groep = new THREE.Group(); this.groep.name = 'omgeving';
    wortel.add(this.groep);
    this.t = 0;

    // Laad fotorealistisch hoofdkunstwerk terrein.jpg via Image + THREE.Texture (tree-shaken vendor bundle)
    const img = new Image();
    img.decoding = 'async';
    const tex = new THREE.Texture(img);
    img.onload = () => { tex.needsUpdate = true; };
    img.src = './terrein.jpg';
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this.tex = tex;

    // Exacte 3D-afmetingen van garagebox 01 (BMW X5 / Draadje) en 02 (BMW M Go-Kart / Broertje)
    const x1 = uNaarX((U1_L + U1_R) * 0.5), x2 = uNaarX((U2_L + U2_R) * 0.5);
    const b1W = uNaarX(U1_R) - uNaarX(U1_L), b2W = uNaarX(U2_R) - uNaarX(U2_L);
    const bH = vNaarY(V_TOP) - VLOER;

    this.box = {
      '01': { nr: '01', x: x1, u0: U1_L, u1: U1_R, zVoor: Z_VOOR, zBinnen: Z_VOOR - 3.6, zBuiten: Z_VOOR + 4.4, breed: b1W, hoog: bH, open: 0, wil: 0, deur: null, licht: null, doos: new THREE.Box3() },
      '02': { nr: '02', x: x2, u0: U2_L, u1: U2_R, zVoor: Z_VOOR, zBinnen: Z_VOOR - 3.4, zBuiten: Z_VOOR + 4.4, breed: b2W, hoog: bH, open: 0, wil: 0, deur: null, licht: null, doos: new THREE.Box3() },
    };

    /* ---- 1. FOTOREALISTISCHE ACHTERWAND MET ECHTE 3D-UITSNEDES VOOR BOX 01 & 02 ---- */
    const gevelMat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex } },
      transparent: true,
      depthWrite: true,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform sampler2D uTex; varying vec2 vUv;
        void main() {
          vec3 col = texture2D(uTex, vUv).rgb;
          // Naadloze atmosferische vervaging aan boven-, linker- en rechterrand in de diepte.js lucht
          float topFade = 1.0 - smoothstep(0.84, 0.995, vUv.y);
          float sideFade = smoothstep(0.0, 0.045, vUv.x) * (1.0 - smoothstep(0.955, 1.0, vUv.x));
          float a = topFade * sideFade;
          if (a < 0.005) discard;
          gl_FragColor = vec4(col, a);
        }
      `,
    });

    // 4 naadloze panelen rondom de twee fysieke garage-openingen 01 en 02
    const panelen = [
      maakPaneel(0.0, U1_L, V_BASE, 1.0, Z_VOOR),     // Links t/m pijler links van 01
      maakPaneel(U1_R, U2_L, V_BASE, V_TOP, Z_VOOR),  // Middenpijler tussen 01 en 02
      maakPaneel(U2_R, 1.0, V_BASE, 1.0, Z_VOOR),     // Rechts van 02 t/m buitentrap & fabriek
      maakPaneel(U1_L, U2_R, V_TOP, 1.0, Z_VOOR),     // Dakbalk, lampen & skyline boven 01 & 02
    ];
    for (const geo of panelen) {
      const m = new THREE.Mesh(geo, gevelMat);
      m.renderOrder = -2;
      this.groep.add(m);
    }

    // Subtiele 3D-diepte voor het betonnen garage-overstek zodat draaien met de camera echt 3D oogt
    const mBetonDiep = new THREE.MeshStandardMaterial({ color: 0x3a3935, roughness: 0.94, metalness: 0.05 });
    const mBinnen = new THREE.MeshStandardMaterial({ color: 0x151514, roughness: 0.96, metalness: 0.06 });
    const mMetaal = new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.56, metalness: 0.65 });

    /* ---- 2. ECHTE 3D VERZONKEN GARAGEBOXEN 01 & 02 + WERKENDE UV-GEMATCHTE ROLDEUREN ---- */
    const deurMat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform sampler2D uTex; varying vec2 vUv;
        void main() {
          vec3 col = texture2D(uTex, vUv).rgb;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    for (const nr of ['01', '02']) {
      const b = this.box[nr];
      const bxZ = Z_VOOR - Z_DIEP * 0.5;
      // Donkere 3D-binnenwanden, plafond, achterwand en vloer achter het gat in de gevel
      const zetIn = (w, h, d, mat, x, y, z) => {
        const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, 0.02), mat);
        m.position.set(x, VLOER + y, z);
        m.receiveShadow = true;
        this.groep.add(m); return m;
      };
      zetIn(b.breed + 0.5, 0.12, Z_DIEP, mBinnen, b.x, 0.04, bxZ);                   // binnenvloer
      zetIn(b.breed + 0.5, 0.25, Z_DIEP, mBinnen, b.x, b.hoog + 0.16, bxZ);          // plafond
      zetIn(b.breed + 0.5, b.hoog + 0.4, 0.3, mBinnen, b.x, b.hoog * 0.5, Z_VOOR - Z_DIEP); // achterwand
      for (const s of [-1, 1]) {
        zetIn(0.28, b.hoog + 0.3, Z_DIEP, mBetonDiep, b.x + s * (b.breed * 0.5 + 0.14), b.hoog * 0.5, bxZ);
      }

      // Warme garage-lamp die op de BMW X5 / Go-Kart schijnt zodra de roldeur opengaat!
      const pl = new THREE.PointLight(0xffebd0, 0, 16, 1.5);
      pl.position.set(b.x, VLOER + b.hoog - 0.35, Z_VOOR - 1.4);
      this.groep.add(pl);
      b.licht = pl;

      // Extra zachte buitenlamp exact onder de geschilderde lamp boven de deur
      const lampBuiten = new THREE.PointLight(0xfff0d4, 5.5, 11, 1.8);
      lampBuiten.position.set(b.x, VLOER + b.hoog + 0.35, Z_VOOR + 0.9);
      this.groep.add(lampBuiten);

      // Werkende 3D-roldeur met EXACT de pixel-uitsnede van deur 01 / 02 uit terrein.jpg!
      const deurG = new THREE.Group();
      deurG.position.set(b.x, VLOER + b.hoog, Z_VOOR - 0.18);
      const bladGeo = new THREE.PlaneGeometry(b.breed + 0.04, b.hoog, 1, 1);
      const buv = bladGeo.attributes.uv;
      for (let i = 0; i < buv.count; i++) {
        const tu = buv.getX(i), tv = buv.getY(i);
        buv.setXY(i, b.u0 + tu * (b.u1 - b.u0), V_BASE + tv * (V_TOP - V_BASE));
      }
      buv.needsUpdate = true;
      const blad = new THREE.Mesh(bladGeo, deurMat);
      blad.position.set(0, -b.hoog * 0.5, 0);
      deurG.add(blad);
      // Stalen onderrand van de roldeur
      const lat = new THREE.Mesh(new RoundedBoxGeometry(b.breed + 0.08, 0.14, 0.18, 1, 0.02), mMetaal);
      lat.position.set(0, -b.hoog + 0.06, 0.02);
      deurG.add(lat);
      this.groep.add(deurG);
      b.deur = deurG;

      // Klik-hitbox op de volledige garage-opening
      b.doos.set(
        new V3(b.x - b.breed * 0.5 - 0.3, VLOER, Z_VOOR - 0.8),
        new V3(b.x + b.breed * 0.5 + 0.3, VLOER + b.hoog + 1.0, Z_VOOR + 1.0)
      );
    }

    /* ---- 3. FOTOREALISTISCHE PERSPECTIEF-GEPROJECTEERDE BETONNEN BINNENPLAATS ---- */
    // Sluit pixel-exact aan op de stoeprand op Z_VOOR = -8.6 (v = V_BASE) en loopt door naar de voorgrond!
    const vloerW = W_WALL * 1.18, vloerD = 34.0;
    const vloerGeo = new THREE.PlaneGeometry(vloerW, vloerD, 1, 1);
    const vloerMat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uVBase: { value: V_BASE },
        uXLeft: { value: X_LEFT },
        uWWall: { value: W_WALL },
        uZVoor: { value: Z_VOOR },
      },
      transparent: true,
      depthWrite: true,
      vertexShader: `
        varying vec3 vW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uVBase, uXLeft, uWWall, uZVoor;
        varying vec3 vW;
        void main() {
          // Diepte t vanaf de gebouwen-stoeprand (z = -8.6 -> t = 0) naar de voorgrond (z = +11.5 -> t = 1)
          float dz = max(0.0, vW.z - uZVoor);
          // Perspectief-kromming zodat de voegen en stoeprand exact doorlopen vanuit terrein.jpg!
          float t = dz / (dz + 9.2);
          float uRaw = (vW.x - uXLeft) / uWWall;
          // Lichte perspectief-spreiding naar buiten bij de voorgrond
          float u = 0.5 + (uRaw - 0.5) / (1.0 + t * 0.14);
          float uClamp = clamp(u, 0.008, 0.992);
          float v = clamp(uVBase * (1.0 - t * 1.08), 0.008, uVBase - 0.001);
          vec3 col = texture2D(uTex, vec2(uClamp, v)).rgb;
          // Zachte vloeiende randvervaging heel ver buiten beeld (ultrabreed / inzoomen / mobiel)
          float fadeX = smoothstep(-0.08, 0.03, uRaw) * (1.0 - smoothstep(0.97, 1.08, uRaw));
          float fadeZ = 1.0 - smoothstep(14.0, 24.0, vW.z);
          float a = fadeX * fadeZ;
          if (a < 0.005) discard;
          gl_FragColor = vec4(col, a);
        }
      `,
    });
    const vloer = new THREE.Mesh(vloerGeo, vloerMat);
    vloer.rotation.x = -Math.PI / 2;
    vloer.position.set(X_LEFT + W_WALL * 0.5, VLOER + 0.001, Z_VOOR + vloerD * 0.5);
    vloer.renderOrder = -3;
    this.groep.add(vloer);
  }

  zetDeur(nr, open) {
    const b = this.box[nr];
    if (b) b.wil = kl(open, 0, 1);
  }

  raak(straal) {
    const p = new V3();
    for (const nr of ['01', '02']) {
      if (straal.intersectBox(this.box[nr].doos, p)) return nr;
    }
    return null;
  }

  stap(dt) {
    this.t += dt;
    for (const nr of ['01', '02']) {
      const b = this.box[nr];
      b.open += (b.wil - b.open) * (1 - Math.exp(-dt * 3.6));
      if (Math.abs(b.wil - b.open) < 0.002) b.open = b.wil;
      const schaalY = Math.max(0.06, 1 - b.open * 0.94);
      b.deur.scale.set(1, schaalY, 1);
      b.licht.intensity = 1.2 + b.open * 18;
    }
  }
}
