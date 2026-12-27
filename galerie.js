// Het portfolio op het beamerscherm: welke site er draait, hoe hij langs de pagina zakt en de
// bediening eromheen. De knoppen staan in gewoon HTML boven het beeld, zodat ze overal scherp
// en goed aan te raken zijn. Het beeld zelf is dezelfde strook als op de televisies.
import * as THREE from 'three';
import { PORTFOLIO, laadBeeld } from './portfolio.js';

const kl = (x, a, b) => Math.max(a, Math.min(b, x)), glad = t => { t = kl(t, 0, 1); return t * t * (3 - 2 * t); };
// mnrv.nl voorop: de retroroute is het begin van de rondleiding
const ORDE = ['mnrv.nl', 'denotenman.com', 'veravaleur.com', 'stukverdriet.com', 'mrsvision.nl', 'abearsbatch.com'];
const SITES = ORDE.map(n => PORTFOLIO.find(p => p.site === n)).filter(Boolean);
const VAK = 720 * 1013 / 1800;        // hoeveel beeldpunten van de strook er tegelijk op het doek passen
const LOOP = 23, STIL = 30, OVER = 0.8;  // seconden per pagina, stilte voor de autoplay, duur van een overgang

const CSS = `
.gv{position:fixed;inset:0;pointer-events:none;z-index:5;font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f2f2f2}
.gv *{box-sizing:border-box}
.gv .bar{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom,0px));transform:translateX(-50%) translateY(0);
  display:flex;align-items:center;gap:6px;padding:7px 9px;border-radius:14px;pointer-events:auto;
  background:rgba(18,18,18,.78);border:1px solid rgba(255,255,255,.17);box-shadow:0 10px 34px rgba(0,0,0,.55);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:opacity .28s,transform .28s;max-width:calc(100vw - 24px)}
.gv.weg .bar{opacity:0;transform:translateX(-50%) translateY(14px);pointer-events:none}
.gv button{appearance:none;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;
  min-width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:0 10px;
  transition:background .15s,color .15s}
.gv button:hover{background:rgba(255,255,255,.13)}
.gv button:active{background:rgba(255,255,255,.22)}
.gv button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.gv svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.gv .naam{display:flex;flex-direction:column;gap:3px;min-width:140px;padding:0 6px;cursor:default}
.gv .naam b{font-weight:600;font-size:13.5px;letter-spacing:.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gv .naam i{font-style:normal;font-size:11px;opacity:.55;font-variant-numeric:tabular-nums}
.gv .baan{height:2px;border-radius:2px;background:rgba(255,255,255,.2);overflow:hidden}
.gv .baan span{display:block;height:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
.gv .streep{width:1px;height:22px;background:rgba(255,255,255,.17);margin:0 2px;flex:none}
.gv .stip{display:flex;gap:7px;padding:0 6px}
.gv .stip button{min-width:16px;width:16px;height:28px;border-radius:7px;padding:0}
.gv .stip i{display:block;width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.34);transition:background .2s,transform .2s}
.gv .stip button[aria-current="true"] i{background:#fff;transform:scale(1.32)}
.gv .vol{position:absolute;inset:0;background:#0b0b0b;pointer-events:auto;overflow-y:auto;overscroll-behavior:contain;
  opacity:0;transition:opacity .3s;display:none;scrollbar-width:thin}
.gv.open .vol{display:block;opacity:1}
.gv .vol img{display:block;width:100%;max-width:1320px;margin:0 auto;height:auto}
@media (max-width:560px){.gv .naam{min-width:96px}.gv .naam b{font-size:12.5px}.gv .stip,.gv .streep{display:none}.gv .bar{gap:2px;bottom:max(14px,env(safe-area-inset-bottom,0px))}}
@media (prefers-reduced-motion:reduce){.gv .bar,.gv .vol{transition:none}}
`;

const ICOON = {
  vorig: '<path d="M12 4 6 10l6 6"/>', volgend: '<path d="M8 4l6 6-6 6"/>',
  vol: '<path d="M3 7V3h4M17 7V3h-4M3 13v4h4M17 13v4h-4"/>', klein: '<path d="M7 3v4H3M13 3v4h4M7 17v-4H3M13 17v-4h4"/>',
  weg: '<path d="M4 4l12 12M16 4L4 16"/>',
};
const knop = (naam, icoon, klas = '') => `<button type="button" class="${klas}" data-doe="${naam}" aria-label="${naam}"><svg viewBox="0 0 20 20" aria-hidden="true">${ICOON[icoon]}</svg></button>`;

export class Galerie {
  constructor(show) {
    this.show = show; this.i = 0; this.y = 0; this.t = 0; this.stil = 0; this.rust = 0; this.over = 1; this.vol = false; this.aan = false;
    this.tex = new Map(); this.kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.bouw();
  }
  get site() { return SITES[this.i]; }

  bouw() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    const e = (this.el = document.createElement('div'));
    e.className = 'gv weg'; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Portfolio op het beamerscherm');
    e.innerHTML = `<div class="vol" hidden></div>
      <div class="bar">
        ${knop('Vorige website', 'vorig')}
        <div class="naam"><b></b><i></i><div class="baan"><span></span></div></div>
        ${knop('Volgende website', 'volgend')}
        <div class="streep"></div><div class="stip" role="tablist"></div><div class="streep"></div>
        ${knop('Schermvullend', 'vol')}
        ${knop('Beamer uitzetten', 'weg')}
      </div>`;
    (document.querySelector('main') ?? document.body).append(e);
    this.bar = e.querySelector('.bar'); this.naam = e.querySelector('.naam b'); this.tel = e.querySelector('.naam i');
    this.baan = e.querySelector('.baan span'); this.volEl = e.querySelector('.vol'); this.volKnop = e.querySelector('[data-doe="Schermvullend"]');
    const st = e.querySelector('.stip');
    st.innerHTML = SITES.map((p, i) => `<button type="button" role="tab" data-nr="${i}" aria-label="${p.site}"><i></i></button>`).join('');
    this.stippen = [...st.querySelectorAll('button')];

    e.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) { if (ev.target === this.volEl) this.schermvullend(false); return; }
      this.wakker();
      if (b.dataset.nr !== undefined) return this.ga(+b.dataset.nr);
      const d = b.dataset.doe;
      if (d === 'Vorige website') this.ga(this.i - 1); else if (d === 'Volgende website') this.ga(this.i + 1);
      else if (d === 'Schermvullend') this.schermvullend(!this.vol); else this.show.sluit();
    });
    this.opToets = ev => {
      if (!this.aan) return;
      const k = ev.key;
      if (k === 'Escape') { ev.preventDefault(); this.wakker(); this.vol ? this.schermvullend(false) : this.show.sluit(); }
      else if (k === 'ArrowRight') { ev.preventDefault(); this.wakker(); this.ga(this.i + 1); }
      else if (k === 'ArrowLeft') { ev.preventDefault(); this.wakker(); this.ga(this.i - 1); }
      else if (k === 'f' || k === 'F') { ev.preventDefault(); this.wakker(); this.schermvullend(!this.vol); }
      else return;
    };
    this.opBeweeg = () => this.wakker();
    this.volEl.addEventListener('scroll', () => { if (this.vol && !this.eigenRol) { this.wakker(); this.uitRol(); } });
    // vegen op de telefoon: links en rechts door het portfolio
    let v0 = null;
    e.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse' && !this.vol) v0 = [ev.clientX, ev.clientY]; });
    e.addEventListener('pointerup', ev => { if (!v0) return; const dx = ev.clientX - v0[0], dy = ev.clientY - v0[1]; v0 = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) { this.wakker(); this.ga(this.i + (dx < 0 ? 1 : -1)); } });
  }

  /* ---------- aan en uit ---------- */
  klaar() {
    this.aan = true; this.i = 0; this.y = 0; this.stil = 0; this.rust = 0; this.over = 1; this.el.classList.remove('weg');
    window.addEventListener('keydown', this.opToets); window.addEventListener('pointermove', this.opBeweeg, { passive: true });
    this.toon(0, true); this.vooruit();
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
      const t = new THREE.Texture(b); t.needsUpdate = true; t.anisotropy = 4;   // de strook wordt flink verkleind, dus met mipmaps
      this.tex.set(p.beeld, { t, h: b.naturalHeight || b.height, bron: b });
      if (i === this.i) this.toon(i, true);
      return this.tex.get(p.beeld);
    } catch { this.tex.delete(p.beeld); return null; }
  }
  vooruit() { this.laad(this.i); this.laad((this.i + 1) % SITES.length); }

  ga(n) {
    const l = SITES.length; n = ((n % l) + l) % l; if (n === this.i) { this.y = 0; return; }
    this.toon(n); this.vooruit();
  }
  toon(n, meteen = false) {
    const u = this.show.scherm.u, oud = this.tex.get(SITES[this.i]?.beeld);
    if (!meteen && oud?.t) { u.tOud.value = u.tNu.value; u.uVakOud.value = u.uVak.value; u.uWegOud.value = u.uWeg.value; this.over = 0; } else this.over = 1;
    this.i = n; this.y = 0;
    const q = this.tex.get(SITES[n].beeld);
    if (q?.t) { u.tNu.value = q.t; u.uVak.value = Math.min(1, VAK / q.h); u.uHeeft.value = 1; }
    if (meteen && q?.t) { u.tOud.value = q.t; u.uVakOud.value = u.uVak.value; }
    u.uWeg.value = 0; this.schrijfUI();
    if (this.vol) this.volBeeld();
  }
  schrijfUI() {
    const p = this.site; if (!p) return;
    this.naam.textContent = p.site; this.tel.textContent = `${this.i + 1} / ${SITES.length}`;
    this.stippen.forEach((b, i) => b.setAttribute('aria-current', i === this.i ? 'true' : 'false'));
    this.volKnop.setAttribute('aria-label', this.vol ? 'Verlaat schermvullend' : 'Schermvullend');
    this.volKnop.querySelector('svg').innerHTML = this.vol ? ICOON.klein : ICOON.vol;
  }

  /* ---------- schermvullend ---------- */
  schermvullend(aan) {
    if (aan === this.vol) return; this.vol = aan && this.aan;
    this.el.classList.toggle('open', this.vol); this.volEl.hidden = !this.vol;
    if (this.vol) this.volBeeld(); else this.volEl.replaceChildren();
    this.schrijfUI();
  }
  volBeeld() {
    const p = this.site, img = document.createElement('img');
    img.src = 'portfolio/' + p.beeld; img.alt = p.site; img.decoding = 'async';
    this.volEl.replaceChildren(img);
    const mik = () => { this.eigenRol = true; this.volEl.scrollTop = this.y * Math.max(0, this.volEl.scrollHeight - this.volEl.clientHeight); this.eigenRol = false; };
    requestAnimationFrame(mik); img.addEventListener('load', mik, { once: true });   // pas als het beeld er is, klopt de hoogte
  }
  uitRol() { const m = Math.max(1, this.volEl.scrollHeight - this.volEl.clientHeight); this.y = kl(this.volEl.scrollTop / m, 0, 1); }

  /* ---------- per beeld ---------- */
  stap(dt) {
    if (!this.aan) return;
    const u = this.show.scherm.u;
    this.t += dt; this.rust += dt;
    if (this.over < 1) { this.over = Math.min(1, this.over + dt / OVER); u.uMix.value = glad(this.over); } else u.uMix.value = 1;
    if (this.rust > 3.5 && !this.vol) this.el.classList.add('weg');
    const q = this.tex.get(this.site?.beeld);
    if (q?.t) {
      const vak = u.uVak.value, ruimte = Math.max(0.001, 1 - vak);
      if (!this.vol) {
        this.y += dt / (this.kalm ? LOOP * 1.8 : LOOP);                 // zakt vanzelf langs de pagina
        if (this.y >= 1) { if (this.rust > STIL) { this.ga(this.i + 1); return; } this.y = 0; }  // na 30 seconden stilte gaat hij vanzelf door
      }
      u.uWeg.value = glad(this.y) * ruimte;
      this.baan.style.transform = `scaleX(${kl(this.y, 0, 1).toFixed(3)})`;
      if (this.vol) { this.eigenRol = true; this.volEl.scrollTop = this.y * Math.max(0, this.volEl.scrollHeight - this.volEl.clientHeight); this.eigenRol = false; }
    }
  }
}
