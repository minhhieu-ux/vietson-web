// Section 4 (Section4.astro, Figma 773:17418): on white after section 3, a lead block, then the video with the steps
// across it. It comes up the screen framed (8 in from every side, corners 8) and opens out to the full screen once it
// fills the screen and the page scrolls on, closing again scrolling back (user). Its screen (.s4-stage) pins and with
// the scroll
//   0 → HOLD_VH             the video opens to the full screen with the steps;
//   → + FADE_VH             the steps fade (frame 3);
//   → + REST_VH             the video holds;
//   → + SHEET_VH            a white sheet closes in, leaving a window in the shape of the logo mark (4 panes): the
//                           mark zooms out from inside its top-right pane (preymaker.com/capabilities) to 572 wide in
//                           the middle of the screen (frames 4 → 6);
//   then the page scrolls on: the window moves up, the section 5 heading block comes up under it.
// All scrubbed, both ways. The video plays only while its screen is on screen.
// The logo turns primary while it sits on the white sheet ('vs:light', site.js).
import { gsap, ScrollTrigger, prefersReducedMotion, refreshSoon, getSmoother, holdScroll, openOnScroll } from './gsap-setup.js';
import { revealText, fillText } from './section2.js';

// video motion (transform only): it fills the card a little taller than it (CSS: 116%, room to drift). As the stage
// comes up the screen it drifts up into place (parallax, DRIFT of the screen height to 0); after the pin, as the
// window scrolls up, it is held back (LEAVE of the scroll: nearly still), the stage clips it
const DRIFT = 0.08;      // × screen height (≤ the 8% spare above / below)
const LEAVE = 0.8;
const OPEN_VH = 0.25;    // screens of scroll, from the pin, over which the framed card opens to the full screen
// (user: once open, straight on to what follows, no long scroll) the steps fade and the sheet closes in right after
const HOLD_VH = OPEN_VH; // screens of scroll on the video with the steps (it opens meanwhile)
const FADE_VH = 0.2;     // screens of scroll for the steps to fade
const REST_VH = 0;       // screens on the video before the sheet
const SHEET_VH = 0.6;    // screens of scroll for the sheet to close in (the zoom out)
// the window = the 4 parallelograms of the logo mark (Figma 445:42197), 572 wide at 1920, in its own px: its outline
// less a horizontal bar and a slanted bar through its middle, both GAP wide (the slanted one measured square to
// it, so both look equally thick; in Figma the horizontal one is 27.5)
const SLANT = 48.462 / 218.247;                    // the slanted edges: x moves back this much per px down
const MARK_H = 458.137, GAP = 21.643;
const CENTRE = [286.66, 229.07];                   // middle of the mark (where the bars cross)
const xL = (y) => 103.031 - SLANT * y, xR = (y) => 572 - SLANT * y, xC = (y) => CENTRE[0] + SLANT * (CENTRE[1] - y);
// the 4 panes for a gap g (0 = one solid outline)
const panes = (g) => {
  const gx = g * Math.hypot(1, SLANT) / 2, y1 = CENTRE[1] - g / 2, y2 = CENTRE[1] + g / 2;
  const pane = (ya, yb, left, right) => [[left(ya), ya], [left(yb), yb], [right(yb), yb], [right(ya), ya]];
  const cl = (y) => xC(y) - gx, cr = (y) => xC(y) + gx;
  return [pane(0, y1, xL, cl), pane(0, y1, cr, xR), pane(y2, MARK_H, xL, cl), pane(y2, MARK_H, cr, xR)];
};

export function initSection4() {
  const s4 = document.querySelector('[data-s4]');
  if (!s4) return;
  const reduce = prefersReducedMotion();
  const sheet = s4.querySelector('.s4-sheet');
  const stage = s4.querySelector('.s4-stage');
  const card = s4.querySelector('[data-s4-card]');
  const steps = s4.querySelector('[data-s4-steps]');
  const logoPoint = { x: 130, y: 48 }; // middle of the shrunk logo (24 inset + 48 tall, ~210 wide)

  // ---------- the sheet: full screen with the logo-mark window ----------
  // Pattern of preymaker.com/capabilities: the whole mark (bars included) is one shape zooming out. It starts so large
  // that the screen sits inside its top-right pane (nothing white yet), then closes in towards the middle of the
  // screen (place: the offset falls off fast), the white coming in from the bars first, then from all round,
  // and the mark settles at 572 wide in the middle of the screen (s = scale against its final size, k = screen width
  // / 1920; geometric in the scroll, so the zoom keeps one pace and follows the scroll speed). The pin ends there and
  // the page scrolls on.
  const FOCUS = panes(GAP)[1].reduce(([a, b], [x, y]) => [a + x / 4, b + y / 4], [0, 0]); // middle of the top-right pane
  let W = 0, H = 0, k = 1, s0 = 1, lastD = '', win = null;
  // the window's final bottom edge sits this far below the middle of the screen, in px at 1920 wide (× width / 1920):
  // the heading block below uses it to keep Figma's 636 from the window to its first line (Section4.astro)
  s4.style.setProperty('--s4-mark-below', String(Math.max(...panes(GAP).flat().map(([, y]) => y)) - CENTRE[1]));
  const inQuad = (q, x, y) => { // convex, any winding
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 4], c = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
      if (c !== 0) { if (sign && Math.sign(c) !== sign) return false; sign = Math.sign(c); }
    }
    return true;
  };
  // the 4 panes on screen at scale s. off (0…1) is how far the mark's middle sits from the middle of the screen, as a
  // share of the offset that puts the top-right pane's middle there: 1 at the start (the screen inside that pane),
  // then it falls off fast (squared, against the zoom), so the window closes in towards the middle of the screen
  // rather than drifting in from the upper left; 0 at s = 1 (the mark centred)
  const place = (s, off = s0 > 1 ? Math.pow(Math.max(0, (s - 1) / (s0 - 1)), 2) : 0) => {
    const f = s * k, cx = W / 2 + (CENTRE[0] - FOCUS[0]) * f * off, cy = H / 2 + (CENTRE[1] - FOCUS[1]) * f * off;
    return panes(GAP).map((q) => q.map(([x, y]) => [cx + (x - CENTRE[0]) * f, cy + (y - CENTRE[1]) * f]));
  };
  const measure = () => {
    // the sheet spans the main viewport (screen less the rail); the mark keeps its 572-at-1920 size (screen width)
    W = sheet.clientWidth || innerWidth; H = innerHeight; k = innerWidth / 1920;
    // smallest scale with the 4 screen corners inside the top-right pane (no white on screen yet), + margin
    const corners = [[0, 0], [W, 0], [W, H], [0, H]];
    let lo = 1, hi = 500;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2, pane = place(mid, 1)[1]; // the start: the top-right pane's middle at the screen's
      if (corners.every(([x, y]) => inQuad(pane, x, y))) hi = mid; else lo = mid;
    }
    s0 = hi * 1.05;
    lastD = '';
  };
  const drawSheet = (m) => { // m: shrink 0 → 1
    stage.classList.toggle('is-front', m <= 0); // over the intro's tucked px only while there is no sheet (CSS)
    stage.classList.toggle('is-shut', m > 0.999); // the sheet closed: the video's bottom rows cut (CSS)
    if (m <= 0) { win = null; if (lastD !== 'none') { sheet.style.visibility = 'hidden'; lastD = 'none'; } return; }
    win = place(Math.pow(s0, 1 - m)); // geometric in the scroll: one even zoom pace
    const r = (v) => Math.round(v * 10) / 10;
    const d = `M0 0H${W}V${H}H0Z` + win.map((q) => `M${q.map(([x, y]) => `${r(x)} ${r(y)}`).join('L')}Z`).join('');
    if (d === lastD) return;
    if (lastD === 'none' || lastD === '') sheet.style.visibility = '';
    sheet.style.clipPath = `path(evenodd, "${d}")`;
    lastD = d;
  };
  // is a screen point on the white (outside the window)?
  const onWhite = ({ x, y }) => !!win && !win.some((q) => inQuad(q, x, y));
  let light = false;
  const setLight = (v) => {
    if (v === light) return;
    light = v;
    document.dispatchEvent(new CustomEvent('vs:light', { detail: { key: 's4', on: v } }));
  };

  // ---------- the video: plays only while the section is on screen ----------
  let pin = null;
  const TOTAL = HOLD_VH + FADE_VH + REST_VH + SHEET_VH;
  const video = s4.querySelector('[data-s4-video]');
  const playVideo = (on) => {
    if (!video?.querySelector('source')) return; // poster only (no clip yet)
    if (on && !reduce) video.play().catch(() => {}); else video.pause();
  };
  // from the stage coming up the screen until it has scrolled off (after the pin when there is one)
  const watchVideo = () => ScrollTrigger.create(pin
    ? { start: () => pin.start - innerHeight, end: () => pin.end + innerHeight, refreshPriority: -1, onToggle: (self) => playVideo(self.isActive) }
    : { trigger: stage, start: 'top bottom', end: 'bottom top', onToggle: (self) => playVideo(self.isActive) });

  measure();
  addEventListener('resize', measure);

  // lead block (frame 1): the heading reveals line by line like the headings above, the label and button fade up,
  // once; the two paragraphs fill in with the scroll like section 2's copy (after the web fonts: the lines break right)
  const leadRow = s4.querySelector('[data-s4-lead-row]');
  const introRow = s4.querySelector('[data-s4-intro-row]');
  const fonts = document.fonts?.ready || Promise.resolve();

  if (reduce) { // no pin: the video full width, the heading in place
    card.style.setProperty('--open', '1'); watchVideo();
    return;
  }

  revealText(s4.querySelector('[data-s4-lead-title]'), { start: 'top 85%' });
  gsap.fromTo(s4.querySelectorAll('.s4-lin'), { opacity: 0, y: 16 }, { opacity: 1, y: 0,
    duration: 0.7, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: s4.querySelector('.s4-lead'), start: 'top 80%', once: true } });

  let e = 0, leave = 0, fade = -1; // e: the stage coming up the screen (0 → 1); leave: px scrolled since the pin ended
  const paintVideo = () => {
    if (video) video.style.transform = `translate3d(0,${(DRIFT * innerHeight * (1 - e) + leave * LEAVE).toFixed(1)}px,0)`;
  };
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const render = (v) => {
    const f = clamp((v - HOLD_VH) / FADE_VH); // the steps fade
    if (f !== fade) { fade = f; steps.style.opacity = String(1 - f); }
    drawSheet(clamp((v - HOLD_VH - FADE_VH - REST_VH) / SHEET_VH));
  };
  // the stage coming up the screen: the video drifts into place (both ways) and the card opens out (down only)
  ScrollTrigger.create({
    trigger: stage, start: 'top bottom', end: 'top top',
    onUpdate: (self) => { e = self.progress; paintVideo(); },
    onRefresh: (self) => { e = self.progress; paintVideo(); },
  });
  // (user) the card comes up framed, 8 in from every side with corners 8, and once the stage fills the screen (and the
  // steps are in: the scroll is held till then, below) it opens out to the full screen with the scroll over the first
  // OPEN_VH of the pin, closing again scrolling back (scrubbed both ways)
  // (user: as the project mix panel) before that, it opens out sideways as it comes up: cut in 10% each side when its
  // top is at the screen's bottom, out to its 8 frame a third of a screen later; scrolling down only (openOnScroll)
  openOnScroll({ trigger: stage, end: 'top 65%', paint: (p) => card.style.setProperty('--side', `${(10 * (1 - p)).toFixed(3)}%`) });
  let open = -1;
  const setOpen = (p) => { if (p !== open) { open = p; card.style.setProperty('--open', (p * p * (3 - 2 * p)).toFixed(4)); } };
  setOpen(0);
  ScrollTrigger.create({
    trigger: stage, start: 'top top', end: () => `+=${OPEN_VH * innerHeight}`, invalidateOnRefresh: true,
    onUpdate: (self) => setOpen(self.progress), onRefresh: (self) => setOpen(self.progress),
  });
  // the steps (user): the first two fade in, the band uncovers the last; the arrow draws after the second. Plays as the card comes well up the screen, put back once it is below the screen again
  const words = [...steps.querySelectorAll('.s4-step')].map((w) => ({ t: w.querySelector('.s4-step-t'), bg: w.querySelector('.s4-step-bg') }));
  const arrow = steps.querySelector('.s4-steps-arw path');
  const stepTl = gsap.timeline({ paused: true });
  // (user) the first two words fade in, one after the other; only the last ("Lắp dựng") is uncovered by the band
  // (primary blue, CSS) sliding over it and off again, after the arrow
  words.forEach(({ t, bg }, i) => {
    if (i < 2) {
      stepTl.fromTo(t, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, i * 0.28);
      return;
    }
    const at = i * 0.28 + 0.35;
    stepTl.set(t, { opacity: 0 }, 0)
      .fromTo(bg, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.45, ease: 'power3.inOut' }, at)
      .set(t, { opacity: 1 }, at + 0.45)
      .set(bg, { transformOrigin: '100% 50%' }, at + 0.45)
      .to(bg, { scaleX: 0, duration: 0.5, ease: 'power3.inOut' }, at + 0.45);
  });
  if (arrow) stepTl.fromTo(arrow, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, ease: 'power2.inOut' }, 0.6);
  const stepReset = () => { // words hidden, arrow undrawn until it plays
    stepTl.pause(0); holdScroll('s4-steps', false); // never left held
    gsap.set(words.map((w) => w.t), { opacity: 0 }); gsap.set(words.map((w) => w.bg), { scaleX: 0 });
    if (arrow) arrow.setAttribute('stroke-dashoffset', '1');
  };
  stepReset();
  ScrollTrigger.create({ trigger: stage, start: 'top 30%', onEnter: () => stepTl.restart() }); // the steps (mid-stage) at 80% of the screen
  // (user) the page may not scroll on before the steps are uncovered: reaching the pin (scrolling down) with their
  // bands still running, the page stops at the pin's start (scroll held) and goes on once they are done. Arriving
  // from far (a reload lower down), they just play, no hold
  stepTl.eventCallback('onComplete', () => holdScroll('s4-steps', false));
  ScrollTrigger.create({
    trigger: stage, start: 'top top',
    onEnter: (self) => {
      if (stepTl.progress() >= 1) return;
      if (!stepTl.isActive()) stepTl.restart();
      const sm = getSmoother();
      if (sm && Math.abs(sm.scrollTop() - self.start) < 0.5 * innerHeight) { sm.scrollTop(self.start); holdScroll('s4-steps', true); }
    },
  });
  ScrollTrigger.create({ trigger: stage, start: 'top bottom', onLeaveBack: stepReset });
  pin = ScrollTrigger.create({
    trigger: stage, pin: true, start: 'top top',
    end: () => `+=${TOTAL * innerHeight}`,
    invalidateOnRefresh: true,
    onUpdate: (self) => render(self.progress * TOTAL),
    onRefresh: (self) => { measure(); render(self.progress * TOTAL); },
  });
  watchVideo();
  // after the pin: the stage scrolls up with the page; the video is held back (paintVideo) until it is off screen
  ScrollTrigger.create({
    // refreshPriority -1: measured after the pin (else a resize reads the old pin.end and the video stays held down)
    start: () => pin.end, end: () => pin.end + innerHeight, invalidateOnRefresh: true, refreshPriority: -1,
    onUpdate: (self) => { leave = self.progress * innerHeight; paintVideo(); },
    onRefresh: (self) => { leave = self.progress * innerHeight; paintVideo(); },
  });
  // heading block of section 5 (under the window, after the pin): as the lead block
  revealText(s4.querySelector('[data-s4-intro-title]'), { start: 'top 90%' });
  gsap.fromTo(s4.querySelectorAll('.s4-in'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, // opacity, not autoAlpha: the button stays reachable by Tab before it fades in
    duration: 0.7, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: s4.querySelector('.s4-intro'), start: 'top 90%', once: true } });
  fonts.then(() => { fillText(leadRow); if (introRow) fillText(introRow); refreshSoon(); });
  // the hairlines' dark fill runs in from the left as it comes up the screen (scrubbed, like section 3's)
  s4.querySelectorAll('.s4-fill').forEach((fill) => gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: fill, start: 'top 95%', end: 'top 45%', scrub: true, invalidateOnRefresh: true } }));
  // logo: on the sheet while the window has not reached it, then while the sheet scrolls up until its bottom passes
  ScrollTrigger.create({
    start: () => pin.start, end: () => pin.end + innerHeight - 48, refreshPriority: -1,
    onUpdate: (self) => setLight(self.isActive && (self.scroll() >= pin.end || onWhite(logoPoint))),
    onToggle: (self) => setLight(self.isActive && (self.scroll() >= pin.end || onWhite(logoPoint))),
  });
}
