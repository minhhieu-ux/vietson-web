// Letter popup (LetterModal.astro): a click on a [data-letter-open] button (the last section's client photo) opens
// the scan of the letter of the testimonial on show (the active [data-s7-slide]: data-letter, -letter-w, -letter-h).
// As the video popup (video-modal.js): the letter slides up from below the screen, the backdrop fades in; closes on
// the X, Escape or a click on the backdrop; meanwhile the smooth scroll is held, Tab stays on the X, and on close the
// focus returns to the photo (keyboard only: ScrollSmoother would scroll to it).
import { gsap, holdScroll, prefersReducedMotion } from './gsap-setup.js';

export function initLetterModal() {
  const lm = document.getElementById('lm');
  if (!lm) return;
  const box = lm.querySelector('.lm-box'), img = lm.querySelector('.lm-img');
  const scrim = lm.querySelector('.lm-scrim'), closeBtn = lm.querySelector('.lm-close');
  const reduce = prefersReducedMotion();
  let opener = null, isOpen = false, byKey = false;

  const open = (btn, key) => {
    // the testimonial on show: slider() keeps its index on the section (data-s7-cur), set as soon as a change starts
    // (during the change both slides are .is-on, so the first .is-on could be the one leaving)
    const slides = [...document.querySelectorAll('[data-s7-slide]')];
    const cur = Number(document.querySelector('[data-s7-a]')?.dataset.s7Cur);
    const slide = Number.isInteger(cur) && slides[cur] ? slides[cur] : document.querySelector('[data-s7-slide].is-on');
    if (isOpen || !slide?.dataset.letter) return;
    isOpen = true; opener = btn; byKey = key;
    box.style.setProperty('--ar', `${slide.dataset.letterW} / ${slide.dataset.letterH}`);
    img.src = slide.dataset.letter;
    img.alt = slide.dataset.company || '';
    lm.hidden = false;
    document.documentElement.classList.add('lm-open'); // the page under it holds still (the logo strips pause: SectionClients.astro)
    holdScroll('letter', true);
    gsap.killTweensOf([scrim, box]);
    if (!reduce) {
      gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
      gsap.fromTo(box, { y: () => (innerHeight + box.offsetHeight) / 2 }, { y: 0, duration: 1.2, ease: 'power3.out', delay: 0.05 });
    }
    (byKey ? closeBtn : lm).focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    const done = () => { lm.hidden = true; img.removeAttribute('src'); gsap.set([scrim, box], { clearProps: 'all' }); };
    holdScroll('letter', false);
    document.documentElement.classList.remove('lm-open');
    if (byKey) opener?.focus({ preventScroll: true });
    if (reduce) { done(); return; }
    gsap.killTweensOf([scrim, box]);
    gsap.to(box, { y: (innerHeight + box.offsetHeight) / 2, duration: 0.8, ease: 'power3.in' });
    gsap.to(scrim, { opacity: 0, duration: 0.55, ease: 'power2.inOut', delay: 0.4, onComplete: done });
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
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); } // the X is the only stop
  });
}
