// Botsvormen: elk stijf deel is een scheef blok van acht hoeken, vast aan zijn bot.
import * as THREE from 'three';

export const hoeken = (g, m) => {
  g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, u = [];
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Vector3(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z); if (m) p.applyMatrix4(m); u.push(p);
  }
  return u;
};
const as = new THREE.Vector3(), ribben = q => [1, 2, 4].map(i => q[i].clone().sub(q[0]));
// Diepte van overlap tussen twee blokken, 0 als ze los zijn.
export function overlap(a, b) {
  const ra = ribben(a), rb = ribben(b); let min = Infinity;
  const toets = (u, v) => {
    as.crossVectors(u, v); const l = as.length(); if (l < 1e-6) return true; as.divideScalar(l);
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of a) { const d = p.dot(as); if (d < a0) a0 = d; if (d > a1) a1 = d; }
    for (const p of b) { const d = p.dot(as); if (d < b0) b0 = d; if (d > b1) b1 = d; }
    const o = Math.min(a1 - b0, b1 - a0); if (o <= 0) return false; if (o < min) min = o; return true;
  };
  for (const r of [ra, rb]) if (!toets(r[0], r[1]) || !toets(r[1], r[2]) || !toets(r[0], r[2])) return 0;
  for (const u of ra) for (const v of rb) if (!toets(u, v)) return 0;
  return min;
}
