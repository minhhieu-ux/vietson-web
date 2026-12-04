// Home page only: the 3D hero, the featured projects and the section 2 transition.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';
import { SCENE } from './scene/config.js';
import { initSection2 } from './section2.js';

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
  const show = (next) => {
    if (next === cur) return;
    restartAuto();
    const prev = cur, dir = next > prev ? 1 : -1;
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

  // no scrolling for 5 s → the next project comes in on its own (loops 01 → 02 → 03 → 01)
  const AUTO = 5;
  const auto = gsap.delayedCall(AUTO, () => {
    const busy = gone || document.body.classList.contains('menu-open') || document.hidden;
    if (busy) restartAuto(); else show((cur + 1) % COUNT);
  }).pause();
  function restartAuto() { auto.restart(true); }
  const startAuto = () => restartAuto();
  if (window.__vsContentIn || !document.getElementById('scene') || reduce) startAuto();
  else document.addEventListener('vs:content-in', startAuto, { once: true });

  // the strip leaves once the crane is leaving; the scroll hint has done its job on the first scroll
  // (it comes back at the very top)
  const out = gsap.to(fp, { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.inOut', paused: true });
  const outSd = sdown && gsap.to(sdown, { autoAlpha: 0, y: 16, duration: 0.5, ease: 'power3.inOut', paused: true });
  let gone = false, sdGone = false, slot = 0;
  const st = ScrollTrigger.create({
    trigger: fpTrack, start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => {
      const p = self.progress;
      // scrolling picks the project for that stretch of the story (only when the stretch changes,
      // so a project the timer brought in stays until the visitor scrolls into another stretch)
      const s = Math.min(COUNT - 1, Math.floor((p / END) * COUNT));
      if (s !== slot) { slot = s; show(s); }
      if (auto.progress() > 0) restartAuto();
      const g = p >= END;
      if (g !== gone) { gone = g; g ? out.play() : out.reverse(); fp.inert = g; }
      const sg = self.scroll() - self.start > 8;
      if (outSd && sg !== sdGone) { sdGone = sg; sg ? outSd.play() : outSd.reverse(); }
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

// section 2 rises over the hero through a stepped mask: 5 columns like the 5 bays of the building,
// the middle one first (3 · 4 · 5 · 4 · 3 silhouette), the outer ones later and faster, all level at the end.
// Driven straight by the (smoothed) scroll position, like bfv-bp.webflow.io: no extra per-frame easing.
// The steps only ever cut into the empty band at the top of the section (SectionIntro.astro), never the content.
const s2 = document.querySelector('.s2');
if (s2 && !prefersReducedMotion()) {
  const COLS = 5;
  const START = [0.2, 0.1, 0, 0.1, 0.2];   // when each column starts to rise (share of the transition)
  const DUR = [0.8, 0.9, 1, 0.9, 0.8];     // how long it takes: all reach the top at the very end
  const EXTRA = 0.3;                          // scroll after the section top reaches the top of the screen (× vh)
  const BAND = 0.35;                          // deepest step allowed (× vh): the empty band above the content
  const ease = gsap.parseEase('power2.inOut');
  const scene = document.getElementById('scene');
  let covered = false, p = 0;
  const setCovered = (v) => { // the 3D stays visible through every gap until the steps have fully covered it
    if (v === covered || !scene) return;
    covered = v;
    scene.style.visibility = v ? 'hidden' : ''; // hidden also pauses the render loop (hero-scene.js)
  };
  const draw = () => {
    if (p >= 1) { s2.style.clipPath = 'none'; setCovered(true); return; }
    setCovered(false);
    const W = s2.offsetWidth, H = s2.offsetHeight, vh = innerHeight;
    const cov = (i) => ease(Math.min(1, Math.max(0, (p - START[i]) / DUR[i]))); // 0 → 1 progress of a column
    const lead = cov(2);
    const pts = [`0px ${H}px`];
    for (let i = 0; i < COLS; i++) {
      // how far this column's edge trails the middle one (= the section top), in section coordinates
      const top = Math.min(vh * BAND, Math.max(0, vh * (lead - cov(i))));
      pts.push(`${(i * W) / COLS}px ${top}px`, `${((i + 1) * W) / COLS}px ${top}px`);
    }
    pts.push(`${W}px ${H}px`);
    s2.style.clipPath = `polygon(${pts.join(', ')})`;
  };
  ScrollTrigger.create({
    trigger: s2, start: 'top bottom', end: () => `top ${-EXTRA * 100}%`,
    onUpdate: (self) => { p = self.progress; draw(); },
    onRefresh: (self) => { p = self.progress; draw(); },
  });
  addEventListener('resize', draw);
  draw();
}

initSection2();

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
