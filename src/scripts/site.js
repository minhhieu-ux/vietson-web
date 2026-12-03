// Site-wide chrome motion: menu open/close, entrance, logo shrink, rail hide on scroll.
// Markup: src/components/{Logo,Rail,MenuPanel}.astro. Styles: src/styles/hero-ui.css.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';

getSmoother(); // must exist before the ScrollTriggers below

const rail = document.getElementById('rail');
const btn = document.getElementById('mbtn');
const pn = document.getElementById('pn');
const logo = document.querySelector('.logo');
const scene = document.getElementById('scene'); // only on pages with the 3D hero

if (rail && btn && pn) {
  const overlay = document.getElementById('menu-overlay');
  const closeBtn = document.getElementById('pn-close');
  const cta = pn.querySelector('.pn-cta');
  const pieces = [pn.querySelector('.pn-main'), pn.querySelector('.pn-side'), cta];
  const items = pn.querySelectorAll('[data-pn-item]');
  const hasPreloader = !!scene && !prefersReducedMotion();

  // entrance: after the 3D preloader on the home page, almost at once elsewhere
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const entrance = gsap.timeline({ delay: hasPreloader ? 3.1 : 0.2, defaults: { ease: 'power3.out' } })
      .from(logo, { y: -24, autoAlpha: 0, duration: 0.8 })
      .from(rail.children, { x: 40, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '<.1');
    const feat = document.querySelector('.feat');
    if (feat) entrance.from(feat, { yPercent: 12, autoAlpha: 0, duration: 0.7 }, '<.15');
  });

  // Panel shape for the reveal: full width on top, the CTA block (narrower) at the bottom.
  // Opening sweeps this shape in from the right edge, like likova.space.
  const shape = (open) => {
    const W = pn.offsetWidth, H = pn.offsetHeight, c = cta.offsetHeight, L = W - cta.offsetWidth;
    const x = (v) => (open ? v : W);
    return `polygon(${x(0)}px 0px, ${W}px 0px, ${W}px ${H}px, ${x(L)}px ${H}px, ${x(L)}px ${H - c}px, ${x(0)}px ${H - c}px)`;
  };

  let tl, fall, scrollWasPaused = false;
  const smoother = getSmoother();
  const lockPage = (on) => {
    if (smoother) { if (on) { scrollWasPaused = smoother.paused(); smoother.paused(true); } else smoother.paused(scrollWasPaused); }
  };

  const isOpen = () => rail.classList.contains('open');

  function open() {
    fall?.kill(); tl?.kill();
    gsap.set(pieces, { clearProps: 'transform' });
    const still = prefersReducedMotion();
    const d = still ? 0.01 : 1;
    tl = gsap.timeline({ defaults: { ease: 'power3.inOut', duration: d } })
      .set(pn, { visibility: 'visible' })
      .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 0.6 }, 0)
      .fromTo(pn, { clipPath: () => shape(false) }, { clipPath: () => shape(true) }, 0)
      .fromTo(items, { autoAlpha: 0, x: still ? 0 : 24 }, { autoAlpha: 1, x: 0, ease: 'power3.out', duration: still ? 0.01 : 0.7, stagger: still ? 0 : 0.04 }, still ? 0 : 0.35)
      .add(() => gsap.set(pn, { clearProps: 'clipPath' })); // let it follow resizes once open
    closeBtn?.focus({ preventScroll: true });
  }

  // closing: the panel pieces drop under gravity while the overlay fades
  function close() {
    tl?.kill();
    const reset = () => { gsap.set(pieces, { clearProps: 'transform' }); gsap.set(pn, { visibility: 'hidden', clipPath: shape(false) }); };
    if (prefersReducedMotion()) { gsap.set(overlay, { autoAlpha: 0 }); return reset(); }
    gsap.to(overlay, { autoAlpha: 0, duration: 0.8, delay: 0.15, ease: 'power2.out' });
    const R = gsap.utils.random;
    fall = gsap.to([...pieces].reverse(), {
      y: () => innerHeight * 1.15, x: () => R(-70, 50), rotation: () => R(-24, 18),
      duration: () => R(0.75, 1), ease: 'power2.in', stagger: 0.06, overwrite: true, onComplete: reset,
    });
  }

  const setOpen = (o) => {
    if (o === isOpen()) return;
    rail.classList.toggle('open', o);
    document.body.classList.toggle('menu-open', o); // hides the featured photo (hero-ui.css)
    // the full-size hero logo steps back while the menu is open; once it has shrunk on scroll it always stays
    document.body.classList.toggle('menu-hide-logo', o && !!logo && gsap.getProperty(logo, 'scale') > 0.98);
    btn.setAttribute('aria-expanded', String(o));
    pn.setAttribute('aria-hidden', String(!o));
    lockPage(o);
    // push the 3D scene left while the menu is open, ease it back on close
    if (scene) gsap.to(scene, { x: o ? -(Math.min(pn.offsetWidth * 0.6, innerWidth * 0.25) + innerWidth * 0.1) : 0, duration: o ? 0.9 : 1.1, ease: o ? 'power3.out' : 'power3.inOut', overwrite: 'auto' });
    if (o) { open(); showRail(true); } else { close(); btn.focus({ preventScroll: true }); }
  };

  // Scroll state (323:7413): the white nav slides out and the CTA rises under the menu button;
  // scrolling back up restores the default rail.
  const rnav = rail.querySelector('.rnav');
  const railCta = rail.querySelector('.cta');
  let railShown = true;
  function showRail(v) {
    if (v === railShown) return;
    railShown = v;
    gsap.to(rnav, { xPercent: v ? 0 : 120, autoAlpha: v ? 1 : 0, duration: v ? 0.5 : 0.4, ease: v ? 'power3.out' : 'power2.in', overwrite: 'auto' });
    gsap.to(railCta, { y: () => (v ? 0 : -rnav.offsetHeight), duration: v ? 0.5 : 0.7, ease: v ? 'power3.out' : 'power3.inOut', delay: v ? 0 : 0.1, overwrite: 'auto' });
  }
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      if (isOpen()) return;
      if (self.scroll() < 60) showRail(true); else showRail(self.direction < 0);
    },
  });

  btn.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  overlay?.addEventListener('click', () => setOpen(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) setOpen(false); });
}

// logo: 50vw on the hero, shrinks to 64px tall over the first 800px of scroll
if (logo) {
  gsap.to(logo, {
    scale: () => Math.min(1, 64 / logo.offsetHeight), ease: 'none',
    scrollTrigger: { start: 0, end: 800, scrub: true, invalidateOnRefresh: true }, // locked to the scroll position, no lag
  });
}

// fonts change text metrics: re-measure once they are in
document.fonts?.ready.then(() => ScrollTrigger.refresh());
