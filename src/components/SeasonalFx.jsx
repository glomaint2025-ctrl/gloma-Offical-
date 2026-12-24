import { useEffect, useRef } from 'react';
import { useSeason } from '../SeasonContext.jsx';
import { SLEIGH_FRAMES, SLEIGH_W, SLEIGH_H, SLEIGH_ARM, ARM_BOX, ARM_PIVOT } from './sleighArt.js';
import { createSantaLaugh } from './santaLaugh.js';

/*
  Seasonal overlay: one fixed, click-through canvas drawn on top of the whole
  site. It changes no layout or styles; it only paints over the page.

  Christmas styles (preview any of them with ?season=christmas&fx=<style>):
    snow     soft snowfall with a few crystal flakes
    sparkle  gold and white glitter drifting down, twinkling
    lights   a string of twinkling lights under the header, plus light snow
    sleigh   light snow, and an illustrated Santa sleigh with a trail of gold
             dust crosses the screen, waving and dropping gifts that tumble
             down and towing a "Merry Christmas!" banner; it comes back 15
             seconds after it leaves. Once the visitor
             has clicked or tapped, Santa's laugh and sleigh bells play while
             he is on screen.
             Between passes a few gifts drift down from the top on their own
             (artwork in sleighArt.js, laugh in santaLaugh.js)

  Phones and low-power devices get a lighter version: a lower-resolution
  canvas, 30 frames a second, and far fewer sparkles, so scrolling stays
  smooth.
*/

const CHRISTMAS_STYLES = ['snow', 'sparkle', 'lights', 'sleigh'];
const DEFAULT_CHRISTMAS_STYLE = 'sleigh';
const SLEIGH_GAP = 15; // seconds between Santa leaving and coming back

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
  // Phones, touch devices and low-core machines get the light version.
  const lite = window.innerWidth < 700
    || window.matchMedia('(pointer: coarse)').matches
    || (navigator.hardwareConcurrency || 8) <= 4;
  // Cap the pixel ratio: a full-screen canvas at 3x is what crashes low-memory
  // phones, and every extra pixel is cleared and blended each frame.
  const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
  const frameGap = lite ? 1000 / 30 : 0; // ms between drawn frames
  // sparkles emitted per second behind the sleigh, and the most alive at once
  const dustRate = lite ? 24 : 110;
  const dustMax = lite ? 32 : 220;
  let dustDue = 0, lastDraw = 0;
  let W = 0, H = 0, headerBottom = 0;
  let dark = isDark();
  let rafId = 0, last = 0, running = true;

  const flakes = [];
  const sprites = {};
  let lights = [];
  let sleigh = null, nextSleigh = 0;
  // Browsers keep a page silent until the visitor's first click or tap, so
  // the first pass is usually silent. Once they tap: if Santa is on screen
  // his sound starts right away; if not, he flies in straight away instead
  // of waiting out the gap.
  const laugh = style === 'sleigh' && !reduced ? createSantaLaugh({
    onReady() {
      if (sleigh && !sleigh.left) {
        if (sleigh.laughed) laugh.play(); // already on screen, was silent
      } else {
        nextSleigh = Math.min(nextSleigh, performance.now() / 1000 + 0.3);
      }
    },
  }) : null;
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
    if (style === 'sleigh') { prepareSleighFrames(); prepareBanner(); }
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
    if (style === 'snow' && depth > 0.78 && !lite) f.kind = 'crystal';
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

  // The illustration (sleighArt.js) is rasterised once per size, so each
  // frame only draws a bitmap.
  let sleighFrames = null, sleighArm = null, sleighFramesW = 0;

  function sleighWidth() {
    return W < 700 ? 230 : 380;
  }

  function prepareSleighFrames() {
    const w = sleighWidth();
    if (sleighFramesW === w) return;
    sleighFramesW = w;
    const h = (w * SLEIGH_H) / SLEIGH_W;
    const k = w / SLEIGH_W;
    const sources = [...SLEIGH_FRAMES, SLEIGH_ARM];
    const sizes = [...SLEIGH_FRAMES.map(() => [w, h]), [ARM_BOX.w * k, ARM_BOX.h * k]];
    const out = [];
    sources.forEach((svg, i) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = Math.ceil(sizes[i][0] * dpr);
        c.height = Math.ceil(sizes[i][1] * dpr);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        out[i] = c;
        if (out.filter(Boolean).length === sources.length && sleighFramesW === w) {
          sleighArm = out.pop();
          sleighFrames = out;
        }
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function launchSleigh(t) {
    measureHeader();
    sleigh = {
      laughed: false,
      left: false,
      start: t,
      dur: W < 700 ? 9 : 14,
      y0: headerBottom + 130 + Math.random() * Math.max(40, H * 0.15),
    };
  }

  /* ---------- "Merry Christmas!" banner towed behind the sleigh ---------- */

  let banner = null, bannerW = 0;

  // Drawn once per size into a sprite: a red cloth banner with a gold border,
  // gold lettering and a swallowtail at the free end.
  function prepareBanner() {
    const w = W < 700 ? 190 : 290;
    if (bannerW === w) return;
    bannerW = w;
    banner = null;
    const h = Math.round(w * 0.2);
    const build = () => {
      if (bannerW !== w) return;
      const c = document.createElement('canvas');
      c.width = Math.ceil(w * dpr);
      c.height = Math.ceil(h * dpr);
      const g = c.getContext('2d');
      g.scale(dpr, dpr);
      const notch = h * 0.45;
      // cloth with a swallowtail on the left (free) end
      const cloth = new Path2D();
      cloth.moveTo(0, 0);
      cloth.lineTo(w, 0);
      cloth.lineTo(w, h);
      cloth.lineTo(0, h);
      cloth.lineTo(notch, h / 2);
      cloth.closePath();
      let gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#e23a44');
      gr.addColorStop(0.5, '#c41d29');
      gr.addColorStop(1, '#8a121c');
      g.fillStyle = gr;
      g.fill(cloth);
      // soft folds in the cloth, painted in so the lettering never bends
      const folds = g.createLinearGradient(0, 0, w, 0);
      for (let f = 0; f <= 6; f++) {
        folds.addColorStop(f / 6, f % 2 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.10)');
      }
      g.fillStyle = folds;
      g.fill(cloth);
      // gold border inset
      g.save();
      g.clip(cloth);
      g.strokeStyle = '#ffc629';
      g.lineWidth = Math.max(1.5, h * 0.06);
      g.beginPath();
      const i = h * 0.12;
      g.moveTo(i * 0.6, i); g.lineTo(w - i, i); g.lineTo(w - i, h - i); g.lineTo(i * 0.6, h - i);
      g.stroke();
      g.restore();
      // lettering
      const fs = Math.round(h * 0.5);
      g.font = `800 ${fs}px Poppins, 'Segoe UI', Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      gr = g.createLinearGradient(0, h * 0.25, 0, h * 0.75);
      gr.addColorStop(0, '#fff1b8');
      gr.addColorStop(0.5, '#ffc629');
      gr.addColorStop(1, '#e6ab00');
      g.shadowColor = 'rgba(60,0,0,0.55)';
      g.shadowOffsetY = 1.5;
      g.shadowBlur = 2;
      g.fillStyle = gr;
      const cx = notch / 2 + w / 2;
      const maxText = w - notch - h * 1.3; // room for a star at each end
      const tw = Math.min(g.measureText('Merry Christmas!').width, maxText);
      g.fillText('Merry Christmas!', cx, h * 0.53, maxText);
      // little gold stars just outside each end of the text
      g.shadowColor = 'transparent';
      g.fillStyle = '#ffe08a';
      [cx - tw / 2 - h * 0.3, cx + tw / 2 + h * 0.3].forEach((sx) => {
        g.beginPath();
        const r = h * 0.11;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4, rad = k % 2 ? r * 0.38 : r;
          g.lineTo(sx + Math.cos(a) * rad, h / 2 + Math.sin(a) * rad);
        }
        g.fill();
      });
      banner = c;
    };
    // wait for the site's Poppins font so the lettering matches
    if (document.fonts && document.fonts.load) {
      document.fonts.load(`800 ${Math.round(h * 0.5)}px Poppins`).then(build, build);
    } else build();
  }

  // The banner swings gently on its rope as one piece (rotating about the
  // end tied to the sleigh) and bobs a little, so the words stay readable.
  function drawBanner(t, ax, ay) {
    if (!banner) return;
    const w = bannerW, h = banner.height / dpr;
    const rope = w * 0.22;
    const swing = Math.sin(t * 2.2) * 0.04;
    const right = ax - rope, cy = ay + Math.sin(t * 3.1) * h * 0.08;
    const sn = Math.sin(swing), cs = Math.cos(swing);
    // rope from the sleigh to the banner's top and bottom corners
    ctx.strokeStyle = dark ? 'rgba(230,200,140,0.85)' : 'rgba(120,80,30,0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(right + (h / 2) * sn, cy - (h / 2) * cs);
    ctx.moveTo(ax, ay);
    ctx.lineTo(right - (h / 2) * sn, cy + (h / 2) * cs);
    ctx.stroke();
    ctx.setTransform(cs * dpr, sn * dpr, -sn * dpr, cs * dpr, right * dpr, cy * dpr);
    ctx.drawImage(banner, -w, -h / 2, w, h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function warmGlowSprite() {
    return sprite('warm-glow', 60, (g) => {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60);
      gr.addColorStop(0, 'rgba(255,214,110,0.38)');
      gr.addColorStop(0.35, 'rgba(255,198,41,0.14)');
      gr.addColorStop(0.7, 'rgba(255,198,41,0.04)');
      gr.addColorStop(1, 'rgba(255,198,41,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, 60, 0, Math.PI * 2); g.fill();
    });
  }

  function drawSleigh(t, dt) {
    if (!sleigh || !sleighFrames) return;
    const p = (t - sleigh.start) / sleigh.dur;
    const w = sleighFramesW, h = (w * SLEIGH_H) / SLEIGH_W, k = w / SLEIGH_W;
    if (p > 1 && !sleigh.left) {
      // Santa has left the screen: stop his sound, and come back in 15 s
      sleigh.left = true;
      if (laugh) laugh.stop();
      nextSleigh = t + SLEIGH_GAP;
    }
    if (p > 1 && !trail.length) { sleigh = null; return; }

    const travel = W + w * 1.6;
    const x = -w * 1.1 + p * travel; // left edge of the artwork
    const arc = 55;
    const y = sleigh.y0 - Math.sin(p * Math.PI) * arc + Math.sin(t * 2.4) * 5;
    // lean with the arc: nose up on the way up, down on the way down
    const slope = (-arc * Math.PI * Math.cos(p * Math.PI)) / travel;
    const angle = Math.max(-0.12, Math.min(0.12, Math.atan(slope))) - 0.03;

    // magic dust from the back of the sleigh
    if (p <= 1) {
      const ex = x + 24 * k, ey = y + 160 * k;
      dustDue += dustRate * dt;
      for (; dustDue >= 1; dustDue--) {
        if (trail.length >= dustMax) continue;
        const big = Math.random() < 0.3;
        trail.push({
          x: ex + (Math.random() - 0.5) * 14 * k,
          y: ey + (Math.random() - 0.5) * 22 * k,
          vx: -30 - Math.random() * 50, vy: 6 + Math.random() * 26,
          life: 1, decay: 0.55 + Math.random() * 0.4,
          r: (big ? 3.2 : 1.4) + Math.random() * (big ? 2.4 : 1.6),
          gold: Math.random() < 0.75, star: big,
          tw: 4 + Math.random() * 6, ph: Math.random() * 6.28,
        });
      }
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      const d = trail[i];
      d.life -= dt * d.decay;
      if (d.life <= 0) { trail.splice(i, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.vx *= 0.985;
      const twinkle = 0.6 + 0.4 * Math.sin(t * d.tw + d.ph);
      const g = glitterSprite(d.gold, d.star);
      const size = d.r * 5 * (0.4 + 0.6 * d.life) * (d.star ? twinkle : 1);
      ctx.globalAlpha = Math.min(1, d.life * 1.3) * (d.star ? twinkle : 0.9);
      ctx.drawImage(g, d.x - size / 2, d.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
    if (p > 1) return;

    // gifts tumble out of the sack every second or so
    if (p > 0.08 && p < 0.92 && t > nextGift) {
      dropGift(x + 40 * k, y + 70 * k, travel / sleigh.dur);
      nextGift = t + 0.5 + Math.random() * 0.6;
    }

    // soft warm light around Santa and the sleigh (skipped on phones: it is
    // a large blended draw every frame)
    if (!lite) {
      const glow = warmGlowSprite();
      const gs = 260 * k * 1.6;
      ctx.globalAlpha = dark ? 0.7 : 0.45;
      ctx.drawImage(glow, x + 130 * k - gs / 2, y + 120 * k - gs / 2, gs, gs);
      ctx.globalAlpha = 1;
    }

    // laugh once Santa himself is on screen
    if (laugh && !sleigh.laughed && x + 160 * k > 0) {
      sleigh.laughed = true;
      laugh.play();
    }

    // the banner hangs off the back of the sleigh, behind it
    drawBanner(t, x + 16 * k, y + 120 * k);

    const img = sleighFrames[Math.floor(t * 7) % sleighFrames.length];
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(angle);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    // Santa waves: the arm swings from the shoulder
    if (sleighArm) {
      const wave = Math.sin(t * 7.5) * 0.3 + 0.08; // stays clear of the hat
      ctx.translate(-w / 2 + ARM_PIVOT.x * k, -h / 2 + ARM_PIVOT.y * k);
      ctx.rotate(wave);
      ctx.drawImage(
        sleighArm,
        (ARM_BOX.x - ARM_PIVOT.x) * k, (ARM_BOX.y - ARM_PIVOT.y) * k,
        ARM_BOX.w * k, ARM_BOX.h * k,
      );
    }
    ctx.restore();
  }

  /* ---------- gifts dropped from the sleigh ---------- */

  const gifts = [];
  let nextGift = 0, nextFloatGift = 0;
  const GIFT_COLORS = [
    ['#d7262f', '#ffc629'], ['#f2b632', '#c8202c'], ['#2f6fd6', '#ffffff'],
    ['#1f8a52', '#ffc629'], ['#f4f6fa', '#d7262f'], ['#7c3aed', '#ffd24a'],
  ];

  function giftSprite(i, tilt = 0) {
    return sprite(`gift-${i}-${tilt}`, 24, (g) => {
      if (tilt) { g.rotate(tilt); g.scale(0.86, 0.86); }
      const [box, rib] = GIFT_COLORS[i];
      const shade = (hex, k) => {
        const n = parseInt(hex.slice(1), 16);
        const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
        return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
      };
      // box
      let gr = g.createLinearGradient(-14, -6, 14, 16);
      gr.addColorStop(0, shade(box, 1.12));
      gr.addColorStop(1, shade(box, 0.72));
      g.fillStyle = gr;
      roundRect(g, -13, -4, 26, 20, 2.5); g.fill();
      // lid
      gr = g.createLinearGradient(0, -10, 0, -2);
      gr.addColorStop(0, shade(box, 1.2));
      gr.addColorStop(1, shade(box, 0.85));
      g.fillStyle = gr;
      roundRect(g, -15, -10, 30, 7, 2); g.fill();
      // ribbons
      g.fillStyle = rib;
      g.fillRect(-2.5, -10, 5, 26);
      g.fillRect(-13, 3, 26, 4);
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillRect(-2.5, -10, 1.6, 26);
      // bow
      g.fillStyle = rib;
      g.beginPath(); g.ellipse(-6, -13, 6, 3.6, -0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(6, -13, 6, 3.6, 0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = shade(rib === '#ffffff' ? '#d8dde8' : rib, 0.8);
      g.beginPath(); g.arc(0, -11, 3, 0, Math.PI * 2); g.fill();
    });
  }

  function dropGift(x, y, vx) {
    const small = W < 700;
    gifts.push({
      x, y,
      vx: vx * 0.35 + (Math.random() - 0.5) * 40,
      vy: -60 - Math.random() * 50, // tossed up a little first
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 5,
      size: (small ? 28 : 44) + Math.random() * (small ? 8 : 12),
      kind: Math.floor(Math.random() * GIFT_COLORS.length),
      age: 0,
      maxVy: 230, maxAge: 4.5, sway: 0, sparkle: true,
    });
  }

  // A gift drifting down from the top of the screen on its own, swaying a
  // little as it falls, like a big snowflake.
  function floatGift() {
    const small = W < 700;
    gifts.push({
      x: W * (0.06 + Math.random() * 0.88),
      y: -40,
      vx: 0,
      vy: 30,
      rot: (Math.random() - 0.5) * 0.8,
      spin: (Math.random() - 0.5) * 1.2,
      size: (small ? 24 : 32) + Math.random() * (small ? 8 : 10),
      kind: Math.floor(Math.random() * GIFT_COLORS.length),
      age: 0,
      maxVy: (small ? 70 : 80) + Math.random() * 40,
      maxAge: 30,
      sway: 18 + Math.random() * 22,
      swayPhase: Math.random() * 6.28,
      sparkle: false,
      // on phones the tilt is baked into the sprite and the gift doesn't spin
      tilt: lite ? [-0.3, 0, 0.3][Math.floor(Math.random() * 3)] : 0,
    });
  }

  function spawnFloatingGifts(t) {
    if (t < nextFloatGift || sleigh) return; // Santa brings his own while flying
    const floating = gifts.reduce((n, b) => n + (b.sparkle ? 0 : 1), 0);
    if (floating < (lite ? 4 : 7)) floatGift();
    nextFloatGift = t + (lite ? 3.5 : 2.2) + Math.random() * (lite ? 2 : 1.5);
  }

  function drawGifts(dt) {
    for (let i = gifts.length - 1; i >= 0; i--) {
      const b = gifts[i];
      b.age += dt;
      b.vy = Math.min(b.vy + 260 * dt, b.maxVy); // gravity, with air drag capping the fall
      b.vx *= 0.99;
      b.x += b.vx * dt + (b.sway ? Math.cos(b.age * 1.3 + b.swayPhase) * b.sway * dt : 0);
      b.y += b.vy * dt;
      b.rot += b.spin * dt;
      const fade = Math.min(1, Math.max(0, (H * 0.95 - b.y) / (H * 0.2)), Math.max(0, (b.maxAge - b.age) / 1));
      if (fade <= 0 || b.y > H + 40) { gifts.splice(i, 1); continue; }
      // a few sparkles follow each gift
      if (b.sparkle && trail.length < dustMax && Math.random() < (lite ? 3 : 10) * dt) {
        trail.push({
          x: b.x + (Math.random() - 0.5) * b.size * 0.6, y: b.y - b.size * 0.3,
          vx: (Math.random() - 0.5) * 20, vy: -10 - Math.random() * 20,
          life: 0.8, decay: 1.2, r: 1.2 + Math.random() * 2, gold: true, star: Math.random() < 0.3,
          tw: 6, ph: Math.random() * 6.28,
        });
      }
      ctx.globalAlpha = fade;
      if (b.tilt !== undefined && lite && !b.sparkle) {
        // unrotated draw of a pre-tilted sprite: the cheapest path
        ctx.drawImage(giftSprite(b.kind, b.tilt), b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      } else {
        const cos = Math.cos(b.rot) * dpr, sin = Math.sin(b.rot) * dpr;
        ctx.setTransform(cos, sin, -sin, cos, b.x * dpr, b.y * dpr);
        ctx.drawImage(giftSprite(b.kind), -b.size / 2, -b.size / 2, b.size, b.size);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- loop ---------- */

  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (frameGap && now - lastDraw < frameGap - 2) return;
    lastDraw = now;
    const t = now / 1000;
    const dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    ctx.clearRect(0, 0, W, H);
    drawFlakes(t, dt);
    if (style === 'lights') drawLights(t);
    if (style === 'sleigh' && !reduced) {
      if (!sleigh && t > nextSleigh) {
        launchSleigh(t);
        nextSleigh = Infinity; // set when this one leaves the screen
      }
      drawSleigh(t, dt);
      spawnFloatingGifts(t);
      drawGifts(dt);
    }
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
  // Only the lights hang from the header, so only they need to follow it.
  const headerTimer = style === 'lights' ? setInterval(measureHeader, 500) : 0;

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
    if (laugh) laugh.dispose();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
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
