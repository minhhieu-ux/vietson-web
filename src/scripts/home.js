// Home page only: the 3D hero, the featured projects and the section 2 transition.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';
import { SCENE } from './scene/config.js';
import { initSection2 } from './section2.js';
import { initSection3 } from './section3.js';
import { initSection4 } from './section4.js';

getSmoother();

// featured projects strip (FeaturedProjects.astro): the 3 projects take turns over the first part of the
// 3D story, from the end of the preloader until the crane has seated the last girder and starts to leave;
// then the strip and the scroll-down button step out. Scrolling back brings them in again.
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
  const lines = (i) => layers(i).filter((l) => !fading(l)).flatMap((l) => [...l.querySelectorAll('span')].filter((s) => !s.children.length));
  const counters = (i) => layers(i).filter(fading);

  // the arrow redraws line by line every time it is triggered (project change, hover / focus on the card)
  const redrawArrow = () => {
    if (!arrow || reduce) return;
    arrow.classList.remove('is-draw'); void arrow.getBoundingClientRect(); arrow.classList.add('is-draw');
  };
  card?.addEventListener('pointerenter', redrawArrow);
  card?.addEventListener('focus', redrawArrow);

  for (let i = 1; i < COUNT; i++) gsap.set(lines(i), { yPercent: 110 });
  let cur = 0;
  const show = (next, dir = next > cur ? 1 : -1) => {
    if (next === cur) return;
    const prev = cur;
    cur = next;
    if (links[next]) card.href = links[next];
    redrawArrow();
    imgs[next].alt = imgs[prev].alt; imgs[prev].alt = '';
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
    gsap.to(lines(prev), { yPercent: -110 * dir, duration: 0.5, ease: 'power3.in', stagger: 0.03,
      onComplete: () => gsap.set(layers(prev).filter((l) => !fading(l)), { visibility: 'hidden' }) });
    gsap.set(layers(next).filter((l) => !fading(l)), { visibility: 'visible' });
    gsap.fromTo(lines(next), { yPercent: 110 * dir }, { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, delay: 0.25 });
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
  const startAuto = () => { started = true; };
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
      if (g !== gone) { gone = g; g ? out.play() : out.reverse(); fp.inert = g; }
      const sg = self.scroll() - self.start > 8;
      if (outSd && sg !== sdGone) { sdGone = sg; sg ? outSd.play() : outSd.reverse(); sdown.classList.toggle('is-off', sg); }
    },
  });

  // hover over the card: the "Xem chi tiết" label follows the pointer (the normal cursor stays visible)
  const tag = document.getElementById('fp-cursor');
  if (card && tag && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const OFF = 18; // label sits below-right of the pointer tip
    const xTo = gsap.quickTo(tag, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(tag, 'y', { duration: 0.45, ease: 'power3.out' });
    card.addEventListener('pointerenter', (e) => {
      gsap.set(tag, { x: e.clientX + OFF, y: e.clientY + OFF });
      xTo(e.clientX + OFF); yTo(e.clientY + OFF);
      gsap.to(tag, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto', startAt: { scale: 0.7 } });
    });
    card.addEventListener('pointermove', (e) => { xTo(e.clientX + OFF); yTo(e.clientY + OFF); });
    card.addEventListener('pointerleave', () => {
      gsap.to(tag, { autoAlpha: 0, scale: 0.7, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
    });
  }
}

// section 2 rises over the hero with a stepped top edge (pattern of primeasialeather.com): 5 columns like the 5 bays
// of the building. All five run ahead of the section (parallax): the outer two a little, the centre most
// (3 · 4 · 5 · 4 · 3 silhouette). They start flush with the section's edge and pull ahead from the first pixel of
// scroll (no ready-made step popping in), lead most about a third of the way, then close up into a straight edge when
// the section top reaches the top of the screen. Since even the outer columns lead, the white arrives first and the content (which moves with the section,
// below a taller top padding) follows a beat later, so it is not skimmed past. Columns are .s2-steps spans moved
// with transform only, so scrolling never repaints the section.
const s2 = document.querySelector('.s2');
const steps = s2 ? [...s2.querySelectorAll('.s2-steps span')] : [];
if (s2 && steps.length && !prefersReducedMotion()) {
  const LEAD = [0.3, 0.65, 1, 0.65, 0.3]; // how far each column runs ahead, as a share of AHEAD
  const AHEAD = 0.35;                 // the furthest lead (× viewport height); matches the extra height in .s2-steps
  const scene = document.getElementById('scene');
  let covered = false;
  const setCovered = (v) => { // the 3D stays visible through every gap until the steps have fully covered it
    if (v === covered || !scene) return;
    covered = v;
    scene.style.visibility = v ? 'hidden' : ''; // hidden also pauses the render loop (hero-scene.js)
  };
  const setY = steps.map((el) => gsap.quickSetter(el, 'y', 'px'));
  let vh = innerHeight;
  // lead over the progress: 0 at the start and at the end, peak 1 at p ≈ 0.37 (q - q⁴ with q = 1 - p, normalised)
  const lead = (p) => { const q = 1 - p; return (q - q ** 4) / 0.4725; };
  const draw = (p) => {
    const left = lead(p) * AHEAD * vh;
    setY.forEach((set, i) => set(-LEAD[i] * left));
    setCovered(p >= 1);
  };
  ScrollTrigger.create({
    trigger: s2, start: 'top bottom', end: 'top top',
    onUpdate: (self) => draw(self.progress),
    onRefresh: (self) => { vh = innerHeight; draw(self.progress); },
  });
}

initSection2();
initSection3();
initSection4();

const canvas = document.getElementById('scene');
const track = document.getElementById('track');
const section2 = document.querySelector('.s2');
if (canvas && track && section2) {
  const scene3d = initHeroScene({ canvas, track, section2 });
  // /?export → panel to save stills of the 3D scene as PNG (for UI assets)
  // (local and preview deployments only: __VS_EXPORT__ is false in production, see astro.config.mjs)
  if (__VS_EXPORT__ && scene3d && new URLSearchParams(location.search).has('export')) {
    import('./scene/export-panel.js').then(({ mountExportPanel }) => mountExportPanel(scene3d));
  }
}
