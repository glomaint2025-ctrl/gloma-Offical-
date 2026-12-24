import { useEffect, useRef } from 'react';
import { useSeason } from '../SeasonContext.jsx';

/*
  Seasonal overlay: one fixed, click-through canvas drawn on top of the whole
  site. It changes no layout or styles; it only paints over the page.

  Christmas styles (preview any of them with ?season=christmas&fx=<style>):
    snow     soft snowfall with a few crystal flakes
    sparkle  gold and white glitter drifting down, twinkling
    lights   a string of twinkling lights under the header, plus light snow
    sleigh   light snow, and a sleigh with a gold trail crosses now and then
*/

const CHRISTMAS_STYLES = ['snow', 'sparkle', 'lights', 'sleigh'];
const DEFAULT_CHRISTMAS_STYLE = 'sleigh';

function pickStyle() {
  const forced = new URLSearchParams(window.location.search).get('fx');
  return CHRISTMAS_STYLES.includes(forced) ? forced : DEFAULT_CHRISTMAS_STYLE;
}

export default function SeasonalFx() {
  const season = useSeason();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (season !== 'christmas') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    return startChristmas(canvas, pickStyle());
  }, [season]);

  if (season !== 'christmas') return null;
  return (
    <canvas
      ref={canvasRef}
      className="seasonal-fx-canvas"
      aria-hidden="true"
      /* above the sticky header (999) so the lights can hang from it, below
         the loader and the WhatsApp button (9999) */
      style={{ zIndex: 1000, width: '100vw', height: '100vh' }}
    />
  );
}

/* ------------------------------------------------------------------------ */

function startChristmas(canvas, style) {
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Cap the pixel ratio: a full-screen canvas at 3x is what crashes low-memory phones.
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let W = 0, H = 0, headerBottom = 0;
  let dark = isDark();
  let rafId = 0, last = 0, running = true;

  const flakes = [];
  const sprites = {};
  let lights = [];
  let sleigh = null, nextSleigh = 0;
  const trail = [];

  function isDark() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function measureHeader() {
    const h = document.querySelector('.site-header');
    headerBottom = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measureHeader();
    buildFlakes();
    if (style === 'lights') buildLights();
  }

  /* ---------- flakes ---------- */

  function flakeCount() {
    const area = (W * H) / (1440 * 900);
    const base = style === 'snow' ? 130 : style === 'sparkle' ? 110 : 55;
    const n = Math.round(base * Math.min(1.2, Math.max(0.35, area)));
    return reduced ? Math.round(n / 3) : n;
  }

  function makeFlake(anywhere) {
    const depth = Math.random(); // 0 = far, 1 = near
    const f = {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -20 - Math.random() * 80,
      depth,
      r: 1.2 + depth * depth * (style === 'sparkle' ? 4.5 : 3.8),
      vy: 18 + depth * 42,
      sway: 10 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.2,
      rot: Math.random() * Math.PI,
      kind: 'dot',
      tw: 1.5 + Math.random() * 3,
    };
    if (style === 'snow' && depth > 0.78) f.kind = 'crystal';
    if (style === 'sparkle') {
      f.kind = Math.random() < 0.35 ? 'star' : 'dot';
      f.gold = Math.random() < 0.6;
      f.vy *= 0.55;
    }
    return f;
  }

  function buildFlakes() {
    const n = flakeCount();
    while (flakes.length < n) flakes.push(makeFlake(true));
    flakes.length = n;
  }

  // Pre-rendered sprites keep per-frame work to drawImage calls.
  function sprite(key, size, draw) {
    if (sprites[key]) return sprites[key];
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(size * 2 * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.translate(size, size);
    draw(g, size);
    sprites[key] = c;
    return c;
  }

  function snowColor(a = 1) {
    return dark ? `rgba(255,255,255,${a})` : `rgba(140,165,215,${a})`;
  }

  function dotSprite() {
    return sprite(`dot-${dark}`, 8, (g) => {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 8);
      gr.addColorStop(0, snowColor(1));
      gr.addColorStop(0.45, snowColor(0.85));
      gr.addColorStop(1, snowColor(0));
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
    });
  }

  function crystalSprite() {
    return sprite(`crystal-${dark}`, 14, (g) => {
      g.strokeStyle = snowColor(0.95);
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -12);
        g.moveTo(0, -7); g.lineTo(-4, -10);
        g.moveTo(0, -7); g.lineTo(4, -10);
        g.stroke();
        g.restore();
      }
    });
  }

  function glitterSprite(gold, star) {
    return sprite(`gl-${gold}-${star}-${dark}`, 12, (g) => {
      // On the light theme the glitter needs a deeper gold to show on white.
      const col = gold ? (dark ? '255,198,41' : '214,150,0') : dark ? '255,255,255' : '120,145,205';
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 12);
      gr.addColorStop(0, `rgba(${col},${dark ? 0.9 : 1})`);
      gr.addColorStop(0.3, `rgba(${col},${dark ? 0.35 : 0.5})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = dark ? (gold ? '#fff3c4' : '#ffffff') : (gold ? '#c98a00' : '#5b74c4');
      if (star) {
        g.beginPath();
        g.moveTo(0, -11); g.quadraticCurveTo(1.2, -1.2, 11, 0);
        g.quadraticCurveTo(1.2, 1.2, 0, 11); g.quadraticCurveTo(-1.2, 1.2, -11, 0);
        g.quadraticCurveTo(-1.2, -1.2, 0, -11);
        g.fill();
      } else {
        g.beginPath(); g.arc(0, 0, 2.6, 0, Math.PI * 2); g.fill();
      }
    });
  }

  function drawFlakes(t, dt) {
    for (const f of flakes) {
      if (!reduced) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * 0.6 + f.phase) * f.sway * dt;
        f.rot += f.spin * dt;
        if (f.y > H + 20) Object.assign(f, makeFlake(false));
        if (f.x < -20) f.x = W + 20;
        if (f.x > W + 20) f.x = -20;
      }
      const alpha = 0.35 + f.depth * 0.6;
      if (f.kind === 'crystal') {
        const s = crystalSprite(), size = f.r * 5.5;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(s, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else if (style === 'sparkle') {
        const s = glitterSprite(f.gold, f.kind === 'star');
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * f.tw + f.phase));
        const size = f.r * (f.kind === 'star' ? 5 : 3.4) * (0.75 + 0.25 * twinkle);
        ctx.globalAlpha = alpha * twinkle;
        ctx.drawImage(s, f.x - size / 2, f.y - size / 2, size, size);
      } else {
        const s = dotSprite(), size = f.r * 3;
        ctx.globalAlpha = alpha;
        ctx.drawImage(s, f.x - size / 2, f.y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- lights ---------- */

  const BULB_COLORS = ['#ffc629', '#ff4d4d', '#3ddc84', '#4da3ff', '#ffffff'];

  function buildLights() {
    lights = [];
    const span = W < 700 ? 130 : 190; // distance between wire anchors
    const sag = W < 700 ? 16 : 24;
    const perSpan = W < 700 ? 3 : 4;
    let i = 0;
    for (let x0 = -span / 2; x0 < W + span; x0 += span) {
      for (let k = 1; k <= perSpan; k++) {
        const u = k / (perSpan + 1);
        lights.push({
          span, x0, u, sag,
          color: BULB_COLORS[i % BULB_COLORS.length],
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 1.8,
          tilt: (u - 0.5) * 0.5,
        });
        i++;
      }
    }
  }

  function glowSprite(color) {
    return sprite(`glow-${color}`, 26, (g) => {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 26);
      gr.addColorStop(0, hexA(color, 0.75));
      gr.addColorStop(0.35, hexA(color, 0.28));
      gr.addColorStop(1, hexA(color, 0));
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill();
    });
  }

  function drawLights(t) {
    if (!lights.length) return;
    const top = headerBottom - 2;
    const span = lights[0].span, sag = lights[0].sag;
    // wire
    ctx.strokeStyle = dark ? 'rgba(220,225,240,0.55)' : 'rgba(10,23,72,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x0 = -span / 2; x0 < W + span; x0 += span) {
      ctx.moveTo(x0, top);
      ctx.quadraticCurveTo(x0 + span / 2, top + sag * 2, x0 + span, top);
    }
    ctx.stroke();
    // bulbs
    for (const b of lights) {
      const x = b.x0 + b.u * b.span;
      const y = top + 4 * b.sag * b.u * (1 - b.u); // on the quadratic curve
      const on = reduced ? 0.85 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * b.speed + b.phase));
      ctx.globalAlpha = on;
      const g = glowSprite(b.color);
      ctx.drawImage(g, x - 26, y + 14 - 26, 52, 52);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(b.tilt);
      ctx.fillStyle = '#2b3150';
      ctx.fillRect(-3, 0, 6, 6); // socket
      ctx.fillStyle = mix(b.color, on);
      ctx.beginPath();
      ctx.ellipse(0, 13, 4.6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(-1.5, 10, 1.3, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- sleigh ---------- */

  function launchSleigh(t) {
    const scale = W < 700 ? 0.6 : 1;
    sleigh = {
      start: t,
      dur: W < 700 ? 9 : 13,
      scale,
      y0: headerBottom + 120 + Math.random() * Math.max(40, H * 0.15),
    };
  }

  function drawReindeer(c, x, y, legPhase) {
    c.save();
    c.translate(x, y);
    c.beginPath(); c.ellipse(0, 0, 17, 7, -0.08, 0, Math.PI * 2); c.fill(); // body
    c.beginPath(); c.moveTo(12, -3); c.lineTo(20, -14); c.lineTo(25, -12); c.lineTo(16, 1); c.fill(); // neck
    c.beginPath(); c.ellipse(26, -15, 6, 3.6, 0.25, 0, Math.PI * 2); c.fill(); // head
    c.lineWidth = 1.6;
    c.beginPath(); // antlers
    c.moveTo(23, -18); c.lineTo(20, -27); c.moveTo(21, -23); c.lineTo(16, -25);
    c.moveTo(25, -18); c.lineTo(27, -28); c.moveTo(26, -24); c.lineTo(31, -27);
    c.stroke();
    c.lineWidth = 2.4;
    c.beginPath(); // legs, galloping
    const a = Math.sin(legPhase) * 6, b = Math.cos(legPhase) * 6;
    c.moveTo(10, 4); c.lineTo(16 + a, 15);
    c.moveTo(6, 4); c.lineTo(11 - a, 15);
    c.moveTo(-10, 4); c.lineTo(-15 + b, 15);
    c.moveTo(-6, 4); c.lineTo(-10 - b, 15);
    c.stroke();
    c.beginPath(); c.moveTo(-16, -2); c.lineTo(-21, -6); c.lineTo(-17, 1); c.fill(); // tail
    c.restore();
  }

  function drawSleighShape(c) {
    // sleigh body
    c.beginPath();
    c.moveTo(-34, -6);
    c.lineTo(-30, -26);
    c.quadraticCurveTo(-28, -32, -22, -30);
    c.lineTo(8, -16);
    c.quadraticCurveTo(14, -14, 14, -8);
    c.lineTo(14, 2);
    c.lineTo(-30, 2);
    c.closePath();
    c.fill();
    // runner
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-40, 10);
    c.lineTo(18, 10);
    c.quadraticCurveTo(28, 10, 28, 0);
    c.moveTo(-26, 2); c.lineTo(-26, 10);
    c.moveTo(4, 2); c.lineTo(4, 10);
    c.stroke();
    // rider and gift sack
    c.beginPath(); c.arc(-14, -34, 8, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(-12, -20, 10, 11, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-20, -40); c.lineTo(-6, -40); c.lineTo(-18, -54); c.fill(); // hat
    c.beginPath(); c.arc(-31, -34, 9, 0, Math.PI * 2); c.fill(); // sack
  }

  function drawSleigh(t, dt) {
    if (!sleigh) return;
    const p = (t - sleigh.start) / sleigh.dur;
    if (p > 1.15) { sleigh = null; return; }
    const s = sleigh.scale;
    const x = -260 * s + p * (W + 520 * s);
    const y = sleigh.y0 - Math.sin(p * Math.PI) * 50 + Math.sin(t * 3) * 4;
    const tiltBack = -0.06;

    // trail of gold sparkles behind the sleigh
    if (p <= 1 && !reduced) {
      for (let i = 0; i < 3; i++) {
        trail.push({
          x: x - 50 * s + (Math.random() - 0.5) * 10,
          y: y + 6 * s + (Math.random() - 0.5) * 10,
          vx: -20 - Math.random() * 30, vy: 10 + Math.random() * 25,
          life: 1, r: 1.5 + Math.random() * 3,
        });
      }
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      const d = trail[i];
      d.life -= dt * 0.7;
      if (d.life <= 0) { trail.splice(i, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt;
      const g = glitterSprite(true, d.r > 3.2);
      const size = d.r * 5 * d.life;
      ctx.globalAlpha = d.life;
      ctx.drawImage(g, d.x - size / 2, d.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tiltBack);
    ctx.scale(s, s);
    const ink = dark ? '#e9ecf7' : '#0a1748';
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    // reins
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(150, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(80, 0); ctx.moveTo(110, 0); ctx.lineTo(140, 0); ctx.stroke();
    drawSleighShape(ctx);
    drawReindeer(ctx, 75, -2, t * 10);
    drawReindeer(ctx, 140, -6, t * 10 + 1.3);
    // gold nose on the lead reindeer
    ctx.fillStyle = '#ffc629';
    ctx.beginPath(); ctx.arc(172, -20, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- loop ---------- */

  function frame(now) {
    if (!running) return;
    const t = now / 1000;
    const dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    ctx.clearRect(0, 0, W, H);
    drawFlakes(t, dt);
    if (style === 'lights') drawLights(t);
    if (style === 'sleigh' && !reduced) {
      if (!sleigh && t > nextSleigh) {
        launchSleigh(t);
        nextSleigh = t + 45; // every 45 s
      }
      drawSleigh(t, dt);
    }
    rafId = requestAnimationFrame(frame);
  }

  function onVisibility() {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(rafId);
    } else if (!running) {
      running = true;
      last = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  const themeObserver = new MutationObserver(() => { dark = isDark(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const headerTimer = setInterval(measureHeader, 500);

  resize();
  nextSleigh = performance.now() / 1000 + 4; // first sleigh soon after load
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);
  rafId = requestAnimationFrame(frame);

  return () => {
    running = false;
    cancelAnimationFrame(rafId);
    clearInterval(headerTimer);
    themeObserver.disconnect();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

// Dim a bulb towards a dark glass colour when it is "off".
function mix(hex, on) {
  const n = parseInt(hex.slice(1), 16);
  const k = 0.35 + 0.65 * on;
  const r = Math.round((n >> 16) * k + 40 * (1 - k));
  const g = Math.round(((n >> 8) & 255) * k + 40 * (1 - k));
  const b = Math.round((n & 255) * k + 60 * (1 - k));
  return `rgb(${r},${g},${b})`;
}
