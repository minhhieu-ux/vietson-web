// "Xem chi tiết" cursor (FeaturedProjects.astro #fp-cursor, Figma 337:8087): a frosted label that follows the pointer
// below-right of its tip while it is over a target; the system cursor stays. Used by the hero's project card
// (home.js) and section 5's photos (section5.js). Fine pointers only, not with reduced motion.
import { gsap, prefersReducedMotion } from './gsap-setup.js';

const OFF = 18; // label offset from the pointer tip
let tag, xTo, yTo;

export function viewCursor(target) {
  tag ??= document.getElementById('fp-cursor');
  if (!target || !tag || prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  xTo ??= gsap.quickTo(tag, 'x', { duration: 0.45, ease: 'power3.out' });
  yTo ??= gsap.quickTo(tag, 'y', { duration: 0.45, ease: 'power3.out' });
  target.addEventListener('pointerenter', (e) => {
    gsap.set(tag, { x: e.clientX + OFF, y: e.clientY + OFF });
    xTo(e.clientX + OFF); yTo(e.clientY + OFF);
    gsap.to(tag, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto', startAt: { scale: 0.7 } });
  });
  target.addEventListener('pointermove', (e) => { xTo(e.clientX + OFF); yTo(e.clientY + OFF); });
  target.addEventListener('pointerleave', () => {
    gsap.to(tag, { autoAlpha: 0, scale: 0.7, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
  });
}
