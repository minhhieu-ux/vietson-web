// Section 5 (Section5.astro): the featured projects as a slideshow: full-screen project photos that stack
// (likova.space): the section is pinned and each next photo slides up over the one before, while the info box holds
// still over them; after the last one the photo and the box scroll away together. The box's progress bar follows the
// scroll (one segment per project, scrolling back runs it back); the project shown is the segment filling, its text
// cross-fades in the box. Reduced motion: normal scroll. The "Xem chi tiết" cursor over the photos (view-cursor.js),
// a click opens the project.
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { viewCursor } from './view-cursor.js';

// notch per project, in % of the box: [corner tl / tr / br / bl, width, height]. Figma Infor/1 462:52109 (596 × 480):
// the same 49 × 102 top-right notch for every project → 8.221% × 21.25% (more entries would move it between corners)
const NOTCHES = [['tr', 8.221, 21.25]];
const CORNERS = ['tl', 'tr', 'br', 'bl'];
const ENTER_HOLD = 0.7; // the first photo, coming in: share of the scroll it holds back (0.7: it moves at 30% of the page's pace)

export function initSection5() {
  const s5 = document.querySelector('[data-s5]');
  if (!s5) return;
  const reduce = prefersReducedMotion();
  const slides = s5.querySelector('[data-s5-slides]');
  const info = s5.querySelector('[data-s5-info]');
  const groups = [...info.querySelectorAll('[data-s5-i]')]; // card (title, facts) and foot (year, counter) per project
  const ofProject = (i) => groups.filter((g) => +g.dataset.s5I === i);
  const cards = [...info.querySelectorAll('.s5-card')];
  const items = [...s5.querySelectorAll('.s5-item')];
  const imgs = items.map((li) => li.querySelector('.s5-img'));
  const fills = [...info.querySelectorAll('.s5-fill')];
  const COUNT = items.length, last = COUNT - 1;

  // ---------- the notch: a 12-point polygon with a notch at every corner (w, h in %), all but one at 0 ----------
  const shape = Object.fromEntries(CORNERS.flatMap((c) => [[`${c}w`, 0], [`${c}h`, 0]]));
  const target = (i) => {
    const o = Object.fromEntries(CORNERS.flatMap((c) => [[`${c}w`, 0], [`${c}h`, 0]]));
    const [c, w, h] = NOTCHES[i % NOTCHES.length];
    o[`${c}w`] = w; o[`${c}h`] = h;
    return o;
  };
  const paintNotch = () => {
    const f = (v) => `${v.toFixed(3)}%`, { tlw, tlh, trw, trh, brw, brh, blw, blh } = shape;
    info.style.clipPath = `polygon(0 ${f(tlh)}, ${f(tlw)} ${f(tlh)}, ${f(tlw)} 0, ${f(100 - trw)} 0, ${f(100 - trw)} ${f(trh)}, 100% ${f(trh)}, `
      + `100% ${f(100 - brh)}, ${f(100 - brw)} ${f(100 - brh)}, ${f(100 - brw)} 100%, ${f(blw)} 100%, ${f(blw)} ${f(100 - blh)}, 0 ${f(100 - blh)})`;
  };
  Object.assign(shape, target(0)); paintNotch();

  // ---------- switching project in the box ----------
  let cur = 0;
  const show = (next) => {
    if (next === cur) return;
    const prev = cur, dir = next > prev ? 1 : -1;
    cur = next;
    groups.forEach((g) => {
      const i = +g.dataset.s5I, on = i === next;
      g.classList.toggle('is-on', on || i === prev); // the old one stays visible while it fades out
      if (g.classList.contains('s5-card')) {
        g.toggleAttribute('inert', !on);
        if (on) g.removeAttribute('aria-hidden'); else g.setAttribute('aria-hidden', 'true');
      }
    });
    const out = ofProject(prev).flatMap((g) => [...g.querySelectorAll('.s5-fx')]);
    const inn = ofProject(next).flatMap((g) => [...g.querySelectorAll('.s5-fx')]);
    gsap.killTweensOf([shape, ...out, ...inn]);
    if (reduce) {
      Object.assign(shape, target(next)); paintNotch();
      ofProject(prev).forEach((g) => g.classList.remove('is-on')); gsap.set([...out, ...inn], { clearProps: 'all' });
      return;
    }
    // the notch closes at its old corner while it opens at the new one
    gsap.to(shape, { ...target(next), duration: 0.8, ease: 'power3.inOut', onUpdate: paintNotch });
    gsap.to(out, { autoAlpha: 0, y: -12 * dir, duration: 0.35, ease: 'power2.in', stagger: 0.04,
      onComplete: () => { if (cur !== prev) ofProject(prev).forEach((g) => g.classList.remove('is-on')); } });
    gsap.fromTo(inn, { autoAlpha: 0, y: 16 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, delay: 0.3 });
  };

  // progress (as the hero's, home.js): one continuous position P in [0, COUNT] from the scroll; segment i is filled
  // by P − i (0…1) and the project shown is the segment filling, floor(P)
  const progress = (p) => {
    const P = Math.min(COUNT, Math.max(0, p * COUNT));
    fills.forEach((f, i) => { f.style.transform = `scaleX(${Math.min(1, Math.max(0, P - i))})`; });
    show(Math.min(last, Math.floor(P)));
  };
  const onScroll = (self) => progress(self.progress);

  // the photos open the project: the "Xem chi tiết" cursor follows the pointer over them (as on the hero's card); a
  // click opens the project shown (the box's link stays the keyboard way)
  const list = s5.querySelector('.s5-list');
  viewCursor(list, 'fp-cursor--s5');
  list.addEventListener('click', () => { const a = cards[cur].querySelector('.s5-link'); if (a) location.href = a.href; });

  // ---------- slideshow motion ----------
  gsap.context(() => {
    if (reduce) { // no stacking: the photos scroll normally and the box is moved down with the scroll over them
      ScrollTrigger.create({ trigger: slides, start: 'top top', end: 'bottom bottom', onUpdate: onScroll, onRefresh: onScroll });
      gsap.fromTo(info, { y: 0 }, {
        y: () => slides.offsetHeight - innerHeight, ease: 'none',
        scrollTrigger: { trigger: slides, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      });
      return;
    }
    // stacking (pattern of likova.space): the view is pinned for one screen per next photo; each next photo slides
    // up from the bottom over the one before, which stays put and only drifts up a little; inside its frame the photo
    // arriving lags behind (it emerges rather than being pushed in). The info box stays in the pinned stage; after
    // the pin the last photo and the box scroll away together.
    s5.classList.add('is-stack');
    const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 } });
    for (let i = 1; i <= last; i++) {
      tl.fromTo(items[i], { yPercent: 100 }, { yPercent: 0 }, i - 1)
        .fromTo(imgs[i], { yPercent: -30 }, { yPercent: 0 }, i - 1)
        .fromTo(imgs[i - 1], { yPercent: 0 }, { yPercent: -8, immediateRender: false }, i - 1);
    }
    // the last photo's see-through step (CSS clip-path on it): the photos under it would show in the cut while it
    // slides in, so they get the same hole, moving with it (evenodd polygon: the frame, then the hole)
    const stepH = () => 111 * Math.max(1, innerWidth / 1920); // --step-h
    let holeKey = '';
    const paintHoles = () => {
      const vh = innerHeight, top = (gsap.getProperty(items[last], 'yPercent') / 100) * vh + vh - stepH(); // the cut's top, in the stage
      const key = top >= vh ? 'none' : top.toFixed(1);
      if (key === holeKey) return;
      holeKey = key;
      // the hole reaches 2px past the step's left and top edges (under the last photo, which covers it there): edge on
      // edge, the two anti-aliased cuts left a 1px seam of the photo below
      const t = (top - 2).toFixed(1), b = (top + stepH() + 2).toFixed(1), x = 'calc(40% - 2px)';
      const clip = key === 'none' ? '' : `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x} ${t}px, 100% ${t}px, 100% ${b}px, ${x} ${b}px, ${x} ${t}px)`;
      for (let i = 0; i < last; i++) items[i].style.clipPath = clip;
    };
    tl.eventCallback('onUpdate', paintHoles);
    // coming in under the heading block: the first photo is nearly fixed (it holds back ENTER_HOLD of the scroll, so it
    // moves up at 30% of the page's pace: a parallax, not a photo sliding up from the bottom); its frame uncovers it.
    // (y in px: the photo's offset is −ENTER_HOLD × the frame's distance from the top of the screen, so its bottom
    // never rises above the screen's bottom)
    gsap.fromTo(imgs[0], { y: () => -ENTER_HOLD * innerHeight }, { y: 0, ease: 'none',
      scrollTrigger: { trigger: slides, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } });
    ScrollTrigger.create({
      trigger: slides, pin: true, start: 'top top',
      end: () => `+=${last * innerHeight}`,
      animation: tl, scrub: true, invalidateOnRefresh: true,
      onUpdate: onScroll, onRefresh: (self) => { onScroll(self); holeKey = ''; paintHoles(); },
    });
    // after the pin (the section's bottom reaching the screen's bottom = the pin's end). refreshPriority -1: measured
    // after the pin, so its spacing counts
    gsap.fromTo(imgs[last], { yPercent: 0 }, { yPercent: 8, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: s5, start: 'bottom bottom', end: 'bottom top', scrub: true, refreshPriority: -1 } });
    // as the section leaves, the left part of the bottom edge (over the box) rises to the step's level, closing it into
    // a straight edge (as section 2's bottom step), see-through like the step, while the edge goes from the bottom of
    // the screen to 15% from the top: a clip-path on the stage (the right part is cut by the photos themselves)
    // The right part is cut here too, 2px under the step's top (see-through there anyway): the last photo's own
    // clip-path let its bottom px row show along the step once it sits on a fractional px (a hairline down to section 6)
    const step = (self) => {
      const S = stepH(), L = (self.progress * S).toFixed(1), R = (S - 2).toFixed(1);
      slides.style.clipPath = self.progress <= 0 ? '' : `polygon(0 0, 100% 0, 100% calc(100% - ${R}px), calc(40% + 1px) calc(100% - ${R}px), calc(40% + 1px) calc(100% - ${L}px), 0 calc(100% - ${L}px))`; // 1px past the step's edge (see-through there anyway): no seam of the left part
    };
    ScrollTrigger.create({ trigger: s5, start: 'bottom bottom', end: () => `bottom ${0.15 * innerHeight}px`, invalidateOnRefresh: true, refreshPriority: -1, onUpdate: step, onRefresh: step });
  }, s5);
}
