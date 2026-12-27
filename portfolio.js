// Portfolio op de televisies. Elk scherm toont een site als lange strook van 720 breed, in portfolio/.
// loop: [hoogte in de strook, seconden stilstaan, overgang]. Overgang: niets is scrollen, 'zap' is een andere zender, 'rol' laat het nieuwe beeld van boven zakken.
export const PORTFOLIO = [
  { tv: 0, site: 'denotenman.com', beeld: 'denotenman.webp', loop: [[0, 5], [575, 5.5], [1380, 5], [2170, 5], [2520, 3], [3097, 5]] },
  { tv: 1, site: 'stukverdriet.com', beeld: 'stukverdriet.webp', loop: [[0, 7], [551, 6], [1132, 5], [1284, 4]] },
  { tv: 2, site: 'mnrv.nl', beeld: 'mnrv.webp', loop: [[0, 2.6], [551, 4, 'zap'], [1102, 5, 'zap'], [1653, 6, 'zap'], [2320, 5], [2790, 4], [3240, 4]] },
  { tv: 3, site: 'veravaleur.com', beeld: 'veravaleur.webp', loop: [[0, 6], [715, 5], [1650, 5], [2230, 4], [2760, 3.5], [3128, 5]] },
  { tv: 4, site: 'mrsvision.nl', beeld: 'mrsvision.webp', loop: [[0, 5], [667, 3.5, 'zap'], [1387, 5, 'rol']] },
  { tv: 5, site: 'abearsbatch.com', beeld: 'abearsbatch.webp', loop: [[0, 4.5], [560, 5], [1345, 5], [1990, 5], [2566, 5]] },
];
const wacht = s => new Promise(r => setTimeout(r, s * 1000));
// Elk beeld wordt een keer opgehaald; de televisies en het beamerscherm delen dezelfde strook.
const ONTHOUD = new Map();
export function laadBeeld(naam, map = 'portfolio/') {
  const sleutel = map + naam;
  if (!ONTHOUD.has(sleutel)) ONTHOUD.set(sleutel, new Promise((ok, mis) => { const b = new Image(); b.decoding = 'async'; b.onload = () => b.decode().then(() => ok(b), () => ok(b)); b.onerror = mis; b.src = sleutel; }));
  return ONTHOUD.get(sleutel);
}
export async function speelPortfolio(tvs, map = 'portfolio/', smal = Math.min(screen.width, screen.height) < 600) {
  for (const p of PORTFOLIO) { // een voor een, zodat de robots soepel blijven bewegen
    try {
      const b = await laadBeeld(p.beeld, map); let bron = b;
      if (smal) { bron = document.createElement('canvas'); bron.width = 560; bron.height = Math.round(b.naturalHeight * 560 / 720); bron.getContext('2d').drawImage(b, 0, 0, bron.width, bron.height); }
      tvs.zet(p.tv, bron, p.loop); await wacht(0.7);
    } catch { /* beeld niet binnen: het scherm houdt zijn eigen programma */ }
  }
}
