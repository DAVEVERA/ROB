// Maten van het maatje: straal 100 op de bouwplek, a is om de y as, b is hoogte op de bol.
import * as THREE from 'three';
const V3 = THREE.Vector3, G = Math.PI / 180;
export const MAAT = 0.00567, THUIS = new V3(30, 0, 0); // bouwplek, ver van de robot
export const B = new THREE.Matrix4().makeScale(MAAT, MAAT, MAAT).setPosition(THUIS);
export const pt = (x, y, z) => new V3(x, y, z).applyMatrix4(B);
export const kant = (a, b, r = 1) => new V3(Math.sin(a * G) * Math.cos(b * G) * r, Math.sin(b * G) * r, Math.cos(a * G) * Math.cos(b * G) * r);
