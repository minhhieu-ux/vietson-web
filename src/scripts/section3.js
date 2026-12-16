// Section 3 · Dịch vụ (SectionCapabilities.astro, Figma 426:36903). Reduced motion and narrow screens keep the plain
// "all open" layout.
// 1. Entry: the section scrolls in at the page's own pace (no entry parallax: it made the scroll feel light).
// 2. Wide: the cards stack. The page scrolls until the list is listTop from the top (the side margin + the drift below), then holds (pin) for as long as
//    the folding takes, STEP_VH screens of scroll per card with a fast start that settles (power2.out, the pace of the
//    first version, after edifis.ca): the top open card stays put and folds into its bar
//    (Figma State=Scale: name + button in one row, the photo shrinking to 3 / 4 / 5 columns, clipped to the bar)
//    while the cards below come up under it; then the next one sticks under that bar and folds,
//    and so on. The last card stays open and the section scrolls on. From the second fold on, the whole stack also
//    slides up a little with each fold, so the held part keeps a gentle motion; by the end the top bar sits as far from
//    the top of the screen as the cards are from the sides (the grid margin).
//    Every state is drawn with transforms only (the card's cut-off edge is a transform mask: .s3-clip moves up, its
//    inner .s3-in moves back down by the same amount, overflow hidden), so nothing re-lays out while scrolling. Sizes
//    are measured once per refresh (inside the pin's start, after the pin is undone). The section's height is trimmed to the end state (negative margin, set before the
//    pin measures), so section 4 follows the last card with no gap.
//    The name and description fade up the first time a card comes on screen scrolling down.
//    Clicking (or tabbing to) a folded card scrolls back to where it is open.
// 3. Every width: each photo drifts inside its box as the card moves (parallax); the heading reveals once (revealText, as in section 2) and the ↙ icon redraws on a loop (CSS); each
//    hairline draws in from the left the first time it shows on screen (IntersectionObserver: works through transforms).
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion, WIDE } from './gsap-setup.js';
import { revealText } from './section2.js';

const DRIFT = () => 32 * Math.min(innerWidth / 1920, innerHeight / 1080); // the stack's slide up per fold after the first: × --sk (the screen against 1920 × 1080, as the gaps)
const FOLD_W = [323, 436, 549]; // folded photo widths at 1920, Figma 439:38409 (open: 890 then; used as ratios)
const HEAD_FADE = 240;        // px of fold over which the heading (scrolled up behind the logo) fades out
const PARALLAX = 0.14;        // photo drift inside its box, × box height each way (the picture has 32% spare each way)
// photo entry, once (the classic GSAP image reveal): when the box's top edge first comes over the bottom of the screen,
// a curtain lifts: the picture layer comes up from below its box (hidden by the box's overflow) while the photo inside
// it moves back down by the same amount, so the photo itself holds still and only the edge rises; at the same time the
// photo settles from a slight zoom. Timed (REVEAL_DUR, power3.inOut), not scrubbed. REVEAL_OFF: how far below, × box
// height (the picture's top sits 32% above the box, plus up to PARALLAX of drift: 1.46 clears it); REVEAL_ZOOM: the
// starting zoom
const REVEAL_OFF = 1.5, REVEAL_DUR = 1.4, REVEAL_ZOOM = 0.25;
const STEP_VH = 0.6;          // scroll per card fold, × viewport height (1px fold per px ≈ 0.5 = the page's own pace; the first version 1.5)
// power2.out over x^1.6: a slower start than plain power2.out (the open card holds a beat longer, time to see its clip,
// after edifis.ca), then most of the fold, then it settles
const foldEase = (x) => { const s = Math.pow(x, 1.6); return 1 - (1 - s) * (1 - s); };
const PLAY_AT = 0.85;         // a card's clip plays only while its frame is over this share of its open width

const ty = (y) => `translate3d(0,${y}px,0)`;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function initSection3() {
  const s3 = document.querySelector('[data-s3]');
  if (!s3 || prefersReducedMotion()) return;

  const heading = s3.querySelector('[data-s3-heading]');
  if (heading) revealText(heading, { trigger: s3, start: 'top 60%' });
  const arrow = s3.querySelector('.s3-tag-arrow');
  // ↙ icon: draws in the first time it is well on screen, then loops; the loop pauses while it is off screen
  if (arrow) new IntersectionObserver(([e]) => {
    if (e.isIntersecting) arrow.classList.add('is-on');
    arrow.classList.toggle('is-off', !e.isIntersecting);
  }, { rootMargin: '0px 0px -25% 0px' }).observe(arrow);
  // hairlines: scaleX 0 → 1 once on screen (y is left to the stack below; GSAP keeps both in one transform). The
  // heading's line waits until it is a quarter up the screen; a card's divider draws as soon as it shows at all (it
  // comes up from the bottom edge as the card folds, so waiting would leave it undrawn until the fold is done)
  const lines = [...s3.querySelectorAll('.s3-line')];
  gsap.set(lines, { scaleX: 0, transformOrigin: '0 50%' });
  const watch = (margin) => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        gsap.to(e.target, { scaleX: 1, duration: 1, ease: 'power3.inOut' });
      });
    }, { rootMargin: margin });
    return io;
  };
  const ioHead = watch('0px 0px -25% 0px'), ioCards = watch('0px');
  lines.forEach((l) => (l.closest('.s3-card') ? ioCards : ioHead).observe(l));
  // the heading's hairline: like the card dividers (lamalama.com), its dark fill runs in from the left, here with the
  // scroll as the line comes up the screen (scrubbed, so scrolling back runs it back)
  const headFill = s3.querySelector('.s3-head .s3-fill');
  const innerEl = s3.querySelector('.s3-inner');
  // the line's place in the section without the pin (when refreshed inside or after the pin, .s3-inner sits off its
  // spacer by the pinned distance)
  const pinShift = () => { const sp = innerEl?.parentElement; return sp?.classList.contains('pin-spacer') ? innerEl.getBoundingClientRect().top - sp.getBoundingClientRect().top : 0; };
  const restTop = () => headFill.getBoundingClientRect().top - s3.getBoundingClientRect().top - pinShift();
  if (headFill) {
    if (prefersReducedMotion()) gsap.set(headFill, { scaleX: 1 });
    else gsap.fromTo(headFill, { scaleX: 0 }, { scaleX: 1, ease: 'none', transformOrigin: '0 50%',
      // measured from the section, minus the pin's shift (a refresh inside the pin would otherwise move the trigger)
      scrollTrigger: { trigger: s3, start: () => `top+=${restTop()} 95%`, end: () => `top+=${restTop()} 45%`, scrub: true, invalidateOnRefresh: true } });
  }

  // name lines, then the description, fade up, once, scrolling down
  const cardEls = [...s3.querySelectorAll('.s3-card')];
  let lastY = window.scrollY, dir = 1;
  window.addEventListener('scroll', () => { const y = window.scrollY; if (y !== lastY) { dir = y > lastY ? 1 : -1; lastY = y; } }, { passive: true });
  cardEls.forEach((el) => {
    const texts = [...el.querySelectorAll('.s3-lt')];
    gsap.set(texts, { autoAlpha: 0, y: 24 });
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      // first seen coming in from the top while scrolling up (a jump past the section): just show it
      if (dir < 0 && e.boundingClientRect.top < 0) { gsap.set(texts, { autoAlpha: 1, y: 0 }); return; }
      gsap.to(texts, { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 1.6, stagger: 0.18 }); // slow, soft
    }, { rootMargin: '0px 0px -10% 0px' });
    seen.observe(el.querySelector('.s3-name'));
  });

  // photo entry + parallax (REVEAL_OFF above): inside its box (the picture is 164% of it tall) the picture drifts against the card's movement,
  // ±PARALLAX of the box height from the bottom of the screen to the top, so it moves slower than the card. Works
  // through the stack's transforms (a stuck card holds still). Once per frame, only while the section is on screen and
  // something moved: all four boxes are read first, then the pictures written (no read after a write)
  const pics = cardEls.map((el) => ({ box: el.querySelector('.s3-img'), img: el.querySelector('.s3-pic'), vid: el.querySelector('.s3-vid'), media: [...el.querySelectorAll('.s3-pic > *')], playing: false, last: '', lastIn: '', rev: 0 }));
  // the entry: each box's first time on screen (an IntersectionObserver rather than a ScrollTrigger: on wide screens the
  // cards move by transforms inside the pin, which ScrollTrigger's start positions don't see) (scrolling up into a box already above the screen: just there)
  const revIo = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    revIo.unobserve(e.target);
    const p = pics.find((q) => q.box === e.target);
    if (e.boundingClientRect.top < 0) { p.rev = 1; lastKey = ''; return; }
    gsap.to(p, { rev: 1, duration: REVEAL_DUR, ease: 'power3.inOut', onUpdate: () => { lastKey = ''; } });
  }));
  pics.forEach((p) => revIo.observe(p.box));
  // the clips: muted loops, only while the frame is large (> PLAY_AT of its open size) and on screen; never with
  // reduced motion (the photo stays, as the poster)
  const noAuto = prefersReducedMotion();
  const setPlay = (p, on) => {
    if (!p.vid || noAuto || on === p.playing) return;
    p.playing = on;
    if (on) p.vid.play().catch(() => { p.playing = false; }); else p.vid.pause();
  };
  let onScreen = false, lastKey = '';
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (!onScreen) pics.forEach((p) => setPlay(p, false)); }).observe(s3);
  gsap.ticker.add(() => {
    if (!onScreen) return;
    // keyed on where the boxes are, not window.scrollY: ScrollSmoother keeps moving the content ~1s after scrollY settles
    const vh = innerHeight, rects = pics.map((p) => p.box.getBoundingClientRect());
    const key = `${rects.map((r) => `${r.top.toFixed(1)},${r.width.toFixed(1)}`).join('|')}|${vh}|${innerWidth}`;
    if (key === lastKey) return;
    lastKey = key;
    const full = pics[0].box.offsetWidth; // unscaled box width (all the same): r.width / full = the folding scale
    pics.forEach((p, i) => {
      const r = rects[i];
      const visible = r.bottom > 0 && r.top < vh && r.height > 0;
      setPlay(p, visible && (full ? r.width / full : 1) > PLAY_AT);
      if (r.bottom < -50 || (r.top > vh + 50 && p.rev)) return;
      const q = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
      const k = full ? r.width / full : 1;
      const h = r.height / (k || 1); // the box's own height (the folding scale undone)
      const rev = (1 - p.rev) * REVEAL_OFF * h;
      const t = `translate3d(0, calc(-50% + ${(-q * PARALLAX * h + rev).toFixed(1)}px), 0)`;
      if (t !== p.last) { p.last = t; p.img.style.transform = t; }
      // the photo inside the layer: back down by the same amount (it holds still, the edge rises), and the zoom
      const ti = p.rev >= 1 ? '' : `translate3d(0, ${(-rev).toFixed(1)}px, 0) scale(${(1 + REVEAL_ZOOM * (1 - p.rev)).toFixed(4)})`;
      if (ti !== p.lastIn) { p.lastIn = ti; p.media.forEach((m) => { m.style.transform = ti; }); }
    });
  });

  gsap.matchMedia().add(WIDE, () => {
    const inner = s3.querySelector('.s3-inner');
    const track = s3.querySelector('.s3-track');
    const head = s3.querySelector('.s3-head');
    const cards = cardEls.map((el) => {
      const q = (s) => el.querySelector(s);
      return {
        el, line: q('.s3-line'), fill: q('.s3-fill'), clip: q('.s3-clip'), in: q('.s3-in'), img: q('.s3-frame'), name: q('.s3-name'),
        desc: q('.s3-desc'), foot: q('.s3-foot'), notchTl: q('.s3-img'), folded: false, hover: false, nh: '0px', num: q('.s3-num'), btn: q('.s3-btn'), link: q('.s3-link'),
        lineY: gsap.quickSetter(q('.s3-line'), 'y', 'px'), // GSAP: the hairline's draw-in (scaleX) shares its transform
        last: '', m: {}, p: 0,
      };
    });
    if (!cards.length) return;
    // the folded notch's height is only written while the pointer is on the card (it only shows on hover)
    const hoverOn = (c) => () => { c.hover = true; if (c.folded) c.notchTl?.style.setProperty('--nh', c.nh); };
    const hoverOff = (c) => () => { c.hover = false; };
    cards.forEach((c) => { c.onIn = hoverOn(c); c.onOut = hoverOff(c); c.el.addEventListener('pointerenter', c.onIn); c.el.addEventListener('pointerleave', c.onOut); });
    let S = 0, TOTAL = 0, STEP = 1, FOLDS = 0, DR = 0; // DR: drift per fold, px // TOTAL: px of fold; the pin lasts FOLDS × STEP px of scroll

    // ---- photo size on a short screen: the photos scale with the width (--media-w), the stack needs room in the
    // height. Each card, when open, must fit under the bars folded above it (and its own hairline), the side margin
    // above and below: the open photo's width is capped by the height left (3:2), set as --s3-media-w (CSS)
    const fitPhotos = (pad) => {
      s3.style.removeProperty('--s3-media-w');
      const full = cardEls[0].querySelector('.s3-media')?.offsetWidth || 0;
      if (!full) return;
      const side = cards[0].el.getBoundingClientRect().left, last = cards.length - 1, dr = last > 1 ? DRIFT() : 0;
      const listGap = parseFloat(getComputedStyle(cardEls[0].parentElement).rowGap) || 0; // between the cards (32)
      const bars = cards.map((c) => Math.max(c.btn.offsetHeight, c.name.offsetHeight) + pad + listGap); // a folded bar + the gap below it
      let maxH = Infinity, above = 0;
      cards.forEach((c, i) => {
        const top = side + dr * Math.max(0, last - Math.max(1, i)); // the stack's top while card i is open (drift)
        maxH = Math.min(maxH, innerHeight - side - top - above - (i < last ? pad : 0));
        above += bars[i];
      });
      const w = Math.floor(Math.max(0, maxH) * 3 / 2);
      if (w < full) s3.style.setProperty('--s3-media-w', `${Math.max(w, full * 0.4)}px`);
    };

    // ---- sizes (on refreshInit: before the pin measures the section, so the trimmed height counts)
    const measure = () => {
      const pad = parseFloat(getComputedStyle(cards[0].in).paddingBottom) || 0; // 32 + the hairline
      fitPhotos(pad);
      let start = 0;
      cards.forEach((c, i) => {
        const { m } = c;
        c.last = '';
        m.Ho = c.el.offsetHeight;                     // open (layout)
        m.btnH = c.btn.offsetHeight;
        m.nameH = c.name.offsetHeight;
        m.row = Math.max(m.btnH, m.nameH);            // the folded bar's row: the button, or the name's 2 lines
        m.Hb = m.row + pad;                           // folded: the row + 32 + hairline (93 / 103 at 1920)
        m.btnTop = c.foot.offsetTop + c.foot.offsetHeight - m.btnH; // its top in the card (bottom of the foot row; offsetParent: .s3-clip)
        m.nameTop = c.name.offsetTop;
        m.k = FOLD_W[Math.min(i, FOLD_W.length - 1)] / 890; // folded photo: 323 / 436 / 549 of the open 890 (Figma 439:38409)
        m.D = i < cards.length - 1 ? m.Ho - m.Hb : 0; // how far it folds (the last one stays open)
        m.start = start;                              // folding starts once the cards above have folded
        start += m.D;
      });
      TOTAL = start;
      FOLDS = cards.length - 1;
      STEP = STEP_VH * innerHeight;
      // drift: DRIFT per fold after the first (32 at 1920); the stack sticks that much lower than the side margin per
      // drifting fold (the card's left edge: no horizontal transform on it), so at the end the top bar is as far from
      // the top of the screen as the cards are from the sides (20 + 2 × 32 = 84 at 1920 with 4 cards)
      DR = FOLDS > 1 ? DRIFT() : 0;
      const listTop = cards[0].el.getBoundingClientRect().left + DR * Math.max(0, FOLDS - 1);
      const gap = parseFloat(getComputedStyle(track).rowGap) || 0;
      // the pin starts once the list has scrolled up to listTop (the heading has scrolled out naturally)
      S = head.offsetHeight + gap + (parseFloat(getComputedStyle(inner).paddingTop) || 0) - listTop;
      // end state: all but the last folded → the section is that much shorter
      // (and the stack drifted up DR per fold after the first)
      track.style.marginBottom = `${-(TOTAL + DR * Math.max(0, FOLDS - 1))}px`;
    };

    // ---- draw: v = pixels of fold so far; transforms + opacity, written only for cards that changed
    const render = (v) => {
      head.style.opacity = String(1 - clamp01(v / HEAD_FADE)); // the heading's hairline (left at the top, under the logo) fades as the folding starts
      // drift: the stack slides up with every fold after the first (each card's eased fold share)
      let lift = 0;
      cards.forEach((c, i) => { if (i > 0 && c.m.D) lift += DR * clamp01((v - c.m.start) / c.m.D); });
      let acc = -lift;
      cards.forEach((c) => {
        const { m } = c;
        const p = m.D ? clamp01((v - m.start) / m.D) : 0;
        c.p = p;
        const h = m.Ho - m.D * p, cut = m.Ho - h;
        const key = `${acc}|${p}`;
        if (key !== c.last) {
          c.last = key;
          c.clip.style.transform = ty(acc - cut);
          c.in.style.transform = ty(cut);
          c.lineY(acc + h - m.Ho);
          const kc = 1 + (m.k - 1) * p;
          c.img.style.transform = `translate3d(0,0,0) scale(${kc})`; // own layer: the photo isn't repainted while it scales
          // folded: the hover notch moves to the photo's top-left, half the visible bar tall (in the photo's own px)
          const folded = p >= 0.5;
          if (folded !== c.folded) { c.folded = folded; c.el.classList.toggle('is-folded', folded); }
          c.nh = `${(0.5 * (h - 1) / kc).toFixed(2)}px`;
          if (folded && c.hover && c.notchTl) c.notchTl.style.setProperty('--nh', c.nh); // only while it can show (hover)
          // name: from the top to the middle of the bar's row; number + button: from the bottom up into the row
          // (the button centred in it), always inside the cut edge
          c.name.style.transform = ty(((m.row - m.nameH) / 2 - m.nameTop) * p);
          c.foot.style.transform = ty(((m.row - m.btnH) / 2 - m.btnTop) * p);
          c.desc.style.opacity = String(1 - clamp01(p * 2.5));
          c.num.style.opacity = String(0.2 * (1 - clamp01(p * 2)));
          if (c.fill) c.fill.style.transform = `scaleX(${p})`; // the divider fills from the left with the fold (lamalama.com)
        }
        acc += h - m.Ho;
      });
    };

    measure(); render(0);

    // pin progress → px of fold: one STEP of scroll per card, eased inside each step
    const foldAt = (prog) => {
      const x = prog * FOLDS, i = Math.min(FOLDS - 1, Math.floor(x));
      if (i < 0) return 0;
      const m = cards[i].m;
      return m.start + m.D * foldEase(Math.min(1, x - i));
    };


    const pin = ScrollTrigger.create({
      // measured here, inside the refresh: the pin's inline sizes are undone by then (on refreshInit they are not, so
      // a resize would read the old width), and the trimmed height is set before the pin measures the section
      trigger: s3, pin: inner, start: () => { measure(); return `top+=${S} top`; }, end: () => `+=${FOLDS * STEP}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => render(foldAt(self.progress)),
      onRefresh: (self) => render(foldAt(self.progress)),
    });

    // a folded card: scroll back to where it is fully open (its fold not started yet)
    const openCard = (i) => {
      const y = pin.start + i * STEP;
      const sm = getSmoother();
      if (sm) sm.scrollTo(y, true); else window.scrollTo({ top: y, behavior: 'smooth' });
    };
    const cardOf = (t) => cards.findIndex((c) => c.el.contains(t));
    // mouse click on a folded card opens it; an open card's links work as usual (keyboard: the focus below opens it)
    const onClick = (e) => {
      const i = cardOf(e.target);
      if (i < 0 || cards[i].p < 0.5 || e.detail === 0) return;
      e.preventDefault(); openCard(i);
    };
    // keyboard: tabbing to a folded card's link brings it open, so the focused link is never hidden under the edge
    const onFocus = (e) => {
      const i = cardOf(e.target);
      if (i >= 0 && cards[i].p >= 0.5 && e.target === cards[i].link) openCard(i);
    };
    track.addEventListener('click', onClick);
    track.addEventListener('focusin', onFocus);

    return () => { // leaving this layout (matchMedia reverts its tweens / triggers): back to the plain open cards
      track.removeEventListener('click', onClick);
      track.removeEventListener('focusin', onFocus);
      cards.forEach((c) => {
        [c.clip, c.in, c.img, c.name, c.foot].forEach((x) => { x.style.transform = ''; });
        c.desc.style.opacity = ''; c.num.style.opacity = ''; if (c.fill) c.fill.style.transform = '';
        c.el.classList.remove('is-folded'); c.folded = false; c.el.removeEventListener('pointerenter', c.onIn); c.el.removeEventListener('pointerleave', c.onOut); c.notchTl?.style.removeProperty('--nh');
        gsap.set(c.line, { y: 0 });
      });
      track.style.marginBottom = ''; head.style.opacity = ''; s3.style.removeProperty('--s3-media-w');
    };
  });
}
