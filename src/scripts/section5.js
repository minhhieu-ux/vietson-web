// Section 5 (Section5.astro): the featured projects as a slideshow: full-screen project photos that stack
// (likova.space): the section is pinned and each next photo slides up over the one before, while the info box holds
// still over them; after the last one the photo and the box scroll away together. The box's progress bar follows the
// scroll (one segment per project, scrolling back runs it back); the project shown is the segment filling, its text
// cross-fades in the box. Reduced motion: normal scroll. The "Xem chi tiết" cursor over the photos (view-cursor.js),
// a click opens the project detail popup (project-detail.js).
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { viewCursor } from './view-cursor.js';

const ENTER_HOLD = 0.7; // the first photo, coming in: share of the scroll it holds back (0.7: it moves at 30% of the page's pace)

export function initSection5() {
  const s5 = document.querySelector('[data-s5]');
  if (!s5) return;
  const reduce = prefersReducedMotion();
  const slides = s5.querySelector('[data-s5-slides]');
  const info = s5.querySelector('[data-s5-info]');
  const groups = [...info.querySelectorAll('[data-s5-i]')]; // one card per project (title, year, facts)
  const ofProject = (i) => groups.filter((g) => +g.dataset.s5I === i);
  const cards = [...info.querySelectorAll('.s5-card')];
  const items = [...s5.querySelectorAll('.s5-item')];
  const imgs = items.map((li) => li.querySelector('.s5-img'));
  const fills = [...info.querySelectorAll('.s5-fill')];
  const COUNT = items.length, last = COUNT - 1;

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
    gsap.killTweensOf([...out, ...inn]);
    if (reduce) {
      ofProject(prev).forEach((g) => g.classList.remove('is-on')); gsap.set([...out, ...inn], { clearProps: 'all' });
      return;
    }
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

  // the photos open the project detail (project-detail.js): the "Xem chi tiết" cursor follows the pointer over them
  // (as on the hero's card); a click opens the project shown; the box's title link does the same (the keyboard way)
  const list = s5.querySelector('.s5-list');
  viewCursor(list, 'fp-cursor--s5');
  // the page behind the popup lands on that project's own screen first (its photo full screen, wherever the click
  // came, e.g. while the section was still coming in): a quick scroll to it, while the popup opens (project-detail.js
  // holds the scroll only once it is there: detail.until)
  let pinST = null; // set below: the trigger that runs the stack (project i is full screen at its start + i screens)
  const settle = (index) => {
    if (!pinST) return null;
    const y = pinST.start + index * innerHeight, sm = getSmoother();
    const from = sm ? sm.scrollTop() : scrollY;
    if (Math.abs(from - y) < 2) return null;
    const o = { v: from };
    return new Promise((done) => gsap.to(o, {
      v: y, duration: 0.6, ease: 'power3.inOut', overwrite: true,
      onUpdate: () => (sm ? sm.scrollTo(o.v, false) : scrollTo(0, o.v)), onComplete: done,
    }));
  };
  const openDetail = (index, byKey) => document.dispatchEvent(new CustomEvent('vs:project-open', { detail: { index, byKey, until: settle(index) } }));
  list.addEventListener('click', () => openDetail(cur, false));
  info.addEventListener('click', (e) => {
    const a = e.target.closest('[data-s5-open]');
    if (!a) return;
    e.preventDefault();
    openDetail(+a.dataset.s5Open, e.detail === 0); // detail 0: Enter on the link
  });

  // ---------- slideshow motion ----------
  gsap.context(() => {
    if (reduce) { // no stacking: the photos scroll normally and the box is moved down with the scroll over them
      pinST = ScrollTrigger.create({ trigger: slides, start: 'top top', end: 'bottom bottom', onUpdate: onScroll, onRefresh: onScroll });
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
    // coming in under the heading block: the first photo is nearly fixed (it holds back ENTER_HOLD of the scroll, so it
    // moves up at 30% of the page's pace: a parallax, not a photo sliding up from the bottom); its frame uncovers it.
    // (y in px: the photo's offset is −ENTER_HOLD × the frame's distance from the top of the screen, so its bottom
    // never rises above the screen's bottom)
    gsap.fromTo(imgs[0], { y: () => -ENTER_HOLD * innerHeight }, { y: 0, ease: 'none',
      scrollTrigger: { trigger: slides, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } });
    pinST = ScrollTrigger.create({
      trigger: slides, pin: true, start: 'top top',
      end: () => `+=${last * innerHeight}`,
      animation: tl, scrub: true, invalidateOnRefresh: true,
      onUpdate: onScroll, onRefresh: onScroll,
    });
    // after the pin (the section's bottom reaching the screen's bottom = the pin's end). refreshPriority -1: measured
    // after the pin, so its spacing counts
    gsap.fromTo(imgs[last], { yPercent: 0 }, { yPercent: 8, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: s5, start: 'bottom bottom', end: 'bottom top', scrub: true, refreshPriority: -1 } });
  }, s5);
}
