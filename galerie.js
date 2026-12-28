// Het portfolio op het beamerscherm. De bezoeker krijgt eerst een overzicht met alle zes de sites en
// kiest er zelf een; daarna scrollt hij erdoorheen, bekijkt hem schermvullend of opent de echte site.
// Het overzicht wordt op een canvas getekend en als beeld geprojecteerd, net als de sites zelf.
import * as THREE from 'three';
import { PORTFOLIO, laadBeeld } from './portfolio.js';

const kl = (x, a, b) => Math.max(a, Math.min(b, x)), glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); };
// mnrv.nl voorop: de retroroute is het begin van de rondleiding
const ORDE = ['mnrv.nl', 'denotenman.com', 'veravaleur.com', 'stukverdriet.com', 'mrsvision.nl', 'abearsbatch.com'];
const URLS = ['denotenman.com','stukverdriet.com','mnrv.nl','veravaleur.com','mrsvision.nl','abearsbatch.com'];
const SITES = ORDE.map(n => PORTFOLIO.find(p => p.site === n)).filter(Boolean)
  .map(p => ({ ...p, site: URLS[p.tv] }));
const VAK = 720 * 1013 / 1800;          // hoeveel beeldpunten van de strook er tegelijk op het doek passen
const OVER = 0.55;                      // duur van de overgang tussen twee beelden
const BLAD = { b: 1536, h: 817, rand: 72, kop: 196, gat: 26 };   // het overzicht, in de verhouding van het beeldvlak

const CSS = `
.gv{position:fixed;inset:0;pointer-events:none;z-index:5;font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f2f2f2}
.gv *{box-sizing:border-box}
.gv .bar{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom,0px));transform:translateX(-50%) translateY(0);
  display:flex;align-items:center;gap:4px;padding:7px 9px;border-radius:14px;pointer-events:auto;
  background:rgba(18,18,18,.78);border:1px solid rgba(255,255,255,.17);box-shadow:0 10px 34px rgba(0,0,0,.55);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:opacity .28s,transform .28s;max-width:calc(100vw - 24px)}
.gv.weg .bar{opacity:0;transform:translateX(-50%) translateY(14px);pointer-events:none}
.gv button{appearance:none;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;
  min-width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 10px;
  white-space:nowrap;transition:background .15s}
.gv button:hover{background:rgba(255,255,255,.13)}
.gv button:active{background:rgba(255,255,255,.22)}
.gv button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.gv button[hidden]{display:none}
.gv svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.gv .naam{display:flex;flex-direction:column;gap:3px;min-width:132px;padding:0 8px;cursor:default}
.gv .naam b{font-weight:600;font-size:13.5px;letter-spacing:.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gv .naam i{font-style:normal;font-size:11px;opacity:.55;font-variant-numeric:tabular-nums}
.gv .baan{height:2px;border-radius:2px;background:rgba(255,255,255,.2);overflow:hidden}
.gv .baan span{display:block;height:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
.gv .streep{width:1px;height:22px;background:rgba(255,255,255,.17);margin:0 3px;flex:none}
.gv .lijst{position:absolute;left:50%;bottom:calc(max(18px,env(safe-area-inset-bottom,0px)) + 56px);transform:translateX(-50%);
  display:none;flex-direction:column;gap:2px;padding:7px;border-radius:14px;pointer-events:auto;width:min(340px,calc(100vw - 24px));
  background:rgba(18,18,18,.82);border:1px solid rgba(255,255,255,.17);box-shadow:0 10px 34px rgba(0,0,0,.55);
  max-height:46vh;overflow-y:auto;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.gv.kiezen .lijst{display:flex}
.gv.weg .lijst{display:none}
.gv .lijst button{width:100%;justify-content:flex-start;height:42px;gap:12px;font-size:14px}
.gv .lijst button i{font-style:normal;opacity:.45;font-variant-numeric:tabular-nums;font-size:12px}
.gv .vol{position:absolute;inset:5% 6% 14%;border-radius:12px;background:#0b0b0b;pointer-events:auto;overflow-y:auto;overscroll-behavior:contain;
  opacity:0;transition:opacity .3s;display:none;scrollbar-width:thin}
.gv.open .vol{display:block;opacity:1}
.gv .vol img{display:block;width:100%;max-width:1320px;margin:0 auto;height:auto}
@media (max-width:620px){.gv .naam{min-width:92px}.gv .naam b{font-size:12.5px}.gv .streep{display:none}.gv .bar{gap:1px;bottom:max(14px,env(safe-area-inset-bottom,0px))}.gv .woord{display:none}}
@media (prefers-reduced-motion:reduce){.gv .bar,.gv .vol{transition:none}}
`;

const ICOON = {
  terug: '<path d="M8 4 3 10l5 6"/><path d="M3 10h11a3 3 0 0 1 0 6h-2"/>',
  vorig: '<path d="M12 4 6 10l6 6"/>', volgend: '<path d="M8 4l6 6-6 6"/>',
  vol: '<path d="M3 7V3h4M17 7V3h-4M3 13v4h4M17 13v4h-4"/>', klein: '<path d="M7 3v4H3M13 3v4h4M7 17v-4H3M13 17v-4h4"/>',
  uit: '<path d="M11 3h6v6M17 3l-7 7"/><path d="M15 12v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"/>',
  weg: '<path d="M4 4l12 12M16 4L4 16"/>',
};
const knop = (naam, icoon, woord = '') => `<button type="button" data-doe="${naam}" aria-label="${naam}"><svg viewBox="0 0 20 20" aria-hidden="true">${ICOON[icoon]}</svg>${woord ? `<span class="woord">${woord}</span>` : ''}</button>`;

export class Galerie {
  constructor(show) {
    this.show = show; this.i = -1; this.y = 0; this.rust = 0; this.over = 1; this.vol = false; this.aan = false;
    this.tex = new Map(); this.zweef = -1; this.vuil = true;
    this.blad();
    this.bouw();
  }
  get site() { return SITES[this.i]; }
  get inMenu() { return this.i < 0; }

  /* ---------- het overzicht als geprojecteerd blad ---------- */
  blad() {
    const c = (this.doek = document.createElement('canvas'));
    c.width = BLAD.b; c.height = BLAD.h; this.x = c.getContext('2d');
    this.bladTex = new THREE.CanvasTexture(c); this.bladTex.anisotropy = 4;
    const { b, rand, kop, gat } = BLAD;
    const bw = (b - rand * 2 - gat * 2) / 3, bh = (BLAD.h - kop - 64 - gat) / 2;
    this.vakken = SITES.map((p, i) => ({ p, i, x: rand + (i % 3) * (bw + gat), y: kop + Math.floor(i / 3) * (bh + gat), w: bw, h: bh }));
  }
  tekenBlad() {
    const x = this.x, { b, h, rand } = BLAD;
    x.fillStyle = '#f1f1ef'; x.fillRect(0, 0, b, h);
    x.fillStyle = '#121212'; x.textBaseline = 'alphabetic';
    x.font = '600 54px system-ui, -apple-system, "Segoe UI", sans-serif'; x.fillText('Portfolio', rand, 104);
    x.fillStyle = '#6a6a6a'; x.font = '400 27px system-ui, sans-serif'; x.fillText('Kies een project om te bekijken', rand, 148);
    x.fillStyle = '#d2d2cf'; x.fillRect(rand, 170, b - rand * 2, 2);
    for (const v of this.vakken) {
      const aan = v.i === this.zweef, q = this.tex.get(v.p.beeld), th = v.h - 72;
      x.fillStyle = '#ffffff'; x.strokeStyle = aan ? '#121212' : '#d8d8d5'; x.lineWidth = aan ? 4 : 2;
      x.beginPath(); x.roundRect(v.x, v.y, v.w, v.h, 14); x.fill(); x.stroke();
      x.save(); x.beginPath(); x.roundRect(v.x + 8, v.y + 8, v.w - 16, th, 9); x.clip();
      if (q?.bron) x.drawImage(q.bron, 0, 0, 720, Math.min(q.h, 720 * th / (v.w - 16)), v.x + 8, v.y + 8, v.w - 16, th);
      else { x.fillStyle = '#e8e8e5'; x.fillRect(v.x + 8, v.y + 8, v.w - 16, th); }
      x.restore();
      x.fillStyle = '#9b9b97'; x.font = '600 20px system-ui, sans-serif'; x.fillText(String(v.i + 1).padStart(2, '0'), v.x + 22, v.y + v.h - 24);
      x.fillStyle = '#121212'; x.font = '600 30px system-ui, sans-serif'; x.fillText(v.p.site, v.x + 62, v.y + v.h - 23);
      if (aan) { // pijltje: hier kun je op tikken
        const cx = v.x + v.w - 33, cy = v.y + v.h - 35;
        x.fillStyle = '#121212'; x.beginPath(); x.arc(cx, cy, 15, 0, 6.2832); x.fill();
        x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - 3, cy - 6); x.lineTo(cx + 4, cy); x.lineTo(cx - 3, cy + 6); x.stroke();
      }
    }
    this.bladTex.needsUpdate = true; this.vuil = false;
  }

  /* ---------- de knoppenbalk ---------- */
  bouw() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    const e = (this.el = document.createElement('div'));
    e.className = 'gv weg'; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Portfolio op het beamerscherm');
    e.innerHTML = `<div class="vol" hidden></div>
      <div class="lijst" role="menu" aria-label="Kies een project">${SITES.map((p, i) => `<button type="button" role="menuitem" data-nr="${i}"><i>${String(i + 1).padStart(2, '0')}</i>${p.site}</button>`).join('')}</div>
      <div class="bar">
        ${knop('Terug naar het overzicht', 'terug', 'Overzicht')}
        ${knop('Vorige website', 'vorig')}
        <div class="naam"><b></b><i></i><div class="baan"><span></span></div></div>
        ${knop('Volgende website', 'volgend')}
        <div class="streep"></div>
        ${knop('Schermvullend', 'vol')}
        ${knop('Open de echte website', 'uit')}
        ${knop('Beamer uitzetten', 'weg')}
      </div>`;
    (document.querySelector('main') ?? document.body).append(e);
    this.bar = e.querySelector('.bar'); this.naam = e.querySelector('.naam b'); this.tel = e.querySelector('.naam i');
    this.baan = e.querySelector('.baan span'); this.volEl = e.querySelector('.vol');
    const kn = n => e.querySelector(`[data-doe="${n}"]`);
    this.kTerug = kn('Terug naar het overzicht'); this.kVorig = kn('Vorige website'); this.kVolgend = kn('Volgende website');
    this.kVol = kn('Schermvullend'); this.kUit = kn('Open de echte website');

    e.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) { if (ev.target === this.volEl) this.schermvullend(false); return; }
      this.wakker();
      if (b.dataset.nr !== undefined) return this.ga(+b.dataset.nr);
      const d = b.dataset.doe;
      if (d === 'Terug naar het overzicht') this.naarMenu();
      else if (d === 'Vorige website') this.ga(this.i - 1);
      else if (d === 'Volgende website') this.ga(this.i + 1);
      else if (d === 'Schermvullend') this.schermvullend(!this.vol);
      else if (d === 'Open de echte website') this.bezoek();
      else this.show.sluit();
    });
    this.opToets = ev => {
      if (!this.aan) return; const k = ev.key;
      if (k === 'Escape') { this.wakker(); if (this.vol) this.schermvullend(false); else if (!this.inMenu) this.naarMenu(); else this.show.sluit(); }
      else if (k === 'ArrowRight') { this.wakker(); this.ga(this.i + 1); }
      else if (k === 'ArrowLeft') { this.wakker(); this.ga(this.i - 1); }
      else if (k === 'ArrowDown' || k === 'PageDown') { this.wakker(); this.rol(k === 'PageDown' ? 0.35 : 0.09); }
      else if (k === 'ArrowUp' || k === 'PageUp') { this.wakker(); this.rol(k === 'PageUp' ? -0.35 : -0.09); }
      else if (k === 'f' || k === 'F') { this.wakker(); this.schermvullend(!this.vol); }
      else return;
      ev.preventDefault();
    };
    this.opBeweeg = () => this.wakker();
    this.volEl.addEventListener('scroll', () => { if (this.vol && !this.eigenRol) { this.wakker(); this.uitRol(); } });
  }

  /* ---------- aan en uit ---------- */
  klaar() {
    this.aan = true; this.i = -1; this.y = 0; this.rust = 0; this.over = 1; this.zweef = -1; this.el.classList.remove('weg');
    window.addEventListener('keydown', this.opToets); window.addEventListener('pointermove', this.opBeweeg, { passive: true });
    SITES.forEach((_, i) => this.laad(i));
    this.toonBlad(true); this.schrijfUI();
  }
  weg() {
    this.aan = false; this.el.classList.add('weg'); this.schermvullend(false);
    window.removeEventListener('keydown', this.opToets); window.removeEventListener('pointermove', this.opBeweeg);
  }
  wakker() { this.rust = 0; this.el.classList.remove('weg'); }

  /* ---------- beelden ---------- */
  async laad(i) {
    const p = SITES[i]; if (!p || this.tex.has(p.beeld)) return this.tex.get(p.beeld);
    this.tex.set(p.beeld, null);
    try {
      const b = await laadBeeld(p.beeld);
      const t = new THREE.Texture(b); t.needsUpdate = true; t.anisotropy = 4;
      this.tex.set(p.beeld, { t, h: b.naturalHeight || b.height, bron: b });
      this.vuil = true; if (this.i === i) this.toonSite(i, true);
      return this.tex.get(p.beeld);
    } catch { this.tex.delete(p.beeld); return null; }
  }

  /* ---------- waar de bezoeker op het doek wijst ---------- */
  vak(u, v) { const px = u * BLAD.b, py = v * BLAD.h; return this.vakken.find(q => px > q.x && px < q.x + q.w && py > q.y && py < q.y + q.h) ?? null; }
  wijs(u, v) {                                    // muis over het doek: welk vak licht op
    if (!this.aan || !this.inMenu || u === null) { if (this.zweef !== -1) { this.zweef = -1; this.vuil = true; } return false; }
    const q = this.vak(u, v), n = q ? q.i : -1;
    if (n !== this.zweef) { this.zweef = n; this.vuil = true; }
    return n >= 0;
  }
  tik(u, v) {                                     // tik op het doek: kies een project, of bekijk het groot
    this.wakker();
    if (this.inMenu) { const q = this.vak(u, v); if (q) { this.ga(q.i); this.schermvullend(true); } return; }
    this.schermvullend(!this.vol);
  }
  rol(d) { if (this.inMenu) return; this.y = kl(this.y + d, 0, 1); if (this.vol) this.zetVolRol(); }

  /* ---------- wisselen ---------- */
  naarMenu() { if (this.inMenu) return; this.schermvullend(false); this.i = -1; this.y = 0; this.toonBlad(); this.schrijfUI(); }
  ga(n) { const l = SITES.length; this.toonSite(((n % l) + l) % l); }
  bezoek() { const p = this.site; if (p) window.open('https://' + p.site, '_blank', 'noopener'); }

  // zet het blad of een site op het doek, met een overgang
  bewaar() { const u = this.show.scherm.u; if (u.tNu.value) { u.tOud.value = u.tNu.value; u.uVakOud.value = u.uVak.value; u.uWegOud.value = u.uWeg.value; this.over = 0; } }
  toonBlad(meteen = false) {
    const u = this.show.scherm.u; if (meteen) this.over = 1; else this.bewaar();
    this.tekenBlad();
    u.tNu.value = this.bladTex; u.uVak.value = 1; u.uWeg.value = 0; u.uHeeft.value = 1;
    if (meteen) { u.tOud.value = this.bladTex; u.uVakOud.value = 1; u.uWegOud.value = 0; }
  }
  toonSite(n, meteen = false) {
    const u = this.show.scherm.u; if (meteen) this.over = 1; else this.bewaar();
    this.i = n; this.y = 0; this.zweef = -1;
    const q = this.tex.get(SITES[n].beeld);
    if (q?.t) { u.tNu.value = q.t; u.uVak.value = Math.min(1, VAK / q.h); u.uWeg.value = 0; u.uHeeft.value = 1; }
    this.schrijfUI(); if (this.vol) this.volBeeld();
  }
  schrijfUI() {
    const menu = this.inMenu;
    this.naam.textContent = menu ? 'Portfolio' : this.site.site;
    this.tel.textContent = menu ? `${SITES.length} projecten` : `${this.i + 1} / ${SITES.length}`;
    for (const [k, v] of [[this.kTerug, menu], [this.kVorig, menu], [this.kVolgend, menu], [this.kVol, menu], [this.kUit, menu]]) k.hidden = v;
    this.baan.parentElement.style.visibility = menu ? 'hidden' : '';
    this.el.classList.toggle('kiezen', menu && innerWidth < 760);   // op een smal scherm is het geprojecteerde overzicht te klein om te lezen
    this.kVol.setAttribute('aria-label', this.vol ? 'Verlaat schermvullend' : 'Schermvullend');
    this.kVol.querySelector('svg').innerHTML = this.vol ? ICOON.klein : ICOON.vol;
  }

  /* ---------- schermvullend ---------- */
  schermvullend(aan) {
    aan = aan && this.aan && !this.inMenu;
    if (aan === this.vol) return; this.vol = aan;
    this.el.classList.toggle('open', this.vol); this.volEl.hidden = !this.vol;
    if (this.vol) this.volBeeld(); else this.volEl.replaceChildren();
    this.schrijfUI();
  }
  volBeeld() {
    const p = this.site; if (!p) return;
    const frame = document.createElement('iframe');
    frame.title = p.site;
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');
    frame.referrerPolicy = 'no-referrer';
    frame.style.cssText = 'width:100%;height:calc(100% - 40px);border:0;background:white;display:block';
    frame.src = 'https://' + p.site;
    const link = document.createElement('a');
    link.href = frame.src;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = p.site + ' openen in nieuw tabblad';
    link.style.cssText = 'display:block;padding:9px;color:white;text-align:center;background:#222';
    this.volEl.replaceChildren(link, frame);
  }
  zetVolRol() { this.eigenRol = true; this.volEl.scrollTop = this.y * Math.max(0, this.volEl.scrollHeight - this.volEl.clientHeight); this.eigenRol = false; }
  uitRol() { const m = Math.max(1, this.volEl.scrollHeight - this.volEl.clientHeight); this.y = kl(this.volEl.scrollTop / m, 0, 1); }

  /* ---------- per beeld ---------- */
  stap(dt) {
    if (!this.aan) return;
    const u = this.show.scherm.u;
    this.rust += dt;
    if (this.over < 1) { this.over = Math.min(1, this.over + dt / OVER); u.uMix.value = glad(this.over); } else u.uMix.value = 1;
    if (this.rust > 5 && !this.vol) this.el.classList.add('weg');
    if (this.vuil && this.inMenu) this.tekenBlad();
    if (!this.inMenu) {
      const ruimte = Math.max(0.001, 1 - u.uVak.value);
      u.uWeg.value += (this.y * ruimte - u.uWeg.value) * (1 - Math.exp(-dt * 9));
      this.baan.style.transform = `scaleX(${kl(this.y, 0, 1).toFixed(3)})`;
    }
  }
}
