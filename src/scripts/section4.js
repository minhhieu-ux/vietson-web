// Section 4 (Section4.astro): a full-screen video is the background. The section sits under the end of section 3 and
// is pinned while
//   0 → VIDEO_VH           section 3 scrolls off during the first screen, then the video holds the screen a moment;
//   → + SAY_VH             the video darkens (veil 30% → 74%), the first statement is revealed line by line (the
//                          headings' wipe), holds, gives way to the second, which holds and leaves; the veil clears again (Figma 492:61583
//                          frames 2–7), all with the scroll, both ways;
//   → + SHEET_VH           a white sheet closes in, leaving a window in the shape of the logo mark (4 panes): the
//                          mark zooms out from inside its top-right pane (pattern of preymaker.com/capabilities) to
//                          the middle of the screen, equal margins above and below (Figma 445:42321 frames 1 → 5,
//                          447:42629 frame 1);
//   then the page scrolls on without a hold: the window moves up, the section 5 heading block comes up under it
//   (its title reveals like the headings of sections 2 and 3 as it comes on screen) and section 5's photos follow.
// The video plays only while the section is on screen.
// The logo turns primary while it sits on the white sheet ('vs:light', site.js).
import { gsap, ScrollTrigger, prefersReducedMotion, refreshSoon } from './gsap-setup.js';
import { revealText, fillText } from './section2.js';

// video motion (transform only): it never moves; while section 3 scrolls off it (the first screen) it only scales
// down a little, from 1 + SHRINK to 1, about the middle of the screen
const SHRINK = 0.08;
const LEAVE = 0.8;       // after the pin, as the window scrolls up, the video holds back this much of the scroll (it
                         // moves up at 1 − LEAVE of the page's pace: nearly still, a light parallax); the stage clips it
const VIDEO_VH = 1.5;   // screens of scroll on the video before the sheet (the first one under section 3 leaving)
const SHEET_VH = 1;     // screens of scroll for the sheet to close in (the zoom out)
const SAY_VH = 3;       // screens of scroll for the veil and the two statements (sayTimeline)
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
  const s5 = document.querySelector('[data-s5]');
  const reduce = prefersReducedMotion();
  const sheet = s4.querySelector('.s4-sheet');
  const title = s4.querySelector('.s4-title');
  const intro = s4.querySelector('.s4-intro');
  const ins = [...s4.querySelectorAll('.s4-in')];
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
  const TOTAL = VIDEO_VH + SAY_VH + SHEET_VH;
  const video = s4.querySelector('[data-s4-video]');
  const playVideo = (on) => {
    if (!video?.querySelector('source')) return; // poster only (no clip yet)
    if (on && !reduce) video.play().catch(() => {}); else video.pause();
  };
  // pinned: from the stage coming up under section 3 until it has scrolled off after the pin
  const watchVideo = () => ScrollTrigger.create(pin
    ? { start: () => pin.start - innerHeight, end: () => pin.end + s4.offsetHeight, refreshPriority: -1, onToggle: (self) => playVideo(self.isActive) }
    : { trigger: s4, start: 'top bottom', end: 'bottom top', onToggle: (self) => playVideo(self.isActive) });

  measure();
  addEventListener('resize', measure);

  if (reduce) { // no pin: the video's poster behind the finished sheet, the heading in place
    drawSheet(1); watchVideo();
    addEventListener('resize', () => drawSheet(1)); // after measure() (registered above): the window re-centred in the new size
    ScrollTrigger.create({ trigger: s4, start: 'top top+=48', end: 'bottom top+=48', onToggle: (self) => setLight(self.isActive) });
    return;
  }

  let e = 0, leave = 0; // e: section 3 scrolling off (0 → 1); leave: px scrolled since the pin ended
  // the veil and the statements, in screens of scroll (SAY_VH in all), scrubbed by the pin (render): veil to 30%
  // (frame 3), to 74% as statement 1 is revealed line by line (frame 4), hold, statement 1 wiped off, statement 2
  // revealed (frame 5), hold, statement 2 wiped off and the veil back to 30% (frame 6), then clear (frame 7).
  // Reveal = the headings' (revealText): a primary block grows across the line from the left, then shrinks away to the
  // right uncovering the text; wiping off is the mirror: the block grows over the text (hiding it), then shrinks away
  const veil = s4.querySelector('.s4-veil');
  const lines = [...s4.querySelectorAll('.s4-say')].map((p) => [...p.querySelectorAll('.s4-ln')].map((l) => [l.querySelector('.fx-forme'), l.querySelector('.fx-text')]));
  const HIDE_L = 'inset(-0.5em 100% -0.5em 0%)', SHOWN = 'inset(-0.5em 0% -0.5em 0%)', HIDE_R = 'inset(-0.5em 0% -0.5em 100%)';
  const WIPE = 0.22, STAG = 0.08; // one half of a wipe, the delay between lines (screens)
  const revealIn = (tl, ls, at) => ls.forEach(([forme, text], i) => { const o = at + i * STAG;
    tl.set(forme, { transformOrigin: '0% 0%' }, o).fromTo(forme, { scaleX: 0 }, { scaleX: 1, duration: WIPE, ease: 'power4.inOut', immediateRender: false }, o)
      .set(forme, { transformOrigin: '100% 0%' }, o + WIPE).to(forme, { scaleX: 0, duration: WIPE, ease: 'power4.inOut' }, o + WIPE)
      .fromTo(text, { clipPath: HIDE_L }, { clipPath: SHOWN, duration: WIPE, ease: 'power4.inOut', immediateRender: false }, o + WIPE); });
  const revealOut = (tl, ls, at) => ls.forEach(([forme, text], i) => { const o = at + i * STAG;
    tl.set(forme, { transformOrigin: '0% 0%' }, o).fromTo(forme, { scaleX: 0 }, { scaleX: 1, duration: WIPE, ease: 'power4.inOut', immediateRender: false }, o)
      .to(text, { clipPath: HIDE_R, duration: WIPE, ease: 'power4.inOut' }, o)
      .set(forme, { transformOrigin: '100% 0%' }, o + WIPE).to(forme, { scaleX: 0, duration: WIPE, ease: 'power4.inOut' }, o + WIPE); });
  const V30 = 0.3 / 0.74; // the veil's opacity for 30% (it is drawn at 74%)
  const say = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo(veil, { opacity: 0 }, { opacity: V30, duration: 0.4 }, 0)
    .to(veil, { opacity: 1, duration: 0.4 }, 0.4);
  revealIn(say, lines[0], 0.45);   // in by ≈ 0.97
  revealOut(say, lines[0], 1.3);   // off by ≈ 1.82
  revealIn(say, lines[1], 1.85);   // in by ≈ 2.37
  revealOut(say, lines[1], 2.5);   // off by ≈ 3.0
  say.to(veil, { opacity: V30, duration: 0.25 }, 2.55)
    .to(veil, { opacity: 0, duration: 0.2 }, 2.8)
    .set({}, {}, SAY_VH);
  gsap.set(s4.querySelector('.s4-says'), { visibility: 'visible' }); // hidden by CSS until the lines sit out of their masks
  const paintVideo = () => {
    // the video stays put; while section 3 scrolls off it (first screen) it scales down a little, then holds; once
    // the pin is over it is held back against the stage scrolling up (only drifts up a little)
    if (video) video.style.transform = `translate3d(0,${(leave * LEAVE).toFixed(1)}px,0) scale(${(1 + SHRINK * (1 - e)).toFixed(4)})`;
  };
  const render = (v) => {
    say.time(Math.min(SAY_VH, Math.max(0, v - VIDEO_VH)));
    const m = Math.min(1, Math.max(0, (v - VIDEO_VH - SAY_VH) / SHEET_VH));
    drawSheet(m);
    e = Math.min(1, Math.max(0, v));
    paintVideo();
  };
  pin = ScrollTrigger.create({
    trigger: s4, pin: true, start: 'top top',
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
  // heading block (under the window, comes on screen after the pin): the title reveals line by line like the headings
  // above (revealText), the label and button fade up, once. It sits inside the pinned section, so its triggers are
  // told (pinnedContainer) and created after the pin, or they would fire while it is still pinned off screen.
  revealText(title, { start: 'top 90%', pinnedContainer: s4 });
  gsap.fromTo(ins, { opacity: 0, y: 16 }, { opacity: 1, y: 0, // opacity, not autoAlpha: the button stays reachable by Tab before it fades in
    duration: 0.7, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: intro, start: 'top 90%', pinnedContainer: s4, once: true } });
  // the two intro paragraphs fill in with the scroll like section 2's copy (fillText; after the web fonts, so the
  // lines break right)
  const row = s4.querySelector('.s4-row-main');
  if (row) (document.fonts?.ready || Promise.resolve()).then(() => { fillText(row, { pinnedContainer: s4 }); refreshSoon(); });
  // the hairline row's dark fill runs in from the left as it comes up the screen (scrubbed, like section 3's heading
  // line; pinnedContainer for the same reason as above)
  const fill = s4.querySelector('.s4-fill');
  if (fill) gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: fill, start: 'top 95%', end: 'top 45%', scrub: true, pinnedContainer: s4, invalidateOnRefresh: true } });
  // logo: on the sheet while the window has not reached it, then while the sheet scrolls up until its bottom passes
  ScrollTrigger.create({
    start: () => pin.start, end: () => pin.end + s4.offsetHeight - 48, refreshPriority: -1,
    onUpdate: (self) => setLight(self.isActive && (self.scroll() >= pin.end || onWhite(logoPoint))),
    onToggle: (self) => setLight(self.isActive && (self.scroll() >= pin.end || onWhite(logoPoint))),
  });
}
