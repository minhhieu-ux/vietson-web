// One GSAP instance for the whole site: plugins are registered once, here.
// site.js and home.js both import this module; Vite bundles it once, so they share the same smoother.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);
// mobile: showing/hiding the URL bar must not re-layout every trigger (and re-size the canvas)
ScrollTrigger.config({ ignoreMobileResize: true });

// a reload always starts the page from the top (its default state), never at the old scroll position
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
ScrollTrigger.clearScrollMemory('manual');
window.scrollTo(0, 0);

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let smoother; // undefined = not created yet, null = disabled (reduced motion)

/**
 * Smooth, momentum-style scroll. Created on first call, before any ScrollTrigger,
 * as ScrollSmoother requires. Fixed UI and the canvas live outside #smooth-wrapper.
 */
export function getSmoother() {
  if (smoother !== undefined) return smoother;
  smoother = prefersReducedMotion() || !document.getElementById('smooth-wrapper')
    ? null
    : ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.1, smoothTouch: 0.1, effects: false });
  return smoother;
}

/** Locks scrolling (used while the 3D preloader runs). */
// who holds the smooth scroll paused (the preloader, the menu): it runs again only once nobody does, so the menu
// opened during the preloader neither unpauses it early nor leaves it paused after closing
const holds = new Set();
export function holdScroll(reason, on) {
  if (on) holds.add(reason); else holds.delete(reason);
  getSmoother()?.paused(holds.size > 0);
}

export function lockScroll(locked) {
  document.documentElement.style.overflow = locked ? 'hidden' : '';
  if (locked) scrollTo(0, 0);
  holdScroll('preload', locked);
  // deferred: a full refresh right at unlock would land on the visitor's first wheel tick (first-scroll hitch)
  if (!locked) setTimeout(() => ScrollTrigger.refresh(), 300);
}

/** Layout breakpoints shared by the scroll scripts (CSS uses the same 900 / 901 split). */
export const WIDE = '(min-width: 901px)';
export const NARROW = '(max-width: 900px)';

/** One ScrollTrigger.refresh on the next frame, however many callers ask in the same frame (fonts ready, etc.). */
let refreshQueued = 0;
export function refreshSoon() {
  cancelAnimationFrame(refreshQueued);
  refreshQueued = requestAnimationFrame(() => ScrollTrigger.refresh());
}

// a scrubbed opening that only goes forward (user): it follows the scroll down from start to end; scrolling back up
// it stays as open as it got, and it is put back to closed only once the trigger is below the screen again (before
// start). paint(p) draws progress p (0 → 1); returns the ScrollTrigger
export function openOnScroll({ trigger, start = 'top bottom', end, paint }) {
  let p = -1;
  const set = (v) => { if (v !== p) { p = v; paint(v); } };
  set(0);
  return ScrollTrigger.create({
    trigger, start, end, invalidateOnRefresh: true,
    onUpdate: (self) => set(Math.max(p, self.progress)),
    onRefresh: (self) => set(self.progress >= 1 ? 1 : Math.max(p, self.progress)),
    onLeaveBack: () => set(0),
  });
}

export { gsap, ScrollTrigger, SplitText };
