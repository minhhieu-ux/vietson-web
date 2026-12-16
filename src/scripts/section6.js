// Section 6 (Section6.astro): likova.space-style figures over the 3D stadium. The layer (.s6-ui) is pinned for the
// whole section; the section's scroll (its top at the screen's top → its end, the same as the build's) is split
// into one stretch per figure. The figures follow the scene's speed-limited progress (stadium-scene.js onProgress,
// STADIUM.maxRate), so the camera, the build and the numbers stay together however fast the page is scrolled. The
// hairline's segment of each figure fills with its stretch (white over the 20% track, both ways); the figure shown is
// the stretch's: changing, the old one's words and digits slide up out of their masks and the new one's come in from
// below, one after another (scrolling back: the other way round). Before the section's top reaches the screen's top
// no figure shows.
// No snap: with ScrollSmoother's lag a snap measured the smoothed position, behind where the visitor was going, and
// pulled them back; the speed limit (STADIUM.maxRate) already plays every step.
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';

const IN = { duration: 0.9, ease: 'power3.out', stagger: 0.035 };
const OUT = { duration: 0.5, ease: 'power2.in', stagger: 0.02 };

/** @returns {{ set: (p: number) => void } | null} set: the progress to show (from the scene, every frame it moves) */
export function initSection6() {
  const scene = document.querySelector('[data-s6-scene]'), ui = document.querySelector('[data-s6-ui]');
  if (!scene || !ui) return null;
  const reduce = prefersReducedMotion();
  const figs = [...ui.querySelectorAll('[data-s6-fig]')].map((el) => [...el.querySelectorAll('.s6-w')]);
  const fills = [...ui.querySelectorAll('.s6-fill')];
  const N = figs.length;
  gsap.set(figs.flat(), { y: 0, yPercent: 110 }); // waiting below their masks (CSS has them there before this runs)

  let shown = -1, lastP = 0;
  function show(i, dir) {
    if (i === shown) return;
    const old = shown; shown = i;
    if (old >= 0) {
      if (reduce) gsap.set(figs[old], { yPercent: 110 });
      else gsap.to(figs[old], { yPercent: -110 * dir, ...OUT, overwrite: true });
    }
    if (i >= 0) {
      if (reduce) gsap.set(figs[i], { yPercent: 0 });
      else gsap.fromTo(figs[i], { yPercent: 110 * dir }, { yPercent: 0, ...IN, delay: old >= 0 ? 0.15 : 0, overwrite: true });
    }
  }
  const set = (p) => {
    const dir = p < lastP ? -1 : 1; lastP = p;
    fills.forEach((f, k) => gsap.set(f, { scaleX: Math.min(1, Math.max(0, p * N - k)) }));
    show(p <= 0 ? -1 : Math.min(N - 1, Math.floor(p * N)), dir);
  };
  ScrollTrigger.create({
    // after stadium-scene.js has sized the section (refreshPriority: it sizes it on refreshInit)
    trigger: scene, start: 'top top', end: 'bottom bottom', pin: ui, pinSpacing: false, invalidateOnRefresh: true, refreshPriority: -2,
    onUpdate: reduce ? (self) => set(self.progress) : undefined, // with reduced motion the scene follows at once anyway
  });
  return { set };
}
