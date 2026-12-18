// Site footer (Footer.astro), on every page.
// - The big logo grows out of the fixed header logo (top-left): as the footer comes up, a fixed copy of the footer's
//   SVG takes the header logo's place and size, then widens from its corner to the size and place of the footer's logo
//   slot, reaching it exactly as the page ends (the footer is the last screen: footer top at the screen top). The
//   footer's own SVG only keeps the room (hidden). Scrubbed, so it shrinks back on the way up.
// - The columns and the bottom bar fade up as they reach the screen. Once. The table's rules draw in, scrubbed.
// - Reduced motion: no growing; the footer shows its own logo and the header logo steps back over it.
// - The bar's arrow square scrolls back to the top.
// - Lights run along the table's rules now and then (as the streaks on the grid behind), only while it is on screen.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion } from './gsap-setup.js';

export function initFooter() {
  const ft = document.querySelector('[data-ft]');
  if (!ft) return;
  // back to top (the bar's square): through the smoother when there is one, else the window (jumps with reduced motion)
  ft.querySelector('[data-ft-up]')?.addEventListener('click', () => {
    const sm = getSmoother();
    if (sm) sm.scrollTo(0, !prefersReducedMotion());
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });
  const slot = ft.querySelector('[data-ft-logo] svg');
  const logo = document.querySelector('.logo');
  const art = logo?.querySelector('.logo-art');

  if (prefersReducedMotion() || !slot || !art) {
    ScrollTrigger.create({
      trigger: ft, start: 'top 12%', end: 'bottom top',
      onToggle: (st) => document.body.classList.toggle('ft-hide-logo', st.isActive),
    });
    return;
  }

  ft.classList.add('ft--grow'); // hides the footer's own logo (Footer.astro)
  // the growing logo is a fixed copy of the footer's own SVG (inline vector), sized by its real width each frame, not
  // scaled: the header logo is an <img> laid out ~200px wide, and a scale transform only stretches that small picture
  // (blurry at the footer's 1820). Hidden until the growth starts; then the header logo hides (body.ft-logo-big)
  const fly = document.createElement('div');
  fly.className = 'ft-fly';
  fly.setAttribute('aria-hidden', 'true');
  fly.innerHTML = slot.outerHTML;
  document.body.append(fly);
  const ease = gsap.parseEase('power2.inOut');
  // the boxes, read once when the footer comes in and on refresh, not every scroll frame (they don't change with the
  // scroll here: the header logo has long finished shrinking, the slot's place in the footer is fixed)
  let L = null, T = null, endTop = 0;
  const measure = () => {
    L = art.getBoundingClientRect();
    T = slot.getBoundingClientRect();
    endTop = T.top - ft.getBoundingClientRect().top;
  };
  const place = (p) => {
    const e = ease(p);
    // from the header logo's box on screen (already scaled by the scroll shrink) to the slot, its top as it will be
    // once the footer reaches the screen top (the page end). left / top / width (not a transform: the menu slides it
    // with x, site.js)
    if (!L) measure();
    gsap.set(fly, { left: L.left + (T.left - L.left) * e, top: L.top + (endTop - L.top) * e, width: L.width + (T.width - L.width) * e });
    fly.style.visibility = p > 0 ? 'visible' : 'hidden';
    document.body.classList.toggle('ft-logo-big', p > 0);
  };
  // it starts growing from the corner as soon as the footer comes in (user: "from here"), and reaches the slot as the
  // page ends
  ScrollTrigger.create({
    trigger: ft, start: 'top bottom', end: 'bottom bottom',
    onUpdate: (st) => place(st.progress),
    onToggle: (st) => { if (st.isActive) { measure(); place(st.progress); } },
    onRefresh: (st) => { L = null; place(st.progress); },
    onLeaveBack: () => place(0),
  });

  // the table's rules draw in with the scroll (both ways, the site's hairline rule): the top one from the left, the
  // columns' edges down, the contact rows' dividers from the left, then the bottom one; done as the page ends
  const lines = ft.querySelectorAll('[data-ft-ln]');
  if (lines.length) {
    gsap.set(lines, { scaleX: (i, el) => (el.dataset.ftLn === 'v' ? 1 : 0), scaleY: (i, el) => (el.dataset.ftLn === 'v' ? 0 : 1) });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ft.querySelector('.ft-foot'), start: 'top bottom', endTrigger: ft, end: 'bottom bottom', scrub: true },
    });
    lines.forEach((el, i) => tl.to(el, el.dataset.ftLn === 'v' ? { scaleY: 1, ease: 'none', duration: 1 } : { scaleX: 1, ease: 'none', duration: 1 }, i * 0.15));
    sparks(ft, lines);
  }

  const cols = ft.querySelectorAll('[data-ft-col]');
  gsap.set(cols, { autoAlpha: 0, y: 24 });
  gsap.to(cols, {
    autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: ft.querySelector('.ft-foot'), start: 'top 90%', once: true },
  });
}

// lights along the table's rules (white, one in GREEN of them green: user; a bright head with a fading tail): each rule sends
// one now and then, either way along it, at SPARK.speed px/s, after a random pause. They run only while the table is
// on screen (paused tweens otherwise)
const SPARK = { speed: 300, wait: [5, 14], first: [1, 6] }; // user: slower (was 700, then 450), less often (wait was 1.5–6 s)
const GREEN = 0.3; // share of the lights that run green
const MAX = 3; // lights on the table at once, at most (user): a rule whose turn comes while MAX run waits again
function sparks(ft, lines) {
  const tweens = [];
  let on = false, live = 0;
  lines.forEach((ln) => {
    const dot = ln.querySelector('i');
    if (!dot) return;
    const v = ln.dataset.ftLn === 'v', axis = v ? 'y' : 'x';
    const run = (delay) => {
      const len = v ? ln.offsetHeight : ln.offsetWidth, size = v ? dot.offsetHeight : dot.offsetWidth;
      const rev = Math.random() < 0.5; // which way: the head always leads
      dot.classList.toggle('is-green', Math.random() < GREEN);
      const from = rev ? len : -size, to = rev ? -size : len;
      const tw = gsap.fromTo(dot, { [axis]: from, [v ? 'scaleY' : 'scaleX']: rev ? -1 : 1, opacity: 1 }, {
        [axis]: to, duration: (len + size) / SPARK.speed, ease: 'none', delay,
        onStart: () => {
          if (live < MAX) { live++; return; }
          tw.kill(); tweens.splice(tweens.indexOf(tw), 1); run(gsap.utils.random(1, 4)); // full: try again shortly
        },
        onComplete: () => { live--; tweens.splice(tweens.indexOf(tw), 1); run(gsap.utils.random(...SPARK.wait)); },
      });
      tweens.push(tw);
      if (!on) tw.pause();
    };
    run(gsap.utils.random(...SPARK.first));
  });
  ScrollTrigger.create({
    trigger: ft.querySelector('.ft-table'), start: 'top bottom', end: 'bottom top',
    onToggle: (st) => { on = st.isActive; tweens.forEach((tw) => (on ? tw.resume() : tw.pause())); },
  });
}
