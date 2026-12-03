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
// the middle one highest (3 · 4 · 5 · 4 · 3 silhouette). The steps hold until the middle column reaches
// the top of the screen, then the outer columns catch up and the section floods the screen.
const s2 = document.querySelector('.s2');
if (s2 && !prefersReducedMotion()) {
  const COLS = 5;
  const STEP = [0.3, 0.15, 0, 0.15, 0.3]; // how far each column sits below the middle one (share of screen height)
  const FLOOD = 0.3;                      // extra scroll (share of screen height) for the steps to level out
  const smooth = gsap.parseEase('power2.inOut');
  const steps = (p) => {
    const t = p * (1 + FLOOD);             // 0 → 1: section top travels from the bottom to the top of the screen
    if (t >= 1 + FLOOD) return 'none';
    const W = s2.offsetWidth, H = s2.offsetHeight, vh = innerHeight;
    const keep = t <= 1 ? 1 : 1 - smooth((t - 1) / FLOOD); // steps at full depth, then shrinking to nothing
    const pts = [`0px ${H}px`];
    for (let i = 0; i < COLS; i++) {
      const covered = Math.min(1, Math.max(0, t - STEP[i] * keep)); // share of the screen this column covers
      const top = Math.max(0, vh * (t - covered));                   // in section coordinates (section top = screen y vh·(1−t))
      pts.push(`${(i * W) / COLS}px ${top}px`, `${((i + 1) * W) / COLS}px ${top}px`);
    }
    pts.push(`${W}px ${H}px`);
    return `polygon(${pts.join(', ')})`;
  };
  s2.style.clipPath = steps(0);
  ScrollTrigger.create({
    trigger: s2, start: 'top bottom', end: () => `top ${-FLOOD * 100}%`,
    onUpdate: (self) => { s2.style.clipPath = steps(self.progress); },
    onRefresh: (self) => { s2.style.clipPath = steps(self.progress); },
  });
}

const canvas = document.getElementById('scene');
const track = document.getElementById('track');
const section2 = document.querySelector('.s2');
if (canvas && track && section2) {
  const scene3d = initHeroScene({ canvas, track, section2 });
  // /?export → panel to save stills of the 3D scene as PNG (for UI assets)
  if (scene3d && new URLSearchParams(location.search).has('export')) {
    import('./scene/export-panel.js').then(({ mountExportPanel }) => mountExportPanel(scene3d));
  }
}
