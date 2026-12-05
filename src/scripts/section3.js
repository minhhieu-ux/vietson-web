// Section 3 · Dịch vụ (SectionCapabilities.astro, Figma 404:22519 frames 1 → 8). Reduced motion keeps the plain
// "all open" layout.
// 1. Entry (wide): the section's content rises a little faster than the page while section 2 leaves (frames 1 → 3);
//    card 1's text block rises with its photo, a little behind it (slow parallax).
// 2. Every width (narrow: number, photo, text stacked; closed = the number and a strip of the photo). Card 1 is open
//    from the start. The page scrolls on until the list is 96px from the top, then holds (pin) while each next card
//    slides up and opens, and the one above folds into a bar (80px at 1920, smaller below; hairline at 20%; frames
//    5 → 7). Pace and curve follow edifis.ca: 1.5 screens of scroll per card, fast start then settling (power2.out).
//    Then it scrolls on (8). As a photo shrinks, the name / description / button keep their bottom level with it until
//    the gap under the number is down to MIN_GAP; then they stay and the card's edge + divider run over them.
//    The layout stays the "all open" one and every state is drawn with transforms only (the card's cut-off edge is a
//    transform mask: .s3-clip moves up, its inner .s3-in moves back down by the same amount, overflow hidden), so
//    nothing re-lays out or repaints the whole card while scrolling. Sizes are measured once per refresh. The
//    section's height is trimmed to the end state (negative margin, set before the pin measures), so section 4
//    follows the last card with no gap.
//    The name and description slide in from the left (masked) the first time they come into sight scrolling down
//    (not when scrolling back). Clicking (or tabbing to) a closed card scrolls to where it is open.
// 3. Every width: the heading reveals once (revealText, as in section 2) and the ↙ icon redraws on a loop (CSS); each
//    hairline draws in from the left the first time it shows on screen (IntersectionObserver: works through transforms).
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion, WIDE, NARROW } from './gsap-setup.js';
import { revealText } from './section2.js';

const LIST_TOP = 96;          // wide: the list's top once the heading has moved out (Figma frames 5 – 7)
const LIST_TOP_NARROW = 80;   // narrow: the same, under the smaller logo
const BAR_1920 = 80;          // folded bar at 1920 wide (Figma State=Collapse); scales down with the width
const STRIP_NARROW = 40;      // narrow: how much of the photo a closed card shows under its number
const STEP_VH = 1.5;          // scroll per card hand-over, × viewport height (edifis.ca: 1620px at 1080 tall)
const MIN_GAP = 64;           // least room between the number and the name as a card closes
const ENTRY_VH = 0.415;       // entry: how far below its place the content starts, × viewport height
const DRIFT_VH = 0.12;        // card 1's text block: same, for its slower rise

const ty = (y) => `translate3d(0,${y}px,0)`;

export function initSection3() {
  const s3 = document.querySelector('[data-s3]');
  if (!s3 || prefersReducedMotion()) return;

  const heading = s3.querySelector('[data-s3-heading]');
  if (heading) revealText(heading, { trigger: s3, start: 'top 60%' });
  // ↙ icon: its redraw loop (CSS) pauses while it is off screen
  const arrow = s3.querySelector('.s3-tag-arrow');
  if (arrow) new IntersectionObserver(([e]) => arrow.classList.toggle('is-off', !e.isIntersecting)).observe(arrow);
  // hairlines: scaleX 0 → 1 once on screen (y is left to the card sequence below; GSAP keeps both in one transform)
  const lines = [...s3.querySelectorAll('.s3-line')];
  gsap.set(lines, { scaleX: 0, transformOrigin: '0 50%' });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      gsap.to(e.target, { scaleX: 1, duration: 1.2, ease: 'power3.inOut' });
    });
  });
  lines.forEach((l) => io.observe(l));

  gsap.matchMedia().add({ wide: WIDE, narrow: NARROW }, (ctx) => {
    const wide = ctx.conditions.wide;
    const inner = s3.querySelector('.s3-inner');
    const rise = s3.querySelector('.s3-rise');
    const track = s3.querySelector('.s3-track');
    const head = s3.querySelector('.s3-head');
    const cards = [...s3.querySelectorAll('.s3-card')].map((el) => {
      const q = (s) => el.querySelector(s);
      const line = q('.s3-line');
      const texts = [...el.querySelectorAll('.s3-lt')];
      return {
        el, line, clip: q('.s3-clip'), in: q('.s3-in'), img: q('.s3-img'), notch: q('.s3-notch'),
        num: q('.s3-num'), bottom: q('.s3-bottom'), row: q('.s3-row'), btn: q('.s3-btn'), link: q('.s3-link'), texts,
        // name lines, then the description, slide in from the left out of their masks (.s3-ln / .s3-desc p clip)
        wipe: gsap.timeline({ paused: true })
          .fromTo(texts, { xPercent: -101 }, { xPercent: 0, ease: 'power3.out', duration: 0.9, stagger: 0.08, immediateRender: false }),
        lineY: gsap.quickSetter(line, 'y', 'px'), // GSAP: the hairline's draw-in (scaleX) shares its transform
        inView: false, shown: false, played: false,
        last: '', lift: 0, // last drawn state (skip unchanged cards)
        m: {},             // measured
        st: { o: 0, b: 0 }, // open amount, folded amount (card 1 starts open, below)
      };
    });
    if (!cards.length) return;
    cards[0].st.o = 1;
    let S = 0, STEP = 1, BAR = BAR_1920;

    // ---- sizes (on refreshInit: before the pin measures the section, so the trimmed height counts)
    const measure = () => {
      cards.forEach((c) => {
        const { el, img, num, bottom, row, m } = c;
        const cs = getComputedStyle(c.in);
        m.Ho = el.offsetHeight;                                   // open (layout)
        m.rowTop = row.offsetTop;                                 // the name row's top in the card (.s3-clip is the offsetParent)
        m.lineH = el.querySelector('.s3-ln')?.offsetHeight || 0;  // its first line
        c.last = '';
        if (!wide) { // narrow: number, photo, text stacked; closed = the number and a strip of the photo
          m.k = 1; m.follow = false; m.imgY = 0; m.imgTop = 0; m.imgH = 0;
          m.Hd = num.offsetHeight + (parseFloat(cs.rowGap) || 0) + STRIP_NARROW;
          return;
        }
        const pad = parseFloat(cs.paddingBottom) || 0;
        const gap = parseFloat(getComputedStyle(num.parentElement).rowGap) || 0;
        const imgH = img.offsetHeight;
        // closed photo = 3 columns (the description's width: 323 at 1920) ÷ open (880); 4:3 either way
        m.k = el.querySelector('.s3-desc').offsetWidth / img.offsetWidth;
        m.imgH = imgH; m.imgTop = img.offsetTop;
        m.openH = Math.max(imgH, num.offsetHeight + gap + bottom.offsetHeight); // open: text bottom level with the photo's
        m.minBot = num.offsetHeight + MIN_GAP + bottom.offsetHeight;            // the text's bottom rises no higher
        m.Hd = imgH * m.k + pad;   // closed: as tall as the closed photo (the text below its edge is covered)
        m.follow = true;           // the text follows the photo (render)
        m.imgY = -m.imgTop;        // closed photo level with the number (top), so a folded bar shows both
      });
      BAR = wide ? Math.round(BAR_1920 * Math.min(1, innerWidth / 1920)) : cards[0].m.Hd;
      const gap = parseFloat(getComputedStyle(track).rowGap) || 0;
      // the pin starts once the list has scrolled up to LIST_TOP (the heading has scrolled out naturally)
      S = head.offsetHeight + gap + (parseFloat(getComputedStyle(inner).paddingTop) || 0) - (wide ? LIST_TOP : LIST_TOP_NARROW);
      STEP = STEP_VH * innerHeight;
      // end state: all but the last folded, the last open → the section is that much shorter
      track.style.marginBottom = `${-cards.slice(0, -1).reduce((sum, c) => sum + c.m.Ho - BAR, 0)}px`;
    };

    // ---- draw the current state: transforms + one opacity, written only for cards that changed
    let lastY = window.scrollY, dir = 1;
    const render = () => {
      const sy = window.scrollY;
      if (sy !== lastY) { dir = sy > lastY ? 1 : -1; lastY = sy; }
      let acc = 0;
      cards.forEach((c) => {
        const { m, st } = c;
        // folding: from open to the bar; otherwise closed ↔ open
        const h = st.b > 0 ? m.Ho - (m.Ho - BAR) * st.b : m.Hd + (m.Ho - m.Hd) * st.o;
        const key = `${acc}|${h}|${st.o}|${st.b}`;
        if (key !== c.last) {
          c.last = key;
          const shut = 1 - st.o, cut = Math.max(0, m.Ho - h);
          // the card's place (acc) and its mask in two layers: .s3-clip moves up by `cut` (overflow hidden), its content
          // back down by the same amount, so the bottom `cut` px are hidden; the hairline sits on the cut edge
          c.clip.style.transform = ty(acc - cut);
          c.in.style.transform = ty(cut);
          c.lineY(acc + h - m.Ho);
          c.line.style.opacity = String(1 - 0.8 * st.b); // a folded card's hairline: 20%
          const k = m.k + (1 - m.k) * st.o;
          c.img.style.transform = `${ty(m.imgY * shut)} scale(${k})`;
          // the name row and the button keep their bottom level with the photo's as it shrinks, down to MIN_GAP
          const imgBot = m.imgTop + m.imgY * shut + m.imgH * k;
          c.lift = m.follow ? Math.min(0, Math.max(imgBot, m.minBot) - m.openH) : 0;
          c.row.style.transform = c.btn.style.transform = ty(c.lift);
          if (c.notch) c.notch.style.setProperty('--o', (m.follow ? st.o : 1).toFixed(3)); // notch follows the photo
        }
        // in sight = on screen and its first line clear of the card's edge; the text slides in once, the first time
        // it comes into sight scrolling down
        const shown = c.inView && m.rowTop + c.lift + m.lineH <= h;
        if (shown && !c.shown && !c.played && dir === 1) { c.played = true; c.wipe.restart(); }
        c.shown = shown;
        acc += h - m.Ho;
      });
    };

    // ---- the sequence: step k folds card k-1 into its bar while card k slides up under it and opens; the heading's
    //      hairline (left at the top) fades during the first step. No hold at the end: the section scrolls on.
    const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 1 }, onUpdate: render });
    for (let k = 1; k < cards.length; k++) {
      tl.to(cards[k - 1].st, { o: 0, b: 1 }, k - 1).to(cards[k].st, { o: 1 }, k - 1);
    }
    tl.to(head, { autoAlpha: 0, duration: 0.4 }, 0);

    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => { const c = cards.find((x) => x.row === e.target); if (c) c.inView = e.isIntersecting; });
      render();
    });
    cards.forEach((c) => seen.observe(c.row));

    ScrollTrigger.addEventListener('refreshInit', measure);
    measure(); render();

    // entry (wide): the content starts lower and catches up by the time the section reaches the top, fast at first
    // then easing in (fitted to Figma: frame 1 heading 284px under section 2's bottom edge at 552px, frame 2 160px
    // under it at 184px, frame 3 at 136px from the top)
    if (wide) {
      gsap.fromTo(rise, { y: () => ENTRY_VH * innerHeight }, {
        y: 0, ease: (p) => 1 - Math.pow(1 - p, 1.65),
        scrollTrigger: { trigger: s3, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
      });
    }
    // card 1's text block rises with the photo but a little behind it, settling as the pin starts
    gsap.fromTo(cards[0].bottom, { y: () => DRIFT_VH * innerHeight }, {
      y: 0, ease: 'none',
      scrollTrigger: { trigger: s3, start: 'top bottom', end: () => `top+=${S} top`, scrub: 1, invalidateOnRefresh: true },
    });

    const pin = ScrollTrigger.create({
      trigger: s3, pin: inner, start: () => `top+=${S} top`,
      end: () => `+=${tl.duration() * STEP}`,
      animation: tl, scrub: true, invalidateOnRefresh: true,
      onRefresh: render,
    });

    // a card that is not open: scroll to where it is (card k is fully open k steps into the pin)
    const openCard = (i) => {
      const y = pin.start + i * STEP;
      const sm = getSmoother();
      if (sm) sm.scrollTo(y, true); else window.scrollTo({ top: y, behavior: 'smooth' });
    };
    const cardOf = (t) => cards.findIndex((c) => c.el.contains(t));
    // mouse click on a closed card opens it; an open card's links work as usual (keyboard: the focus below opens it)
    const onClick = (e) => {
      const i = cardOf(e.target);
      if (i < 0 || cards[i].st.o > 0.5 || e.detail === 0) return;
      e.preventDefault(); openCard(i);
    };
    // keyboard: tabbing to a closed card's link brings it open, so the focused link is never hidden under the edge
    const onFocus = (e) => {
      const i = cardOf(e.target);
      if (i >= 0 && cards[i].st.o <= 0.5 && e.target === cards[i].link) openCard(i);
    };
    track.addEventListener('click', onClick);
    track.addEventListener('focusin', onFocus);

    return () => { // leaving this layout (matchMedia reverts its tweens / triggers): back to the plain open cards
      ScrollTrigger.removeEventListener('refreshInit', measure);
      track.removeEventListener('click', onClick);
      track.removeEventListener('focusin', onFocus);
      seen.disconnect();
      cards.forEach((c) => {
        c.wipe.kill(); gsap.set(c.texts, { clearProps: 'transform' });
        [c.clip, c.in, c.img, c.row, c.btn].forEach((x) => { x.style.transform = ''; });
        c.line.style.opacity = ''; c.notch?.style.removeProperty('--o');
        gsap.set(c.line, { y: 0 });
      });
      track.style.marginBottom = '';
      gsap.set(head, { clearProps: 'opacity,visibility' });
    };
  });
}
