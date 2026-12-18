// Project detail popup (ProjectDetail.astro). Opened by a 'vs:project-open' event ({ detail: index }, section5.js:
// a click on a photo or on the box's title). Motion as the menu (site.js): the panel comes in from the right as a
// staircase of bands (each band quick start, soft landing, the next a beat later; its content a touch slower from
// further right), the backdrop fades in, and the page and the 3D scene slide left behind it (at the same time, the
// same motion); closing is the same back, bottom band first, quicker. Meanwhile the smooth scroll is held; Escape, the
// close button or a click on the backdrop closes it.
import { gsap, holdScroll, prefersReducedMotion } from './gsap-setup.js';
import { viewCursor } from './view-cursor.js';

const BANDS = 6;                       // staircase bands (as the menu's rows)
const IN = 0.5, IN_GAP = 0.04;         // per band (s), and between bands
const OUT = 0.4, OUT_GAP = 0.03;
const PUSH = 0.25;                     // the page slides left this share of the panel's width (≈ the menu's 333 at 1920)

export function initProjectDetail() {
  const pd = document.getElementById('pd');
  const overlay = document.getElementById('pd-overlay');
  if (!pd || !overlay) return;
  const cards = [...pd.querySelectorAll('[data-pd-i]')];
  const closeBtn = pd.querySelector('[data-pd-close]');
  const shifted = [document.getElementById('scene'), document.getElementById('smooth-wrapper')].filter(Boolean);
  const still = prefersReducedMotion();
  let tl = null, isOpen = false, opener = null, byKey = false;
  const p = Array(BANDS).fill(0); // each band's reveal, 0 → 1
  // over the backdrop: the frosted "Đóng" label follows the pointer (a click there closes)
  viewCursor(overlay, 'fp-cursor--pd', () => overlay.dataset.cursor);
  const hideTag = () => { const tag = document.getElementById('fp-cursor'); if (tag) gsap.to(tag, { autoAlpha: 0, duration: 0.2, overwrite: 'auto' }); };

  // the panel's clip: the union of the bands, each from its left edge (W × (1 − p)) to the right edge
  let W = 0, H = 0; // the panel's size, read when it opens and on resize (not every frame of the clip)
  const measure = () => { W = pd.offsetWidth; H = pd.offsetHeight; };
  addEventListener('resize', () => { if (isOpen) measure(); }, { passive: true });
  const draw = () => {
    const pts = [`${W}px 0px`];
    p.forEach((v, i) => {
      const x = (W * (1 - v)).toFixed(1), t = ((H * i) / BANDS).toFixed(1), b = ((H * (i + 1)) / BANDS).toFixed(1);
      pts.push(`${x}px ${t}px`, `${x}px ${b}px`);
    });
    pts.push(`${W}px ${H}px`);
    pd.style.clipPath = `polygon(${pts.join(', ')})`;
  };
  // each band's content moves with it: the card is one block, so it follows the top band's lead (as the menu's rows)
  const content = () => [pd.querySelector('.pd-card:not([hidden])'), closeBtn].filter(Boolean);

  const push = (on) => {
    if (!shifted.length) return;
    gsap.to(shifted, {
      x: on ? -PUSH * pd.offsetWidth : 0,
      duration: still ? 0.01 : on ? IN + 0.15 : 0.6, // opening: with the panel, same start and motion (as the menu)
      ease: 'power3.out', overwrite: 'auto',
    });
  };

  const open = (i, key, until) => {
    if (isOpen || !cards[i]) return;
    isOpen = true; byKey = key; opener = document.activeElement;
    cards.forEach((c, j) => { c.hidden = j !== i; });
    pd.querySelector('#pd-title')?.removeAttribute('id');
    cards[i].querySelector('.pd-title').id = 'pd-title';
    pd.hidden = false;
    measure();
    // until: the page is still scrolling to the project's screen (section5.js): hold the scroll once it is there
    if (until) until.then(() => { if (isOpen) holdScroll('detail', true); }); else holdScroll('detail', true);
    // the "Xem chi tiết" label would stay over the photos (no pointerleave under the backdrop)
    hideTag();
    push(true);
    tl?.kill();
    if (still) {
      gsap.set(overlay, { autoAlpha: 1 }); p.fill(1); pd.style.clipPath = '';
    } else {
      draw();
      tl = gsap.timeline({ onUpdate: draw, onComplete: () => { pd.style.clipPath = ''; } }) // follows resizes once open
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .fromTo(content(), { x: () => 0.25 * pd.offsetWidth }, { x: 0, duration: IN + 0.15 + BANDS * IN_GAP, ease: 'power3.out' }, 0);
      p.forEach((_, j) => tl.to(p, { [j]: 1, duration: IN, ease: 'power3.out' }, j * IN_GAP));
    }
    (byKey ? closeBtn : pd).focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    hideTag(); // the backdrop goes from under the pointer (no pointerleave then)
    holdScroll('detail', false);
    push(false);
    tl?.kill();
    const done = () => { pd.hidden = true; pd.style.clipPath = ''; gsap.set(content(), { clearProps: 'transform' }); };
    // focus back on the opener only for the keyboard (ScrollSmoother would scroll to it: a jump inside the pin)
    if (byKey) opener?.focus?.({ preventScroll: true });
    if (still) { gsap.set(overlay, { autoAlpha: 0 }); p.fill(0); done(); return; }
    tl = gsap.timeline({ onUpdate: draw, onComplete: done })
      .to(content(), { x: () => 0.2 * pd.offsetWidth, duration: OUT + BANDS * OUT_GAP, ease: 'power3.in' }, 0)
      .to(overlay, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, 0.25);
    p.forEach((_, j) => tl.to(p, { [j]: 0, duration: OUT, ease: 'power3.in' }, (BANDS - 1 - j) * OUT_GAP));
  };

  document.addEventListener('vs:project-open', (e) => open(e.detail.index, !!e.detail.byKey, e.detail.until));
  closeBtn?.addEventListener('click', close);
  overlay.addEventListener('click', close);
  // ScrollSmoother scrolls to whatever gets focus (focusin): the popup is outside the content, keep its focus to itself
  pd.addEventListener('focusin', (e) => e.stopPropagation());
  addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); closeBtn?.focus(); } // one stop inside: the close button
  });
}
