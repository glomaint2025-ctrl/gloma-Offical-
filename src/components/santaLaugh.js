/*
  Santa's laugh, played once each time the sleigh flies past.

  Browsers only let a page play sound after the visitor has interacted with
  it (a click, tap or key press). The first interaction loads the clip and
  unlocks it (iOS needs a play() inside that interaction); from then on
  every sleigh pass laughs. Nothing is downloaded before that.
*/

const SRC = '/assets/santa-ho-ho-ho.mp3';
const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchend'];

export function createSantaLaugh() {
  let audio = null;
  let ready = false;

  function unlock() {
    UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock));
    try {
      audio = new Audio(SRC);
      audio.preload = 'auto';
      audio.volume = 0.7;
      audio.muted = true;
      const p = audio.play();
      const done = () => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
        ready = true;
      };
      if (p && p.then) p.then(done).catch(() => { audio.muted = false; ready = true; });
      else done();
    } catch (e) { /* no audio on this device */ }
  }
  UNLOCK_EVENTS.forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

  return {
    play() {
      if (!ready || !audio || document.hidden) return;
      try {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) { /* ignore */ }
    },
    dispose() {
      UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock));
      if (audio) audio.pause();
      audio = null;
    },
  };
}
