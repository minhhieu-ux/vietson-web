// Section 5 (Section5.astro): full-screen project photos that stack (likova.space): the section is pinned and each
// next photo slides up over the one before, while the info box holds still over them; after the last one the photo
// and the box scroll away together. The project shown switches as the next photo passes the middle of the screen:
// its text cross-fades (the box's notch can move per project: NOTCHES). Reduced motion: normal scroll.
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { viewCursor } from './view-cursor.js';

// notch per project, in % of the box: [corner tl / tr / br / bl, width, height]. Figma Infor 462:52109 (749 × 575):
// the same 88 × 234 top-right notch for every project → 11.749% × 40.696% (more entries would move it between corners)
const NOTCHES = [['tr', 11.749, 40.696]];
const CORNERS = ['tl', 'tr', 'br', 'bl'];

export function initSection5() {
  const s5 = document.querySelector('[data-s5]');
  if (!s5) return;
  const reduce = prefersReducedMotion();
  const info = s5.querySelector('[data-s5-info]');
  const cards = [...info.querySelectorAll('.s5-card')];
  const items = [...s5.querySelectorAll('.s5-item')];
  const imgs = items.map((li) => li.querySelector('.s5-img'));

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

  // ---------- switching project ----------
  let cur = 0;
  const show = (next) => {
    if (next === cur) return;
    const prev = cur, dir = next > prev ? 1 : -1;
    cur = next;
    cards.forEach((c, i) => {
      const on = i === next;
      c.classList.toggle('is-on', on || i === prev); // the old one stays visible while it fades out
      c.toggleAttribute('inert', !on);
      if (on) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    });
    const out = cards[prev].querySelectorAll('.s5-fx'), inn = cards[next].querySelectorAll('.s5-fx');
    gsap.killTweensOf([shape, ...out, ...inn]);
    if (reduce) {
      Object.assign(shape, target(next)); paintNotch();
      cards[prev].classList.remove('is-on'); gsap.set([...out, ...inn], { clearProps: 'all' });
      return;
    }
    // the notch closes at its old corner while it opens at the new one
    gsap.to(shape, { ...target(next), duration: 0.8, ease: 'power3.inOut', onUpdate: paintNotch });
    gsap.to(out, { autoAlpha: 0, y: -12 * dir, duration: 0.35, ease: 'power2.in', stagger: 0.04,
      onComplete: () => { if (cur !== prev) cards[prev].classList.remove('is-on'); } });
    gsap.fromTo(inn, { autoAlpha: 0, y: 16 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, delay: 0.3 });
  };

  // the photos are a link to the project shown: the "Xem chi tiết" cursor follows the pointer over them (as on the
  // hero's card) and a click opens it (the box's own link and button stay the keyboard / screen reader way)
  const list = s5.querySelector('.s5-list');
  viewCursor(list);
  list.addEventListener('click', () => { const a = cards[cur].querySelector('.s5-link'); if (a) location.href = a.href; });

  const last = items.length - 1;
  const pick = (self) => show(Math.round(self.progress * last));

  if (reduce) { // no stacking: the photos scroll normally and the box is moved down with the scroll over them
    ScrollTrigger.create({ trigger: s5, start: 'top top', end: 'bottom bottom', onUpdate: pick, onRefresh: pick });
    gsap.fromTo(info, { y: 0 }, {
      y: () => s5.offsetHeight - innerHeight, ease: 'none',
      scrollTrigger: { trigger: s5, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    });
    return;
  }

  // ---------- stacking (pattern of likova.space): the section is pinned for one screen per next photo ----------
  // each next photo slides up from the bottom over the one before, which stays put and only drifts up a little;
  // inside its frame the photo arriving lags behind (it emerges rather than being pushed in). The info box stays in
  // the pinned stage; after the pin the last photo and the box scroll away together.
  s5.classList.add('is-stack');
  const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 } });
  for (let i = 1; i <= last; i++) {
    tl.fromTo(items[i], { yPercent: 100 }, { yPercent: 0 }, i - 1)
      .fromTo(imgs[i], { yPercent: -30 }, { yPercent: 0 }, i - 1)
      .fromTo(imgs[i - 1], { yPercent: 0 }, { yPercent: -8, immediateRender: false }, i - 1);
  }
  // parallax as the stack comes in under section 4's sheet and as it leaves: the photo lags behind its frame
  gsap.fromTo(imgs[0], { yPercent: -8 }, { yPercent: 0, ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: s5, start: 'top bottom', end: 'top top', scrub: true } });
  const pin = ScrollTrigger.create({
    trigger: s5, pin: true, start: 'top top',
    end: () => `+=${last * innerHeight}`,
    animation: tl, scrub: true, invalidateOnRefresh: true,
    onUpdate: pick, onRefresh: pick,
  });
  gsap.fromTo(imgs[last], { yPercent: 0 }, { yPercent: 8, ease: 'none', immediateRender: false,
    scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight, scrub: true } });
  // the last photo's bottom edge steps up 111 at the right (.s5-step, section 6's colour); as the section leaves, the
  // left part (.s5-step-l) rises ahead of the page to the same level, closing it into a straight edge (as section 2's
  // bottom step), while the edge goes from the bottom of the screen to 15% from the top. Transform only; the photo's
  // frame clips it while it is below.
  // The info box rides up with it, so it stays 20 above the edge.
  const stepL = s5.querySelector('.s5-step-l');
  if (stepL) gsap.timeline({ defaults: { ease: 'none' },
    scrollTrigger: { start: () => pin.end, end: () => pin.end + 0.85 * innerHeight, scrub: true, invalidateOnRefresh: true } })
    .fromTo(stepL, { yPercent: 100 }, { yPercent: 0 }, 0)
    .fromTo(info, { y: 0 }, { y: () => -stepL.offsetHeight }, 0);
}
