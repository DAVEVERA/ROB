// Precisie-anatomie voor de grote robot (toegevoegd ná schaduw.txt zodat vertex-telling exact blijft):
// - Volledig nieuw gebeeldhouwde 3-teen gelede robotvoeten met echte teen-scharnier (`teenPivot`)
// - Zwevend kniepantser, zijlagers en gevormde scheenplaten
// - Strakke taille- en buikbeugels rondom de lichtgevende kern
// - Onderarm-manchetten, polskragen en knokkelbeschermers op de handen
import * as THREE from 'three';
import { W, stuk, naar, zet, doos, draai, cil, buis, moer, plaat, rondVak, veelhoek, slang, Verzamel } from './vorm.js';
import { LIJF } from './figuur.js';
import { armRust } from './skelet.js';
import { beenRust } from './benen.js';

const H = Math.PI / 2, V3 = THREE.Vector3;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));

function pasAO(meshes, fn) {
  const p = new V3(), n = new V3();
  for (const m of meshes) {
    const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, merk = m.geometry.attributes.merk;
    if (!merk) continue;
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      if (nor) n.fromBufferAttribute(nor, i); else n.set(0, 1, 0);
      merk.setZ(i, kl(fn(p, n), 0.42, 1.0));
    }
    merk.needsUpdate = true;
  }
}

// Verberg oude ruwe voet-vertices in de SkinnedMesh op basis van botnaam (schaduw.txt blijft 100% heel)
function verbergBotten(meshes, namen) {
  const doel = new Set(namen);
  for (const m of meshes) {
    if (!m.isSkinnedMesh || !m.skeleton) continue;
    const idxSet = new Set();
    m.skeleton.bones.forEach((b, i) => { if (doel.has(b.name)) idxSet.add(i); });
    if (!idxSet.size) continue;
    const si = m.geometry.attributes.skinIndex, pos = m.geometry.attributes.position;
    if (!si) continue;
    let geraakt = false;
    for (let i = 0; i < si.count; i++) {
      if (idxSet.has(si.getX(i)) || idxSet.has(si.getY(i))) {
        pos.setXYZ(i, 0, -99, 0);
        geraakt = true;
      }
    }
    if (geraakt) pos.needsUpdate = true;
  }
}

// Bouwt één hoog-precisie gelede robotvoet in lokale ruimte van b.voetL/R (enkel = 0, vloer = -1.90)
function bouwVoet(bot, mat, s) {
  const S = 0.01, B = new THREE.Matrix4().makeScale(S, S, S), z = (...a) => zet(B, ...a);
  const uit = new THREE.Group(); uit.name = 'precisieVoet' + (s < 0 ? 'L' : 'R');
  uit.rotation.y = s * 6 * Math.PI / 180; // natuurlijke lichte uitwaartse stand (6°)

  // 1. Hoofdlichaam van de voet: enkel-gimbal, gebogen wreef, verende hiel
  const basis = new THREE.Group();
  const v = new Verzamel(basis, mat);
  const voeg = (g, soort, m, o) => { g.userData.maal = 1.25; v.voeg(g, soort, m, o); };
  const punt = (soort, m, x, y, q, sc = 0.85, as = 'z') => v.punt(soort, m, x, y, q, sc, as);

  // Enkel-gimbal & zijlagers rond (0, 0, 0)
  voeg(cil(44, 118, 34, 3), 'donker', z(0, 0, 0, 0, 0, H), { tint: 0.95 });
  voeg(cil(24, 168, 22, 2), 'chroom', z(0, 0, 0, 0, 0, H), { tint: 0.78 });
  for (const x of [-1, 1]) {
    voeg(draai([[0, 0], [54, 0], [56, 8], [52, 20], [42, 26], [0, 26]], 36, 2), 'staal', z(x * 58, 0, 0, 0, 0, -x * H), { tint: 0.96 });
    voeg(moer(18, 14), 'chroom', z(x * 84, 0, 0, 0, 0, H), { tint: 0.72 });
    // Schuine stabilisatie-armen van enkel naar wreef en hiel
    const zijProf = [[-132, -162], [-140, -118], [-76, -12], [-42, 34], [38, 34], [82, -18], [166, -110], [174, -148], [150, -168], [32, -158], [-38, -152]];
    voeg(plaat(veelhoek(zijProf.reverse(), 10), 18, 4, [
      rondVak(62, 28, 12, 18, -104, THREE.Path),
      rondVak(44, 24, 10, -76, -108, THREE.Path),
    ]), 'staal', z(x > 0 ? 74 : -56, 0, 0, 0, H, 0).multiply(new THREE.Matrix4().makeScale(-1, 1, -1)), { tint: 0.88 });
    // Kleine hydraulische enkel-demper achter
    voeg(cil(13, 118, 18, 1.5), 'donker', z(x * 46, -68, -76, 0.34), { tint: 1.15 });
    voeg(cil(7.5, 134, 14, 1), 'chroom', z(x * 46, -86, -88, 0.34), { tint: 0.8 });
    // Zijschroeven op het chassis
    for (const [pz, py] of [[-96, -132], [116, -124], [0, -56]]) punt('schroef', z(x * 75, py, pz, 0, x * H, 0), 0, 0, 0, 0.72);
  }

  // Massieve holle kern & gebogen middenvoet (zichtbare voetboog boven de vloer!)
  voeg(doos(114, 72, 236, 14, 3), 'gietsel', z(0, -110, 18), { tint: 1.75 });
  // Gestroomlijnde wreef-pantserkap (geborsteld staal + donkere middenrib)
  voeg(plaat(veelhoek([[-66, 74], [66, 74], [78, 16], [68, -86], [-68, -86], [-78, 16]].reverse(), 14), 16, 4.5, [-1, 0, 1].map(i => rondVak(10, 56, 5, i * 24, 10, THREE.Path))), 'staal', z(0, -76, 104, -0.78), { tint: 1.0 });
  voeg(plaat(rondVak(78, 84, 6), 3, 0), 'zwart', z(0, -85, 89, -0.78));
  for (const x of [-48, 48]) for (const y of [-54, 48]) punt('schroef', z(0, -76, 104, -0.78), x, y, 8, 0.7);

  // Gelede hielpartij + schokdemper-bumper + geprofileerde hielzool (raakt exact y = -190)
  voeg(doos(136, 68, 96, 14, 3), 'gietsel', z(0, -134, -104), { tint: 1.65 });
  voeg(plaat(rondVak(132, 62, 12), 14, 3.5), 'staal', z(0, -130, -154, 0, Math.PI, 0), { tint: 0.92 });
  for (const x of [-46, 46]) for (const y of [-16, 16]) punt('schroef', z(0, -130, -154, 0, Math.PI, 0), x, y, 0, 0.75);
  // Rubber hielzool met profielblokken
  voeg(doos(154, 26, 128, 10, 3), 'rubber', z(0, -175, -92), { tint: 1.7 });
  for (let i = 0; i < 4; i++) voeg(doos(162, 10, 18, 3), 'rubber', z(0, -185, -140 + i * 32), { tint: 1.25 });
  // Bal-van-de-voet steunblok (voor de tenen, raakt ook y = -190)
  voeg(doos(162, 24, 110, 10, 3), 'rubber', z(0, -176, 114), { tint: 1.7 });
  for (let i = 0; i < 3; i++) voeg(doos(170, 10, 18, 3), 'rubber', z(0, -185, 76 + i * 34), { tint: 1.25 });
  // Centrale onderboog-versterking (zweeft ~24 eenheden vrij van de vloer -> echte atletische voetboog!)
  voeg(doos(104, 18, 96, 6), 'donker', z(0, -158, 10), { tint: 0.9 });

  // Dwarsas voor het 3-teen scharnier op (0, -144, +168)
  voeg(cil(22, 186, 26, 2), 'donker', z(0, -144, 168, 0, 0, H), { tint: 1.1 });
  voeg(cil(11, 206, 18, 1.5), 'chroom', z(0, -144, 168, 0, 0, H), { tint: 0.8 });

  pasAO(v.klaar(), (p, n) => {
    let ao = 0.76 + 0.24 * kl(n.y * 0.5 + 0.5, 0, 1);
    if (p.y < -1.65) ao *= 0.72;
    return ao;
  });
  uit.add(basis);

  // 2. Gelede 3-teen voorvoet (eigen scharniergroep `teenPivot` voor echte afwikkeling tijdens het lopen!)
  const teenPivot = new THREE.Group(); teenPivot.name = 'teenPivot';
  const vt = new Verzamel(teenPivot, mat);
  const tVoeg = (g, soort, m, o) => { g.userData.maal = 1.3; vt.voeg(g, soort, m, o); };
  const tPunt = (soort, m, x, y, q, sc = 0.65, as = 'z') => vt.punt(soort, m, x, y, q, sc, as);

  // 3 tenen: brede midden-krachtteen + twee licht uitwaarts gespreide stabilisatietenen
  const TENEN = [
    { x: -72, ang: -0.14, w: 54, l: 122, h: 40 },
    { x: 0,   ang: 0.0,   w: 72, l: 156, h: 46 },
    { x: 72,  ang: 0.14,  w: 54, l: 122, h: 40 },
  ];
  for (const t of TENEN) {
    const tm = z(t.x, 0, 0, 0, t.ang, 0);
    // Scharnierknokkel
    tVoeg(cil(20, t.w + 8, 22, 2), 'staal', zet(tm, 0, 0, 0, 0, 0, H), { tint: 0.94 });
    // Hoofdkootje van de teen (taps toelopend gietijzer + schuine geborsteld-stalen kap)
    tVoeg(doos(t.w, t.h, t.l, 10, 3), 'gietsel', zet(tm, 0, -10, t.l * 0.52, 0.09), { tint: 1.75 });
    tVoeg(doos(t.w - 6, 12, t.l * 0.78, 4, 2), 'staal', zet(tm, 0, t.h * 0.42 - 4, t.l * 0.48, 0.14), { tint: 1.02 });
    tVoeg(doos(t.w * 0.42, 6, t.l * 0.52, 2), 'lak', zet(tm, 0, t.h * 0.52, t.l * 0.44, 0.14), { tint: 1.25 });
    tPunt('schroef', zet(tm, 0, t.h * 0.54, t.l * 0.28, -H + 0.14), 0, 0, 0, 0.58);
    // Afgeronde stalen neuskap + rubberen stootneus
    tVoeg(doos(t.w - 4, t.h * 0.76, 30, 10, 3), 'staal', zet(tm, 0, -14, t.l + 10, 0.12), { tint: 0.92 });
    tVoeg(doos(t.w + 6, 22, t.l + 24, 8, 3), 'rubber', zet(tm, 0, -35, t.l * 0.55), { tint: 1.75 });
    // Profielgroeven onder de teen (raken exact y = -46 in teenPivot -> -190 op vloer)
    for (let k = 0; k < 3; k++) tVoeg(doos(t.w + 10, 8, 16, 2.5), 'rubber', zet(tm, 0, -42, 28 + k * (t.l * 0.3)), { tint: 1.2 });
    // Kleine chromen pees-stangetjes bovenop
    for (const sx of [-1, 1]) tVoeg(cil(4.2, t.l * 0.65, 10, 0.6), 'chroom', zet(tm, sx * (t.w * 0.32), 14, t.l * 0.34, H + 0.16), { tint: 0.8 });
  }
  pasAO(vt.klaar(), (p, n) => 0.76 + 0.24 * kl(n.y * 0.5 + 0.5, 0, 1));
  teenPivot.position.set(0, -1.44, 1.68);
  uit.add(teenPivot);

  bot.add(uit);
  return { uit, teenPivot };
}

// Precisie-upgrades voor knieën, schenen, taille/buik, onderarmen en handen
export function bouwAnatomie(robot) {
  const b = robot.botten, mat = robot.mat, d = LIJF.dik;
  b.wortel.updateMatrixWorld(true);

  // 1. Verberg oude ruwe voet-meshes en monteer de nieuwe 3-teen precisievoeten
  verbergBotten(robot.meshes, ['voetL', 'voetR']);
  const voeten = [
    bouwVoet(b.voetL, mat, -1),
    bouwVoet(b.voetR, mat, 1),
  ];

  // 2. Knie-pantserplaten + gestroomlijnde scheen-greaves op scheenL & scheenR
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const q = ([x, y, z]) => W(561 + s * x, y, z), k = q(LIJF.knie), e = q(LIJF.enkel), as = beenRust(s).as;
    const [o, l2] = stuk(k, e, d, as), Z = -l2;
    const vs = new Verzamel(b['scheen' + n], mat);
    const sv = (g, soort, m, opt) => { g.userData.maal = 1.25; vs.voeg(g, soort, m, opt); };

    // Zwevende 2-delige knieschijf (boven- en ondersegment met diepe schaduwspleet)
    const kn = zet(o, 0, 14, 92, -0.08);
    sv(plaat(veelhoek([[-42, 68], [42, 68], [58, 22], [44, -18], [-44, -18], [-58, 22]].reverse(), 12), 16, 4.5), 'staal', kn, { tint: 1.04 });
    sv(plaat(veelhoek([[-38, -24], [38, -24], [46, -54], [24, -84], [-24, -84], [-46, -54]].reverse(), 10), 14, 3.8), 'staal', zet(kn, 0, -4, -4, 0.14), { tint: 0.96 });
    for (const sx of [-1, 1]) {
      vs.punt('schroef', kn, sx * 36, 44, 0, 0.85);
      // Versterkte knie-zijlagers
      sv(buis(64, 48, 12, 32, 2), 'donker', zet(o, sx * 76, 0, 0, 0, 0, -sx * H), { tint: 1.05 });
    }
    // Gevormde taps toelopende scheen-greave + enkelkraag
    const gr = zet(o, 0, Z * 0.54, 78, -0.05);
    sv(plaat(veelhoek([[-44, 134], [44, 134], [52, 74], [34, -138], [18, -166], [-18, -166], [-34, -138], [-52, 74]].reverse(), 12), 14, 4, [-1, 1].map(i => rondVak(8, 86, 4, i * 18, 22, THREE.Path))), 'staal', gr, { tint: 0.98 });
    sv(doos(14, 210, 18, 4), 'lak', zet(gr, 0, -14, 8), { tint: 1.3 });
    for (const sx of [-1, 1]) {
      sv(doos(18, 166, 36, 6), 'donker', zet(o, sx * 56, Z * 0.56, 24, 0, sx * 0.22, 0), { tint: 1.0 });
    }
    // Enkel-manchet bovenop het nieuwe enkel-gimbal
    sv(draai([[0, -12], [60, -12], [64, -4], [62, 10], [52, 16], [0, 16]], 36, 2), 'staal', zet(o, 0, Z + 46, 2), { tint: 0.96 });
    pasAO(vs.klaar(), (p, nr) => 0.78 + 0.22 * kl(nr.y * 0.5 + 0.5, 0, 1));
  }

  // 3. Taille / buik: slanke precisie-kaders rondom het lichtgevende kern-vlies
  {
    const vh = new Verzamel(b.heup, mat);
    const hv = (g, soort, m, opt) => { g.userData.maal = 1.2; vh.voeg(g, soort, m, opt); };
    // Strakke stalen bekken-riem & heupkappen aan de buitenzijde
    const bM = naar(561, LIJF.heup[1] - 94, 146);
    hv(plaat(rondVak(432, 34, 10), 14, 3.5), 'staal', bM, { tint: 0.98 });
    hv(doos(96, 48, 24, 8, 2), 'donker', zet(bM, 0, -6, 12), { tint: 1.15 });
    hv(doos(62, 26, 12, 4), 'staal', zet(bM, 0, -6, 22), { tint: 1.05 });
    for (const sx of [-1, 1]) {
      vh.punt('schroef', bM, sx * 188, 0, 0, 0.85);
      // Zijdelingse heupbeschermers
      hv(plaat(veelhoek([[-66, 48], [66, 48], [58, -44], [-42, -52]].reverse(), 12), 14, 3.5), 'staal', naar(561 + sx * 276, LIJF.heup[1] - 48, 12, { yaw: sx * 82 }), { tint: 0.9 });
    }
    pasAO(vh.klaar(), (p, nr) => 0.78 + 0.22 * kl(nr.y * 0.5 + 0.5, 0, 1));

    // Zwevende schuine zij-ribben op de middelste wervel (taille2) die het vlies fraai inkaderen
    const vt = new Verzamel(b.taille2, mat);
    for (const sx of [-1, 1]) {
      const m = naar(561 + sx * 246, 1760, 20, { yaw: sx * 74 });
      vt.voeg(plaat(rondVak(134, 118, 16), 14, 3.5, [-1, 0, 1].map(i => rondVak(82, 12, 5, 0, i * 28, THREE.Path))), 'staal', m, { tint: 0.92 });
      vt.voeg(doos(110, 96, 10, 4), 'donker', zet(m, 0, 0, -10), { tint: 0.85 });
      vt.punt('schroef', m, -46, 38, 0, 0.72);
      vt.punt('schroef', m, 46, -38, 0, 0.72);
    }
    pasAO(vt.klaar(), (p, nr) => 0.76 + 0.24 * kl(nr.y * 0.5 + 0.5, 0, 1));
  }

  // 4. Onderarmen & handen: polsmanchetten, peesgeleiders en knokkelplaten
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const R0 = armRust(s), [o, l2] = stuk(R0.E, R0.P, d, R0.as), Z = -l2;
    const vd = new Verzamel(b['draai' + n], mat);
    const dv = (g, soort, m, opt) => { g.userData.maal = 1.3; vd.voeg(g, soort, m, opt); };
    // Getrapte geborsteld-stalen polsmanchet + 2 chromen pees-geleiders
    dv(draai([[0, -16], [56, -16], [60, -6], [58, 14], [50, 22], [0, 22]], 32, 2), 'staal', zet(o, 0, Z + 58, 0), { tint: 0.98 });
    dv(buis(58, 46, 12, 32, 2), 'donker', zet(o, 0, Z + 96, 0), { tint: 1.08 });
    for (const sx of [-1, 1]) {
      dv(cil(6.5, 168, 12, 0.8), 'chroom', zet(o, sx * 52, Z + 148, 14), { tint: 0.82 });
      dv(doos(14, 132, 22, 4), 'staal', zet(o, sx * 54, Z + 146, -10), { tint: 0.9 });
    }
    pasAO(vd.klaar(), (p, nr) => 0.78 + 0.22 * kl(nr.y * 0.5 + 0.5, 0, 1));

    // Handrug-pantser & knokkelbalk op handL/R
    const f = LIJF.hand / 100;
    const hm = new THREE.Matrix4().makeBasis(R0.t, R0.neer, R0.n).scale(new V3(f, f, f)).setPosition(R0.P);
    const vg = new Verzamel(b['hand' + n], mat);
    const gv = (g, soort, m, opt) => { g.userData.maal = 1.35; vg.voeg(g, soort, m, opt); };
    // Gebogen stalen knokkelbalk boven de 4 vingergewrichten
    gv(doos(124, 24, 24, 7, 2), 'staal', zet(hm, 0, -156, 16), { tint: 1.02 });
    for (const px of [-46, -15.5, 15.5, 46]) gv(cil(11, 14, 16, 1.5), 'chroom', zet(hm, px, -156, 26, H), { tint: 0.84 });
    // Versterkt duimzadel + polskraag
    gv(doos(34, 42, 22, 6, 2), 'staal', zet(hm, R0.d * 52, -64, 12, 0, 0, R0.d * 0.35), { tint: 0.96 });
    gv(buis(38, 28, 12, 24, 1.5), 'staal', zet(hm, 0, -16, 0), { tint: 0.94 });
    pasAO(vg.klaar(), (p, nr) => 0.78 + 0.22 * kl(nr.y * 0.5 + 0.5, 0, 1));
  }

  return { voeten };
}
