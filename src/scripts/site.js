// Site-wide chrome motion: menu open/close, entrance, logo shrink, rail hide on scroll.
// Markup: src/components/{Logo,Rail,MenuPanel}.astro. Styles: src/styles/hero-ui.css.
import { gsap, ScrollTrigger, getSmoother, prefersReducedMotion, refreshSoon } from './gsap-setup.js';
import { SCENE } from './scene/config.js';

getSmoother(); // must exist before the ScrollTriggers below

const rail = document.getElementById('rail');
const btn = document.getElementById('mbtn');
const pn = document.getElementById('pn');
const logo = document.querySelector('.logo');
const scene = document.getElementById('scene'); // only on pages with the 3D hero

if (rail && btn && pn) {
  const overlay = document.getElementById('menu-overlay');
  const closeBtn = document.getElementById('pn-close');
  const cta = pn.querySelector('.pn-cta');
  const items = pn.querySelectorAll('[data-pn-item]');
  // the open panel's quote block is exactly as tall as the quote block on the collapsed rail
  const railCtaEl = rail.querySelector('.cta');
  let ctaH = -1;
  const syncCta = () => { // only when it changes: a :root write restyles the whole page
    const h = railCtaEl?.offsetHeight ?? -1;
    if (h < 0 || h === ctaH) return;
    ctaH = h; document.documentElement.style.setProperty('--cta-h', `${h}px`);
  };
  syncCta(); addEventListener('resize', syncCta); document.fonts?.ready.then(syncCta);
  const hasPreloader = !!scene && !prefersReducedMotion();

  let entrancePending = null; // entrance held back while the menu is open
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
    const entrance = gsap.timeline({ paused: hasPreloader, delay: hasPreloader ? 0 : 0.2, defaults: { ease: 'power3.out' } })
      // 1 logo → 2 menu rail → 3 featured projects, piece by piece from left to right
      // logo grows from its smallest scrolled size (48px tall) to the hero size, pinned at its top-left corner
      // (animates the inner image so it never fights the scroll shrink on .logo)
      // (on the home page it waits HOLD seconds: until the crane is back at rest, then a little slower and softer)
      .from(art, { scale: () => Math.min(1, 48 / logo.offsetHeight), transformOrigin: '0 0', duration: GROW, ease: hasPreloader ? 'power1.inOut' : 'power3.inOut' }, HOLD)
      // it fades in as it grows (hidden until then, preloader included)
      .from(logo, { autoAlpha: 0, duration: 0.3, ease: 'none' }, '<')
      .from(rail.children, { x: 40, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, HOLD + GROW * 0.68); // as the logo settles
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

  // Panel shape for the reveal: full width on top, the CTA block (narrower) at the bottom.
  // Opening sweeps this shape in from the right edge, like likova.space.
  const shape = (open) => {
    const W = pn.offsetWidth, H = pn.offsetHeight, c = cta.offsetHeight, L = W - cta.offsetWidth;
    const x = (v) => (open ? v : W);
    return `polygon(${x(0)}px 0px, ${W}px 0px, ${W}px ${H}px, ${x(L)}px ${H}px, ${x(L)}px ${H - c}px, ${x(0)}px ${H - c}px)`;
  };

  let tl, scrollWasPaused = false;
  const smoother = getSmoother();
  const lockPage = (on) => {
    if (smoother) { if (on) { scrollWasPaused = smoother.paused(); smoother.paused(true); } else smoother.paused(scrollWasPaused); }
  };

  const isOpen = () => rail.classList.contains('open');

  function open() {
    tl?.kill();
    syncCta();
    const still = prefersReducedMotion();
    const d = still ? 0.01 : 1;
    tl = gsap.timeline({ defaults: { ease: 'power3.inOut', duration: d } })
      .set(pn, { visibility: 'visible' })
      .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1 }, 0)
      .fromTo(pn, { clipPath: () => shape(false) }, { clipPath: () => shape(true) }, 0)
      .fromTo(items, { autoAlpha: 0, x: still ? 0 : 24 }, { autoAlpha: 1, x: 0, ease: 'power3.out', duration: still ? 0.01 : 0.7, stagger: still ? 0 : 0.04 }, still ? 0 : 0.35)
      .add(() => gsap.set(pn, { clearProps: 'clipPath' })); // let it follow resizes once open
    closeBtn?.focus({ preventScroll: true });
  }

  // closing: the same sweep in reverse — content fades, the panel shape slides back to the right edge, overlay fades
  function close() {
    tl?.kill();
    const still = prefersReducedMotion();
    const d = still ? 0.01 : 1;
    tl = gsap.timeline({ defaults: { ease: 'power3.inOut', duration: d }, onComplete: () => { gsap.set(pn, { visibility: 'hidden' }); heroBack(); } })
      .to(items, { autoAlpha: 0, x: still ? 0 : 24, ease: 'power2.in', duration: still ? 0.01 : 0.4, stagger: { each: still ? 0 : 0.03, from: 'end' } }, 0)
      .fromTo(pn, { clipPath: () => shape(true) }, { clipPath: () => shape(false) }, still ? 0 : 0.2)
      .to(overlay, { autoAlpha: 0 }, still ? 0 : 0.3);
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
      gsap.set([fpEl, sdEl].filter(Boolean), { clearProps: 'transition' });
      document.body.classList.add('menu-open'); // hides the featured projects (hero-ui.css)
      // the logo always steps back while the menu is open (the panel carries its own logo)
      document.body.classList.toggle('menu-hide-logo', !!logo);
    } // on close the classes come off in heroBack(), after the panel has gone
    btn.setAttribute('aria-expanded', String(o));
    pn.setAttribute('aria-hidden', String(!o));
    lockPage(o);
    // push the 3D scene and the whole page (every section) left while the menu is open, ease them back on close
    // runs in step with the panel sweep (same 1s ease; on close it starts with the sweep, after the content fades)
    const shifted = [scene, document.getElementById('smooth-wrapper')].filter(Boolean);
    if (shifted.length) {
      const still = prefersReducedMotion();
      gsap.to(shifted, {
        x: o ? -0.8 * (Math.min(pn.offsetWidth * 0.6, innerWidth * 0.25) + innerWidth * 0.1) : 0,
        duration: still ? 0.01 : 1, delay: o || still ? 0 : 0.2, ease: 'power3.inOut', overwrite: 'auto',
      });
    }
    if (o) { open(); showRail(true); } else { close(); btn.focus({ preventScroll: true }); }
  };

  // Scroll state (323:7413): the white nav slides up out of view and the CTA rises under the menu button;
  // scrolling back up restores the default rail.
  const rnav = rail.querySelector('.rnav');
  const railCta = rail.querySelector('.cta');
  let railShown = true;
  function showRail(v) {
    if (v === railShown) return;
    railShown = v;
    // the white nav slides up under the menu button and the CTA rides up with it; scrolling up slides both back down
    gsap.to([rnav, railCta], { y: () => (v ? 0 : -rnav.offsetHeight), duration: 0.7, ease: 'power3.inOut', overwrite: 'auto' });
    rail.classList.toggle('is-compact', !v); // Scroll state: the CTA arrow grows 24 → 32
  }
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      if (isOpen()) return;
      if (self.scroll() < 60) showRail(true); else showRail(self.direction < 0);
    },
  });

  btn.addEventListener('click', () => setOpen(true));
  rail.querySelector('[data-open-menu]')?.addEventListener('click', () => setOpen(true)); // the MENU label opens it too
  closeBtn?.addEventListener('click', () => setOpen(false));
  overlay?.addEventListener('click', () => setOpen(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) setOpen(false); });
}

// logo colour: primary (blue) while a light section sits under it, white on the dark hero / dark sections.
// Light sections carry data-theme="light"; the switch happens as soon as the section top passes the logo's middle.
if (logo) {
  // light sections can overlap (section 3 starts under the end of section 2): the logo is primary while any is active
  const lights = [];
  const syncLogo = () => logo.classList.toggle('logo--primary', lights.some((st) => st.isActive));
  document.querySelectorAll('[data-theme="light"]').forEach((sec) => {
    lights.push(ScrollTrigger.create({
      trigger: sec,
      // the outer step columns move with the section top, so the logo is on light as soon as that top passes its middle
      // (logo is shrunk by then: inset 24 + half of 48)
      // a section whose top band runs ahead of it (section 2's lead columns) sets data-theme-start to switch earlier
      start: () => `top top+=${Number(sec.dataset.themeStart) || 48}`,
      end: 'bottom top+=48',
      refreshPriority: -1, // measured after the pins inside the sections (section 3), so their spacing counts
      onToggle: syncLogo,
    }));
  });
}

// logo: 50vw on the hero, shrinks to 48px tall over the first 800px of scroll
if (logo) {
  gsap.to(logo, {
    scale: () => Math.min(1, 48 / logo.offsetHeight), ease: 'none',
    scrollTrigger: { start: 0, end: 800, scrub: true, invalidateOnRefresh: true }, // locked to the scroll position, no lag
  });
}

// fonts change text metrics: re-measure once they are in
document.fonts?.ready.then(refreshSoon);
