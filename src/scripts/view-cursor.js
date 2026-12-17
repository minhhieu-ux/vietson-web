// "Xem chi tiết" cursor (FeaturedProjects.astro #fp-cursor, Figma 337:8087): a frosted label that follows the pointer
// below-right of its tip while it is over a target; the system cursor stays. Used by the hero's project card
// (home.js), section 5's photos (section5.js) and the video popup's clip (video-modal.js: "Phát" / "Dừng", label
// given as a function). Fine pointers only, not with reduced motion.
import { gsap, prefersReducedMotion } from './gsap-setup.js';

const OFF = 18; // label offset from the pointer tip
let tag, xTo, yTo, base = '';

/** Changes the label while it is shown (e.g. the popup's "Phát" → "Dừng" when the clip starts). */
export function setViewCursorText(text) { if (tag) tag.textContent = text; }

let muted = false;
/** Hides the label while over part of a target (the popup clip's own controls), shows it again after. */
export function muteViewCursor(on) {
  if (!tag || on === muted) return;
  muted = on;
  gsap.to(tag, on ? { autoAlpha: 0, scale: 0.7, duration: 0.2, ease: 'power2.in', overwrite: 'auto' }
    : { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
}

// variant: a modifier class on the label while it is over this target (e.g. 'fp-cursor--s5'); label: a function giving
// its text there (default: the "Xem chi tiết" in the markup)
// the label lives in FeaturedProjects.astro on the home page; other pages get one made here (for the popups' "Đóng")
const getTag = () => {
  if (tag) return tag;
  tag = document.getElementById('fp-cursor');
  if (!tag) {
    tag = Object.assign(document.createElement('div'), { className: 'fp-cursor', id: 'fp-cursor' });
    tag.setAttribute('aria-hidden', 'true');
    document.body.append(tag);
  }
  return tag;
};

/** Hides the label at once (a popup closing under a still pointer: its box gets no pointerleave). */
export function hideViewCursor() { if (tag) gsap.to(tag, { autoAlpha: 0, scale: 0.7, duration: 0.2, ease: 'power2.in', overwrite: 'auto' }); }

export function viewCursor(target, variant, label) {
  getTag();
  if (!target || !tag || prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  base ||= tag.textContent;
  xTo ??= gsap.quickTo(tag, 'x', { duration: 0.45, ease: 'power3.out' });
  yTo ??= gsap.quickTo(tag, 'y', { duration: 0.45, ease: 'power3.out' });
  target.addEventListener('pointerenter', (e) => {
    tag.classList.forEach((c) => c.startsWith('fp-cursor--') && tag.classList.remove(c));
    if (variant) tag.classList.add(variant);
    tag.textContent = label ? label() : base;
    muted = false;
    gsap.set(tag, { x: e.clientX + OFF, y: e.clientY + OFF });
    xTo(e.clientX + OFF); yTo(e.clientY + OFF);
    gsap.to(tag, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto', startAt: { scale: 0.7 } });
  });
  target.addEventListener('pointermove', (e) => { xTo(e.clientX + OFF); yTo(e.clientY + OFF); });
  target.addEventListener('pointerleave', () => {
    gsap.to(tag, { autoAlpha: 0, scale: 0.7, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
  });
}
