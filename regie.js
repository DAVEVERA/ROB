// Zelfstandig leven: beslist zelf wanneer de robot iets doet, wanneer er iets hapert en wanneer het maatje uitvliegt.
import { kans } from './vorm.js';

// tijden in seconden: [minste, meeste]
export const RITME = { eerste: [6, 9], binnen: [26, 48], buiten: [65, 110], gebaar: [11, 22], stuk: [24, 46] };
const DOEN = [['uitleggen', 3.2, 2], ['schouders', 2.6, 1.6], ['wijzen', 4, 1.2], ['zwaaien', 3, 1.4], ['juichen', 2.6, 0.7]], STEM = [['nieuwsgierig', 4, 2], ['denken', 5, 2], ['twijfel', 3.4, 1], ['blij', 4, 1.5]];
export class Regie {
  constructor(robot, zaad) { this.R = robot; this.r = kans(zaad); this.aan = true; this.maatT = this.tijd('eerste'); this.gebaarT = 5; this.stukT = 4; }
  tijd(n) { const [a, b] = RITME[n]; return a + this.r() * (b - a); }
  uit(l) { let s = l.reduce((q, x) => q + x[2], 0) * this.r(); for (const x of l) if ((s -= x[2]) <= 0) return x; return l[0]; }
  stap(dt) {
    const R = this.R, m = R.maat, k = m.klus; if (!this.aan || R.vast || R.show?.bezig) return; const druk = m.doen?.naam === 'klus' || m.doen?.naam === 'hand' || R.gebaar.naam !== 'rust' || R.tvs.actief >= 0; // armen stil zolang de bezoeker tv kijkt
    // er gaat vanzelf wel eens iets los, vies of stuk
    k.stof = Math.min(1, k.stof + dt / 230); if ((this.stukT -= dt) < 0) { this.stukT = this.tijd('stuk'); const n = this.r(); if (n < 0.42 && !k.kapot) { k.kapot = ['scheen', 'dij', 'onderarm'][Math.floor(this.r() * 3)]; if (R.naam === 'rustig') R.mood('twijfel', 2.4); } else if (n < 0.6 && k.los < 0.2) { k.los = 1; } }
    // maatje: vliegt uit, klust, komt na een tijdje terug
    if (m.fase === 'dicht' || m.fase === 'vrij') { this.maatT -= dt * (m.fase === 'dicht' && (k.kapot || R.zelfMoe) ? 1.6 : 1); if (m.fase !== this.fase) { this.maatT = m.fase === 'vrij' ? this.tijd('buiten') : this.fase === undefined ? this.maatT : this.tijd('binnen'); this.fase = m.fase; } if (this.maatT < 0 && !m.vastgepakt && !(m.doen?.naam === 'klus') && !(m.doen?.naam === 'hand')) m.wissel(); }
    // grote robot: gebaren en gedachten
    if ((this.gebaarT -= dt) < 0) { this.gebaarT = this.tijd('gebaar'); if (!druk && ['dicht', 'vrij'].includes(m.fase) && R.naam === 'rustig') { if (this.r() < 0.55) { const [n, s] = this.uit(DOEN); R.doe(n, s); } else { const [n, s] = this.uit(STEM); R.mood(n, s); } } }
  }
}
