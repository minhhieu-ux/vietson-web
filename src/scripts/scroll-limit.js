// Speed limit for the wheel over a stretch of the page (the hero's scroll story): however hard the wheel is spun
// (a free-spinning wheel such as the MX Master's sends a long burst of big deltas), the page moves through the
// stretch no faster than `rate` (px / s), so the story plays out instead of being skipped.
//
// A token bucket on the wheel's own deltas: each wheel event moves the native scroll at once by its delta, as far as
// the budget allows (refilled at rate(y) px / s, holding up to `burst` s of it, never less than BURST_MIN px, so an
// ordinary notch or a trackpad flick passes untouched); the rest of a hard spin is dropped. No queued target, no
// per-frame scrollTo: ScrollSmoother stays the only easing, the page stops when the wheel stops and turns back at once
// with it. Past the stretch the wheel is left alone.
// Not with reduced motion; the keyboard, the scrollbar and touch are left as they are.
import { gsap, getSmoother } from './gsap-setup.js';

const BURST_MIN = 260; // px: more than a notch (100–120) or two, so normal scrolling never meets the limit

/**
 * @param {{ range: () => [number, number], rate: (y: number) => number, burst?: number }} o
 *   range: the stretch, in page scroll px [start, end]; rate: the most px per second at scroll y;
 *   burst: the budget's size, in seconds of rate
 */
export function limitWheel({ range, rate, burst = 0.25 }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let budget = Infinity, last = 0;
  const blocked = () => document.documentElement.style.overflow === 'hidden' || getSmoother()?.paused()
    || document.body.classList.contains('menu-open'); // the preloader, the menu
  const maxY = () => document.documentElement.scrollHeight - innerHeight;

  addEventListener('wheel', (e) => {
    if (e.ctrlKey || blocked() || !e.deltaY) return;
    const [a, b] = range(), y = scrollY;
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
    const inside = dy > 0 ? y >= a - 1 && y < b - 1 : y > a + 1 && y <= b + 1;
    if (!inside) return;
    const now = gsap.ticker.time, r = rate(y), cap = Math.max(BURST_MIN, r * burst);
    budget = Math.min(cap, (budget === Infinity ? cap : budget) + (now - last) * r); last = now;
    const step = Math.sign(dy) * Math.min(Math.abs(dy), budget);
    budget -= Math.abs(step);
    e.preventDefault();
    if (step) scrollTo(0, Math.min(maxY(), Math.max(0, y + step)));
  }, { passive: false });
}
