/* باران روی بوم (canvas) */
window.RainFX = (() => {
  const c = document.getElementById('rain'), g = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, drops = [], ripples = [], raf = 0, active = false;

  const mk = (y) => ({ x: Math.random() * w, y: y ?? Math.random() * h, l: (12 + Math.random() * 20) * dpr, v: (13 + Math.random() * 10) * dpr, o: 0.2 + Math.random() * 0.4 });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = c.width = Math.floor(innerWidth * dpr); h = c.height = Math.floor(innerHeight * dpr);
    const n = Math.floor(innerWidth / (reduce ? 14 : 6));
    drops = Array.from({ length: Math.min(n, 220) }, () => mk());
  }

  function frame() {
    g.clearRect(0, 0, w, h);
    g.lineWidth = dpr; g.lineCap = 'round';
    for (const d of drops) {
      g.strokeStyle = `rgba(169,193,240,${d.o})`;
      g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * 0.15, d.y + d.l); g.stroke();
      d.y += d.v; d.x -= d.v * 0.15;
      if (d.y > h) {
        if (ripples.length < 40 && Math.random() < 0.5) ripples.push({ x: d.x, y: h - Math.random() * 14 * dpr, r: 1, a: 0.5 });
        Object.assign(d, mk(-d.l)); d.x = Math.random() * (w + 100 * dpr);
      }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      g.strokeStyle = `rgba(169,193,240,${r.a})`;
      g.beginPath(); g.ellipse(r.x, r.y, r.r * 2, r.r * 0.6, 0, 0, 6.3); g.stroke();
      r.r += 0.5 * dpr; r.a -= 0.02;
      if (r.a <= 0) ripples.splice(i, 1);
    }
    raf = requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  resize();
  return {
    start() { if (active) return; active = true; frame(); },
    stop(delay = 0) { setTimeout(() => { active = false; cancelAnimationFrame(raf); g.clearRect(0, 0, w, h); }, delay); },
  };
})();
