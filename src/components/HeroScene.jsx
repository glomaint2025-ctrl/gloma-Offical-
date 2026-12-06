import { useEffect, useRef, useState } from 'react';

// Spline 3D hero scene. Three things keep it from fighting the page for frames:
//  1. The viewer script loads only here (not in index.html for every route), pinned
//     to a fixed version so the CDN can't change it under us.
//  2. Spline's render loop keeps running even when the canvas is off-screen, so we
//     stop it once the hero is scrolled mostly out of view and resume on return.
//     The same applies while the browser tab is hidden.
//  3. Visitors who prefer reduced motion get no WebGL scene at all.
//  4. On phones the viewer is `unloadable`: once the hero leaves the viewport the
//     scene and its WebGL memory are released, and it reloads (from cache) on the
//     way back up. Holding it while the rest of the page loads pushed low-memory
//     iPhones (e.g. iPhone X) over Safari's limit, crashing the tab to a white screen.
const SPLINE_VIEWER_SRC = 'https://unpkg.com/@splinetool/viewer@2.0.203/build/spline-viewer.js';
const SCENE_URL = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode';

let viewerScriptPromise;
function loadViewerScript() {
  if (customElements.get('spline-viewer')) return Promise.resolve();
  if (!viewerScriptPromise) {
    viewerScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = SPLINE_VIEWER_SRC;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  return viewerScriptPromise;
}

export default function HeroScene() {
  const stageRef = useRef(null);
  const viewerRef = useRef(null);
  const [enabled] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [lowMemory] = useState(() => window.matchMedia('(hover: none) and (pointer: coarse)').matches);

  useEffect(() => {
    if (!enabled) return;
    loadViewerScript().catch(() => {});
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const stage = stageRef.current;
    const viewer = viewerRef.current;
    if (!stage || !viewer) return;

    let onScreen = true;
    let running = true;

    // `_spline` is the viewer's runtime Application; play()/stop() control its
    // requestAnimationFrame loop. Guarded because it only exists after load.
    const sync = () => {
      const app = viewer._spline;
      if (!app) return;
      const shouldRun = onScreen && !document.hidden;
      if (shouldRun === running) return;
      running = shouldRun;
      try {
        if (shouldRun) app.play?.();
        else app.stop?.();
      } catch { /* runtime API not available — leave it running */ }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.intersectionRatio > 0.2;
        sync();
      },
      { threshold: [0, 0.2, 0.5] }
    );
    io.observe(stage);

    const onLoad = () => { running = true; sync(); };
    viewer.addEventListener('load-complete', onLoad);
    document.addEventListener('visibilitychange', sync);

    return () => {
      io.disconnect();
      viewer.removeEventListener('load-complete', onLoad);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [enabled]);

  return (
    <div className="hero-spline" ref={stageRef}>
      {enabled ? (
        <>
          <spline-viewer ref={viewerRef} hint="none" loading="eager" url={SCENE_URL} {...(lowMemory ? { unloadable: '' } : {})}></spline-viewer>
          <div className="spline-fallback"><span className="loader" /></div>
        </>
      ) : null}
    </div>
  );
}
