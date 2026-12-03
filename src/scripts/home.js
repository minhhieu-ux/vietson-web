// Home page only: the 3D hero and the featured photo.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';

getSmoother();

// featured photo: shown on the hero at rest; as soon as scrolling starts it slides down out of its frame
// (the 3D look then blends to the brighter material, see config.look.blend). Scrolling back to the top brings it back.
const feat = document.querySelector('.feat');
const featImg = feat?.querySelector('img');
if (feat && featImg) {
  gsap.fromTo(featImg, { yPercent: 0 }, {
    yPercent: 101, ease: 'power2.in', immediateRender: false,
    scrollTrigger: {
      start: 0, end: 240, scrub: 0.6,
      onUpdate: (self) => { feat.style.pointerEvents = self.progress > 0.5 ? 'none' : ''; },
    },
  });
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
