// Section 4 (Section4.astro): the photo holds still (pinned) while section 3 scrolls off it, and drifts up slowly
// meanwhile (parallax: about a tenth of the scroll speed). Transform only; sizes come from CSS.
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';

export function initSection4() {
  const s4 = document.querySelector('[data-s4]');
  if (!s4 || prefersReducedMotion()) return;
  const bg = s4.querySelector('.s4-bg');
  // starts lower (its extra 10% of height is above the screen) and rises to the Figma framing, bottom-anchored
  const tl = gsap.timeline().fromTo(bg, { yPercent: 9 }, { yPercent: 0, ease: 'none' });
  ScrollTrigger.create({
    trigger: s4, pin: true, start: 'top top',
    end: () => `+=${innerHeight}`, // section 3 overlaps this section by 100vh and has fully left by then
    invalidateOnRefresh: true, animation: tl, scrub: true,
  });
}
