// Letter popup (LetterModal.astro): a click on a [data-letter-open] button (the last section's client photo) opens
// the scan of the letter of the testimonial on show (the active [data-s7-slide]: data-letter, -letter-w, -letter-h).
// The letter comes as paper folded in three (as 2025.driftime.com): it rises tilted back, straightens, and unfolds by
// itself, top third first, then the bottom one; it stays a little bent at the folds, the creases showing. No X (user):
// a click anywhere or Escape folds it again and lets it fall. Meanwhile the smooth scroll is held, the focus stays in
// the popup, and on close it returns to the photo (keyboard only: ScrollSmoother would scroll to it).
import { gsap, holdScroll, prefersReducedMotion } from './gsap-setup.js';
import { viewCursor, hideViewCursor } from './view-cursor.js';

export function initLetterModal() {
  const lm = document.getElementById('lm');
  if (!lm) return;
  const box = lm.querySelector('.lm-box'), img = lm.querySelector('.lm-img'), scrim = lm.querySelector('.lm-scrim');
  const paper = lm.querySelector('.lm-paper');
  const top = lm.querySelector('.lm-panel--top'), bot = lm.querySelector('.lm-panel--bot');
  const reduce = prefersReducedMotion();
  let opener = null, isOpen = false, byKey = false, tl = null;
  // a click anywhere closes it: the frosted "Đóng" label follows the pointer over all of it (user)
  viewCursor(lm, 'fp-cursor--lm', () => lm.dataset.cursor);

  // a fold's angle (deg) and the shade that goes with it: the more it turns, the less light it catches
  const fold = (el, deg) => gsap.set(el, { rotationX: deg, '--sh': (Math.abs(deg) / 180) * 0.22 });
  const angle = { t: 0, b: 0 };
  const draw = () => { fold(top, angle.t); fold(bot, angle.b); };
  // folded: the top third over the front, the bottom one under it (a hair less than 180deg each, so the top stays in front)
  const FOLD_T = -178, FOLD_B = 179;
  // open: not quite flat, as a letter that was folded
  const REST_T = -2, REST_B = 2; // both thirds 2° towards you: the two creases alike (user); // a hint only (user: the creases must not get in the way of reading)

  const open = (btn, key) => {
    // the testimonial on show: slider() keeps its index on the section (data-s7-cur), set as soon as a change starts
    // (during the change both slides are .is-on, so the first .is-on could be the one leaving)
    const slides = [...document.querySelectorAll('[data-s7-slide]')];
    const cur = Number(document.querySelector('[data-s7-a]')?.dataset.s7Cur);
    const slide = Number.isInteger(cur) && slides[cur] ? slides[cur] : document.querySelector('[data-s7-slide].is-on');
    if (isOpen || !slide?.dataset.letter) return;
    isOpen = true; opener = btn; byKey = key;
    box.style.setProperty('--ar', `${slide.dataset.letterW} / ${slide.dataset.letterH}`);
    paper.style.setProperty('--src', `url("${slide.dataset.letter}")`);
    img.src = slide.dataset.letter;
    img.alt = slide.dataset.company || '';
    lm.hidden = false;
    document.documentElement.classList.add('lm-open'); // the page under it holds still (the logo strips pause: SectionClients.astro)
    holdScroll('letter', true);
    lm.focus({ preventScroll: true });
    tl?.kill();
    if (reduce) { angle.t = REST_T; angle.b = REST_B; draw(); return; }
    angle.t = FOLD_T; angle.b = FOLD_B; draw();
    gsap.set(box, { y: () => (innerHeight + box.offsetHeight) / 2, rotationX: 55, scale: 0.8 });
    gsap.set(scrim, { opacity: 0 });
    // the scan decoded first, so the panels don't come up blank (at most a short wait)
    Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]).then(() => {
      if (!isOpen) return;
      tl = gsap.timeline()
        .to(scrim, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .to(box, { y: 0, scale: 1, duration: 1.1, ease: 'power3.out' }, 0)
        .to(box, { rotationX: 0, duration: 1.4, ease: 'power2.inOut' }, 0.1)
        .to(angle, { t: REST_T, duration: 1.1, ease: 'power2.inOut', onUpdate: draw }, 0.45)
        .to(angle, { b: REST_B, duration: 1.1, ease: 'power2.inOut', onUpdate: draw }, 0.85);
    });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    const done = () => {
      lm.hidden = true; img.removeAttribute('src'); paper.style.removeProperty('--src');
      gsap.set([scrim, box, top, bot], { clearProps: 'all' });
    };
    holdScroll('letter', false);
    hideViewCursor();
    document.documentElement.classList.remove('lm-open');
    if (byKey) opener?.focus({ preventScroll: true });
    tl?.kill();
    if (reduce) { done(); return; }
    // folds back (bottom then top, quicker than it opened), tips back and falls
    tl = gsap.timeline({ onComplete: done })
      .to(angle, { b: FOLD_B, duration: 0.55, ease: 'power2.in', onUpdate: draw }, 0)
      .to(angle, { t: FOLD_T, duration: 0.55, ease: 'power2.in', onUpdate: draw }, 0.2)
      .to(box, { rotationX: 55, scale: 0.85, duration: 0.7, ease: 'power2.in' }, 0.35)
      .to(box, { y: () => (innerHeight + box.offsetHeight) / 2, duration: 0.7, ease: 'power3.in' }, 0.5)
      .to(scrim, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.7);
  };

  // ScrollSmoother scrolls to whatever gets focus: the popup keeps its focus events to itself, and a mouse press on
  // the photo doesn't focus it (the click still opens)
  lm.addEventListener('focusin', (e) => e.stopPropagation());
  document.addEventListener('mousedown', (e) => { if (e.target.closest('[data-letter-open]')) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-letter-open]');
    if (btn) { e.preventDefault(); open(btn, e.detail === 0); return; }
    if (isOpen && e.target.closest('[data-lm-close]')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') { e.preventDefault(); lm.focus({ preventScroll: true }); } // nothing to tab to: the popup keeps it
  });
}
