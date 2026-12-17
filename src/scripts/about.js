// About page (AboutPage.astro): the home page's motion on the about blocks.
// - headings [data-ab-reveal]: the primary block sweeps across each line (revealText, as the home page);
// - blocks [data-ab-up]: fade up as they come in, a few at a time;
// - hairlines (.ab-fill): the dark fill runs in from the left with the scroll, both ways (as the home page);
// - figures [data-count]: count up once (countUp, as section 2);
// - the intro video and the capability photos drift slower than the page (parallax, transforms only);
// - the video popup (data-video buttons).
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { revealText, countUp } from './section2.js';
import { initVideoModal } from './video-modal.js';

getSmoother();
initVideoModal();

const reduce = prefersReducedMotion();
const page = document.querySelector('.ab-hero')?.parentElement;

if (page && !reduce) {
  // blocks fade up, a few at a time as they enter (batched: one trigger set, not one tween per scroll tick)
  const all = gsap.utils.toArray('[data-ab-up]');
  const heroUps = all.filter((el) => el.closest('.ab-hero')), ups = all.filter((el) => !el.closest('.ab-hero'));
  gsap.set(all, { autoAlpha: 0, y: 32 });
  // the intro's own blocks come in with the page (they sit near the screen's bottom, where a scroll trigger would wait)
  gsap.to(heroUps, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.15, delay: 0.5 });
  ScrollTrigger.batch(ups, {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });

  // hairlines: the fill follows the scroll, from the line at the screen's bottom to a third of a screen later
  gsap.utils.toArray('.ab-fill').forEach((fill) => gsap.fromTo(fill, { scaleX: 0 }, {
    scaleX: 1, ease: 'none', scrollTrigger: { trigger: fill.parentElement, start: 'top 95%', end: 'top 60%', scrub: true },
  }));

  // figures count up once, when their card is well in
  document.querySelectorAll('.ab-stats [data-count]').forEach((el) => countUp(el, el.closest('.ab-stats'), 'top 88%'));

  // the intro video drifts down slower than the page as it scrolls away; the capability photos inside their frames
  const video = document.querySelector('[data-ab-video]');
  if (video) gsap.to(video, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.ab-hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.utils.toArray('[data-ab-par]').forEach((img) => gsap.fromTo(img, { yPercent: -6 }, {
    yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));

  // the closing call fades away as the footer comes in (its big logo grows across it from the header logo)
  const call = document.querySelector('[data-ab-cta]'), ft = document.querySelector('[data-ft]');
  if (call && ft) gsap.to(call, { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { trigger: ft, start: 'top bottom', end: 'top 55%', scrub: true } });

  // headings: split into lines once the web fonts are in (line breaks depend on them); the intro heading plays at once
  const run = () => {
    document.querySelectorAll('[data-ab-reveal]').forEach((el) => {
      if (el.closest('.ab-hero')) revealText(el, { auto: false }).delay(0.6).play();
      else revealText(el, { start: 'top 85%' });
    });
    ScrollTrigger.refresh();
  };
  if (document.fonts?.ready) document.fonts.ready.then(run); else run();
}

// the intro video plays only while it is on screen
const vid = document.querySelector('[data-ab-video]');
if (vid) {
  ScrollTrigger.create({
    trigger: '.ab-hero', start: 'top bottom', end: 'bottom top',
    onToggle: (st) => { if (st.isActive && !reduce) vid.play().catch(() => {}); else vid.pause(); },
  });
}
