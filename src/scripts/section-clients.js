// Last section of the home page (SectionClients.astro): clients + quote (white), then the closing call (dark).
// - Screen 1 scrolls up normally. Screen 2 sits under it (z-index) and is held back while screen 1 leaves: it moves up
//   at (1 − HOLD) of the page's pace (as section 5's first photo coming in), so screen 1 uncovers it.
// - Screen 2's ground: a grid on a floor in perspective (receding to a horizon, fading with distance), with lights
//   running along its lines and turning 90° at crossings, as on the hero's ground (config.js look.grid): drawn on a
//   canvas, every frame only while screen 2 is on screen (reduced motion: the grid alone, drawn once). The pointer
//   tilts it (shift, horizon, roll), followed smoothly, as the hero's camera follows the mouse.
// - The clients heading, the tag and the name fade up once (no block: user); the quote fills in with the scroll (fillText); the closing call's button fades up as its title shows.
// - Testimonials (Figma 729:23845): one at a time, ← / → switch (slider()); the photo opens that client's letter
//   (letter-modal.js), the frosted cursor label says so.
// - The logo rows run (CSS animation) only while screen 1 is on screen. They come in once as they reach the screen:
//   each strip slides in from the side it runs towards, its logos rise and fade in one after another.
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion, getSmoother, holdScroll, openOnScroll } from './gsap-setup.js';
import { revealText, fillText } from './section2.js';
import { viewCursor } from './view-cursor.js';

const AUTO = 20; // s a testimonial stays before the next (autoplay, its hairline fills meanwhile: user)
const DEPTH = 5; // cells the ground's lines recede while the footer's logo band passes over it (user: trượt sâu vào trong)
const HOLD = 0.75; // share of the scroll screen 2 holds back while screen 1 uncovers it (user: 70–80%)
// streaks (hero: config.js look.grid.streaks): every = s between starts, max at once, speed in cells / s, tail in
// cells, cells = each straight run, turns = 90° turns per light
const ST = { every: [0.8, 1.2], max: 5, speed: 4.4, tail: 2.5, cells: [4, 9], turns: [1, 2], color: '111 159 216' };

export function initSectionClients() {
  const a = document.querySelector('[data-s7-a]'), b = document.querySelector('[data-s7-b]');
  if (!a || !b) return;
  const reduce = prefersReducedMotion();

  const marquee = a.querySelector('[data-s7-marquee]');
  if (marquee) ScrollTrigger.create({ trigger: a, start: 'top bottom', end: 'bottom top', onToggle: (s) => marquee.classList.toggle('is-on', s.isActive) });

  if (!reduce && marquee) {
    const strips = [...marquee.querySelectorAll('.s7-strip')];
    const logos = strips.map((st) => [...st.querySelectorAll('.s7-logo')]);
    gsap.set(strips, { xPercent: (i) => (i ? -4 : 4), autoAlpha: 0 });
    gsap.set(logos.flat(), { yPercent: 60, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: marquee, start: 'top 85%', once: true,
      onEnter: () => {
        gsap.to(strips, { xPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'power3.out', stagger: 0.12 });
        logos.forEach((l, i) => gsap.to(l, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay: 0.2 + i * 0.12 }));
      },
    });
  }
  closingCall(b);
  slider(a, reduce);
  mixHover(a);
  mix(a); // every motion setting: the grid is drawn still when motion is reduced
  if (!reduce) {
    const photo = a.querySelector('[data-s7-photo]');
    photoHover(photo);
    viewCursor(photo, 'fp-cursor--s5', () => photo.dataset.cursor);
    a.querySelectorAll('[data-s7-letter]').forEach((el) => viewCursor(el, 'fp-cursor--s5', () => photo.dataset.cursor));
  }

  const run = () => {
    if (reduce) return;
    // every testimonial's quote (stacked in one place: they fill in together, whichever is on show)
    // split with masked lines and word boxes (.s7-w) too: the slider moves those words (SPLIT)
    a.querySelectorAll('[data-s7-fill]').forEach((fill) => fillText(fill, { start: 'top 85%', end: 'bottom 55%', split: { ...SPLIT, type: 'lines,words,chars' } }));
    document.querySelectorAll('[data-s7-fade]').forEach((el) => {
      gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  };
  // split text after the web fonts are in (line breaks depend on them)
  if (document.fonts?.ready) document.fonts.ready.then(run); else run();
}

// the closing call (ClosingCall.astro: home section 7 screen 2, the About page's last screen). b = its [data-s7-b]
// - held back while the section above leaves: it moves up at (1 − HOLD) of the page's pace, so it is uncovered
// - as the footer comes over it: the ground recedes, the call shrinks to the horizon (below)
// - the title slides in (revealText) and the buttons fade up, the page held until they are in
export function closingCall(b) {
  if (!b) return;
  const reduce = prefersReducedMotion();
  document.body.classList.add('has-call'); // the footer goes see-through over the ground (ClosingCall.astro)
  if (!reduce) {
    gsap.fromTo(b.querySelector('[data-s7-in]'), { y: () => -HOLD * innerHeight }, {
      y: 0, ease: 'none',
      scrollTrigger: { trigger: b, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
    });
  }
  // screen 2 as the footer comes over it (user): the ground and the call stay put on the screen while the footer's logo
  // band (see-through on this page) slides over them, and both recede into the distance: the grid's lines run off
  // towards the horizon (DEPTH cells), the call shrinks and fades as it goes. Once the footer's table (opaque, its
  // shade above it) reaches the screen's bottom, the ground goes up with the page, its bottom edge under the table's
  // top, so no empty band ever shows below it; at the page end its horizon is above the screen and its near lines
  // fill the logo band (Figma 720:19411: the ground sits ≈ 464 of 1080 up, about the table's height)
  const setDepth = ground(b, reduce);
  if (!reduce) {
    const cta = b.querySelector('[data-s7-cta]'), grid = b.querySelector('.s7-grid');
    const band = document.querySelector('[data-ft] .ft-top');
    const hold = () => band?.offsetHeight || 0.56 * innerHeight; // scroll while the logo band passes
    const st = { trigger: b, start: 'top top', end: () => `+=${hold()}`, scrub: true, invalidateOnRefresh: true };
    if (grid) {
      gsap.to(grid, { y: () => hold(), ease: 'none', scrollTrigger: {
        ...st, onUpdate: (self) => setDepth?.(self.progress * DEPTH), onLeave: () => setDepth?.(DEPTH), onLeaveBack: () => setDepth?.(0),
      } });
    }
    if (cta) {
      gsap.timeline({ scrollTrigger: st })
        .to(cta, { y: () => hold() - 0.12 * innerHeight, scale: 0.55, ease: 'none', duration: 1 }, 0) // stays, rising to the horizon
        .to(cta, { autoAlpha: 0, ease: 'power1.in', duration: 0.75 }, 0);
    }
  }
  const run = () => {
    if (reduce) return;
    // the closing call: its title sits in the held-back layer (.s7-in, moved), so the trigger is screen 2's own box,
    // which does not move.
    // The block slides across the title (revealText), then the button fades up as the text shows
    const title = b.querySelector('[data-s7-cta-title]'), btn = b.querySelector('[data-s7-cta-btn]');
    if (title) {
      const tl = revealText(title, { auto: false });
      if (btn) { gsap.set(btn, { autoAlpha: 0, y: 24 }); tl.to(btn, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.1); }
      // (user) it starts once screen 2 fills the screen, and the page stays put until it has played: the scroll is
      // held (holdScroll) at that point and let go when the button is in. Arriving there from far (a reload lower
      // down), it just plays, no hold
      tl.call(() => holdScroll('s7-cta', false));
      ScrollTrigger.create({
        trigger: b, start: 'top top', once: true,
        onEnter: (self) => {
          const sm = getSmoother();
          if (sm && Math.abs(sm.scrollTop() - self.start) < 0.5 * innerHeight) { sm.scrollTop(self.start); holdScroll('s7-cta', true); }
          tl.play();
        },
      });
    }
  };
  if (document.fonts?.ready) document.fonts.ready.then(run); else run();
}

// sector mix panel (ProjectMix.astro): opens out sideways with the scroll; the ring draws round clockwise each time it comes into view, the total counts up, the
// the table comes in. Hover (any motion setting): a row or a ring piece dims the other sectors
function mix(root) {
  const pm = root.querySelector('[data-pm]');
  if (!pm) return;
  const reduce = prefersReducedMotion();
  const num = pm.querySelector('[data-pm-count]');
  const ticks = pm.querySelector('[data-pm-ticks]'), arcs = pm.querySelector('[data-pm-arcs]');
  const title = pm.querySelector('[data-pm-title]'), heads = pm.querySelectorAll('[data-pm-head]');
  const rules = pm.querySelectorAll('[data-pm-rule]'), rows = [...pm.querySelectorAll('.pm-row')];
  const sea = pm.querySelector('[data-pm-sea]');
  // hover on the centre (user): the water flows and bobs faster at once, back to its pace at once on leaving (the
  // rate changes, the animations keep their place: no jump)
  const total = pm.querySelector('.pm-total');
  if (!reduce && total) {
    const rate = (v) => sea.getAnimations({ subtree: true }).forEach((a) => { if (a instanceof CSSAnimation) a.playbackRate = v; });
    total.addEventListener('pointerenter', () => rate(2.4));
    total.addEventListener('pointerleave', () => rate(1));
  }
  // behind it, Figma's gradient (796:32469; user: in place of the grid) with parallax (user): it goes slower than the
  // content, moving down through the panel by half its height while the panel crosses the screen, so the light top
  // shows more and more
  if (!reduce) gsap.fromTo(pm.querySelector('.pm-bg'), { yPercent: 0 }, { yPercent: 100 / 3, ease: 'none',
    scrollTrigger: { trigger: pm, start: 'top bottom', end: 'bottom top', scrub: true } });
  // (user: as primeasialeather.com's pre-footer) the panel opens out sideways as it comes up: cut in 10% each side when
  // its top is at the screen's bottom, full width a third of a screen later; it opens only scrolling down (user):
  // scrolling back up it stays open, closed again once it is below the screen (openOnScroll)
  openOnScroll({ trigger: pm, end: 'top 65%', paint: (p) => { pm.style.clipPath = `inset(0% ${(10 * (1 - p)).toFixed(3)}% round 8px)`; } });
  if (reduce) return;
  // the content plays again every time the panel comes back into view (user), from above or below: it is put back to
  // its start once the panel is wholly off screen, and plays when it is well in view. The dashed ring sweeps round
  // first, then the data arcs (user); both are uncovered by a conic mask (--sweep, CSS), dropped once full so their
  // slow turning (CSS) stays on the compositor
  const to = Number(num?.dataset.count) || 0, txt = num?.firstChild, n = { v: 0 };
  const unmask = (el) => () => el.classList.add('is-drawn');
  const tl = gsap.timeline({ paused: true })
    .fromTo(ticks, { '--sweep': '0deg' }, { '--sweep': '360deg', duration: 1.3, ease: 'power2.inOut', onComplete: unmask(ticks) }, 0)
    .fromTo(arcs, { '--sweep': '0deg' }, { '--sweep': '360deg', duration: 1.6, ease: 'power3.inOut', onComplete: unmask(arcs) }, 0.9);
  // the table comes in with the ring (user: not standing still): the title's words rise out of their masks, the head
  // fades up, the rules draw left to right one after another, each row's cells rise and its figures count up
  if (title) {
    const split = SplitText.create(title, { type: 'words', wordsClass: 'pm-w', mask: 'words' });
    tl.fromTo(split.words, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.05 }, 0.2);
  }
  tl.fromTo(heads, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, 0.5)
    .fromTo(rules, { '--rule': '0%' }, { '--rule': '100%', duration: 1, ease: 'power3.inOut', stagger: 0.12 }, 0.55);
  rows.forEach((row, i) => {
    const at = 0.75 + i * 0.12;
    tl.fromTo(row.querySelectorAll('[data-pm-cell]'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.05 }, at);
    row.querySelectorAll('[data-pm-to]').forEach((c) => {
      const end = Number(c.dataset.pmTo), suf = c.dataset.pmSuf || '', o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: end, duration: 1.2, ease: 'power3.out', onUpdate: () => { c.textContent = Math.round(o.v) + suf; } }, at);
    });
  });
  // the water fills the disc up from below (user)
  if (sea) tl.fromTo(sea, { yPercent: 100 }, { yPercent: 0, duration: 2, ease: 'power2.out' }, 0.3);
  if (txt) tl.fromTo(n, { v: 0 }, { v: to, duration: to > 100 ? 1.8 : 1.4, ease: 'power3.out',
    onUpdate: () => { const v = String(Math.round(n.v)); if (txt.nodeValue !== v) txt.nodeValue = v; } }, 0.6);
  const reset = () => {
    tl.pause(0); ticks.classList.remove('is-drawn'); arcs.classList.remove('is-drawn');
    gsap.set([ticks, arcs], { '--sweep': '0deg' }); if (sea) gsap.set(sea, { yPercent: 100 }); if (txt) txt.nodeValue = '0';
    pm.dispatchEvent(new Event('pm:reset')); // a picked sector goes back to the total (the count replays)
  };
  reset(); // hidden until it plays
  // it plays scrolling down only (user): coming back up from below it stays as it ended; put back only once it is
  // below the screen again (scrolled back up past it), so the next way down plays it again
  ScrollTrigger.create({ trigger: pm, start: 'top 70%', end: 'bottom 30%', onEnter: () => tl.restart(),
    onEnterBack: () => { if (tl.progress() === 0) tl.play(); } }); // (never played: the page opened below it)
  // off screen: the turning (CSS) paused
  ScrollTrigger.create({ trigger: pm, start: 'top bottom', end: 'bottom top', onLeaveBack: reset, onToggle: (st) => pm.classList.toggle('is-live', st.isActive) });
}
function mixHover(root) {
  const pm = root.querySelector('[data-pm]');
  if (!pm) return;
  // the logo turns white while the dark panel is under it (site.js; from when the panel covers most of the logo, 20–68 from the top)
  ScrollTrigger.create({
    trigger: pm, start: 'top top+=60', end: 'bottom top+=48', invalidateOnRefresh: true,
    onToggle: (st) => document.dispatchEvent(new CustomEvent('vs:dark', { detail: { key: 'pm', on: st.isActive } })),
  });
  // hovering a sector (arc or row) lights it and dims the others; a click picks it (user): it stays lit, and the
  // centre shows its own figures (projects as the big number, "N đang thi công" above when it has any); a click on it
  // again, or anywhere else, goes back to the total
  const items = [...pm.querySelectorAll('[data-pm-i]')];
  const fig = pm.querySelector('[data-pm-fig]'), live = pm.querySelector('[data-pm-live]');
  const liveN = pm.querySelector('[data-pm-live-n]'), plus = pm.querySelector('[data-pm-plus]');
  const countEl = pm.querySelector('[data-pm-count]');
  let sel = null;
  // data-on says where it came from (arc / row); either way the other arcs dim, on hover as on a click (user)
  let from = 'arc';
  const on = (i) => {
    if (i == null) pm.removeAttribute('data-on'); else pm.setAttribute('data-on', from);
    items.forEach((el) => el.classList.toggle('is-on', el.dataset.pmI === i));
  };
  const shown = { v: Number(fig?.dataset.total) || 0 };
  const show = (i) => {
    if (!fig || !countEl) return;
    const src = i == null ? null : items.find((el) => el.dataset.pmI === i);
    const to = src ? Number(src.dataset.count) : Number(fig.dataset.total);
    const ongoing = src ? Number(src.dataset.ongoing) : Number(fig.dataset.ongoing);
    plus.hidden = !!src; // "+" only on the total (250+)
    live.classList.toggle('is-off', !ongoing);
    if (ongoing) liveN.textContent = String(ongoing);
    const txt = countEl.firstChild;
    gsap.fromTo(shown, { v: 0 }, { v: to, duration: prefersReducedMotion() ? 0 : 0.9, // from 0 every time (user: also when the figure is the same) ease: 'power3.out', overwrite: true,
      onUpdate: () => { const v = String(Math.round(shown.v)); if (txt.nodeValue !== v) txt.nodeValue = v; } });
  };
  items.forEach((el) => {
    const src = el.matches('.pm-row') ? 'row' : 'arc';
    el.addEventListener('pointerenter', () => { from = src; on(el.dataset.pmI); });
    el.addEventListener('pointerleave', () => on(sel));
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      from = src;
      sel = sel === el.dataset.pmI ? null : el.dataset.pmI;
      on(sel ?? el.dataset.pmI); show(sel);
    });
  });
  document.addEventListener('click', () => { if (sel != null) { sel = null; on(null); show(null); } });
  pm.addEventListener('pm:reset', () => {
    sel = null; on(null); gsap.killTweensOf(shown); shown.v = Number(fig?.dataset.total) || 0;
    if (plus) plus.hidden = false; live?.classList.remove('is-off'); if (liveN) liveN.textContent = fig?.dataset.ongoing ?? '';
  });
  // an arc's label (Figma "Sector") beside the pointer while it is over the arc
  const tip = pm.querySelector('[data-pm-tip]'), ring = pm.querySelector('.pm-ring');
  const tips = tip ? [...tip.querySelectorAll('[data-pm-tip-i]')] : [];
  pm.querySelectorAll('.pm-seg').forEach((seg) => {
    const move = (e) => {
      const b = ring.getBoundingClientRect();
      tip.style.setProperty('--x', `${e.clientX - b.left}px`);
      tip.style.setProperty('--y', `${e.clientY - b.top}px`);
    };
    seg.addEventListener('pointerenter', (e) => {
      if (!tip) return;
      move(e);
      tips.forEach((t) => t.classList.toggle('is-on', t.dataset.pmTipI === seg.dataset.pmI));
      tip.classList.add('is-on');
    });
    seg.addEventListener('pointermove', (e) => tip && move(e));
    seg.addEventListener('pointerleave', () => tip?.classList.remove('is-on'));
  });
}

// testimonials: ← / → show the previous / next one (looping). The next photo is uncovered over the current one
// (clip-path, from the bottom going forward, from the top going back, settling from a slight zoom). The text goes
// word by word, as demo-tesla.webflow.io's testimonials (user): SplitText lines with a mask (overflow clip, SPLIT)
// and words inside them; the old words rise out of their line's mask one after another, the new ones rise in from
// under theirs, a line at a time, WORD.line apart (overlapping). Stacked in one cell each (CSS), .is-on marks the one on show
const WORD = { d: 0.45, line: 0.07, lag: 0.12, ease: 'power2.out' }; // per line: 0.45 s, 0.07 s apart
const SPLIT = { type: 'lines,words', mask: 'lines', tag: 'span', linesClass: 's7-line', wordsClass: 's7-w', autoSplit: true };
function slider(a, reduce) {
  const pics = [...a.querySelectorAll('[data-s7-pic]')], slides = [...a.querySelectorAll('[data-s7-slide]')];
  const whos = [...a.querySelectorAll('[data-s7-who]')], photo = a.querySelector('[data-s7-photo]');
  const prev = a.querySelector('[data-s7-prev]'), next = a.querySelector('[data-s7-next]');
  const n = slides.length;
  if (n < 2) { prev?.closest('.s7-nav')?.remove(); return; }
  let idx = 0, busy = null;
  // the company, name and role split into masked lines + words here (the quote by fillText, with the same SPLIT
  // vars); autoSplit re-splits them on reflow, so the words (.s7-w) are looked up at each change. Two groups that run
  // side by side, as the reference's text and name sliders: [company, quote] and [name, role]. The quote mark stays
  if (!reduce) {
    const parts = [...a.querySelectorAll('.s7-tag span, .s7-name, .s7-role')];
    const splitParts = () => parts.forEach((el) => SplitText.create(el, { ...SPLIT, aria: 'auto' }));
    if (document.fonts?.ready) document.fonts.ready.then(splitParts); else splitParts();
  }
  const words = (i) => [[...slides[i].querySelectorAll('.s7-w')], [...whos[i].querySelectorAll('.s7-w')]];

  const go = (dir) => {
    busy?.progress(1); // a quick second click: finish the running change at once, then start the next
    const from = idx, to = (idx + dir + n) % n;
    idx = to;
    a.dataset.s7Cur = String(to); // the one on show, at once (both are .is-on during the change): letter-modal.js reads it
    const out = [slides[from], whos[from]], inn = [slides[to], whos[to]];
    [...inn, pics[to]].forEach((el) => { el.classList.add('is-on'); el.removeAttribute('aria-hidden'); });
    out.forEach((el) => el.setAttribute('aria-hidden', 'true'));
    pics[from].alt = ''; pics[to].alt = pics[to].dataset.alt || '';
    if (photo) photo.setAttribute('aria-label', `${photo.dataset.label} ${slides[to].dataset.company}`);
    const wOut = reduce ? [] : words(from), wIn = reduce ? [] : words(to);
    const finish = () => {
      [...out, pics[from]].forEach((el) => el.classList.remove('is-on'));
      gsap.set([pics[from], pics[to]], { clearProps: 'opacity,transform,clipPath,zIndex' });
      if (wOut.length) gsap.set([...wOut, ...wIn].flat(), { clearProps: 'opacity,transform' });
      busy = null;
    };
    if (reduce) { finish(); return; }
    const tl = gsap.timeline({ onComplete: finish });
    tl.fromTo(pics[to], { zIndex: 1, clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.12 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1, ease: 'power3.inOut' }, 0);
    tl.to(pics[from], { scale: 1.05, duration: 1, ease: 'power3.inOut' }, 0);
    // line by line, close together (user): a line's words flip as one, each line WORD.line after the one above it,
    // not waiting for it to finish
    const byLine = (g) => { const ls = [...new Set(g.map((w) => w.closest('.s7-line')))]; return (i, w) => Math.max(0, ls.indexOf(w.closest('.s7-line'))) * WORD.line; };
    wOut.forEach((g) => tl.to(g, { yPercent: -100, opacity: 0, duration: WORD.d, ease: WORD.ease, stagger: byLine(g) }, 0));
    wIn.forEach((g) => tl.fromTo(g, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: WORD.d, ease: WORD.ease, stagger: byLine(g) }, WORD.lag));
    busy = tl;
  };
  // autoplay (user): the hairline's fill runs across in AUTO s, then the next one; an arrow restarts the run. It runs
  // only while the quote is on screen, the page is shown and the letter popup is closed (not by the scroll), and holds
  // while the pointer or the keyboard focus is in the testimonial (so it never changes under someone reading it)
  const fill = a.querySelector('[data-s7-rule]');
  let timer = null;
  if (!reduce && fill) {
    timer = gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: AUTO, ease: 'none', paused: true, onComplete: () => { go(1); timer.restart(); sync(); } });
    let seen = false, held = false, focused = false;
    const sync = () => {
      const run = seen && !held && !focused && !document.hidden && !document.documentElement.classList.contains('lm-open');
      if (run) timer.resume(); else timer.pause();
    };
    ScrollTrigger.create({ trigger: a.querySelector('[data-s7-quote]'), start: 'top bottom', end: 'bottom top', onToggle: (st) => { seen = st.isActive; sync(); } });
    document.addEventListener('visibilitychange', sync);
    const quote = a.querySelector('[data-s7-quote]');
    quote?.addEventListener('pointerenter', () => { held = true; sync(); });
    quote?.addEventListener('pointerleave', () => { held = false; sync(); });
    quote?.addEventListener('focusin', () => { focused = true; sync(); });
    quote?.addEventListener('focusout', (e) => { if (!quote.contains(e.relatedTarget)) { focused = false; sync(); } });
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const restart = () => { timer.restart(); sync(); };
    prev?.addEventListener('click', restart);
    next?.addEventListener('click', restart);
  }
  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));
  if (!reduce) [prev, next].forEach(magnet);
}

// magnetic button (the testimonials' arrows, fine pointers): while the cursor is over it, the button follows it by
// PULL of the cursor's offset from its centre, and the arrow inside a little further; leaving, both spring back
const MAG = { pull: 0.35, inner: 0.2 };
export function magnet(btn) {
  if (!btn || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const icon = btn.querySelector('svg');
  const bx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' }), by = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
  const ix = gsap.quickTo(icon, 'x', { duration: 0.6, ease: 'power3.out' }), iy = gsap.quickTo(icon, 'y', { duration: 0.6, ease: 'power3.out' });
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    // measured from the box where it rests (minus its current pull), so the pull doesn't feed on itself
    const dx = e.clientX - (r.left + r.width / 2 - gsap.getProperty(btn, 'x'));
    const dy = e.clientY - (r.top + r.height / 2 - gsap.getProperty(btn, 'y'));
    bx(dx * MAG.pull); by(dy * MAG.pull); ix(dx * MAG.inner); iy(dy * MAG.inner);
  });
  btn.addEventListener('pointerleave', () => {
    bx(0); by(0); ix(0); iy(0);
  });
}

// the director's photo on hover (fine pointers only): the whole frame grows 10% and is drawn towards the cursor, never more than PULL of its
// size; the photo inside zooms 5% and drifts a little further; the cursor's sideways speed sways it (a slight rotation
// that settles back once the cursor stops)
const PULL = 0.06, SWAY = 2.5; // share of the frame's size; degrees at most
function photoHover(frame) {
  if (!frame || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const inner = frame.firstElementChild;
  const fx = gsap.quickTo(frame, 'x', { duration: 0.6, ease: 'power3.out' });
  const fy = gsap.quickTo(frame, 'y', { duration: 0.6, ease: 'power3.out' });
  const ix = gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'power3.out' });
  const iy = gsap.quickTo(inner, 'y', { duration: 0.8, ease: 'power3.out' });
  const rot = gsap.quickTo(frame, 'rotation', { duration: 0.5, ease: 'power2.out' });
  let lastX = null, settle;
  frame.addEventListener('pointerenter', (e) => {
    lastX = e.clientX;
    gsap.to(inner, { scale: 1.05, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(frame, { scale: 1.1, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }); // the whole frame grows 10% (user)
  });
  frame.addEventListener('pointermove', (e) => {
    const r = frame.getBoundingClientRect();
    const cx = gsap.utils.clamp(-1, 1, (e.clientX - r.left - r.width / 2) / (r.width / 2));
    const cy = gsap.utils.clamp(-1, 1, (e.clientY - r.top - r.height / 2) / (r.height / 2));
    const w = frame.offsetWidth, h = frame.offsetHeight;
    fx(cx * PULL * w); fy(cy * PULL * h);
    ix(cx * PULL * 0.5 * w); iy(cy * PULL * 0.5 * h);
    if (lastX != null) rot(gsap.utils.clamp(-SWAY, SWAY, (e.clientX - lastX) * 0.25));
    lastX = e.clientX;
    clearTimeout(settle); settle = setTimeout(() => rot(0), 90);
  });
  frame.addEventListener('pointerleave', () => {
    lastX = null; clearTimeout(settle);
    fx(0); fy(0); ix(0); iy(0); rot(0);
    gsap.to(inner, { scale: 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(frame, { scale: 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
  });
}

// the ground of screen 2: a floor grid seen from above its plane (camera CAM_H cells up, horizon at HORIZON of the
// height), lines fading towards the horizon, and lights running along them
const G = { horizon: 0.36, camH: 2.6, focal: 0.9, far: 46, halfW: 40, line: '42 74 112', alpha: 0.9,
  // the pointer tilts the view, as the hero's camera follows the mouse: sideways shift (cells), horizon up / down
  // (share of the height), roll (degrees) at the screen's edges; ease = how fast it follows (per frame at 60 fps)
  tilt: { x: 1.2, y: 0.02, roll: 0.5, ease: 0.035 } }; // was 3 / 0.05 / 1.5 / 0.06 (user: shook too much)
// opts (the project-mix panel uses it too): horizon (share of the height), end (the element whose bottom stops it)
function ground(b, reduce, { horizon = G.horizon, end = document.querySelector('[data-ft]') || b } = {}) {
  const cv = b.querySelector('[data-s7-streaks]');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
  const rndInt = (r) => Math.round(rnd(r));
  let W = 0, H = 0, dpr = 1, hor = 0, f = 0, near = 1, fade = null;
  // the pointer, -1 → 1 across screen 2 (target) and followed smoothly (current)
  let tx = 0, ty = 0, cx = 0, cy = 0, h0 = 0;
  // how far the floor has moved away from the camera (cells): scrolled as the footer comes (setDepth)
  let zOff = 0;
  // world (x across, z away from the camera, in cells) → screen; the camera slides sideways with the pointer
  const P = (x, z) => { const v = z + zOff; return [W / 2 + ((x - cx * G.tilt.x) * f) / v, hor + (G.camH * f) / v]; };
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    h0 = H * horizon; hor = h0 + cy * G.tilt.y * H; f = H * G.focal;
    near = (G.camH * f) / (H - h0); // the depth at the bottom of the screen
    gradient();
  };
  let gKey = '';
  const gradient = () => {
    const key = `${H}|${hor.toFixed(2)}`; // rebuilt only when the horizon moves (not every frame)
    if (key === gKey) return;
    gKey = key;
    fade = ctx.createLinearGradient(0, H, 0, hor);
    // fading with distance, gone well before the horizon: near it the lines crowd together, and any ink left there
    // reads as a lighter band, a seam between ground and sky (user: one colour, as the hero, whose fog does this)
    fade.addColorStop(0, `rgb(${G.line} / ${G.alpha})`);
    fade.addColorStop(0.3, `rgb(${G.line} / ${G.alpha * 0.5})`);
    fade.addColorStop(0.6, `rgb(${G.line} / ${G.alpha * 0.14})`);
    fade.addColorStop(0.82, `rgb(${G.line} / 0)`);
    fade.addColorStop(1, `rgb(${G.line} / 0)`);
  };
  const drawGrid = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // roll round the horizon's middle (the lines run past the edges, so the corners stay covered)
    ctx.translate(W / 2, hor); ctx.rotate((cx * G.tilt.roll * Math.PI) / 180); ctx.translate(-W / 2, -hor);
    ctx.strokeStyle = fade; ctx.lineWidth = 1;
    ctx.beginPath();
    const n0 = near * 0.8; // from a little below the screen's bottom
    // horizontal lines not snapped to the px: snapped, they jumped a px at a time as the view moved (judder)
    // (world z; the lines that come from behind the camera as the floor recedes fill the near end)
    for (let z = Math.ceil(n0 - zOff); z + zOff <= G.far; z++) { const y = P(0, z)[1]; ctx.moveTo(-W * 0.1, y); ctx.lineTo(W * 1.1, y); }
    for (let x = -G.halfW; x <= G.halfW; x++) { const a = P(x, n0 - zOff), c = P(x, G.far - zOff); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); }
    ctx.stroke();
  };
  if (reduce) {
    const once = () => { size(); drawGrid(); };
    once(); ScrollTrigger.addEventListener('refresh', once);
    return null;
  }

  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // a light: a path along the grid lines (nodes in cells), its length in cells, its start time
  const spawn = (t) => {
    let x = Math.round(rnd([-14, 14])), z = Math.round(rnd([Math.ceil(near), 22]));
    let d = DIRS[Math.floor(Math.random() * 4)];
    const pts = [[x, z]];
    const legs = rndInt(ST.turns) + 1;
    for (let i = 0; i < legs; i++) {
      const n = rndInt(ST.cells);
      x += d[0] * n; z = Math.max(Math.ceil(near), z + d[1] * n); pts.push([x, z]);
      d = d[0] ? DIRS[2 + Math.floor(Math.random() * 2)] : DIRS[Math.floor(Math.random() * 2)]; // turn 90°
    }
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
    return { pts, len, t0: t };
  };
  const at = (L, s) => { // point at distance s (cells) along the path
    for (let i = 1; i < L.pts.length; i++) {
      const [x0, z0] = L.pts[i - 1], [x1, z1] = L.pts[i], seg = Math.abs(x1 - x0) + Math.abs(z1 - z0);
      if (s <= seg || i === L.pts.length - 1) { const k = seg ? Math.min(1, s / seg) : 0; return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k]; }
      s -= seg;
    }
    return L.pts[0];
  };
  let lights = [], next = 0, on = false, raf = 0;
  // the pointer anywhere over the ground (screen 2, then the footer over it): relative to the canvas where it is now
  // (kept here, turned into tx / ty once per frame: one box read a frame at most, not one per event)
  let mx = 0, my = 0, moved = false;
  addEventListener('pointermove', (e) => { if (!on) return; mx = e.clientX; my = e.clientY; moved = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  let last = 0;
  const frame = (ms) => {
    const t = ms / 1000;
    if (moved) {
      moved = false;
      const r = cv.getBoundingClientRect(), c = gsap.utils.clamp(-1, 1);
      tx = c(((mx - r.left) / r.width) * 2 - 1); ty = c(((my - r.top) / r.height) * 2 - 1);
    }
    // follow the pointer (frame-rate independent ease)
    const k = 1 - Math.pow(1 - G.tilt.ease, Math.min(4, (ms - (last || ms)) / 16.67)); last = ms;
    cx += (tx - cx) * k; cy += (ty - cy) * k;
    hor = h0 + cy * G.tilt.y * H; gradient();
    if (t >= next && lights.length < ST.max) { const L = spawn(t); if (L.len > 0) lights.push(L); next = t + rnd(ST.every); }
    drawGrid();
    ctx.lineCap = 'round';
    lights = lights.filter((L) => {
      const head = (t - L.t0) * ST.speed;
      if (head - ST.tail > L.len) return false;
      const N = 14; // the tail in short pieces, fading behind the head; dimmer with distance, as the grid
      for (let i = 0; i < N; i++) {
        const s1 = Math.min(L.len, head - (i / N) * ST.tail), s0 = Math.min(L.len, head - ((i + 1) / N) * ST.tail);
        if (s1 <= 0) break;
        const w1 = at(L, s1), w0 = at(L, Math.max(0, s0)), p1 = P(w1[0], w1[1]), p0 = P(w0[0], w0[1]);
        const depth = Math.max(0, Math.min(1, 1 - (w1[1] + zOff - near) / (G.far - near)));
        ctx.lineWidth = 1 + depth;
        ctx.strokeStyle = `rgb(${ST.color} / ${(0.95 * (1 - i / N) * depth).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
      return true;
    });
    raf = on ? requestAnimationFrame(frame) : 0;
  };
  const toggle = (v) => { on = v; if (on && !raf) { size(); next = 0; raf = requestAnimationFrame(frame); } };
  ScrollTrigger.create({ trigger: b, start: 'top bottom', endTrigger: end, end: 'bottom top', onToggle: (s) => toggle(s.isActive), onRefresh: () => { size(); drawGrid(); } });
  return (v) => { zOff = v; if (!on) drawGrid(); };
}
