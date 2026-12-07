// Home page only: the 3D hero, the featured projects, the section 2 transition and the wiring of sections 3–5.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';
import { SCENE } from './scene/config.js';
import { initSection2 } from './section2.js';
import { initSection3 } from './section3.js';
import { initSection4 } from './section4.js';
import { initSection5 } from './section5.js';
import { initVideoModal } from './video-modal.js';

getSmoother();

// the 3D canvas is hidden (which also pauses its render loop, hero-scene.js) once section 2's steps cover it
const sceneEl = document.getElementById('scene');

// hero mini slideshow (FeaturedProjects.astro, data/hero-slides.ts): the slides take turns over the first part of the
// 3D story, from the end of the preloader until the crane has seated the last girder and starts to leave;
// then the strip and the scroll-down button step out. Scrolling back brings them in again. At the very top of the
// page, scrolling up (the wheel) runs the slides back, round and round with no end.
const fp = document.getElementById('fp');
const fpTrack = document.getElementById('track');
if (fp && fpTrack) {
  const reduce = prefersReducedMotion();
  const card = document.getElementById('fp-card');
  const arrow = document.getElementById('fp-arrow');
  const sdown = document.getElementById('sdown');
  const imgs = [...fp.querySelectorAll('.fp-img')];
  const COUNT = imgs.length;
  const END = SCENE.scroll.craneReturnStart + 0.25 * SCENE.scroll.craneReturnLength; // crane is leaving
  const links = JSON.parse(fp.dataset.hrefs || '[]');
  const layers = (i) => [...fp.querySelectorAll(`.fp-layer[data-fp-i="${i}"]`)];
  const fading = (l) => !!l.closest('.fp-fade'); // the /01 counter stays put and only cross-fades
  // the moving pieces: the span inside each line mask (.ln), the caption's two lines move as one
  const lines = (i) => layers(i).filter((l) => !fading(l)).flatMap((l) => (l.matches('.ln') ? [l.firstElementChild] : [...l.querySelectorAll('.ln > span')]));
  const counters = (i) => layers(i).filter(fading);

  // the arrow redraws line by line every time it is triggered (slide change, keyboard focus on the card); on hover it
  // runs to the pointer instead (below)
  const redrawArrow = () => {
    if (!arrow || reduce) return;
    arrow.classList.remove('is-draw'); void arrow.getBoundingClientRect(); arrow.classList.add('is-draw');
  };
  card?.addEventListener('focus', redrawArrow);

  for (let i = 1; i < COUNT; i++) gsap.set(lines(i), { yPercent: 140 });
  // a slide's clip (5 s, muted, looping) plays from the start while its slide shows; the one leaving stops once the
  // wipe has covered it. Not with reduced motion (the poster shows)
  const isClip = (el) => el.tagName === 'VIDEO';
  const playClip = (i) => { const v = imgs[i]; if (!isClip(v) || reduce) return; v.currentTime = 0; v.play().catch(() => {}); };
  const stopClip = (i) => { if (isClip(imgs[i]) && i !== cur) imgs[i].pause(); };
  const label = (el, v) => { if (isClip(el)) { if (v) el.setAttribute('aria-label', v); else el.removeAttribute('aria-label'); } else el.alt = v; };
  const labelOf = (el) => (isClip(el) ? el.getAttribute('aria-label') || '' : el.alt);
  let cur = 0;
  const show = (next, dir = next > cur ? 1 : -1) => {
    if (next === cur) return;
    const prev = cur;
    cur = next;
    if (links[next]) card.href = links[next];
    redrawArrow();
    label(imgs[next], labelOf(imgs[prev])); label(imgs[prev], '');
    if (started && !gone) playClip(next);
    gsap.delayedCall(reduce ? 0 : 1, () => stopClip(prev));
    gsap.killTweensOf([...lines(prev), ...lines(next), ...imgs, ...counters(prev), ...counters(next)]);
    // counter: same place, cross-fade
    gsap.to(counters(prev), { autoAlpha: 0, duration: reduce ? 0 : 0.3 });
    gsap.fromTo(counters(next), { autoAlpha: 0 }, { autoAlpha: 1, duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.25 });
    if (reduce) {
      gsap.set(layers(prev).filter((l) => !fading(l)), { visibility: 'hidden' }); gsap.set(layers(next).filter((l) => !fading(l)), { visibility: 'visible' });
      gsap.set(lines(next), { yPercent: 0 });
      imgs.forEach((im, i) => gsap.set(im, { clipPath: i === next ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)' }));
      return;
    }
    // text: old lines slide out, new lines slide in, line by line
    gsap.to(lines(prev), { yPercent: -140 * dir, duration: 0.5, ease: 'power3.in', stagger: 0.03,
      onComplete: () => gsap.set(layers(prev).filter((l) => !fading(l)), { visibility: 'hidden' }) });
    gsap.set(layers(next).filter((l) => !fading(l)), { visibility: 'visible' });
    gsap.fromTo(lines(next), { yPercent: 140 * dir }, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, delay: 0.25 });
    // photo: the new one wipes over the old one (from below when scrolling down, from above going back)
    imgs.forEach((im, i) => { im.style.zIndex = i === next ? 2 : i === prev ? 1 : 0; });
    gsap.fromTo(imgs[next], { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.15 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1, ease: 'power3.inOut' });
  };

  // Progress bar (Figma 379:10227) = one continuous position P in [0, COUNT): segment i is filled by P − i (0…1),
  // the project shown is floor(P). Scrolling moves P with the scroll (fast scroll = fast bar, scrolling up runs it
  // back); when the page is still, P autoplays at one project per AUTO seconds. Past COUNT it wraps to 0, so the
  // bars empty again: 1 → 1·2 → 1·2·3 → 1 …
  const AUTO = 5;           // seconds per project while autoplaying
  const IDLE = 0.2;         // seconds without scroll before autoplay takes over again
  const fills = [...fp.querySelectorAll('.fp-fill')];
  let P = 0, started = false, lastScroll = -1, lastP = 0;
  const paint = () => fills.forEach((f, i) => { f.style.transform = `scaleX(${Math.min(1, Math.max(0, P - i))})`; });
  const move = (dP) => {
    const prevSlot = Math.floor(P);
    P = (((P + dP) % COUNT) + COUNT) % COUNT;
    const slot = Math.floor(P);
    if (slot !== prevSlot) show(slot, dP > 0 ? 1 : -1);
    paint();
  };
  gsap.ticker.add((time, dtMs) => {
    if (!started || reduce || gone || document.hidden || document.body.classList.contains('menu-open')) return;
    if (lastScroll >= 0 && time - lastScroll < IDLE) return; // the visitor is scrolling: the scroll drives the bar
    move(Math.min(dtMs, 100) / 1000 / AUTO);
  });
  const startAuto = () => { started = true; playClip(cur); };
  if (window.__vsContentIn || !document.getElementById('scene') || reduce) startAuto();
  else document.addEventListener('vs:content-in', startAuto, { once: true });
  paint();

  // the strip leaves once the crane is leaving; the scroll hint has done its job on the first scroll
  // (it comes back at the very top)
  const out = gsap.to(fp, { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.inOut', paused: true });
  const outSd = sdown && gsap.to(sdown, { autoAlpha: 0, y: 16, duration: 0.5, ease: 'power3.inOut', paused: true });
  let gone = false, sdGone = false;
  const st = ScrollTrigger.create({
    trigger: fpTrack, start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => {
      const p = self.progress;
      // scrolling drives the bar: the strip's stretch of the story (0 → END) is one full round of COUNT projects
      if (started && p < END) { move(((Math.min(p, END) - lastP) / END) * COUNT); lastScroll = gsap.ticker.time; }
      lastP = Math.min(p, END);
      const g = p >= END;
      if (g !== gone) { gone = g; g ? out.play() : out.reverse(); fp.inert = g; if (isClip(imgs[cur])) g ? imgs[cur].pause() : imgs[cur].play().catch(() => {}); }
      const sg = self.scroll() - self.start > 8;
      if (outSd && sg !== sdGone) { sdGone = sg; sg ? outSd.play() : outSd.reverse(); sdown.classList.toggle('is-off', sg); }
    },
  });

  // wheel up at the very top of the page: the page can't scroll, the slides run back instead, at the scroll's pace
  // (one slide per the stretch of scroll that moves one forward), wrapping round past the first one
  const PER = () => (END * (st.end - st.start)) / COUNT; // px of scroll per slide
  addEventListener('wheel', (e) => {
    if (!started || reduce || gone || e.deltaY >= 0 || st.scroll() > st.start + 1) return;
    if (document.documentElement.style.overflow === 'hidden' || document.body.classList.contains('menu-open')) return; // preloader / menu
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    move(dy / PER()); lastScroll = gsap.ticker.time; // the autoplay waits, as for a scroll
  }, { passive: true });

  // hover over the slide: the cursor is the arrow + "Xem chi tiết" label (the system cursor is hidden there, CSS). The
  // title's arrow itself runs from its place to the pointer (the cursor's arrow takes over exactly where it sits) and
  // follows it, the label fading in on its right; once beside the pointer it redraws over and over (.is-on, CSS); on
  // leaving it stops redrawing, runs back and settles beside the title again.
  // Fine pointers only, not with reduced motion
  const pointer = document.getElementById('fp-pointer');
  const tag = pointer?.querySelector('.fp-pointer-tag');
  if (pointer && arrow && card && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const xTo = gsap.quickTo(pointer, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(pointer, 'y', { duration: 0.45, ease: 'power3.out' });
    const home = () => { const r = arrow.getBoundingClientRect(); return [r.left, r.top + r.height / 2]; }; // arrow's left, middle
    let back = null, loop = null;
    card.addEventListener('pointerenter', (e) => {
      back?.kill(); back = null;
      loop?.kill(); loop = gsap.delayedCall(0.45, () => pointer.classList.add('is-on')); // after the run
      if (!arrow.classList.contains('is-away')) { // from the title: start where its arrow sits
        const [hx, hy] = home();
        gsap.set(pointer, { x: hx, y: hy }); xTo(hx); yTo(hy);
        arrow.classList.add('is-away');
      }
      gsap.set(pointer, { autoAlpha: 1 });
      xTo(e.clientX); yTo(e.clientY);
      gsap.to(tag, { autoAlpha: 1, x: 0, duration: 0.35, ease: 'power2.out', delay: 0.1, overwrite: 'auto' });
    });
    card.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    card.addEventListener('pointerleave', () => {
      const [hx, hy] = home();
      loop?.kill(); loop = null; pointer.classList.remove('is-on'); // whole again for the run back
      xTo(hx); yTo(hy);
      gsap.to(tag, { autoAlpha: 0, x: -8, duration: 0.2, ease: 'power2.in', overwrite: 'auto' });
      back = gsap.delayedCall(0.5, () => { gsap.set(pointer, { autoAlpha: 0 }); arrow.classList.remove('is-away'); back = null; });
    });
    gsap.set(tag, { autoAlpha: 0, x: -8 });
  }
}

// section 2 rises over the hero with a stepped top edge (pattern of primeasialeather.com, the order of
// bfv-bp.webflow.io): 5 columns like the 5 bays of the building (3 · 4 · 5 · 4 · 3 silhouette). The centre column
// comes up first, ahead of the rest from the moment it enters the screen; then the two next to it move faster and
// catch up with it, then the two outer ones catch up too, and all close into a straight edge when the section top
// reaches the top of the screen. The white arrives first and the content (which moves with the section, below a
// taller top padding) follows a beat later, so it is not skimmed past. Columns are .s2-steps spans moved with
// transform only, so scrolling never repaints the section.
const s2 = document.querySelector('.s2');
const steps = s2 ? [...s2.querySelectorAll('.s2-steps span')] : [];
if (s2 && steps.length && !prefersReducedMotion()) {
  const AHEAD = 0.55;  // the centre column's lead at the start (× viewport height); .s2-steps is 60vh taller (peak ≈ 0.57)
  const GAP_IN = 0.25; // how far the two inner columns start below it (× vh); they close up over the first 85%
  const GAP_OUT = 0.2; // how far the two outer ones start below those (× vh); they close up from 35% to the end
  let covered = false;
  const setCovered = (v) => { // the 3D stays visible through every gap until the steps have fully covered it
    if (v === covered || !sceneEl) return;
    covered = v;
    sceneEl.style.visibility = v ? 'hidden' : '';
  };
  const setY = steps.map((el) => gsap.quickSetter(el, 'y', 'px'));
  let vh = innerHeight;
  const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  // leads over the progress p (0: the centre column's top at the bottom of the screen, 1: the section top at the top),
  // in vh: the centre keeps (even grows) its lead through most of the way and only gives it up over the last part,
  // so the edge closes late, near the top of the screen; the inner pair closes its gap to it, the outer pair closes
  // its gap to them, a little later (never below the section top)
  const leads = (p) => {
    const c = AHEAD * (1 - Math.pow(p, 2.2)) * (1 + 0.3 * p);
    const inner = c - GAP_IN * (1 - smooth(p / 0.85));
    const outer = inner - GAP_OUT * (1 - smooth((p - 0.35) / 0.65));
    return [outer, inner, c, inner, outer].map((l) => Math.max(0, l));
  };
  const draw = (p) => {
    leads(p).forEach((l, i) => setY[i](-l * vh));
    setCovered(p >= 1);
  };
  ScrollTrigger.create({
    // starts as the centre column's top (AHEAD × vh above the section top) comes in at the bottom of the screen
    trigger: s2, start: () => `top bottom+=${AHEAD * innerHeight}`, end: 'top top', invalidateOnRefresh: true,
    onUpdate: (self) => draw(self.progress),
    onRefresh: (self) => { vh = innerHeight; draw(self.progress); },
  });
}

initSection2();
initSection3();
initVideoModal();
initSection4();
initSection5();

const canvas = document.getElementById('scene');
const track = document.getElementById('track');
const section2 = document.querySelector('.s2');
if (canvas && track && section2) {
  const scene3d = initHeroScene({ canvas, track, section2, outro: document.querySelector('[data-s6-scene]') }); // section 6: the scene again
  // /?export → panel to save stills of the 3D scene as PNG (for UI assets)
  // (local and preview deployments only: __VS_EXPORT__ is false in production, see astro.config.mjs)
  if (__VS_EXPORT__ && scene3d && new URLSearchParams(location.search).has('export')) {
    import('./scene/export-panel.js').then(({ mountExportPanel }) => mountExportPanel(scene3d));
  }
}
