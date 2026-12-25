// ShipAtoms hero: a restrained atom grid — dots on a fixed lattice, a slow wave
// of light travels diagonally, neighbours connect only while the wave passes.
// No confetti, no drift. Pauses off-screen; static first frame on reduced motion.
(function () {
  const c = document.getElementById("atomField");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = c.getContext("2d");
  let W, H, dpr, raf, running = true, pts = [], map = new Map();
  const STEP = 30;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = []; map = new Map();
    for (let x = STEP; x < W - 8; x += STEP)
      for (let y = STEP; y < H - 8; y += STEP) {
        const p = { x, y, k: x + "," + y };
        pts.push(p); map.set(p.k, p);
      }
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const wave = ((t / 4200) % 1.4) - 0.2; // 0..1.2 sweep, then rest
    const intensity = new Map();
    for (const p of pts) {
      const d = ((p.x + p.y) / (W + H + 1)); // diagonal position
      const on = wave >= 0 && Math.abs(d - wave) < 0.07;
      intensity.set(p.k, on ? 1 - Math.abs(d - wave) / 0.07 : 0);
      ctx.fillStyle = on ? `rgba(127,238,100,${0.34 * intensity.get(p.k) + 0.05})` : "rgba(227,229,225,0.07)";
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.lineWidth = 1;
    for (const p of pts) {
      const i = intensity.get(p.k); if (i < 0.35) continue;
      for (const q of [map.get((p.x + STEP) + "," + p.y), map.get(p.x + "," + (p.y + STEP))]) {
        if (!q) continue;
        const a = Math.min(i, intensity.get(q.k) || 0);
        if (a < 0.35) continue;
        ctx.strokeStyle = `rgba(127,238,100,${0.12 * a})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    if (running) raf = requestAnimationFrame(draw);
  }
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    else cancelAnimationFrame(raf);
  }).observe(c);
  addEventListener("resize", resize);
  resize(); raf = requestAnimationFrame(draw);
})();
