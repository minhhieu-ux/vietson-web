// About page (AboutPage.astro): the home page's motion on the about blocks.
// - headings [data-ab-reveal]: the primary block sweeps across each line (revealText, as the home page);
// - blocks [data-ab-up]: fade up as they come in, a few at a time;
// - hairlines (.ab-fill): the dark fill runs in from the left with the scroll, both ways (as the home page);
// - figures [data-count]: count up once (countUp, as section 2);
// - the hero photo and the capability photos drift slower than the page (parallax, transforms only);
// - the intro (.ab-intro, as telhaclarke.com.au): masked lines rise, labels letter by letter, the photo holds still a while;
// - the open letter (.ab-letter): pinned, the A4 rises and unfolds its three folds (as the letter popup); a marquee behind;
// - vision & mission (.ab-vm): first photo held back coming in, then pinned: line fills, the slide changes in place, line again; idle = autoplay;
// - core values (.ab-val): the row at the screen's middle, or under the pointer, lights up;
// - the history slider (.ab-hist): arrows, drag / swipe, a click on a card or a ruler year; the ruler marker follows;
// - the team slider (.ab-team): native sideways scroll with snap, plus the arrows, mouse drag and a counter.
import { gsap, ScrollTrigger, SplitText, getSmoother, prefersReducedMotion, WIDE, NARROW } from './gsap-setup.js';
import { revealText, countUp } from './section2.js';
import { closingCall, magnet } from './section-clients.js';

getSmoother();

const reduce = prefersReducedMotion();
const page = document.querySelector('.ab-hero')?.parentElement;

// the CEO's open letter (AboutPage.astro .ab-letter, Figma 826:7830): as the clients' letter popup (letter-modal.js),
// driven by the scroll, not by a click (user): while its screen is pinned the sheet rises tilted back, comes upright,
// the top third unfolds, then the bottom one, leaving the creases a hint (2° each); scrubbed both ways. The marquee
// runs behind it. Narrow screens: no pin, the same as it scrolls in. Reduced motion: shown open
const letter = document.querySelector('[data-ab-letter]');
if (letter) {
  const paper = letter.querySelector('[data-ab-paper]');
  const top = letter.querySelector('[data-ab-fold="top"]'), bot = letter.querySelector('[data-ab-fold="bot"]');
  const FOLD_T = -178, FOLD_B = 179, REST_T = -2, REST_B = 2;
  const ang = { t: REST_T, b: REST_B };
  // the shade as a fold turns: a solid layer's opacity (the same as the colour at that alpha, without repainting the fold)
  const shade = (el) => el.querySelector(':scope > .ab-shade');
  const shT = shade(top), shB = shade(bot);
  const fold = (el, deg) => { gsap.set(el, { rotationX: deg }); gsap.set(shade(el), { opacity: (Math.abs(deg) / 180) * 0.22 }); };
  const draw = () => { fold(top, ang.t); fold(bot, ang.b); };
  draw();
  if (!reduce) {
    const marq = letter.querySelector('[data-ab-marq]');
    // the marquee runs on its own while on screen and answers the scroll (user): faster as the page moves, turning
    // back when it goes up, easing to its own pace when it stops (one ticker while on screen; the two copies wrap at -50%)
    const BASE = 1.25; // % of the track a second, its own pace
    const wrap = gsap.utils.wrap(-50, 0);
    const setX = gsap.quickSetter(marq, 'xPercent');
    const speed = { v: BASE };
    const ease = (v) => { speed.v = v; easeBack.invalidate().restart(); };
    const easeBack = gsap.to(speed, { v: () => dir * BASE, duration: 0.9, ease: 'power2.out', paused: true });
    let x = 0, dir = 1;
    const tick = (t, dt) => { x = wrap(x - speed.v * dt / 1000); setX(x); };
    ScrollTrigger.create({
      trigger: letter, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => (st.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
      onUpdate: (st) => {
        const v = st.getVelocity();
        if (Math.abs(v) > 20) dir = v > 0 ? 1 : -1;
        ease(dir * BASE * (1 + Math.min(10, Math.abs(v) / 150))); // then back to its own pace (one tween, restarted)
      },
    });
    const play = (scrollTrigger) => gsap.timeline({ scrollTrigger })
      .fromTo(paper, { yPercent: 28, scale: 0.8 }, { yPercent: 0, scale: 1, duration: 1.1, ease: 'power3.out' }, 0)
      .fromTo(paper, { rotationX: 55 }, { rotationX: 0, duration: 1.4, ease: 'power2.inOut' }, 0.1)
      // the folds turned directly (not through onUpdate, which ScrollTrigger's refresh renders without): folded, only
      // the cover (the bottom third's back) shows
      .fromTo(top, { rotationX: FOLD_T }, { rotationX: REST_T, duration: 1.1, ease: 'power2.inOut', immediateRender: true }, 0.45)
      .fromTo(shT, { opacity: 0.22 }, { opacity: 0.002, duration: 1.1, ease: 'power2.inOut', immediateRender: true }, 0.45)
      .fromTo(bot, { rotationX: FOLD_B }, { rotationX: REST_B, duration: 1.1, ease: 'power2.inOut', immediateRender: true }, 0.85)
      .fromTo(shB, { opacity: 0.22 }, { opacity: 0.002, duration: 1.1, ease: 'power2.inOut', immediateRender: true }, 0.85)
      // the marquee: full while the letter is closed, fading to 20% as it opens (user)
      .fromTo(letter.querySelectorAll('.ab-marq-w'), { opacity: 1 }, { opacity: 0.2, duration: 1.5, ease: 'none', immediateRender: true }, 0.45)
      .fromTo(letter.querySelectorAll('.ab-marq-dot'), { backgroundColor: '#5adb56' }, { backgroundColor: 'rgba(6, 50, 85, 0.1)', duration: 1.5, ease: 'none', immediateRender: true }, 0.45)
      .to({}, { duration: 0.6 }); // a beat to read it open, still held
    // then it folds back up while it scrolls away (user: closing and scrolling at once, not closed first): the bottom
    // third, then the top one, the marquee back to full. The page keeps its height, nothing below moves up
    const marqW = letter.querySelectorAll('.ab-marq-w'), marqD = letter.querySelectorAll('.ab-marq-dot');
    const close = (scrollTrigger) => gsap.timeline({ scrollTrigger })
      .fromTo(bot, { rotationX: REST_B }, { rotationX: FOLD_B, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, 0)
      .fromTo(shB, { opacity: 0.002 }, { opacity: 0.22, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, 0)
      .fromTo(top, { rotationX: REST_T }, { rotationX: FOLD_T, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, 0.35)
      .fromTo(shT, { opacity: 0.002 }, { opacity: 0.22, duration: 0.8, ease: 'power2.inOut', immediateRender: false }, 0.35)
      .fromTo(marqW, { opacity: 0.2 }, { opacity: 1, duration: 1.15, ease: 'none', immediateRender: false }, 0)
      .fromTo(marqD, { backgroundColor: 'rgba(6, 50, 85, 0.1)' }, { backgroundColor: '#5adb56', duration: 1.15, ease: 'none', immediateRender: false }, 0);
    // the close starts where the opening's trigger ends (pinned: where the pin lets go) and runs over 60% of a screen
    const after = (st, from) => ({ start: () => st.end + from * innerHeight, end: () => st.end + (from + 0.6) * innerHeight, scrub: true });
    gsap.matchMedia()
      .add(WIDE, () => {
        const open = play({ trigger: letter, start: 'top top', end: '+=150%', pin: true, scrub: true, anticipatePin: 1 });
        close(after(open.scrollTrigger, 0));
      })
      .add(NARROW, () => {
        const open = play({ trigger: letter, start: 'top 80%', end: 'top 0%', scrub: true });
        close(after(open.scrollTrigger, 0.1));
      });
  }
  // the logo stays primary over the letter, pinned and after (site.js's light triggers were measured before this pin
  // existed): a trigger made after it, so it counts the pin, tells site.js with 'vs:light'
  ScrollTrigger.create({
    trigger: letter.parentElement.classList.contains('pin-spacer') ? letter.parentElement : letter, start: 'top top+=48', end: 'bottom top+=48',
    onToggle: (st) => document.dispatchEvent(new CustomEvent('vs:light', { detail: { key: 'ab-letter', on: st.isActive } })),
  });
}

// the intro (as telhaclarke.com.au "01 Studio", user): the photo holds still for a while as the page goes up (a pin
// with no spacing: the texts scroll past it); lines rise out of their masks (expo.out 1.2s, 0.1s apart), the labels
// letter by letter, sliding in from the section's left edge. Once each, as they come in.
const pic = document.querySelector('[data-ab-pic]');
if (pic && !reduce) {
  // it holds until its bottom meets the baseline of the statement's first line (user), then goes on aligned with it.
  // The baseline: the bottom of the empty indent box on that line, measured against the line's mask (the line itself
  // may still be lowered for its rise)
  const ind = document.querySelector('.ab-indent');
  const baseline = () => {
    const r = ind.getBoundingClientRect(), line = ind.closest('.ab-ln');
    return line ? line.parentElement.getBoundingClientRect().top + (r.bottom - line.getBoundingClientRect().top) : r.bottom;
  };
  gsap.matchMedia().add(WIDE, () => {
    // held under the fixed logo, a page margin + 8 (28 at 1920) below it (user)
    const logoEl = document.querySelector('.logo');
    const holdAt = () => Math.round((logoEl ? logoEl.getBoundingClientRect().bottom : 68) + 28 * Math.max(1, innerWidth / 1920));
    ScrollTrigger.create({ trigger: pic, start: () => `top ${holdAt()}`, end: () => `+=${Math.max(0, Math.round(baseline() - pic.getBoundingClientRect().bottom))}`, pin: true, pinSpacing: false });
  });
}

// vision & mission (Figma 832:7863 / 832:8027). Coming in, the first photo holds back 70% of the scroll (it moves at
// 30% of the page's pace, like home section 5's first photo); then the section is pinned for three screens: the line
// and the word under it fill (white from the left); the slide changes in place (user: a slide, not a screen over the
// other): the photos slide across sideways, the words rise one row (unitedcarriers.com/about; the done one fades out as it
// rises (user), the next comes up under the line), the texts fade, the line empties; then line and word fill again. Then a last screen held: the section drifts up a little, its words fade, the next section slides over it. Idle in the pin (no wheel, touch,
// key or pointer for 1.2 s), the page scrolls on by itself: 10 s a line, 1.6 s for the change, and stops at the pin's
// end (user). Narrow screens / reduced motion: no pin, the slide changes halfway through the section
const vm = document.querySelector('[data-ab-vm]');
if (vm) {
  const pics = [...vm.querySelectorAll('[data-ab-vm-pic]')];
  const imgs = pics.map((p) => p.querySelector('img'));
  const texts = [...vm.querySelectorAll('[data-ab-vm-text]')];
  const fill = vm.querySelector('[data-ab-vm-fill]');
  const reel = vm.querySelector('[data-ab-vm-reel]'), words = [...vm.querySelectorAll('[data-ab-vm-word]')];
  const rise = (k) => -(words[k].offsetTop - words[0].offsetTop); // the reel's y that brings word k under the line
  const last = pics.length - 1;
  const HOLD = 0.7, LINE_S = 10, SLIDE_S = 1.6, IDLE_MS = 1200;
  // the line, the word and the text fade up the first time the section comes into view (user), not before
  const ui = vm.querySelector('[data-ab-vm-ui]');
  if (ui && !reduce) gsap.fromTo(ui, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: vm, start: 'top 55%', once: true } });
  const mm = gsap.matchMedia();
  mm.add(`${WIDE} and (prefers-reduced-motion: no-preference)`, () => {
    // the timeline in screens: the line, then per next slide: the change (1) and the line again (1)
    const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 } });
    // the line and the current word fill together (the word white from the left, unitedcarriers.com/about)
    tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1 }, 0)
      .fromTo(words[0], { '--p': '0%' }, { '--p': '100%' }, 0);
    for (let i = 1; i <= last; i++) {
      const t = 2 * i - 1;
      // the change: the reel rises one word (the done one fading out), the next one comes up and fills
      tl.fromTo(reel, { y: () => rise(i - 1) }, { y: () => rise(i), ease: 'power3.inOut', immediateRender: false }, t)
        .fromTo(words[i - 1], { opacity: 1 }, { opacity: 0, duration: 0.45, ease: 'power1.in', immediateRender: false }, t) // gone as it rises (user), not greyed
        .fromTo(words[i], { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' }, t + 0.2)
        .fromTo(words[i], { '--p': '0%' }, { '--p': '100%', immediateRender: false }, t + 1);
      tl.fromTo(pics[i - 1], { xPercent: 0 }, { xPercent: -100, ease: 'power2.inOut', immediateRender: false }, t)
        .fromTo(imgs[i - 1], { xPercent: 0 }, { xPercent: 60, ease: 'power2.inOut', immediateRender: false }, t)
        .fromTo(pics[i], { xPercent: 100, autoAlpha: 1 }, { xPercent: 0, autoAlpha: 1, ease: 'power2.inOut' }, t)
        .fromTo(imgs[i], { xPercent: -60 }, { xPercent: 0, ease: 'power2.inOut' }, t)
        .fromTo(texts[i - 1], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: () => -0.03 * innerHeight, duration: 0.45, ease: 'power1.in', immediateRender: false }, t)
        .fromTo(texts[i], { autoAlpha: 0, y: () => 0.03 * innerHeight }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power1.out' }, t + 0.55)
        .fromTo(fill, { scaleX: 1 }, { scaleX: 0, duration: 0.5, ease: 'power1.inOut', immediateRender: false }, t)
        .fromTo(fill, { scaleX: 0 }, { scaleX: 1, immediateRender: false }, t + 1);
    }
    const screens = 2 * last + 1;
    // then one more screen held (user): the section above stays, only drifting up a little, its words fading, while
    // the next section (core values, pulled up a screen, above it) slides over it
    const next = vm.nextElementSibling;
    if (next) gsap.set(next, { marginTop: '-100vh', position: 'relative', zIndex: 2 });
    tl.to([vm.querySelector('.ab-vm-pics'), fill.parentElement, ...texts], { y: () => -0.1 * innerHeight, duration: 1, ease: 'none' }, screens)
      .fromTo(reel, { y: () => rise(last) }, { y: () => rise(last) - 0.1 * innerHeight, duration: 1, ease: 'none', immediateRender: false }, screens) // from where it stands: up, never down
      .to([reel, texts[last], fill.parentElement], { autoAlpha: 0, duration: 0.5, ease: 'power1.in' }, screens); // the line fades with the words (user)
    // each photo zooms slowly as the page scrolls (user), from the moment it comes in until it has gone
    imgs.forEach((img, i) => {
      const from = i ? 2 * i - 1 : 0, to = i === last ? screens + 1 : 2 * i + 2;
      tl.fromTo(img, { scale: 1 }, { scale: 1.15, duration: to - from, ease: 'none', immediateRender: false }, from);
    });
    gsap.fromTo(imgs[0], { y: () => -HOLD * innerHeight }, { y: 0, ease: 'none',
      scrollTrigger: { trigger: vm, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } });
    const pin = ScrollTrigger.create({ trigger: vm, start: 'top top', end: () => `+=${(screens + 1) * innerHeight}`, pin: true, scrub: true, animation: tl, anticipatePin: 1, invalidateOnRefresh: true,
      onToggle: (st) => (st.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)) }); // the autoplay ticker runs only while held
    const stopAt = () => pin.start + screens * innerHeight - 1; // the autoplay stops when the last line is full

    // autoplay: the page creeps on while nobody scrolls; a line at 10 s a screen, the change faster
    let lastInput = performance.now(), pos = null;
    const touch = () => { lastInput = performance.now(); pos = null; };
    const evs = ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown'];
    evs.forEach((e) => addEventListener(e, touch, { passive: true }));
    function tick(time, dt) { // hoisted: the pin's onToggle may add it before this line runs
      if (document.hidden || !pin.isActive || performance.now() - lastInput < IDLE_MS) { pos = null; return; }
      const sm = getSmoother();
      if (pos === null) pos = sm ? sm.scrollTop() : scrollY;
      const seg = Math.floor((pos - pin.start) / innerHeight); // screens into the pin: even = a line, odd = a change
      if (pos >= stopAt()) return;
      pos = Math.min(stopAt(), pos + innerHeight * (dt / 1000) / (seg % 2 === 0 ? LINE_S : SLIDE_S));
      if (sm) sm.scrollTop(pos); else scrollTo(0, pos);
    }
    if (pin.isActive) gsap.ticker.add(tick); // (onToggle on the pin adds / removes it)
    // the next photos decoded before their slide (no decode on the slide's first frame)
    ScrollTrigger.create({ trigger: vm, start: 'top bottom', once: true, onEnter: () => imgs.forEach((im) => im.decode?.().catch(() => {})) });
    return () => { gsap.ticker.remove(tick); evs.forEach((e) => removeEventListener(e, touch)); if (next) gsap.set(next, { clearProps: 'marginTop,position,zIndex' }); };
  });
  mm.add(`${NARROW}, (prefers-reduced-motion: reduce)`, () => {
    gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: vm, start: 'top 60%', end: 'bottom 40%', scrub: true } });
    const show = (k) => {
      pics.forEach((p, j) => gsap.to(p, { autoAlpha: j <= k ? 1 : 0, duration: 0.6 }));
      texts.forEach((t, j) => gsap.to(t, { autoAlpha: j === k ? 1 : 0, duration: 0.5 }));
      gsap.to(reel, { y: rise(k), duration: 0.6 });
      words.forEach((w, j) => gsap.to(w, { opacity: j === k ? 1 : 0, '--p': j === k ? '100%' : '0%', duration: 0.5 }));
    };
    ScrollTrigger.create({ trigger: vm, start: 'center center', end: 'max', onToggle: (st) => show(st.isActive ? last : 0) });
  });
}

// core values: each row lights while it crosses the screen's middle; the pointer takes over while it is on the list
const vals = [...document.querySelectorAll('[data-ab-val]')];
if (vals.length) {
  let hover = null;
  const light = (row) => vals.forEach((v) => v.classList.toggle('is-on', v === row));
  vals.forEach((row) => {
    ScrollTrigger.create({ trigger: row, start: 'top 58%', end: 'bottom 58%', onToggle: (st) => { if (st.isActive && !hover) light(row); } });
    row.addEventListener('pointerenter', () => { hover = row; light(row); });
    row.addEventListener('pointerleave', () => { hover = null; });
  });
  light(vals[0]);
}

// the history slider: the active card slides to the left edge (as far as the track allows), lit, the others greyed
// (CSS .is-on); the ruler's marker spans its period. Arrows, a click on a greyed card, a ruler year (the period that
// holds it, else the nearest), or a sideways drag / swipe past 60px
const hist = document.querySelector('[data-ab-hist]');
if (hist) {
  const view = hist.querySelector('.ab-hist-view'), track = hist.querySelector('[data-ab-hist-track]');
  const cards = [...track.children];
  const prev = hist.querySelector('[data-ab-hist-prev]'), next = hist.querySelector('[data-ab-hist-next]');
  const on = hist.querySelector('[data-ab-ruler-on]');
  const years = [...hist.querySelectorAll('.ab-ruler-y')];
  let cur = 0;
  // a card's parts that come into view on their own (the first time only: seen)
  const seen = new WeakSet();
  const pieces = (c) => [...c.querySelectorAll('.ab-hist-year, .ab-hist-img, .ab-hist-rule, .ab-hist-pre, .ab-hist-t, .ab-hist-p')];
  const set = (i, instant) => {
    cur = Math.max(0, Math.min(cards.length - 1, i));
    const c = cards[cur];
    // the view runs under the right rail (negative margin): the last card stops at the content's right edge (user)
    const max = Math.max(0, track.scrollWidth - view.clientWidth - parseFloat(getComputedStyle(view).marginRight));
    const tx = -Math.min(c.offsetLeft, max);
    // what comes into view for the first time (any card, user): the photo slides up into its frame, the texts fade up
    // one after another; what has been seen already stays as it is
    const vr = view.getBoundingClientRect(), left = vr.left, right = vr.right + parseFloat(getComputedStyle(view).marginRight); // the margin is negative
    const dx = tx - gsap.getProperty(track, 'x');
    const fresh = cards.flatMap(pieces).filter((el) => {
      if (seen.has(el)) return false;
      const r = el.getBoundingClientRect();
      if (r.right + dx <= left || r.left + dx >= right) return false;
      seen.add(el);
      return true;
    });
    cards.forEach((el, k) => el.classList.toggle('is-on', k === cur)); // written after all the reads (no forced layout)
    if (!instant && !reduce && fresh.length) {
      fresh.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      const boxes = fresh.filter((el) => el.classList.contains('ab-hist-img')), texts = fresh.filter((el) => !boxes.includes(el));
      boxes.forEach((box) => {
        gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', delay: 0.35, overwrite: 'auto' });
        gsap.fromTo(box.querySelector('img'), { yPercent: 25 }, { yPercent: 0, duration: 1.2, ease: 'power3.out', delay: 0.35, overwrite: true });
      });
      if (texts.length) gsap.fromTo(texts, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, delay: 0.4, overwrite: 'auto' });
    }
    const d = instant || reduce ? 0 : 0.9;
    gsap.to(track, { x: tx, duration: d, ease: 'power3.inOut', overwrite: true });
    gsap.to(on, { left: `${c.dataset.l}%`, width: `${c.dataset.w}%`, duration: d, ease: 'power3.inOut', overwrite: true });
    const from = +c.dataset.from, to = +c.dataset.to;
    years.forEach((y) => y.classList.toggle('is-on', +y.dataset.year >= from && +y.dataset.year <= to));
    prev.disabled = cur === 0;
    next.disabled = cur === cards.length - 1;
  };
  prev.addEventListener('click', () => set(cur - 1));
  next.addEventListener('click', () => set(cur + 1));
  if (!reduce) [prev, next].forEach(magnet); // drawn to the cursor, as the home testimonials' arrows
  cards.forEach((c, k) => c.addEventListener('click', () => { if (!moved && k !== cur) set(k); }));
  years.forEach((y) => y.addEventListener('click', () => {
    const yr = +y.dataset.year;
    let k = cards.findIndex((c) => yr >= +c.dataset.from && yr <= +c.dataset.to);
    if (k < 0) k = cards.reduce((b, c, j) => (Math.abs(+c.dataset.from - yr) < Math.abs(+cards[b].dataset.from - yr) ? j : b), 0);
    set(k);
  }));
  // drag / swipe: the track follows the pointer a little, then settles on the next / previous card
  let x0 = 0, tx = 0, down = false, moved = false;
  view.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    down = true; moved = false; x0 = e.clientX; tx = gsap.getProperty(track, 'x');
  });
  view.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; view.classList.add('is-drag'); view.setPointerCapture(e.pointerId); }
    if (moved) gsap.set(track, { x: tx + dx * 0.6 });
  });
  const up = (e) => {
    if (!down) return;
    down = false; view.classList.remove('is-drag');
    const dx = e.clientX - x0;
    if (moved) set(cur + (dx < -60 ? 1 : dx > 60 ? -1 : 0));
    setTimeout(() => { moved = false; }, 0);
  };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => set(cur, true)); });
  set(0, true);
}

// the team slider: the track scrolls sideways natively (trackpad, touch, snap to each card); the arrows move one card,
// a mouse can drag it; the progress hairline and the arrows' state follow the scroll
const team = document.querySelector('[data-ab-team]');
if (team) {
  const track = team.querySelector('[data-ab-team-track]');
  const prev = team.querySelector('[data-ab-team-prev]'), next = team.querySelector('[data-ab-team-next]');
  if (!reduce) [prev, next].forEach(magnet); // drawn to the cursor, as the history's arrows
  const rule = team.querySelector('[data-ab-rule]');
  const cards = [...track.children];
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
  let max = 0; // measured on resize, not on every scroll event
  const measure = () => { max = track.scrollWidth - track.clientWidth; sync(); };
  const sync = () => {
    rule.style.setProperty('--p', max > 0 ? Math.min(1, track.scrollLeft / max) * 0.8 + 0.2 : 1);
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', sync, { passive: true });
  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(measure); });
  measure();
  // mouse drag (touch and pens scroll natively): snapping is off while dragging, back on at release to settle on a card
  let x0 = 0, s0 = 0, down = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; x0 = e.clientX; s0 = track.scrollLeft;
    track.classList.add('is-drag'); track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => { if (down) track.scrollLeft = s0 - (e.clientX - x0); });
  const up = () => {
    if (!down) return;
    down = false;
    const to = Math.round(track.scrollLeft / step()) * step();
    track.classList.remove('is-drag');
    track.scrollTo({ left: to, behavior: reduce ? 'auto' : 'smooth' });
  };
  track.addEventListener('pointerup', up);
  track.addEventListener('pointercancel', up);
}

if (page && !reduce) {
  // blocks fade up, a few at a time as they enter (batched: one trigger set, not one tween per scroll tick)
  // a tall block (more than a third of a screen: a capability's text, a team card, the history slider) would fade in
  // whole while most of it is still below the screen: its parts come in one by one instead, each as it reaches the
  // screen (user: content fades up the first time it comes into view, never ahead of it). A photo frame stays whole
  const parts = (el) => {
    const kids = [...el.children];
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (el.offsetHeight < 0.35 * innerHeight || !kids.length || text || el.querySelector(':scope > img, :scope > video, :scope > [data-ab-par]')) return [el];
    return kids.flatMap(parts);
  };
  const all = gsap.utils.toArray('[data-ab-up]').flatMap(parts);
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

  // the hero photo drifts down slower than the page as it scrolls away; the capability photos inside their frames
  const heroImg = document.querySelector('[data-ab-hero-img]');
  // the hero holds still (pinned, no spacing) while the intro slides up over it (user); its video drifts a little
  // its texts go up with the intro (as if not held) and fade out on the way (user); the video rises a little.
  // One trigger for all: a second trigger on the pinned hero itself measures its start a screen late (800 instead of 0)
  const heroIn = document.querySelector('.ab-hero-in');
  if (heroImg) {
    const tl = gsap.timeline();
    if (heroIn) tl.fromTo(heroIn, { y: 0 }, { y: () => -window.innerHeight, ease: 'none', duration: 1 }, 0)
      .fromTo(heroIn, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', duration: 0.6 }, 0);
    tl.fromTo(heroImg, { yPercent: 0 }, { yPercent: -8, ease: 'none', duration: 1 }, 0);
    ScrollTrigger.create({ trigger: '.ab-hero', start: 'top top', end: 'bottom top', pin: true, pinSpacing: false, scrub: true, animation: tl, invalidateOnRefresh: true });
  }
  gsap.utils.toArray('[data-ab-par]').forEach((img) => gsap.fromTo(img, { yPercent: -6 }, {
    yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));


  // headings: split into lines once the web fonts are in (line breaks depend on them); the intro heading plays at once
  const run = () => {
    // the intro's texts: masked lines rise; labels letter by letter, sliding in from the left edge of the section
    document.querySelectorAll('[data-ab-lines]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'ab-ln', autoSplit: true,
        onSplit: (sp) => gsap.fromTo(sp.lines, { yPercent: 100 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
      });
    });
    document.querySelectorAll('[data-ab-chars]').forEach((el) => {
      const sp = SplitText.create(el, { type: 'chars', mask: 'chars', charsClass: 'ab-ch' });
      const sec = el.closest('section');
      const dx = () => -(el.getBoundingClientRect().left - sec.getBoundingClientRect().left - parseFloat(getComputedStyle(sec).paddingLeft));
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true }, defaults: { ease: 'expo.out', duration: 1.2 } })
        .fromTo(sp.chars, { yPercent: 200 }, { yPercent: 0, stagger: 0.02 });
      // the slide in from the left edge only for the section label; data-ab-chars="rise" (the pledge tag): letters only (user)
      if (el.dataset.abChars !== 'rise') tl.fromTo(el, { x: dx }, { x: 0, ease: 'power3.inOut', duration: 1.3 }, '<40%');
    });
    document.querySelectorAll('[data-ab-reveal]').forEach((el) => {
      if (el.closest('.ab-hero')) revealText(el, { auto: false }).delay(0.6).play();
      else revealText(el, { start: 'top 85%' });
    });
    ScrollTrigger.refresh();
  };
  if (document.fonts?.ready) document.fonts.ready.then(run); else run();
}

// the hero video plays only while it is on screen
const vid = document.querySelector('[data-ab-hero-img]');
if (vid) {
  ScrollTrigger.create({
    trigger: '.ab-hero', start: 'top bottom', end: () => vid.closest('.ab-hero').offsetHeight, // covered by the intro after one hero height
    onToggle: (st) => { if (st.isActive && !reduce) vid.play().catch(() => {}); else vid.pause(); },
  });
}

// all the clients: the logo strips run (CSS) only while on screen; they come in once as they reach it, as the home
// page's (section-clients.js): each strip slides in from the side, its logos rise one after another
const marquee = document.querySelector('[data-ab-marquee]');
if (marquee) {
  ScrollTrigger.create({ trigger: marquee, start: 'top bottom', end: 'bottom top', onToggle: (st) => marquee.classList.toggle('is-on', st.isActive) });
  if (!reduce) {
    const strips = [...marquee.querySelectorAll('.ab-strip')];
    const logos = strips.map((st) => [...st.querySelectorAll('.ab-logo')]);
    gsap.set(strips, { xPercent: (i) => (i % 2 ? -4 : 4), autoAlpha: 0 });
    gsap.set(logos.flat(), { yPercent: 60, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: marquee, start: 'top 90%', once: true,
      onEnter: () => {
        gsap.to(strips, { xPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'power3.out', stagger: 0.12 });
        logos.forEach((l, i) => gsap.to(l, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.05, delay: 0.2 + i * 0.12 }));
      },
    });
  }
}

// the closing call: as on the home page (ground, title, held back under the section above, shrinking as the footer comes)
closingCall(document.querySelector('[data-s7-b]'));
