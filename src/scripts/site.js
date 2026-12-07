// Site-wide chrome motion: menu open/close, entrance, logo shrink, logo hide on scroll down.
// Markup: src/components/{Logo,Rail,MenuPanel}.astro. Styles: src/styles/hero-ui.css.
import { gsap, ScrollTrigger, getSmoother, holdScroll, prefersReducedMotion, refreshSoon } from './gsap-setup.js';
import { SCENE } from './scene/config.js';
// the scrolled logo's height: 48 up to 1920 wide, growing with the width above (as --u, hero-ui.css)
const LOGO_H = () => 48 * Math.max(1, innerWidth / 1920);

getSmoother(); // must exist before the ScrollTriggers below

const rail = document.getElementById('rail');
const btn = document.getElementById('mbtn');
const pn = document.getElementById('pn');
const logo = document.querySelector('.logo');
const scene = document.getElementById('scene'); // only on pages with the 3D hero

// page curtain (BaseLayout): on any arrival without the preloader, the sky-coloured panel over the page slides up out
// of the screen (a page transition of its own comes later)
const curtainEl = document.querySelector('.pt');
const curtain = !!curtainEl && document.documentElement.classList.contains('vs-enter') && !prefersReducedMotion();
if (curtain) {
  gsap.set(curtainEl, { animation: 'none' }); // the script is running: no CSS fallback
  gsap.to(curtainEl, { yPercent: -100, duration: 1, ease: 'power3.inOut', delay: 0.15, onComplete: () => curtainEl.remove() });
} else curtainEl?.remove();

if (rail && btn && pn) {
  const overlay = document.getElementById('menu-overlay');
  const closeBtn = document.getElementById('pn-close');
  const cta = pn.querySelector('.pn-cta');
  const hasPreloader = !!scene && !prefersReducedMotion() && window.__vsPreload !== false; // BaseLayout decides
  // the quote CTA's ↗: drawn once as the rail comes in; opening the menu erases it and the panel's big ↗ draws itself
  // fresh at the top right, closing does the reverse (paths have pathLength 1, stroke-dasharray 1: hero-ui.css)
  const railArw = [...rail.querySelectorAll('.cta .arw path')];
  const pnArw = [...pn.querySelectorAll('.pn-cta .arw path')];

  let entrancePending = null; // entrance held back while the menu is open
  // reduced motion: no entrance timeline, the rail is there from the start, so the 3D view makes room at once
  if (prefersReducedMotion()) { window.__vsRailIn = true; document.dispatchEvent(new CustomEvent('vs:rail-in')); }
  // entrance: on the home page when the preloader crane seats its girder, almost at once elsewhere
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // preloader: no logo while it runs (hidden from the first frame, CSS + the from-tween below). When the crane is
    // back at rest it fades in as it scales up into the hero, and the rail and the featured projects follow it
    // (entrance below, started by 'vs:content-in' and held HOLD seconds).
    const art = logo.firstElementChild;
    const { seatAt, returnEnd } = SCENE.intro.crane;
    // girder seated → logo scales: 1s before the crane is back at rest, so the hero is ready as scrolling unlocks
    const HOLD = hasPreloader ? Math.max(0, returnEnd - seatAt - 1) : 0;
    const GROW = hasPreloader ? 1.3 : 1.1; // logo scale-up time (s)

    // on the home page the 3D preloader signals 'vs:content-in' when the crane seats its girder
    // without it: as the page curtain (below) slides off
    const entrance = gsap.timeline({ paused: hasPreloader, delay: hasPreloader ? 0 : curtain ? 0.55 : 0.2, defaults: { ease: 'power3.out' } })
      // 1 logo → 2 menu rail → 3 featured projects, piece by piece from left to right
      // logo grows from its smallest scrolled size (48px tall) to the hero size, pinned at its top-left corner
      // (animates the inner image so it never fights the scroll shrink on .logo)
      // (on the home page it waits HOLD seconds: until the crane is back at rest, then a little slower and softer)
      .from(art, { scale: () => Math.min(1, LOGO_H() / logo.offsetHeight), transformOrigin: '0 0', duration: GROW, ease: hasPreloader ? 'power1.inOut' : 'power3.inOut' }, HOLD)
      // it fades in as it grows (hidden until then, preloader included)
      .from(logo, { autoAlpha: 0, duration: 0.3, ease: 'none' }, '<')
      .from(rail.children, { x: 40, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, HOLD + GROW * 0.68) // as the logo settles
      // the 3D view shifts over to the main viewport (screen less the rail) as the rail comes in (hero-scene.js)
      .call(() => { window.__vsRailIn = true; document.dispatchEvent(new CustomEvent('vs:rail-in', { detail: { duration: 0.9 } })); }, null, HOLD + GROW * 0.68)
      .fromTo(railArw, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, '>-0.2');
    const featIn = document.querySelectorAll('[data-feat-in]');
    if (featIn.length) entrance.from(featIn, { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.12 }, '>-0.25');
    if (hasPreloader) {
      // if the menu is open when the preloader finishes, the hero waits until it has closed
      let started = false;
      const play = () => {
        if (started) return; started = true;
        if (rail.classList.contains('open')) entrancePending = entrance; else entrance.play();
      };
      if (window.__vsContentIn) play(); else document.addEventListener('vs:content-in', play, { once: true });
      setTimeout(play, 10000); // safety net if the scene never reports
    }
  });

  // Panel reveal (stepped, from the right): the panel is cut into its 9 rows — logo, the 4 page links, the gap, services,
  // clock / languages, quote CTA — each a band of a clip-path polygon whose left edge slides in from the right edge.
  // The rows start one after another from the top, so mid-way the panel is a staircase; each row's content slides in
  // a little behind its band (parallax).
  const rowBands = () => { // [top, bottom, final left] of each row, in panel px (the last two rows end stepped in)
    const top = pn.getBoundingClientRect().top, W = pn.offsetWidth, H = pn.offsetHeight, c = cta.offsetHeight;
    const y = (el, edge) => el.getBoundingClientRect()[edge] - top;
    const head = pn.querySelector('.pn-head'), lis = [...pn.querySelectorAll('.pn-body > ul > li')];
    const svc = pn.querySelector('.pn-services'), foot = pn.querySelector('.pn-foot');
    const cuts = [0, y(head, 'bottom'), ...lis.map((li) => y(li, 'bottom')), y(svc, 'top'), y(foot, 'top'), H - c, H];
    // the CTA sits 100 in, the clock row above it one step (the rail width, 60) in (hero-ui.css .pn-main clip)
    const inset = W - cta.offsetWidth, step = pn.querySelector('.pn-side').offsetWidth, n = cuts.length - 1;
    return { W, bands: cuts.slice(0, -1).map((t, i) => [t, cuts[i + 1], i === n - 1 ? inset : i === n - 2 ? step : 0]) };
  };
  // p[i]: 0 = row i hidden at the right edge, 1 = in place
  const stairs = ({ W, bands }, p) => {
    const pts = [`${W}px 0px`, `${W}px ${bands[bands.length - 1][1]}px`];
    for (let i = bands.length - 1; i >= 0; i--) {
      const [t, b, x0] = bands[i], x = x0 + (W - x0) * (1 - p[i]);
      pts.push(`${x}px ${b}px`, `${x}px ${t}px`);
    }
    return `polygon(${pts.join(',')})`;
  };
  const ROW_IN = 0.5, ROW_GAP = 0.04; // per row (s), and between rows: the whole panel is in within ~0.9s
  const OUT_IN = 0.4, OUT_GAP = 0.03; // the same when closing (bottom row first)
  const MENU_PUSH = 0.55; // the page slides left this share of the panel's width while the menu is open (333 at 1920)
  // each row's content (rows in the same order as the bands; the gap row has none)
  const rowItems = () => {
    const lis = [...pn.querySelectorAll('.pn-body > ul > li')];
    return [[pn.querySelector('.pn-head'), closeBtn], ...lis.map((li, i) => (i ? [li] : [li, pn.querySelector('.pn-closetxt')])), [], [pn.querySelector('.pn-services')],
      [pn.querySelector('.pn-foot')], [cta.querySelector('[data-pn-item]')]].map((r) => r.filter(Boolean));
  };
  let tl, rowP = null; // rowP: each row's reveal (0 closed → 1 open), shared by open / close
  const smoother = getSmoother();
  const lockPage = (on) => {
    if (smoother) holdScroll('menu', on);
  };

  const isOpen = () => rail.classList.contains('open');

  function open() {
    tl?.kill();
    const still = prefersReducedMotion();
    gsap.set(pn, { visibility: 'visible' });
    if (still) {
      rowP = null;
      tl = gsap.timeline().fromTo([overlay, pn], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 });
      closeBtn?.focus({ preventScroll: true });
      return;
    }
    // from where the rows are now (a close cut short leaves them part way), else from closed
    const geo = rowBands(), p = rowP && rowP.length === geo.bands.length ? rowP : geo.bands.map(() => 0);
    rowP = p;
    const draw = () => { pn.style.clipPath = stairs(geo, p); };
    draw();
    // the staircase is drawn once per frame from the timeline (the row tweens overlap)
    tl = gsap.timeline({ onUpdate: draw, onComplete: () => gsap.set(pn, { clearProps: 'clipPath' }) }) // follows resizes once open
      .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0);
    // the rail's ↗ erases (forward), the panel's draws itself once its band is in
    tl.to(railArw, { strokeDashoffset: -1, duration: 0.3, stagger: 0.06, ease: 'power2.in' }, 0)
      .fromTo(pnArw, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, 0.45);
    rowItems().forEach((row, i) => {
      const at = i * ROW_GAP;
      // the band: quick start, soft landing
      tl.to(p, { [i]: 1, duration: ROW_IN, ease: 'power3.out' }, at);
      // its content: from further right and a touch slower, so it settles just after the band (parallax)
      if (row.length) tl.fromTo(row, { x: () => 0.25 * geo.W }, { x: 0, duration: ROW_IN + 0.15, ease: 'power3.out' }, at);
    });
    closeBtn?.focus({ preventScroll: true });
  }

  // after a finished open the rows are all at 1, after a finished close all at 0 (open() / close() keep it)
  // closing: the same staircase back to the right, bottom row first, quicker; then the overlay fades
  function close() {
    tl?.kill();
    const still = prefersReducedMotion();
    const done = () => {
      gsap.set(pn, { visibility: 'hidden', clearProps: 'clipPath' }); gsap.set(rowItems().flat(), { clearProps: 'transform' }); heroBack();
      // the rail's ↗ draws itself again
      if (!still) gsap.fromTo(railArw, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' });
    };
    if (still) { rowP = null; tl = gsap.timeline({ onComplete: done }).to([overlay], { autoAlpha: 0, duration: 0.01 }); return; }
    // from where the rows are now (an open cut short leaves them part way), else from fully open
    const geo = rowBands(), p = rowP && rowP.length === geo.bands.length ? rowP : geo.bands.map(() => 1), n = p.length;
    rowP = p;
    const draw = () => { pn.style.clipPath = stairs(geo, p); };
    tl = gsap.timeline({ onUpdate: draw, onComplete: done });
    tl.to(pnArw, { strokeDashoffset: -1, duration: 0.25, stagger: 0.05, ease: 'power2.in' }, 0); // the panel's ↗ erases first
    rowItems().forEach((row, i) => {
      const at = (n - 1 - i) * OUT_GAP;
      tl.to(p, { [i]: 0, duration: OUT_IN, ease: 'power3.in' }, at);
      if (row.length) tl.to(row, { x: () => 0.2 * geo.W, duration: OUT_IN, ease: 'power3.in' }, at);
    });
    tl.to(overlay, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, 0.25);
  }

  // hero content (featured projects, the full-size logo) steps back while the menu is open and only comes
  // back once the menu has fully closed: logo first, then the featured pieces from left to right.
  // Uses filter + the --hero-y offset so it never fights the entrance / scroll tweens (opacity, transform).
  const heroItems = () => [...document.querySelectorAll('[data-feat-in]')];
  const fpEl = document.getElementById('fp'), sdEl = document.getElementById('sdown');
  function heroBack() {
    if (isOpen()) return;
    const body = document.body;
    if (entrancePending) { // the preloader finished while the menu was open: play the normal entrance now
      body.classList.remove('menu-open', 'menu-hide-logo');
      entrancePending.play(); entrancePending = null; return;
    }
    const targets = [body.classList.contains('menu-hide-logo') && logo, ...heroItems()].filter(Boolean);
    if (prefersReducedMotion()) { body.classList.remove('menu-open', 'menu-hide-logo'); return; }
    // each piece is revealed bottom-up through a mask while it rises, one after another
    gsap.set(targets, { clipPath: 'inset(0% 0% 100% 0%)', '--hero-y': '32px', transition: 'none' });
    body.classList.remove('menu-open', 'menu-hide-logo');
    gsap.set([...new Set(targets.map((t) => t.closest('.fp, .sdown') || t))], { transition: 'none' }); // containers: no CSS fade
    gsap.to(targets, {
      clipPath: 'inset(0% 0% 0% 0%)', '--hero-y': '0px', duration: 0.9, ease: 'power3.out', stagger: 0.14, delay: 0.1,
      onComplete: () => gsap.set([...targets, fpEl, sdEl].filter(Boolean), { clearProps: 'clipPath,transition' }),
    });
  }

  // menu footer clock (MenuPanel.astro): Ho Chi Minh City time, ticking only while the menu is open
  const timeEl = document.getElementById('pn-time');
  const fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  let clock = 0;
  const tick = () => { if (timeEl) { const d = new Date(); timeEl.textContent = fmtTime.format(d); timeEl.dateTime = d.toISOString(); } };
  const runClock = (on) => {
    clearInterval(clock); clock = 0;
    if (on && timeEl) { tick(); clock = setInterval(tick, 1000); }
  };
  tick();

  const setOpen = (o) => {
    if (o === isOpen()) return;
    rail.classList.toggle('open', o);
    runClock(o);
    if (o) {
      const targets = [logo, ...heroItems()].filter(Boolean);
      gsap.killTweensOf(targets, 'clipPath,--hero-y');
      gsap.set(targets, { clearProps: 'clipPath,transition', '--hero-y': '0px' });
      const hero = [fpEl, sdEl].filter(Boolean); // none on pages without the hero (404): skip, no GSAP warning
      if (hero.length) gsap.set(hero, { clearProps: 'transition' });
      document.body.classList.add('menu-open'); // hides the featured projects (hero-ui.css)
      // the logo always steps back while the menu is open (the panel carries its own logo)
      document.body.classList.toggle('menu-hide-logo', !!logo);
    } // on close the classes come off in heroBack(), after the panel has gone
    btn.setAttribute('aria-expanded', String(o));
    pn.setAttribute('aria-hidden', String(!o));
    lockPage(o);
    // push the 3D scene and the whole page (every section) left while the menu is open, ease them back on close.
    // It stays behind the panel, so the strip it uncovers on the right is always under a band (no bare background):
    // it travels MENU_PUSH of the panel's width, less than any band covers. Both ways it eases in and out of motion
    // (no jolt at either end): opening, a soft start (power2.inOut) a beat after the panel, so the bands (quick
    // start) keep ahead of it; closing, it sets off at once and glides home (power3.out), back in place by the time
    // the bottom band has gone.
    const shifted = [scene, document.getElementById('smooth-wrapper')].filter(Boolean);
    if (shifted.length) {
      const still = prefersReducedMotion();
      gsap.to(shifted, {
        x: o ? -MENU_PUSH * pn.offsetWidth : 0,
        duration: still ? 0.01 : o ? 0.9 : 0.6,
        delay: still || !o ? 0 : 0.15,
        ease: o ? 'power2.inOut' : 'power3.out', overwrite: 'auto',
      });
    }
    if (o) open(); else { close(); btn.focus({ preventScroll: true }); }
  };

  btn.addEventListener('click', () => setOpen(true));
  rail.querySelector('[data-open-menu]')?.addEventListener('click', () => setOpen(true)); // the MENU label opens it too
  closeBtn?.addEventListener('click', () => setOpen(false));
  pn.querySelector('.pn-closetxt')?.addEventListener('click', () => setOpen(false));
  overlay?.addEventListener('click', () => setOpen(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) setOpen(false); });
}

// page background follows the section under the middle of the screen (data-bg="surface|canvas"), so overscroll and
// sub-pixel seams between sections show the colour of the section around them; the hero keeps --scene-sky.
// The colour is set once per boundary crossed (onToggle), never per frame; inline style, so no selector re-match.
{
  // a pinned section is measured by its pin-spacer (it holds the pin's scroll length); offsetTop, not the box on screen,
  // so the smooth-scroll transform and the pin's own fixed position don't count. Evaluated at refresh (after the pins:
  // refreshPriority -1), when the spacers have their size.
  const box = (sec) => (sec.parentElement?.classList.contains('pin-spacer') ? sec.parentElement : sec);
  const top = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
  const bgs = [...document.querySelectorAll('[data-bg]')].map((sec) => ScrollTrigger.create({
    start: () => top(box(sec)) - innerHeight / 2,
    end: () => top(box(sec)) + box(sec).offsetHeight - innerHeight / 2,
    refreshPriority: -1,
    onToggle: () => syncBg(),
  }));
  const secs = [...document.querySelectorAll('[data-bg]')];
  const keys = secs.map((sec) => sec.dataset.bg);
  // a section that starts under the one before it (section 4 under the end of section 3: data-bg-under) only wins
  // when no section on top of it is active
  const under = secs.map((sec) => sec.hasAttribute('data-bg-under'));
  let current = null;
  const syncBg = () => {
    let i = bgs.findLastIndex((s, j) => s.isActive && !under[j]); // overlapping sections: the later one sits on top
    if (i < 0) i = bgs.findLastIndex((s) => s.isActive);
    const v = i < 0 ? '' : keys[i];
    if (v === current) return;
    current = v;
    document.body.style.backgroundColor = v ? `var(--color-bg-${v})` : '';
  };
}

// logo colour: primary (blue) while a light section sits under it, white on the dark hero / dark sections.
// Light sections carry data-theme="light"; the switch happens as soon as the section top passes the logo's middle.
if (logo) {
  // light sections can overlap (section 3 starts under the end of section 2): the logo is primary while any is active
  const lights = [];
  // sections whose light area is not their box (section 4's white sheet closing in) say so with a 'vs:light' event:
  // detail { key, on }
  const manual = new Set();
  const syncLogo = () => logo.classList.toggle('logo--primary', manual.size > 0 || lights.some((st) => st.isActive));
  document.addEventListener('vs:light', (e) => { e.detail.on ? manual.add(e.detail.key) : manual.delete(e.detail.key); syncLogo(); });
  document.querySelectorAll('[data-theme="light"]').forEach((sec) => {
    lights.push(ScrollTrigger.create({
      trigger: sec,
      // the outer step columns move with the section top, so the logo is on light as soon as that top passes its middle
      // (logo is shrunk by then: inset 24 + half of 48)
      // a section whose top band runs ahead of it (section 2's lead columns) sets data-theme-start (px, or vh with
      // the unit) to switch earlier
      start: () => {
        const v = sec.dataset.themeStart || '';
        return `top top+=${(v.endsWith('vh') ? parseFloat(v) / 100 * innerHeight : Number(v)) || 48}`;
      },
      invalidateOnRefresh: true,
      end: 'bottom top+=48',
      refreshPriority: -1, // measured after the pins inside the sections (section 3), so their spacing counts
      onToggle: syncLogo,
    }));
  });
}

// logo: 50vw on the hero, shrinks to 48px tall over the first SHRINK px of scroll; past that (home: past the hero) it slides up out of view
// while scrolling down and comes back as soon as the visitor scrolls up (or returns above SHRINK)
if (logo) {
  const SHRINK = 800;
  gsap.to(logo, {
    scale: () => Math.min(1, LOGO_H() / logo.offsetHeight), ease: 'none',
    scrollTrigger: { start: 0, end: SHRINK, scrub: true, invalidateOnRefresh: true }, // locked to the scroll position, no lag
  });
  // on the inner art (the outer box carries the shrink and the menu / entrance offsets)
  const art = logo.firstElementChild;
  let shown = true;
  const showLogo = (v) => {
    if (v === shown) return;
    shown = v;
    document.dispatchEvent(new CustomEvent('vs:logo', { detail: { shown: v } })); // section 2's heading makes room for it
    if (prefersReducedMotion()) { gsap.set(art, { autoAlpha: v ? 1 : 0 }); return; }
    gsap.to(art, { yPercent: v ? 0 : -130, autoAlpha: v ? 1 : 0, duration: v ? 0.6 : 0.45, ease: v ? 'power3.out' : 'power2.in', overwrite: 'auto' });
  };
  // home: the (shrunk) logo stays through the whole 3D hero; hiding on scroll down starts as the transition to
  // section 2 begins: when its stepped edge starts coming up (home.js, the centre column leads by up to 0.55 screen), so
  // the logo is gone before section 2 reaches it. Other pages: right after the shrink.
  const s2 = document.querySelector('.s2');
  const gate = s2 && ScrollTrigger.create({ trigger: s2, start: () => `top bottom+=${0.55 * innerHeight}`, end: 'max', invalidateOnRefresh: true });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => showLogo(self.scroll() < (gate ? gate.start : SHRINK) || self.direction < 0),
  });
}

// fonts change text metrics: re-measure once they are in
document.fonts?.ready.then(refreshSoon);

// layout grid overlay (BaseLayout .grid-overlay): Shift+G toggles it, ?grid in the URL shows it on load
{
  const root = document.documentElement;
  if (new URLSearchParams(location.search).has('grid')) root.classList.add('show-grid');
  addEventListener('keydown', (e) => {
    if (e.key === 'G' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input, textarea, [contenteditable]')) root.classList.toggle('show-grid');
  });
}
