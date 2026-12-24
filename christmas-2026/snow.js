// Deterministic snow so every render looks the same.
function snow(el, count, seed, opts = {}) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const min = opts.min ?? 2, max = opts.max ?? 9, maxOp = opts.op ?? 0.85;
  const color = opts.color ?? '#fff';
  for (let i = 0; i < count; i++) {
    const d = document.createElement('i');
    const size = min + rnd() ** 2.2 * (max - min);
    d.style.width = d.style.height = size + 'px';
    d.style.left = rnd() * 1080 + 'px';
    d.style.top = rnd() * 1080 + 'px';
    d.style.opacity = (0.25 + rnd() * (maxOp - 0.25)).toFixed(2);
    d.style.background = color;
    if (size > max * 0.7) d.style.filter = 'blur(1.5px)';
    el.appendChild(d);
  }
}
