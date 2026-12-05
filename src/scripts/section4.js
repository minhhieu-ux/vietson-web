// Section 4 (Section4.astro): a full-screen video is the background. The section sits under the end of section 3 and
// is pinned while
//   0 → VIDEO_VH           section 3 scrolls off during the first screen, then the video holds the screen a moment;
//   → + SHEET_VH           a white sheet closes in, leaving a window in the shape of the logo mark (4 panes): the
//                          mark zooms out from inside its top-right pane (pattern of preymaker.com/capabilities) to
//                          the middle of the screen, equal margins above and below (Figma 445:42321 frames 1 → 5,
//                          447:42629 frame 1);
//   then the page scrolls on without a hold: the window moves up, the section 5 heading block comes up under it
//   (its title reveals like the headings of sections 2 and 3 as it comes on screen) and section 5's photos follow.
// The video plays only while the section is on screen.
// The logo turns primary while it sits on the white sheet ('vs:light', site.js).
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { revealText } from './section2.js';

// parallax (transform only; Section4.astro: the video is ENTRY_VH + PARALLAX_VH taller than the screen):
const ENTRY_VH = 0.3;    // the video drifts up this much (× viewport height) while section 3 scrolls off it (slower than section 3)
const PARALLAX_VH = 0.15; // and this much more while the window zooms out
const VIDEO_VH = 1.5;   // screens of scroll on the video before the sheet (the first one under section 3 leaving)
const SHEET_VH = 1;     // screens of scroll for the sheet to close in (the zoom out)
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
  // that the screen sits inside its top-right pane (nothing white yet); the zoom holds one screen point still, where
  // the middle of that pane ends up, so the white comes in from the bars on the lower left first, then from all round,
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
  const place = (s) => { // the 4 panes on screen, zoomed by s about the focus (at s = 1 the mark is centred)
    const zx = W / 2 + (FOCUS[0] - CENTRE[0]) * k, zy = H / 2 + (FOCUS[1] - CENTRE[1]) * k, f = s * k;
    return panes(GAP).map((q) => q.map(([x, y]) => [zx + (x - FOCUS[0]) * f, zy + (y - FOCUS[1]) * f]));
  };
  const measure = () => {
    // the sheet spans the main viewport (screen less the rail); the mark keeps its 572-at-1920 size (screen width)
    W = sheet.clientWidth || innerWidth; H = innerHeight; k = innerWidth / 1920;
    // smallest scale with the 4 screen corners inside the top-right pane (no white on screen yet), + margin
    const corners = [[0, 0], [W, 0], [W, H], [0, H]];
    let lo = 1, hi = 500;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2, pane = place(mid)[1];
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
  const TOTAL = VIDEO_VH + SHEET_VH;
  const video = s4.querySelector('[data-s4-video]');
  const playVideo = (on) => {
    if (!video?.querySelector('source')) return; // poster only (no clip yet)
    if (on && !reduce) video.play().catch(() => {}); else video.pause();
  };
  // pinned: from the stage coming up under section 3 until it has scrolled off after the pin
  const watchVideo = () => ScrollTrigger.create(pin
    ? { start: () => pin.start - innerHeight, end: () => pin.end + s4.offsetHeight, onToggle: (self) => playVideo(self.isActive) }
    : { trigger: s4, start: 'top bottom', end: 'bottom top', onToggle: (self) => playVideo(self.isActive) });

  measure();
  addEventListener('resize', measure);

  if (reduce) { // no pin: the video's poster behind the finished sheet, the heading in place
    drawSheet(1); watchVideo();
    addEventListener('resize', () => drawSheet(1)); // after measure() (registered above): the window re-centred in the new size
    ScrollTrigger.create({ trigger: s4, start: 'top top+=48', end: 'bottom top+=48', onToggle: (self) => setLight(self.isActive) });
    return;
  }

  const render = (v) => {
    const m = Math.min(1, Math.max(0, (v - VIDEO_VH) / SHEET_VH));
    drawSheet(m);
    // parallax: the video drifts up while section 3 scrolls off it (first screen), holds, then drifts on as the
    // sheet closes in
    const e = Math.min(1, Math.max(0, v));
    if (video) video.style.transform = `translate3d(0,${(-(e * ENTRY_VH + m * PARALLAX_VH) * innerHeight).toFixed(1)}px,0)`;
  };
  pin = ScrollTrigger.create({
    trigger: s4, pin: true, start: 'top top',
    end: () => `+=${TOTAL * innerHeight}`,
    invalidateOnRefresh: true,
    onUpdate: (self) => render(self.progress * TOTAL),
    onRefresh: (self) => { measure(); render(self.progress * TOTAL); },
  });
  watchVideo();
  // heading block (under the window, comes on screen after the pin): the title reveals line by line like the headings
  // above (revealText), the label and button fade up, once. It sits inside the pinned section, so its triggers are
  // told (pinnedContainer) and created after the pin, or they would fire while it is still pinned off screen.
  revealText(title, { start: 'top 90%', pinnedContainer: s4 });
  gsap.fromTo(ins, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: intro, start: 'top 90%', pinnedContainer: s4, once: true } });
  // logo: on the sheet while the window has not reached it, then while the sheet scrolls up until its bottom passes
  ScrollTrigger.create({
    start: () => pin.start, end: () => pin.end + s4.offsetHeight - 48,
    onUpdate: (self) => setLight(self.isActive && (self.scroll() >= pin.end || onWhite(logoPoint))),
    onToggle: (self) => setLight(self.isActive && (self.scroll() >= pin.end || onWhite(logoPoint))),
  });
}
