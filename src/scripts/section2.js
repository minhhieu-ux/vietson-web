// Section motion (markup hooks: data-heading, data-s2-* in SectionIntro.astro).
// Headings [data-heading] and the milestone numbers use revealText (pattern of edifis.ca).
// The rest of section 2 reveals once as it comes in, independent of the stepped transition.
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './gsap-setup.js';

// Text reveal (edifis.ca): per line a primary block scales in from the left (power4.inOut, 1s), flips its origin
// and scales out to the right; then the letters appear and spread from bunched-up (−1.4em × share) to their place.
// Lines follow each other by 0.1s; the whole thing runs at 1.25× speed.
export function revealText(el, { replay = false, start = 'top 90%' } = {}) {
  const split = SplitText.create(el, { type: 'lines,chars', linesClass: 'fx-line', charsClass: 'fx-char' });
  const tl = gsap.timeline({ paused: true }).timeScale(1.25);
  split.lines.forEach((line, i) => {
    const forme = document.createElement('span');
    forme.className = 'fx-forme'; forme.setAttribute('aria-hidden', 'true');
    line.prepend(forme);
    const chars = split.chars.filter((c) => line.contains(c));
    const o = 0.1 * i;
    gsap.set(chars, { autoAlpha: 0 });
    tl.set(forme, { transformOrigin: '0% 0%' }, o)
      .to(forme, { scaleX: 1, ease: 'power4.inOut', duration: 1 }, o)
      .set(forme, { transformOrigin: '100% 0%' }, o + 1)
      .to(forme, { scaleX: 0, ease: 'power4.inOut', duration: 1 }, o + 1)
      .set(chars, { autoAlpha: 1 }, o + 2); // letters only come out once the block has fully left
    chars.forEach((c, n) => tl.fromTo(c, { x: `${(-1.4 * n) / chars.length}em` }, { x: 0, duration: 1.4, ease: 'power2.out' }, o + 2));
  });
  const reset = () => { tl.pause(0); gsap.set(split.chars, { autoAlpha: 0 }); };
  ScrollTrigger.create(replay
    ? { trigger: el, start: 'top bottom', end: 'bottom top', onEnter: () => tl.restart(), onEnterBack: () => tl.restart(), onLeave: reset, onLeaveBack: reset }
    : { trigger: el, start, once: true, onEnter: () => tl.play() });
  return tl;
}

export function initHeadings(root = document) {
  root.querySelectorAll('[data-heading]').forEach((el) => revealText(el));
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
        const top = () => parseFloat(getComputedStyle(s2).getPropertyValue('--s2-top')) || 120;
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
    s2.querySelectorAll('.s2-num').forEach((el) => revealText(el, { start: 'top bottom' })); // once, as soon as it enters
    s2.querySelectorAll('.s2-stat-label').forEach((el) => {
      gsap.from(el, { y: 16, autoAlpha: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', once: true } });
    });

    ScrollTrigger.refresh();
  };
  (document.fonts?.ready || Promise.resolve()).then(run); // split after the web fonts so lines break right
}
