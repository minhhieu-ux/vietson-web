// Section motion (markup hooks: data-heading, data-s2-* in SectionIntro.astro).
// Headings [data-heading] use revealText (pattern of edifis.ca); milestone numbers count up once.
// The intro copy fills in with the scroll (scrubbed); the rest of section 2 reveals once as it comes in,
// independent of the stepped transition.
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion, refreshSoon, WIDE } from './gsap-setup.js';

// Text reveal (edifis.ca): per line a primary block scales in from the left (power4.inOut, 1s), flips its origin
// and scales out to the right; the text wipes in right behind the block's trailing edge (same ease and timing),
// so it shows while the block leaves instead of after. Lines follow each other by 0.1s; the whole thing runs at 1.25× speed.
// trigger: element that starts it (default: the heading itself) · auto: false → no scroll trigger, the caller plays the timeline
export function revealText(el, { start = 'top 90%', auto = true, trigger = el, pinnedContainer } = {}) {
  const split = SplitText.create(el, { type: 'lines', linesClass: 'fx-line' });
  const tl = gsap.timeline({ paused: true }).timeScale(1.25);
  const hidden = 'inset(-0.5em 100% -0.5em 0%)', shown = 'inset(-0.5em 0% -0.5em 0%)'; // room for accents
  split.lines.forEach((line, i) => {
    // the text goes in its own span so it can be wiped in without clipping the block
    const text = document.createElement('span');
    text.className = 'fx-text';
    text.append(...line.childNodes);
    const forme = document.createElement('span');
    forme.className = 'fx-forme'; forme.setAttribute('aria-hidden', 'true');
    line.append(forme, text);
    const o = 0.1 * i;
    gsap.set(text, { clipPath: hidden });
    tl.set(forme, { transformOrigin: '0% 0%' }, o)
      .to(forme, { scaleX: 1, ease: 'power4.inOut', duration: 1 }, o)
      .set(forme, { transformOrigin: '100% 0%' }, o + 1)
      .to(forme, { scaleX: 0, ease: 'power4.inOut', duration: 1 }, o + 1)
      .fromTo(text, { clipPath: hidden }, { clipPath: shown, ease: 'power4.inOut', duration: 1, immediateRender: false }, o + 1)
      .set(text, { clipPath: 'none' }, o + 2);
  });
  tl.eventCallback('onComplete', () => split.revert()); // back to plain text: lines wrap naturally on any later resize
  if (auto) ScrollTrigger.create({ trigger, start, pinnedContainer, once: true, onEnter: () => tl.play() }); // pinnedContainer: el sits in a pinned element
  return tl;
}

export function initHeadings(root = document) {
  root.querySelectorAll('[data-heading]').forEach((el) => revealText(el));
}

// numbers count up once, as soon as they enter: data-count (target), data-thousands (separator)
function countUp(el, trigger = el, start = 'top bottom') {
  const to = Number(el.dataset.count), sep = el.dataset.thousands || '';
  const fmt = (n) => { const v = String(Math.round(n)); return sep ? v.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : v; };
  const o = { n: 0 };
  el.textContent = fmt(0);
  gsap.to(o, {
    n: to, duration: to > 100 ? 1.8 : 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.n); },
    scrollTrigger: { trigger, start, once: true },
  });
}

export function initSection2() {
  const s2 = document.querySelector('.s2');
  if (!s2 || prefersReducedMotion()) return;

  // the heading block (tag + headline) sits 48 from the top while pinned, where the logo would be: when the logo comes
  // back (scrolling up, site.js 'vs:logo') it slides down to make room under it: logo 20 + 48, + 64 air (Figma 341:8384)
  const head = s2.querySelector('.s2-head');
  if (head) {
    const room = () => 84 * Math.max(1, innerWidth / 1920);
    let shown = true; // the logo shows on load
    const place = (instant) => gsap.to(head, { y: shown ? room() : 0, duration: instant ? 0 : shown ? 0.6 : 0.45,
      ease: shown ? 'power3.out' : 'power2.inOut', overwrite: 'auto' });
    place(true);
    document.addEventListener('vs:logo', (e) => { shown = e.detail.shown; place(); });
    addEventListener('resize', () => place(true));
  }

  const run = () => {
    initHeadings(s2);

    // left group stays put while the milestones scroll (ScrollSmoother needs a pin, not position: sticky)
    const sticky = s2.querySelector('[data-s2-sticky]');
    const row = s2.querySelector('.s2-row');
    if (sticky && row) {
      gsap.matchMedia().add(WIDE, () => {
        const U = () => Math.max(1, innerWidth / 1920);
        const top = () => 48 * U(); // = --s2-top (SectionIntro.astro)
        ScrollTrigger.create({
          trigger: sticky, pin: true, pinSpacing: false,
          start: () => `top top+=${top()}`,
          endTrigger: row, end: () => `bottom bottom-=${20 * U()}`, // = --pad
        });
      });
    }

    // intro copy: the letters fill in with the scroll, left to right and line by line, from 20% to full ink, with a
    // soft edge a few letters wide (scrubbed, so scrolling back empties it again). Split into words (so lines wrap at
    // word boundaries as before) and letters; autoSplit re-splits when the text reflows (font size / width change).
    const copy = s2.querySelector('[data-s2-copy]');
    if (copy) {
      // screen readers read a plain copy of each paragraph; the split letters (visual only) are hidden from them
      const parts = [...copy.querySelectorAll('p')].map((p) => {
        const text = p.textContent;
        p.textContent = '';
        const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
        const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true'); vis.textContent = text;
        p.append(sr, vis);
        return vis;
      });
      SplitText.create(parts, {
        type: 'words,chars', tag: 'span', autoSplit: true, aria: 'none',
        onSplit: (self) => gsap.fromTo(self.chars, { opacity: 0.2 }, {
          opacity: 1, ease: 'none', duration: 0.6, stagger: 0.1,
          scrollTrigger: { trigger: copy, start: 'top 85%', end: 'bottom 40%', scrub: true },
        }),
      });
    }

    // labels and the button: fade up
    s2.querySelectorAll('[data-s2-fade]').forEach((el) => {
      gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', once: true } });
    });

    // client logos, top to bottom (row 1 → 3): each cell's hairline draws from left to right (left edge, then top and
    // bottom run across, then the right edge; transform only) while its logo slides down into place (clipped by the cell)
    const cells = s2.querySelectorAll('[data-s2-stairs] .s2-cell');
    if (cells.length) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: cells[0], start: 'top 90%', once: true } });
      cells.forEach((cell, i) => {
        const [t, r, b, l] = cell.querySelectorAll('.s2-edge');
        const draw = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
          .fromTo(l, { scaleY: 0 }, { scaleY: 1, duration: 0.2 })
          .fromTo([t, b], { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, 0.1)
          .fromTo(r, { scaleY: 0 }, { scaleY: 1, duration: 0.2 }, 0.6);
        draw.progress(0);
        const o = 0.12 * i;
        tl.to(draw, { progress: 1, duration: 1.1, ease: 'power2.inOut' }, o)
          .from(cell.querySelector('.s2-logo'), { yPercent: -140, autoAlpha: 0, duration: 0.9, ease: 'power3.out' }, o + 0.15);
      });
    }

    // milestones, row by row on the first pass: the divider draws from the left, the number and its label
    // slide up out of a mask, the number counts up
    s2.querySelectorAll('.s2-stat').forEach((row) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } });
      tl.from(row.querySelector('.s2-line'), { scaleX: 0, duration: 1.2, ease: 'power3.inOut' });
      const num = row.querySelector('.s2-num'), label = row.querySelector('.s2-stat-label');
      if (num) tl.from(num, { yPercent: 105, duration: 0.9, ease: 'power3.out' }, 0.15);
      if (label) tl.from(label, { yPercent: 105, duration: 0.8, ease: 'power3.out' }, 0.25);
      const count = row.querySelector('[data-count]');
      if (count) countUp(count, row, 'top 88%');
    });

    // bottom-right step: hangs 160px below the section as its bottom edge comes in, then rises with the scroll until
    // it is flush with the rest of the edge (level by the time that edge reaches the top 15% of the screen).
    // The right column rides on it: it starts 48px above the step's bottom edge (CSS margin-bottom) and rises a little
    // faster than the page until its last label is level with the client logos again. Transform only.
    const tail = s2.querySelector('.s2-tail');
    const right = s2.querySelector('.s2-right');
    if (tail) {
      gsap.matchMedia().add({ wide: WIDE, any: 'all' }, (ctx) => { // 'any': the step runs on every width
        const tl = gsap.timeline({
          scrollTrigger: { trigger: s2, start: 'bottom bottom', end: 'bottom 15%', scrub: true, invalidateOnRefresh: true },
        });
        tl.fromTo(tail, { y: 0 }, { y: () => -tail.offsetHeight, ease: 'none' }, 0);
        // lift = the column's overhang below the row (CSS margin-bottom of .s2-right, negative)
        if (right && ctx.conditions.wide) tl.fromTo(right, { y: 0 }, { y: () => parseFloat(getComputedStyle(right).marginBottom) || 0, ease: 'none' }, 0);
      });
    }

    refreshSoon();
  };
  (document.fonts?.ready || Promise.resolve()).then(run); // split after the web fonts so lines break right
}
