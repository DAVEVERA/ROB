// Zelfstandig leven: beslist zelf wanneer de grote robot wandelt, de broertjes opzoekt,
// de bezoeker benadert, gebaren maakt en wanneer het vliegende broertje uit het borstschild opstijgt.
import { kans } from './vorm.js';

export const RITME = { eerste: [5, 8], binnen: [22, 38], buiten: [55, 92], gebaar: [6.5, 12], loop: [4.8, 9.2], stuk: [24, 46] };
const DOEN = [
  ['uitleggen', 3.2, 1.8], ['schouders', 2.6, 1.4], ['wijzen', 3.8, 1.1], ['zwaaien', 3.2, 1.6],
  ['juichen', 2.6, 0.9], ['buigen', 3.2, 1.2], ['handenOpHeup', 3.6, 1.4], ['applaus', 2.8, 1.2], ['kijken', 3.2, 1.3],
];
const STEM = [['nieuwsgierig', 4, 2], ['denken', 5, 1.8], ['twijfel', 3.4, 1], ['blij', 4, 1.8]];

export class Regie {
  constructor(robot, zaad) {
    this.R = robot; this.r = kans(zaad); this.aan = true;
    this.maatT = this.tijd('eerste'); this.gebaarT = 4.2; this.loopT = 3.2; this.stukT = 4;
  }
  tijd(n) { const [a, b] = RITME[n]; return a + this.r() * (b - a); }
  uit(l) { let s = l.reduce((q, x) => q + x[2], 0) * this.r(); for (const x of l) if ((s -= x[2]) <= 0) return x; return l[0]; }
  stap(dt) {
    const R = this.R, m = R.maat, k = m.klus;
    if (!this.aan || R.vast) return;
    const druk = m.doen?.naam === 'klus' || m.doen?.naam === 'hand' || R.gebaar.naam !== 'rust';
    // Onderhouds-klusjes
    k.stof = Math.min(1, k.stof + dt / 230);
    if ((this.stukT -= dt) < 0) {
      this.stukT = this.tijd('stuk'); const n = this.r();
      if (n < 0.42 && !k.kapot) { k.kapot = ['scheen', 'dij', 'onderarm'][Math.floor(this.r() * 3)]; if (R.naam === 'rustig') R.mood('twijfel', 2.4); }
      else if (n < 0.6 && k.los < 0.2) k.los = 1;
    }
    // Vliegend 3e broertje: stijgt uit borstschild op en landt na een tijdje weer terug
    if (m.fase === 'dicht' || m.fase === 'vrij') {
      this.maatT -= dt * (m.fase === 'dicht' && (k.kapot || R.zelfMoe) ? 1.6 : 1);
      if (m.fase !== this.fase) { this.maatT = m.fase === 'vrij' ? this.tijd('buiten') : this.fase === undefined ? this.maatT : this.tijd('binnen'); this.fase = m.fase; }
      if (this.maatT < 0 && !m.vastgepakt && !(m.doen?.naam === 'klus') && !(m.doen?.naam === 'hand')) m.wissel();
    }
    // Grote robot: proactief door het hele podium lopen en interactie opzoeken!
    if ((this.loopT -= dt) < 0) {
      this.loopT = this.tijd('loop');
      if (!druk && !R.bezigMetKlim() && m.fase !== 'aanvlieg' && m.fase !== 'grijp') {
        const keus = this.r();
        if (keus < 0.44 && (R.draadje || R.broertje)) {
          // Loop nieuwsgierig naar Draadje of Broertje toe en buig/klap/zwaai!
          const doel = this.r() < 0.52 && R.broertje ? R.broertje : R.draadje;
          const kant = R.pos.x < doel.p.x ? -1 : 1;
          const tx = doel.p.x + kant * 3.1, tz = Math.max(-2.4, Math.min(3.4, doel.p.z - 2.6));
          const yaw = Math.atan2(doel.p.x - tx, Math.max(0.6, doel.p.z - tz)) * 0.72;
          const geb = ['zwaaien', 'applaus', 'kijken', 'handenOpHeup'][Math.floor(this.r() * 4)];
          R.gaNaar(tx, tz, yaw, { naAankomst: () => { R.hurkT = 3.2; R.doe(geb, 3.0); } });
        } else if (keus < 0.68) {
          // Stap brutaal naar voren richting de bezoeker, kantel hoofd en groet!
          const tx = (this.r() - 0.5) * 6.8, tz = 2.6 + this.r() * 1.5;
          const yaw = Math.atan2(-tx, 16) * 0.65;
          const geb = ['buigen', 'zwaaien', 'handenOpHeup', 'kijken'][Math.floor(this.r() * 4)];
          R.gaNaar(tx, tz, yaw, { naAankomst: () => R.doe(geb, 3.2) });
        } else {
          // Vrij door de hele breedte en diepte van het toneel wandelen
          const Q = R.ruimte, span = Math.max(5.2, Math.min(9.2, (Q?.x(1.0, 3.8) ?? 9)));
          const tx = (this.r() - 0.5) * 2 * span, tz = -2.6 + this.r() * 6.4;
          const yaw = (this.r() - 0.5) * 1.3;
          R.gaNaar(tx, tz, yaw);
        }
      }
    }
    if ((this.gebaarT -= dt) < 0) {
      this.gebaarT = this.tijd('gebaar');
      if (!druk && ['dicht', 'vrij'].includes(m.fase) && R.naam === 'rustig') {
        if (this.r() < 0.62) { const [n, s] = this.uit(DOEN); R.doe(n, s); }
        else { const [n, s] = this.uit(STEM); R.mood(n, s); }
      }
    }
  }
}
