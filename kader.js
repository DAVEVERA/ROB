// Van schermmaat naar beeld: hoeveel ruimte er te zien is en waar de robots mogen komen.
import { CAMERA, LIJF } from './figuur.js';
export const VLOER = CAMERA.cy / 50 - LIJF.zool / 100, TOP = 14.6, SMAL = 23.4;
const kl = (x, a, b) => Math.max(a, Math.min(b, x));

// w en h in schermpunten, rand = veilige randen (inkeping, balk), z = inzoomen (0 heel, 1 hoofd en schouders)
export function kader(w, h, { t = 0, r = 0, b = 0, l = 0 } = {}, z = 0) {
  const u = Math.min(1, z), mix = (a, q) => a + (q - a) * u, in_ = z > 1 ? 1 - (z - 1) * 1.6 : 1, D = mix(66, 24);
  const W = Math.max(40, w - l - r), H = Math.max(40, h - t - b - 10 * (1 - u)), hoog = mix(TOP - VLOER + 3.4, 15.6) * in_, breed = mix(SMAL, 12.4) * in_;
  const nodig = Math.max(hoog, breed * H / W), extra = nodig - hoog, beeld = nodig * h / H; // staand scherm: meer lucht boven dan vloer onder
  const midden = mix((TOP + VLOER) / 2 - 0.4, 7.5 + (z > 1 ? (z - 1) * 6 : 0)) + extra * mix(0.1, 0) + (t - b) / 2 / h * beeld, half = beeld * w / h / 2 * W / w, mid = -1.45 * kl((13.8 - half) / 2.1, 0, 1) * (1 - u), zij = (l - r) / 2 / h * beeld; // smal: robot iets naar rechts, dan passen de tv's links
  return { D, hoog: beeld, midden, zij: mid - zij, half, mid };
}
// speelruimte in de wereld, bij het hele lijf in beeld
export class Ruimte {
  constructor(w = 1122, h = 1402, rand) { this.zet(w, h, rand); }
  zet(w, h, rand) { Object.assign(this, kader(w, h, rand)); const o = this.midden - VLOER; this.voor = kl(this.D * (1 - o / (this.hoog / 2)) - 0.3, 5.5, 12.2); this.smal = kl((13.6 - this.half) / 2.1, 0, 1); }
  x(z, marge = 0) { return this.half * (this.D - z) / this.D - marge; }        // halve breedte op diepte z
  top(z) { return this.midden + (this.hoog / 2) * (this.D - z) / this.D; }     // bovenrand op diepte z
  rand(kant, z, marge = 0) { return this.half * (this.D - z) / this.D - marge + kant * this.mid; } // afstand van het midden tot de linker (-1) of rechter (1) rand
  klem(x, z, marge = 1.6) { const l = Math.min(12.5, Math.max(5, this.rand(-1, z, marge))), r = Math.min(12.5, Math.max(5, this.rand(1, z, marge))); return kl(x, -l, r); }
  loop(z) { return kl(this.x(z, 1.6), 5, 12.5); }                              // hoe ver Draadje opzij mag
}
