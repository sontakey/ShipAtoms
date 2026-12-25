// ShipAtoms hero: "atoms" — a pixel grid that assembles, fires traces, then dissolves.
// Canvas 2D (no WebGL dependency, no library), DPR-aware, paused off-screen, static frame on reduced motion.
(function () {
  const c = document.getElementById("atomField");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = c.getContext("2d");
  let W, H, dpr, raf, running = true;
  const GRID = 26, pts = [];
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts.length = 0;
    for (let x = GRID / 2; x < W; x += GRID) for (let y = GRID / 2; y < H; y += GRID)
      if (Math.random() < 0.34) pts.push({ x, y, ox: x, oy: y, p: Math.random() * Math.PI * 2, v: .5 + Math.random(), on: false });
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const cycle = (t % 9000) / 9000; // assemble -> hold -> dissolve
    for (const p of pts) {
      const s = Math.sin(t / 900 * p.v + p.p);
      const dx = s * 3, dy = Math.cos(t / 1100 * p.v + p.p) * 3;
      const glow = cycle < .55 ? 1 : Math.max(0, 1 - (cycle - .55) / .45);
      p.on = glow > .15 && Math.sin(t / 700 * p.v + p.p) > -.55;
      if (!p.on) continue;
      ctx.fillStyle = `rgba(127,238,100,${(.12 + .5 * glow)})`;
      ctx.fillRect(p.x + dx - 2.5, p.y + dy - 2.5, 5, 5);
      if (glow > .6 && Math.random() < .002) { // occasional trace spark
        ctx.strokeStyle = "rgba(86,216,255,.55)"; ctx.beginPath();
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 40, p.y); ctx.stroke();
      }
    }
    if (running) raf = requestAnimationFrame(draw);
  }
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } else cancelAnimationFrame(raf); }).observe(c);
  addEventListener("resize", resize);
  resize(); raf = requestAnimationFrame(draw);
})();
