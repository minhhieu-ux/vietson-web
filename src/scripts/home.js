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
// the middle one first, the outer ones last (3 · 4 · 5 · 4 · 3 silhouette). Scrubbed with the scroll.
const s2 = document.querySelector('.s2');
if (s2 && !prefersReducedMotion()) {
  const COLS = 5, LAG = [0.36, 0.18, 0, 0.18, 0.36]; // how far each column trails the middle one (0–1 of the reveal)
  const easeOut = gsap.parseEase('power2.out');
  const steps = (t) => {
    const W = s2.offsetWidth, H = s2.offsetHeight, vh = innerHeight;
    if (t >= 1) return 'none';
    const pts = [`0px ${H}px`];
    for (let i = 0; i < COLS; i++) {
      // f = share of the screen height this column covers; the section itself has risen t × vh
      const f = Math.min(t, easeOut(Math.max(0, (t - LAG[i]) / (1 - LAG[i]))));
      const top = Math.max(0, vh * (t - f));
      pts.push(`${(i * W) / COLS}px ${top}px`, `${((i + 1) * W) / COLS}px ${top}px`);
    }
    pts.push(`${W}px ${H}px`);
    return `polygon(${pts.join(', ')})`;
  };
  s2.style.clipPath = steps(0);
  ScrollTrigger.create({
    trigger: s2, start: 'top bottom', end: 'top top',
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
