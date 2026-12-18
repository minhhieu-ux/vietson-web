// Home page only: the 3D hero, the featured projects, the section 2 transition and the wiring of sections 3–5.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';
import { initHeroScene } from './scene/hero-scene.js';
import { SCENE } from './scene/config.js';
import { initSection2 } from './section2.js';
import { initSection3 } from './section3.js';
import { initSection4 } from './section4.js';
import { initSection5 } from './section5.js';
import { initSectionClients } from './section-clients.js';
import { limitWheel } from './scroll-limit.js';
import { initProjectDetail } from './project-detail.js';
import { initVideoModal } from './video-modal.js';
import { initLetterModal } from './letter-modal.js';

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
  const imgs = [...fp.querySelectorAll('.fp-img')];
  const COUNT = imgs.length;
  const END = SCENE.scroll.craneReturnStart + 0.25 * SCENE.scroll.craneReturnLength; // crane is leaving
  const links = JSON.parse(fp.dataset.hrefs || '[]');
  const layers = (i) => [...fp.querySelectorAll(`.fp-layer[data-fp-i="${i}"]`)];
  // the moving pieces: the span inside each line mask (.ln): the counter (01), the title's lines, the caption
  const lines = (i) => layers(i).flatMap((l) => (l.matches('.ln') ? [l.firstElementChild] : [...l.querySelectorAll('.ln > span')]));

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
  // text (counter, title, caption): every change runs at one pace, start to end. While one runs, the latest asked
  // slide waits and goes next (the ones skipped over in a fast scroll are never shown), so lines never pile up
  const OUT = 0.5, IN = 0.7, IN_AT = 0.25;
  let txt = 0, txtBusy = false, txtNext = null, txtDir = 1;
  const showText = (next, dir) => {
    if (txtBusy) { txtNext = next; txtDir = dir; return; }
    if (next === txt) return;
    const prev = txt;
    txt = next; txtBusy = true;
    gsap.to(lines(prev), { yPercent: -140 * dir, duration: OUT, ease: 'power3.in', stagger: 0.03,
      onComplete: () => gsap.set(layers(prev), { visibility: 'hidden' }) });
    gsap.set(layers(next), { visibility: 'visible' });
    gsap.fromTo(lines(next), { yPercent: 140 * dir }, { yPercent: 0, duration: IN, ease: 'power3.out', stagger: 0.05, delay: IN_AT,
      onComplete: () => { txtBusy = false; if (txtNext !== null) { const n = txtNext; txtNext = null; showText(n, txtDir); } } });
  };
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
    gsap.killTweensOf(imgs);
    if (reduce) {
      gsap.set(layers(txt), { visibility: 'hidden' }); gsap.set(layers(next), { visibility: 'visible' });
      gsap.set(lines(next), { yPercent: 0 }); txt = next;
      imgs.forEach((im, i) => gsap.set(im, { clipPath: i === next ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)' }));
      return;
    }
    // text: old lines slide out, new lines slide in, line by line (up going forward, down going back), at one pace
    showText(next, dir);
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

  // the strip leaves once the crane is leaving
  const out = gsap.to(fp, { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.inOut', paused: true });
  let gone = false;
  const st = ScrollTrigger.create({
    trigger: fpTrack, start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => {
      const p = self.progress;
      // scrolling drives the bar: the strip's stretch of the story (0 → END) is one full round of COUNT projects
      if (started && p < END) { move(((Math.min(p, END) - lastP) / END) * COUNT); lastScroll = gsap.ticker.time; }
      lastP = Math.min(p, END);
      const g = p >= END;
      if (g !== gone) { gone = g; g ? out.play() : out.reverse(); fp.inert = g; if (isClip(imgs[cur])) g ? imgs[cur].pause() : imgs[cur].play().catch(() => {}); }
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
initSection4();
initSection5();
initProjectDetail();
initLetterModal(); // the last section's client photo
initVideoModal(); // section 2's video thumbnail

// last section: clients, quote, closing call (replaced the stadium section 6; stadium-scene.js / section6.js kept, unused)
initSectionClients();

const canvas = document.getElementById('scene');
const track = document.getElementById('track');
const section2 = document.querySelector('.s2');
if (canvas && track && section2) {
  const scene3d = initHeroScene({ canvas, track, section2 }); 
  // the hero's scroll story at a speed limit (scroll-limit.js): a hard spin of the wheel no longer skips it. Up to the
  // last girder seated (SCENE.scroll.assemblyEnd) at most the whole track per HERO_MIN_S seconds; from there the limit
  // eases off (× up to HERO_FREE, smoothly) over the rest of the hero, so by its end the scroll is back to its normal
  // pace and runs on into section 2 without a stop
  const HERO_MIN_S = 3, HERO_FREE = 10; // was 5 (user: nearer the deployed pace)
  const heroSt = ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom' });
  const seatP = SCENE.scroll?.assemblyEnd ?? 0.55;
  limitWheel({
    range: () => [heroSt.start, heroSt.end],
    rate: (y) => {
      const len = heroSt.end - heroSt.start, p = (y - heroSt.start) / Math.max(1, len);
      const k = Math.min(1, Math.max(0, (p - seatP) / (1 - seatP))), e = k * k * (3 - 2 * k);
      return (len / HERO_MIN_S) * Math.pow(HERO_FREE, e);
    },
  });
  // hero text (FeaturedProjects.astro #hh, Figma 699:11643, data/hero-services.ts): the services turn over, HH_S
  // seconds each. The current progress segment widens (CSS, .is-on) and fills over its 7 s, the ones before it stay
  // full; after the last the bar empties and it starts again. Caption and headline change together: the old lines
  // slide up out of their masks; the new caption slides up in, the new headline comes in with section 2's block reveal. Starts once the preloader is done. Not with
  // reduced motion (the first service stays).
  // As section 2 rises over the hero the text, the lights button and the bottom shade fade out with the scroll
  // (scrubbed, back in scrolling up), the text riding up as it goes; faded out they are hidden and the turning stops.
  const hh = document.getElementById('hh'), shade = document.getElementById('hh-shade');
  if (hh) {
    const HH_S = 7;
    const layers = (q) => [...hh.querySelectorAll(`${q} .hh-layer`)];
    const caps = layers('.hh-cap'), titles = layers('.hh-title');
    const segs = [...hh.querySelectorAll('.hh-seg')], fills = segs.map((g) => g.firstElementChild);
    const n = caps.length;
    // off-mask shift: past the mask's .3em overhang plus the marks and descenders below / above the line box
    const OUT = 170;
    let tl = null, away = false;
    if (!prefersReducedMotion() && n > 1) {
      const capLns = (i) => [...caps[i].querySelectorAll('.hh-ln > span')];
      const titleLns = (i) => [...titles[i].querySelectorAll('.hh-lt')];
      const lns = (i) => [...capLns(i), ...titleLns(i)];
      // headline reveal, as section 2's headings (section2.js revealText, 1.25× speed): per line a primary block scales
      // in from the left, flips its origin and scales out to the right; the text wipes in right behind its trailing
      // edge. Lines 0.08 s apart. Every headline waits hidden (clipped) until its turn
      const HIDDEN = 'inset(-0.5em 100% -0.5em 0%)', SHOWN = 'inset(-0.5em 0% -0.5em 0%)', RV = 0.8;
      const reveal = (i, at, t = tl) => titleLns(i).forEach((lt, k) => {
        const tx = lt.firstElementChild, forme = lt.lastElementChild, o = at + 0.08 * k;
        t.set(lt, { yPercent: 0 }, at).set(tx, { clipPath: HIDDEN }, at)
          .set(forme, { transformOrigin: '0% 0%', scaleX: 0 }, o)
          .to(forme, { scaleX: 1, ease: 'power4.inOut', duration: RV }, o)
          .set(forme, { transformOrigin: '100% 0%' }, o + RV)
          .to(forme, { scaleX: 0, ease: 'power4.inOut', duration: RV }, o + RV)
          .fromTo(tx, { clipPath: HIDDEN }, { clipPath: SHOWN, ease: 'power4.inOut', duration: RV, immediateRender: false }, o + RV);
      });
      gsap.set([...caps, ...titles], { visibility: 'visible' });
      for (let i = 1; i < n; i++) gsap.set(capLns(i), { yPercent: OUT });
      gsap.set(titles.map((t) => [...t.querySelectorAll('.hh-tx')]).flat(), { clipPath: HIDDEN });
      // one step per service, HH_S long: its segment widens (CSS .is-on, the one before narrows back at the same time)
      // and fills; at the start its caption slides in (not the very first time: it is already in) and its headline
      // reveals line by line (the first time too, once the preloader is done); at the end caption and headline slide
      // up out of their masks; then the next step starts at once. Wrapping round to the first, the bar empties.
      let cur = 0, first = true;
      const step = () => {
        segs.forEach((g, i) => g.classList.toggle('is-on', i === cur));
        // only the service on show is read out (all the layers stay visible for the masks; the h1 holds them all)
        [...caps, ...titles].forEach((l) => { if (+l.dataset.hhI === cur) l.removeAttribute('aria-hidden'); else l.setAttribute('aria-hidden', 'true'); });
        tl = gsap.timeline({ onComplete: () => { cur = (cur + 1) % n; step(); } });
        if (!first) tl.fromTo(capLns(cur), { yPercent: OUT }, { yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06 }, 0);
        if (!first && cur === 0) tl.to(fills.slice(1), { scaleX: 0, duration: 0.6, ease: 'power2.inOut' }, 0);
        if (!first) reveal(cur, 0.1); // the first headline came in with the intro
        tl.fromTo(fills[cur], { scaleX: 0 }, { scaleX: 1, duration: HH_S, ease: 'none' }, 0)
          .to(lns(cur), { yPercent: -OUT, duration: 0.6, ease: 'power3.in', stagger: 0.05 }, HH_S - 0.75);
        first = false;
        if (away) tl.pause();
      };
      // intro, once the logo is in (site.js 'vs:logo-in'), in the user's order: 1 logo (site.js) → 2 the bottom shade
      // slides up → 3 the headline reveals → 4 the service caption + progress bar (and the lights button) come up; only
      // then does the bar start filling. Animated on transforms / the inner pieces: the opacity of .hh, the shade and
      // .cl belongs to the scroll fade below
      const svc = hh.querySelector('.hh-svc');
      const lateIn = [svc].filter(Boolean);
      if (shade) gsap.set(shade, { yPercent: 100 });
      gsap.set(lateIn, { autoAlpha: 0, y: 24 });
      let started = false;
      const go = () => {
        if (started) return; started = true;
        const intro = gsap.timeline({ onComplete: step });
        if (shade) intro.to(shade, { yPercent: 0, duration: 1.1, ease: 'power3.out' }, 0);
        reveal(0, 0.45, intro);
        intro.to(lateIn, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12 }, 0.45 + 2 * RV - 0.15);
        tl = intro; // paused with the rest while the text is away
      };
      if (window.__vsLogoIn) go(); else document.addEventListener('vs:logo-in', go, { once: true });
      setTimeout(go, 12000); // safety net: the headline waits hidden, so it must not wait for a logo that never comes
    }
    // section 2's white steps (.s2-steps) run up to ~55vh ahead of its top: the middle one comes in as the section top
    // is ~155% down the screen, the left one (under the text) at ~125%. The text and the shade sit under the page
    // (hero-ui.css, z-index 0), so the steps slide over them as they fade; the lights button sits over it (it takes
    // clicks), so it is gone before the middle step reaches it (~150%).
    const setAway = (els, g) => els.forEach((el) => { el.classList.toggle('is-gone', g); el.inert = g; });
    if (section2) {
      const textEls = [hh, shade].filter(Boolean);
      const range = { trigger: section2, start: 'top 160%', end: 'top 85%', scrub: true };
      // the text also rides up a little (light parallax: 10% of the screen over the fade, user: "nhẹ thôi")
      gsap.fromTo(hh, { y: 0 }, { y: () => -innerHeight * 0.1, ease: 'none', scrollTrigger: { ...range, invalidateOnRefresh: true } });
      gsap.fromTo(textEls, { opacity: 1 }, {
        opacity: 0, ease: 'none',
        scrollTrigger: {
          ...range,
          onUpdate: (self) => {
            const g = self.progress >= 0.999;
            if (g === away) return;
            away = g; setAway(textEls, g);
            if (tl) g ? tl.pause() : tl.play();
          },
        },
      });
    }
  }
  // hero cursor (FeaturedProjects.astro #hc, #hc-top, Figma 754:14383): over the hero's background (.track) a ring by
  // the system cursor. At the top its arc runs round in 10 s, and each lap switches the crane's work lights (on, then
  // off, ...); scrolled, it runs on from where it was to 100% with the 3D story (to the end of the pull-back to the
  // frontal view), and back again scrolling up; at 100% the circle turns primary. In its centre the light bulb: a
  // click switches the lights at once (off on each visit; the scene flickers the lamps on / fades them out,
  // hero-scene.js 'vs:crane-lights'), in place of the old "Tháp cẩu" button.
  const hc = document.getElementById('hc'), top = document.getElementById('hc-top');
  if (hc && top && scene3d?.setLights && !prefersReducedMotion() && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const seg = hc.querySelector('.hc-seg'), inner = hc.querySelector('.hc-in');
    const S = SCENE.scroll, STORY = S.zoomStart + S.zoomLength;
    const story = ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom' });
    const seen = ScrollTrigger.create({ trigger: track, start: 'top bottom', end: 'bottom top' }); // the hero on screen
    track.classList.add('has-hc');
    const fol = [hc, top]; // both ride with the pointer
    const xTo = gsap.quickTo(fol, 'x', { duration: 0.25, ease: 'power3.out' }), yTo = gsap.quickTo(fol, 'y', { duration: 0.25, ease: 'power3.out' });
    // ready: only once the preloader is over (the crane back at rest, hero-scene.js 'vs:preload-done'), not with the content
    let over = false, ready = !!window.__vsPreloadDone, shown = false, disp = 0, done = false, wasTop = true, from = 0;
    if (!ready) document.addEventListener('vs:preload-done', () => { ready = true; show(); }, { once: true });
    // shown: every line of the ring (the faint circle, the progress arc, the primary circle once full) draws
    // itself in from 12 o'clock; hidden (off the hero's background, e.g. over a button): it draws back the same way,
    // to 12 o'clock, then goes. One value, rv (0 → 1: how far round it is drawn), clips them all (ticker below); the
    // centre (dot, arrow) comes and goes with it (--rv). From wherever it is, so a quick in / out never jumps
    const base = hc.querySelector('.hc-base'), solid = top.querySelector('.hc-solid circle');
    const rv = { v: 0 };
    let showTl = null;
    const show = () => {
      const on = over && ready;
      if (on === shown) return;
      shown = on;
      showTl?.kill();
      showTl = on
        ? gsap.timeline().set(fol, { autoAlpha: 1 }).to(rv, { v: 1, duration: 0.7, ease: 'power3.inOut' })
        : gsap.timeline().to(rv, { v: 0, duration: 0.5, ease: 'power2.inOut' }).set(fol, { autoAlpha: 0 });
    };
    // over the hero's background or not: what is under the pointer, checked every frame (not pointerenter / leave: a
    // scroll with the mouse still moves section 2 over it, or the hero away, with no pointer event)
    let px = -1, py = -1;
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; xTo(px); yTo(py); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { px = -1; }); // off the window
    // the hit-test only when something may have changed: the pointer, the scroll, or every 10th frame (anything else)
    let hx = -2, hy = -2, hs = -1, hn = 0;
    const hover = () => {
      const s = getSmoother()?.scrollTop() ?? scrollY;
      if (px === hx && py === hy && s === hs && ++hn % 10) return;
      hx = px; hy = py; hs = s;
      // (the hero off screen: nothing to hit-test, the page further down skips it)
      const o = px >= 0 && (seen.isActive || over) && document.elementFromPoint(px, py) === track;
      if (o === over) return;
      over = o;
      if (o && !shown) gsap.set(fol, { x: px, y: py });
      show();
    };
    const press = () => {
      gsap.fromTo(inner, { scale: 0.84 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', overwrite: 'auto' });
    };
    // the lights: on / off, the bulb swaps (CSS .is-lit). By default (the page at its top, once the preloader is over)
    // the ring runs round in LAP s and each full lap switches them (user: one lap, the lights come on; then off on the
    // next, and so on), whether the ring is shown or not. A click switches them at once, the ring gives and the lap
    // starts again
    const LAP = 10;
    let lit = false, lap = 0;
    const setLit = (on) => {
      lit = on; top.classList.toggle('is-lit', on);
      document.dispatchEvent(new CustomEvent('vs:crane-lights', { detail: { on } }));
    };
    track.addEventListener('click', () => { setLit(!lit); press(); lap = 0; });
    document.addEventListener('vs:beam-queued', () => { if (shown) press(); }); // a girder asked for with the V key
    // per frame: at the top the ring is the lap's timer; scrolled, it runs on from where it was to 100% with the 3D
    // story (eased so the change of mode never jumps)
    let last = 0, wSeg = '', wBase = '', wRv = '';
    gsap.ticker.add((time) => {
      const dt = Math.min(0.1, time - last); last = time;
      hover();
      const atTop = story.progress < 0.002;
      if (atTop && ready && !document.hidden) {
        lap += dt / LAP;
        if (lap >= 1) { lap = 0; setLit(!lit); }
      }
      if (atTop !== wasTop) { wasTop = atTop; if (!atTop) from = disp; }
      if (!shown && hc.style.visibility === 'hidden') { if (atTop) disp = lap; return; }
      if (atTop) disp = lap; // the timer: drawn as it is (it wraps from full to empty at each lap)
      else disp += (from + (1 - from) * Math.min(1, story.progress / STORY) - disp) * (1 - Math.exp(-dt * 8));
      const d = !atTop && disp > 0.995; // run to 100% by the scroll: the circle turns primary
      if (d !== done) { done = d; hc.classList.toggle('is-done', d); top.classList.toggle('is-done', d); }
      const k = Math.min(disp, rv.v); // the progress, clipped by how far the ring is drawn in
      // written only when they change (an idle ring costs no style work)
      const a = String(1 - k), b = String(1 - rv.v), c = rv.v.toFixed(3);
      if (a !== wSeg) seg.style.strokeDashoffset = wSeg = a;
      if (b !== wBase) base.style.strokeDashoffset = solid.style.strokeDashoffset = wBase = b;
      if (c !== wRv) top.style.setProperty('--rv', wRv = c);
    });
  }
  // /?export → panel to save stills of the 3D scene as PNG (for UI assets)
  // (local and preview deployments only: __VS_EXPORT__ is false in production, see astro.config.mjs)
  if (__VS_EXPORT__ && scene3d && new URLSearchParams(location.search).has('export')) {
    import('./scene/export-panel.js').then(({ mountExportPanel }) => mountExportPanel(scene3d));
  }
}
