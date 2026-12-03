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
  const panels = pn.children;
  const hasPreloader = !!scene && !prefersReducedMotion();
  let tl;

  gsap.matchMedia().add({ motion: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    const m = ctx.conditions.motion;
    // menu: panels slide out from the rail, one after another
    tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: m ? 0.5 : 0.01 } })
      .set(pn, { visibility: 'visible' })
      .fromTo(panels, { x: m ? 48 : 0, autoAlpha: 0, clipPath: 'inset(0 0 0 100%)' }, { x: 0, autoAlpha: 1, clipPath: 'inset(0 0 0 0%)', stagger: m ? 0.07 : 0 })
      .from(pn.querySelectorAll('li'), { y: m ? 12 : 0, autoAlpha: 0, duration: m ? 0.35 : 0.01, stagger: m ? 0.025 : 0 }, m ? 0.2 : 0);

    // entrance: after the 3D preloader on the home page, almost at once elsewhere
    if (m) {
      const entrance = gsap.timeline({ delay: hasPreloader ? 3.1 : 0.2, defaults: { ease: 'power3.out' } })
        .from(logo, { y: -24, autoAlpha: 0, duration: 0.8 })
        .from(rail.children, { x: 40, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '<.1');
      const feat = document.querySelector('.feat');
      if (feat) entrance.from(feat, { yPercent: 12, autoAlpha: 0, duration: 0.7 }, '<.15');
    }
  });

  // closing: the panels drop under gravity, then the menu resets for the next open
  let fall;
  const reset = () => { gsap.set(panels, { clearProps: 'transform' }); tl.pause(0); gsap.set(pn, { visibility: 'hidden' }); };
  const drop = () => {
    tl.pause();
    if (prefersReducedMotion()) return reset();
    const R = gsap.utils.random;
    fall = gsap.to([...panels].reverse(), {
      y: () => innerHeight * 1.15, x: () => R(-70, 50), rotation: () => R(-32, 24),
      duration: () => R(0.75, 1), ease: 'power2.in', stagger: 0.06, overwrite: true, onComplete: reset,
    });
  };

  const isOpen = () => rail.classList.contains('open');
  const setOpen = (o) => {
    rail.classList.toggle('open', o);
    btn.setAttribute('aria-expanded', String(o));
    btn.setAttribute('aria-label', o ? btn.dataset.labelClose : btn.dataset.labelOpen);
    pn.setAttribute('aria-hidden', String(!o));
    // push the 3D scene left while the menu is open, ease it back on close
    if (scene) gsap.to(scene, { x: o ? -(Math.min(pn.offsetWidth * 0.6, innerWidth * 0.25) + innerWidth * 0.1) : 0, duration: o ? 0.9 : 1.1, ease: o ? 'power3.out' : 'power3.inOut', overwrite: 'auto' });
    if (o) {
      if (fall) { fall.kill(); fall = null; gsap.set(panels, { clearProps: 'transform' }); }
      tl.timeScale(1).play(0);
      showRail(true);
    } else drop();
  };

  // nav + CTA hide on the way down, return on the way up (the menu button always stays)
  const hideable = rail.querySelectorAll('.rnav, .cta');
  let railShown = true;
  function showRail(v) {
    if (v === railShown) return;
    railShown = v;
    gsap.to(hideable, { xPercent: v ? 0 : 120, autoAlpha: v ? 1 : 0, duration: v ? 0.5 : 0.4, ease: v ? 'power3.out' : 'power2.in', stagger: v ? 0.06 : 0, overwrite: 'auto' });
  }
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      if (isOpen()) return;
      if (self.scroll() < 60) showRail(true); else showRail(self.direction < 0);
    },
  });

  btn.addEventListener('click', () => setOpen(!isOpen()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { setOpen(false); btn.focus(); } });
  addEventListener('pointerdown', (e) => { if (isOpen() && !pn.contains(e.target) && !rail.contains(e.target)) setOpen(false); });
}

// logo: 50vw on the hero, shrinks to 64px tall over the first 800px of scroll
if (logo) {
  gsap.to(logo, {
    scale: () => Math.min(1, 64 / logo.offsetHeight), ease: 'none',
    scrollTrigger: { start: 0, end: 800, scrub: 1.2, invalidateOnRefresh: true },
  });
}

// fonts change text metrics: re-measure once they are in
document.fonts?.ready.then(() => ScrollTrigger.refresh());
