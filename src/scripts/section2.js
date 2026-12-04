// Section 2 content reveals (pattern of bfv-bp.webflow.io "philo"): runs once as each part comes in,
// independent of the stepped transition. Markup hooks: data-s2-* in SectionIntro.astro.
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './gsap-setup.js';

export function initSection2() {
  const s2 = document.querySelector('.s2');
  if (!s2 || prefersReducedMotion()) return;

  const run = () => {
    // headline: words rise out of a mask one after another, then the letters brighten with the scroll
    const title = s2.querySelector('[data-s2-title]');
    if (title) {
      const split = SplitText.create(title, { type: 'words,chars', mask: 'words' });
      gsap.from(split.words, {
        yPercent: 100, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.03,
        scrollTrigger: { trigger: title, start: 'top 82%', once: true },
      });
      gsap.fromTo(split.chars, { opacity: 0.2 }, {
        opacity: 1, ease: 'power1.inOut', stagger: 0.2,
        scrollTrigger: { trigger: title, start: 'top 75%', end: 'top 30%', scrub: true },
      });
    }

    // intro copy: line by line out of a mask
    const copy = s2.querySelector('[data-s2-copy]');
    if (copy) {
      const lines = SplitText.create(copy.querySelectorAll('p'), { type: 'lines', mask: 'lines' });
      gsap.from(lines.lines, {
        yPercent: 100, duration: 0.9, ease: 'power3.out', stagger: 0.06,
        scrollTrigger: { trigger: copy, start: 'top 85%', once: true },
      });
    }

    // small items: fade up
    s2.querySelectorAll('[data-s2-fade]').forEach((el) => {
      gsap.from(el, {
        y: 24, autoAlpha: 0, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    // divider draws from the left
    const line = s2.querySelector('.s2-line');
    if (line) gsap.from(line, { scaleX: 0, duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: line, start: 'top 90%', once: true } });

    // photos: rise and settle, the picture inside eases back from a slight zoom
    const cards = s2.querySelectorAll('[data-s2-grid] .s2-card');
    if (cards.length) {
      gsap.from(cards, {
        yPercent: 30, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: cards[0], start: 'top 92%', once: true },
      });
      gsap.from(s2.querySelectorAll('[data-s2-grid] img'), {
        scale: 1.25, duration: 1.6, ease: 'power3.out', stagger: 0.12, clearProps: 'transform',
        scrollTrigger: { trigger: cards[0], start: 'top 92%', once: true },
      });
    }
    ScrollTrigger.refresh();
  };
  (document.fonts?.ready || Promise.resolve()).then(run); // split after the web fonts so lines break right
}
