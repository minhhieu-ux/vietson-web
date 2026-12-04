// Section motion (markup hooks: data-heading, data-s2-* in SectionIntro.astro).
// Headings [data-heading]: every line rises out of its own mask with a slight sideways slide, alternating
// direction, scrubbed with the scroll (pattern of leoparpeix.com). Applies to every section heading.
// The rest of section 2 reveals once as it comes in, independent of the stepped transition.
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './gsap-setup.js';

export function initHeadings(root = document) {
  root.querySelectorAll('[data-heading]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'h-line' });
    gsap.fromTo(split.lines,
      { yPercent: 130, xPercent: (i) => (i % 2 ? -5 : 5) },
      {
        yPercent: 0, xPercent: 0, ease: 'power2.out', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.4 },
      });
  });
}

// numbers count up once: data-count (target), data-suffix (text after it), data-thousands (separator)
function countUp(el) {
  const to = Number(el.dataset.count), suffix = el.dataset.suffix || '', sep = el.dataset.thousands || '';
  const fmt = (n) => {
    const s = String(Math.round(n));
    return (sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s) + suffix;
  };
  const o = { n: 0 };
  el.textContent = fmt(0);
  // plays every time the number comes into view (from below or from above)
  const tween = gsap.to(o, { n: to, duration: to > 100 ? 1.8 : 1.4, ease: 'power3.out', paused: true, onUpdate: () => { el.textContent = fmt(o.n); } });
  ScrollTrigger.create({
    trigger: el, start: 'top bottom', end: 'bottom top',
    onEnter: () => tween.restart(), onEnterBack: () => tween.restart(),
    onLeave: () => { tween.pause(0); el.textContent = fmt(0); }, onLeaveBack: () => { tween.pause(0); el.textContent = fmt(0); },
  });
}

export function initSection2() {
  const s2 = document.querySelector('.s2');
  if (!s2 || prefersReducedMotion()) return;

  const run = () => {
    initHeadings(s2);

    // left group stays put while the milestones scroll (ScrollSmoother needs a pin, not position: sticky)
    const sticky = s2.querySelector('[data-s2-sticky]');
    const row = s2.querySelector('.s2-row');
    if (sticky && row) {
      gsap.matchMedia().add('(min-width: 901px)', () => {
        const top = () => parseFloat(getComputedStyle(s2).getPropertyValue('--s2-top')) || 136;
        ScrollTrigger.create({
          trigger: sticky, pin: true, pinSpacing: false,
          start: () => `top top+=${top()}`,
          endTrigger: row, end: () => 'bottom bottom-=24',
        });
      });
    }

    // intro copy: line by line out of a mask
    const copy = s2.querySelector('[data-s2-copy]');
    if (copy) {
      const lines = SplitText.create(copy.querySelectorAll('p'), { type: 'lines', mask: 'lines' });
      gsap.from(lines.lines, {
        yPercent: 100, duration: 0.9, ease: 'power3.out', stagger: 0.06,
        scrollTrigger: { trigger: copy, start: 'top bottom', once: true },
      });
    }

    // labels and the button: fade up
    s2.querySelectorAll('[data-s2-fade]').forEach((el) => {
      gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', once: true } });
    });

    // client logos: the staircase builds up cell by cell (row 1 → 3), logos settle in
    const cells = s2.querySelectorAll('[data-s2-stairs] .s2-cell');
    if (cells.length) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: cells[0], start: 'top bottom', once: true } });
      tl.from(cells, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut', stagger: 0.09 })
        .from(s2.querySelectorAll('[data-s2-stairs] .s2-logo'), { autoAlpha: 0, scale: 0.85, duration: 0.8, ease: 'power3.out', stagger: 0.09 }, 0.35)
        .set(cells, { clearProps: 'clipPath' });
    }

    // milestones: dividers draw from the left, numbers count up
    s2.querySelectorAll('.s2-line').forEach((line) => {
      gsap.from(line, { scaleX: 0, duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: line, start: 'top bottom', once: true } });
    });
    s2.querySelectorAll('[data-count]').forEach(countUp);
    s2.querySelectorAll('.s2-stat-label').forEach((el) => {
      gsap.from(el, { y: 16, autoAlpha: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', once: true } });
    });

    ScrollTrigger.refresh();
  };
  (document.fonts?.ready || Promise.resolve()).then(run); // split after the web fonts so lines break right
}
