/*
  Santa's sound, played each time the sleigh flies past: the laugh and the
  sleigh bells from the recording, started when Santa comes on screen and
  faded out when he leaves.

  Browsers only let a page play sound after the visitor has interacted with
  it (a click, tap or key press). The first interaction loads the clip and
  unlocks it (iOS needs a play() inside that interaction); from then on
  every sleigh pass laughs. Nothing is downloaded before that. onReady is
  called once the sound is unlocked, so the caller can play it at once if
  Santa is already on screen.
*/

const SRC = '/assets/santa-ho-ho-ho.mp3';
const VOLUME = 0.7;
const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchend'];

export function createSantaLaugh({ onReady } = {}) {
  let audio = null;
  let ready = false;

  function unlock() {
    // A swipe to scroll fires touchend but doesn't count as a tap for sound:
    // keep waiting for a real one.
    const ua = navigator.userActivation;
    if (ua && !ua.isActive) return;
    UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock));
    try {
      audio = new Audio(SRC);
      audio.preload = 'auto';
      audio.volume = VOLUME;
      audio.muted = true;
      const p = audio.play();
      const done = () => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
        ready = true;
        if (onReady) onReady();
      };
      if (p && p.then) p.then(done).catch(() => { audio.muted = false; ready = true; if (onReady) onReady(); });
      else done();
    } catch (e) { /* no audio on this device */ }
  }
  UNLOCK_EVENTS.forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

  let fadeTimer = 0;

  return {
    play() {
      if (!ready || !audio || document.hidden) return;
      try {
        clearInterval(fadeTimer);
        audio.volume = VOLUME;
        audio.currentTime = 0;
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) { /* ignore */ }
    },
    // Fade out over about half a second, then stop. (iOS ignores volume, so
    // there it simply stops.)
    stop() {
      if (!audio || audio.paused) return;
      clearInterval(fadeTimer);
      let v = audio.volume;
      fadeTimer = setInterval(() => {
        v -= VOLUME / 10;
        if (v <= 0 || !audio) {
          clearInterval(fadeTimer);
          if (audio) { audio.pause(); audio.volume = VOLUME; }
          return;
        }
        audio.volume = v;
      }, 50);
    },
    dispose() {
      clearInterval(fadeTimer);
      UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock));
      if (audio) audio.pause();
      audio = null;
    },
  };
}
