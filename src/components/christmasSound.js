/*
  Sound for the Christmas sleigh: jingling sleigh bells that pan across the
  speakers as the sleigh crosses the screen, and Santa's "Ho ho ho!".

  Browsers only allow a page to make sound after the visitor has interacted
  with it (a click, tap or key press), so nothing plays until then. The
  first interaction unlocks audio; every sleigh pass after that has sound.

  The bells are synthesised with the Web Audio API, so there is no file to
  load. For the voice, a recording at /assets/santa-ho-ho-ho.mp3 is used if
  the site has one; otherwise the browser's speech voice says it, pitched
  low.
*/

const VOICE_FILE = '/assets/santa-ho-ho-ho.mp3';
const BELL_VOLUME = 0.14;

export function createChristmasSound() {
  let ac = null;
  let master = null, panner = null;
  let unlocked = false;
  let voiceBuffer = null, voiceChecked = false;
  let bellTimer = 0, passEnd = 0;
  let disposed = false;

  const unlockEvents = ['pointerdown', 'keydown', 'touchend'];

  function unlock() {
    if (disposed) return;
    try {
      if (!ac) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        ac = new Ctx();
        panner = ac.createStereoPanner ? ac.createStereoPanner() : null;
        master = ac.createGain();
        master.gain.value = 0;
        if (panner) { master.connect(panner); panner.connect(ac.destination); }
        else master.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
      unlocked = true;
      loadVoice();
    } catch (e) { /* no audio on this device */ }
  }
  unlockEvents.forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

  // Use a recorded "Ho ho ho" if the site ships one. Single-page hosting
  // answers missing files with the HTML page, so check the content type.
  async function loadVoice() {
    if (voiceChecked || !ac) return;
    voiceChecked = true;
    try {
      const res = await fetch(VOICE_FILE);
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.startsWith('audio')) return;
      voiceBuffer = await ac.decodeAudioData(await res.arrayBuffer());
    } catch (e) { /* fall back to the speech voice */ }
  }

  /* ---------- bells ---------- */

  // One bell strike: a few inharmonic partials with a fast metallic decay,
  // plus a short burst of filtered noise for the shimmer.
  function strike(when, gain) {
    const base = 2300 + Math.random() * 1600;
    const partials = [1, 1.52, 2.11, 2.73];
    const out = ac.createGain();
    out.gain.value = gain;
    out.connect(master);
    partials.forEach((ratio, i) => {
      const o = ac.createOscillator();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.value = base * ratio;
      const g = ac.createGain();
      const peak = 0.5 / (i + 1);
      const decay = 0.12 + Math.random() * 0.22;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(peak, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
      o.connect(g); g.connect(out);
      o.start(when); o.stop(when + decay + 0.05);
    });
    const len = Math.floor(ac.sampleRate * 0.06);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const n = ac.createBufferSource();
    n.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 7000; bp.Q.value = 2;
    const ng = ac.createGain();
    ng.gain.value = 0.25;
    n.connect(bp); bp.connect(ng); ng.connect(out);
    n.start(when);
  }

  // A "shake": a cluster of bells hit almost together, like a strap of
  // sleigh bells bouncing. Shakes repeat on a trotting rhythm.
  function scheduleBells() {
    if (!ac || disposed) return;
    const now = ac.currentTime;
    if (now > passEnd) return;
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) strike(now + i * (0.012 + Math.random() * 0.02), 0.5 + Math.random() * 0.5);
    bellTimer = setTimeout(scheduleBells, 200 + Math.random() * 90);
  }

  /* ---------- public ---------- */

  // The sleigh starts crossing: bells fade in, jingle, and fade out.
  function startPass(seconds) {
    if (!unlocked || !ac || document.hidden) return;
    const now = ac.currentTime;
    passEnd = now + seconds;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(BELL_VOLUME, now + Math.min(2, seconds * 0.2));
    master.gain.setValueAtTime(BELL_VOLUME, passEnd - Math.min(2.5, seconds * 0.25));
    master.gain.linearRampToValueAtTime(0, passEnd);
    clearTimeout(bellTimer);
    scheduleBells();
  }

  // -1 = left speaker, 1 = right, following the sleigh across the screen.
  function setPan(v) {
    if (panner && ac) panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, v)), ac.currentTime, 0.1);
  }

  function hoHoHo() {
    if (!unlocked || !ac || document.hidden) return;
    if (voiceBuffer) {
      const src = ac.createBufferSource();
      src.buffer = voiceBuffer;
      const g = ac.createGain();
      g.gain.value = 0.9;
      src.connect(g); g.connect(panner || ac.destination);
      src.start();
      return;
    }
    if (!('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance('Ho! Ho! Ho! Merry Christmas!');
      const voices = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
      const male = voices.find((v) => /male|david|daniel|george|fred|alex|guy|james|uk english male/i.test(v.name) && !/female/i.test(v.name));
      if (male || voices[0]) u.voice = male || voices[0];
      u.lang = (u.voice && u.voice.lang) || 'en-GB';
      u.pitch = 0.3;
      u.rate = 0.8;
      u.volume = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech not available */ }
  }

  function dispose() {
    disposed = true;
    clearTimeout(bellTimer);
    unlockEvents.forEach((ev) => window.removeEventListener(ev, unlock));
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (ac) ac.close().catch(() => {});
  }

  return { startPass, setPan, hoHoHo, dispose };
}
