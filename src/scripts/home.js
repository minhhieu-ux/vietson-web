// Home page only: the 3D hero and the featured photo.
import { gsap, getSmoother } from './gsap-setup.js';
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
