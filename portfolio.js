// Portfolio op het projectiescherm. Elke site staat als lange strook van 720 breed in portfolio/.
export const PORTFOLIO = [
  { tv: 0, site: 'denotenman.com', beeld: 'denotenman.webp', loop: [[0, 5], [575, 5.5], [1380, 5], [2170, 5], [2520, 3], [3097, 5]] },
  { tv: 1, site: 'stukverdriet.com', beeld: 'stukverdriet.webp', loop: [[0, 7], [551, 6], [1132, 5], [1284, 4]] },
  { tv: 2, site: 'mnrv.nl', beeld: 'mnrv.webp', loop: [[0, 2.6], [551, 4, 'zap'], [1102, 5, 'zap'], [1653, 6, 'zap'], [2320, 5], [2790, 4], [3240, 4]] },
  { tv: 3, site: 'veravaleur.com', beeld: 'veravaleur.webp', loop: [[0, 6], [715, 5], [1650, 5], [2230, 4], [2760, 3.5], [3128, 5]] },
  { tv: 4, site: 'mrsvision.nl', beeld: 'mrsvision.webp', loop: [[0, 5], [667, 3.5, 'zap'], [1387, 5, 'rol']] },
  { tv: 5, site: 'abearsbatch.com', beeld: 'abearsbatch.webp', loop: [[0, 4.5], [560, 5], [1345, 5], [1990, 5], [2566, 5]] },
];
// Elk beeld wordt een keer opgehaald.
const ONTHOUD = new Map();
export function laadBeeld(naam, map = 'portfolio/') {
  const sleutel = map + naam;
  if (!ONTHOUD.has(sleutel)) ONTHOUD.set(sleutel, new Promise((ok, mis) => { const b = new Image(); b.decoding = 'async'; b.onload = () => b.decode().then(() => ok(b), () => ok(b)); b.onerror = mis; b.src = sleutel; }));
  return ONTHOUD.get(sleutel);
}
