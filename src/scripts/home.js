// Home page only: the 3D hero and the featured photo.
import { gsap, getSmoother } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';

getSmoother();

// featured photo: pinned bottom-left, then rides up glued to section 2 as it slides over the hero
const feat = document.querySelector('.feat');
if (feat) {
  gsap.to(feat, {
    y: () => -innerHeight, ease: 'none',
    scrollTrigger: { trigger: '.s2', start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
  });
}

const canvas = document.getElementById('scene');
const track = document.getElementById('track');
const section2 = document.querySelector('.s2');
if (canvas && track && section2) initHeroScene({ canvas, track, section2 });
