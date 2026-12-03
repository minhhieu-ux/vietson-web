// Home page only: the 3D hero, the featured projects and the section 2 transition.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';
import { SCENE } from './scene/config.js';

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

  for (let i = 1; i < COUNT; i++) gsap.set(lines(i), { yPercent: 110 });
  let cur = 0;
  const show = (next) => {
    if (next === cur) return;
    restartAuto();
    const prev = cur, dir = next > prev ? 1 : -1;
    cur = next;
    if (links[next]) card.href = links[next];
    if (arrow && !reduce) { arrow.classList.remove('is-draw'); void arrow.offsetWidth; arrow.classList.add('is-draw'); }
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

  // the strip leaves once the crane is leaving; the scroll button stays until section 2 starts to rise
  const SD_END = 0.82;
  const out = gsap.to(fp, { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.inOut', paused: true });
  const outSd = sdown && gsap.to(sdown, { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.inOut', paused: true });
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
      const sg = p >= SD_END;
      if (outSd && sg !== sdGone) { sdGone = sg; sg ? outSd.play() : outSd.reverse(); sdown.inert = sg; }
    },
  });

  // scroll-down button: one step per click — next project (after the one on screen), then the crane
  // leaving (strip steps out, the button stays), then on to section 2
  sdown?.addEventListener('click', () => {
    const at = (p) => st.start + (st.end - st.start) * p;
    const stops = [];
    for (let i = 1; i < COUNT; i++) stops.push((i / COUNT) * END + 0.005);
    stops.push(END + 0.005, 1);
    const p = st.progress;
    const shownStop = cur >= 1 ? stops[cur - 1] : 0; // the project on screen may be ahead of the scroll (timer)
    const goal = stops.find((s) => s > Math.max(p, shownStop) + 0.001) ?? 1;
    const sm = getSmoother();
    if (sm) sm.scrollTo(at(goal), true); else window.scrollTo({ top: at(goal), behavior: reduce ? 'auto' : 'smooth' });
  });

  // hover over the card: the arrow leaves its place and follows the cursor, then glides back
  if (card && arrow && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const xTo = gsap.quickTo(arrow, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(arrow, 'y', { duration: 0.5, ease: 'power3.out' });
    let home = null;
    card.addEventListener('pointerenter', () => {
      const r = arrow.getBoundingClientRect(); // its resting centre = current box minus the current offset
      home = { x: r.left + r.width / 2 - gsap.getProperty(arrow, 'x'), y: r.top + r.height / 2 - gsap.getProperty(arrow, 'y') };
      card.classList.add('is-follow');
    });
    card.addEventListener('pointermove', (e) => {
      if (!home) return;
      xTo(e.clientX - home.x); yTo(e.clientY - home.y);
    });
    card.addEventListener('pointerleave', () => {
      home = null; card.classList.remove('is-follow');
      xTo(0); yTo(0);
    });
  }
}

// section 2 rises over the hero through a stepped mask: 5 columns like the 5 bays of the building,
// the middle one highest (3 · 4 · 5 · 4 · 3 silhouette). Each column rises at its own speed (parallax) and
// trails the scroll with its own inertia; the steps hold until the middle column reaches the top of the
// screen, then the outer columns catch up and the section floods the screen.
const s2 = document.querySelector('.s2');
if (s2 && !prefersReducedMotion()) {
  const COLS = 5;
  const SPEED = [0.7, 0.85, 1, 0.85, 0.7];      // rise speed of each column relative to the middle one
  const INERTIA = [0.07, 0.1, 0.14, 0.1, 0.07]; // per-frame catch-up: lower = softer, more lag
  const FLOOD = 0.3;                            // extra scroll (share of screen height) for the steps to level out
  const smooth = gsap.parseEase('power2.inOut');
  let t = 0;                                    // 0 → 1: section top travels from the bottom to the top of the screen
  const cur = SPEED.map(() => 0);               // displayed coverage per column (eased toward its target)
  const target = (i) => (t <= 1 ? t * SPEED[i] : SPEED[i] + (1 - SPEED[i]) * smooth(Math.min(1, (t - 1) / FLOOD)));
  const scene = document.getElementById('scene');
  let covered = false;
  const setCovered = (v) => { // the 3D stays visible through every gap until the steps have fully covered it
    if (v === covered || !scene) return;
    covered = v;
    scene.style.visibility = v ? 'hidden' : ''; // hidden also pauses the render loop (hero-scene.js)
  };
  const draw = () => {
    const full = t >= 1 + FLOOD - 1e-3 && cur.every((c) => c > 0.999);
    setCovered(full);
    if (full) { s2.style.clipPath = 'none'; return; }
    const W = s2.offsetWidth, H = s2.offsetHeight, vh = innerHeight;
    const pts = [`0px ${H}px`];
    for (let i = 0; i < COLS; i++) {
      const top = Math.max(0, vh * (t - cur[i])); // section coordinates (section top sits at screen y vh·(1−t))
      pts.push(`${(i * W) / COLS}px ${top}px`, `${((i + 1) * W) / COLS}px ${top}px`);
    }
    pts.push(`${W}px ${H}px`);
    s2.style.clipPath = `polygon(${pts.join(', ')})`;
  };
  const tick = () => {
    let changed = false;
    for (let i = 0; i < COLS; i++) {
      const goal = target(i), d = goal - cur[i];
      if (d === 0) continue;
      cur[i] = Math.abs(d) > 1e-4 ? cur[i] + d * INERTIA[i] : goal; // ease in, then snap the last bit
      changed = true;
    }
    if (changed) draw();
  };
  ScrollTrigger.create({
    trigger: s2, start: 'top bottom', end: () => `top ${-FLOOD * 100}%`,
    onUpdate: (self) => { t = self.progress * (1 + FLOOD); draw(); },
    onRefresh: (self) => { t = self.progress * (1 + FLOOD); SPEED.forEach((_, i) => (cur[i] = target(i))); draw(); },
  });
  gsap.ticker.add(tick);
  draw();
}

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
