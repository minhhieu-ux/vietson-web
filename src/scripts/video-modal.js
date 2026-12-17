// Video popup (VideoModal.astro): a click on any [data-video] button opens it with that clip (poster: data-poster),
// playing with controls. Closes on the X, Escape or a click on the backdrop; meanwhile the smooth scroll is held
// (holdScroll), Tab stays inside, and on close the clip is unloaded and the focus returns to the button.
import { gsap, holdScroll, prefersReducedMotion } from './gsap-setup.js';
import { viewCursor, setViewCursorText, muteViewCursor, hideViewCursor } from './view-cursor.js';

export function initVideoModal() {
  const vm = document.getElementById('vm');
  if (!vm) return;
  const video = vm.querySelector('.vm-video');
  const box = vm.querySelector('.vm-box');
  const scrim = vm.querySelector('.vm-scrim');
  const closeBtn = vm.querySelector('.vm-close');
  const reduce = prefersReducedMotion();
  let opener = null, isOpen = false, overClip = false, byKey = false;

  // over the clip: the frosted "Phát" / "Dừng" label (view-cursor.js), following the clip's state
  const word = () => (video.paused ? vm.dataset.play : vm.dataset.pause);
  viewCursor(video, 'fp-cursor--vm', word); // the clip itself: not the X, which sits in its box
  viewCursor(scrim, 'fp-cursor--vm', () => vm.dataset.close); // round it, the backdrop closes: "Đóng" (user)
  video.addEventListener('pointerenter', () => { overClip = true; });
  video.addEventListener('pointerleave', () => { overClip = false; });
  // the browser's own controls (play, time, volume, fullscreen) sit in a band at the clip's bottom: the label hides
  // there so it doesn't cover them
  const CONTROLS = 72;
  video.addEventListener('pointermove', (e) => { muteViewCursor(video.getBoundingClientRect().bottom - e.clientY < CONTROLS); });
  ['play', 'pause'].forEach((ev) => video.addEventListener(ev, () => { if (overClip) setViewCursorText(word()); }));

  const open = (btn, key) => {
    if (isOpen) return;
    isOpen = true; opener = btn; byKey = key;
    video.poster = btn.dataset.poster || '';
    video.src = btn.dataset.video;
    video.volume = 0.6; // default level: 60%
    vm.hidden = false;
    holdScroll('video', true);
    gsap.killTweensOf([scrim, box, closeBtn]);
    if (!reduce) {
      gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
      // the clip (with its X) slides up from below the screen into place
      gsap.fromTo(box, { y: () => (innerHeight + box.offsetHeight) / 2 }, { y: 0, duration: 1.2, ease: 'power3.out', delay: 0.05 });
    }
    video.play().catch(() => {}); // a click opened it, so autoplay with sound is allowed; if not, the controls are there
    // focus inside the dialog: the X for the keyboard; for the mouse the dialog itself (no ring on the X)
    (byKey ? closeBtn : vm).focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    video.pause();
    const done = () => {
      vm.hidden = true;
      video.removeAttribute('src'); video.load(); // stop the download
      gsap.set([scrim, box, closeBtn], { clearProps: 'all' });
      overClip = false;
    };
    holdScroll('video', false);
    hideViewCursor(); // the label would stay (no pointerleave on a hidden box)
    // focus back on the play button only for the keyboard: ScrollSmoother scrolls a focused element into view by its
    // layout place, which inside section 3's pin is far from where it shows (the page would jump)
    if (byKey) opener?.focus({ preventScroll: true });
    if (reduce) { done(); return; }
    gsap.killTweensOf([scrim, box, closeBtn]);
    // closing: the clip slides down out of the screen, then the backdrop fades
    gsap.to(box, { y: (innerHeight + box.offsetHeight) / 2, duration: 0.8, ease: 'power3.in' });
    gsap.to(scrim, { opacity: 0, duration: 0.55, ease: 'power2.inOut', delay: 0.4, onComplete: done });
  };

  // ScrollSmoother scrolls to whatever gets focus (focusin), the popup's X too, outside the content: it would jump the
  // page; the popup keeps its focus events to itself
  vm.addEventListener('focusin', (e) => e.stopPropagation());
  // a mouse press doesn't focus the play button (same ScrollSmoother jump as above); the click still opens
  document.addEventListener('mousedown', (e) => { if (e.target.closest('[data-video]')) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-video]');
    if (btn) { e.preventDefault(); open(btn, e.detail === 0); return; }
    if (isOpen && e.target.closest('[data-vm-close]')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') { // two stops: the video (its controls) and the X
      e.preventDefault();
      (document.activeElement === closeBtn ? video : closeBtn).focus();
    }
  });
}
