// Coordinates are illustration units. The three planes separate along the board normal.
export function sculpture(mode: number, assembly = true) {
  const dots: number[] = [],
    colors: number[] = [],
    layers: number[] = [];
  function p(x: number, y: number, z: number, b: number, l = 0) {
    dots.push(x, y, z);
    colors.push(Math.max(0, b * b * 0.56), b, Math.min(1, b * 0.48 + 0.045));
    layers.push(l);
  }
  function line(
    x: number,
    z: number,
    X: number,
    Z: number,
    y: number,
    b: number,
    l = 0,
  ) {
    let n = Math.ceil(Math.hypot(X - x, Z - z) / 0.048);
    for (let i = 0; i <= n; i++)
      p(x + ((X - x) * i) / n, y, z + ((Z - z) * i) / n, b, l);
  }
  function ring(x: number, z: number, y: number, r: number, b: number, l = 0) {
    for (let i = 0; i < Math.ceil(130 * r); i++) {
      let a = (i * Math.PI * 2) / Math.ceil(130 * r);
      p(x + r * Math.cos(a), y, z + r * Math.sin(a), b, l);
    }
  }
  function box(
    x: number,
    z: number,
    y: number,
    w: number,
    d: number,
    h: number,
    b: number,
    l: number,
  ) {
    for (let i = 0; i <= w + 0.001; i += 0.052)
      for (let j = 0; j <= d + 0.001; j += 0.052)
        p(x - w / 2 + i, y + h, z - d / 2 + j, b * 0.48, l);
    for (let a = 0; a <= h + 0.01; a += 0.054)
      for (const s of [-1, 1]) {
        line(
          x - w / 2,
          z + (s * d) / 2,
          x + w / 2,
          z + (s * d) / 2,
          y + a,
          a === 0 || a > h - 0.05 ? b : b * 0.55,
          l,
        );
        line(
          x + (s * w) / 2,
          z - d / 2,
          x + (s * w) / 2,
          z + d / 2,
          y + a,
          a === 0 || a > h - 0.05 ? b : b * 0.27,
          l,
        );
      }
  }
  const signs = [-1, 1];
  if (mode < 2) {
    for (const l of [-1, 0, 1]) {
      const y = l * 0.26;
      for (let i = -71; i <= 71; i++)
        for (let j = -54; j <= 54; j++) {
          const x = i * 0.052,
            z = j * 0.052,
            dx = 71 - Math.abs(i),
            dz = 54 - Math.abs(j),
            r = Math.hypot(Math.abs(x) - 3.15, Math.abs(z) - 2.27);
          if (
            Math.hypot(Math.max(0, 6 - dx), Math.max(0, 6 - dz)) > 6 ||
            r < 0.21
          )
            continue;
          const edge = dx === 0 || dz === 0 || dx + dz < 5;
          p(
            x,
            y,
            z,
            edge
              ? 1
              : r < 0.31
                ? 0.95
                : 0.135 + 0.08 * ((i * j) % 7 === 0 ? 1 : 0),
            l,
          );
          if (edge)
            for (let k = 1; k <= (mode === 1 && l !== 0 ? 12 : 2); k++)
              p(
                x,
                y - k * 0.05 * (mode === 1 && l === -1 ? -1 : 1),
                z,
                k === 2 ? 0.68 : 0.37,
                l,
              );
        }
      for (const s of signs)
        for (const t of signs) {
          ring(s * 3.15, t * 2.27, y, 0.21, 1, l);
          ring(s * 3.15, t * 2.27, y, 0.32, 0.8, l);
        }
      if (mode === 1 && l !== 0) {
        for (let j = -5; j <= 5; j++) line(-1, j * 0.16, 1, j * 0.16, y, 1, l);
        continue;
      }
      for (const s of signs) {
        for (let i = 0; i < 23; i++) {
          let x = -2.55 + i * 0.23;
          ring(x, s * 2.51, y + 0.04, 0.072, 0.98, l);
          ring(x, s * 2.51, y + 0.04, 0.112, 0.6, l);
          if (i % 3 === 0) continue;
          let end = x * 0.64,
            mid = s * (1.4 + (i % 4) * 0.12);
          line(x, s * 2.37, x, mid, y + 0.02, 0.63, l);
          line(x, mid, end, mid - s * Math.abs(end - x), y + 0.02, 0.66, l);
          line(
            end,
            mid - s * Math.abs(end - x),
            end,
            s * 0.48,
            y + 0.02,
            0.6,
            l,
          );
        }
        for (let j = -7; j <= 7; j++) {
          let z = j * 0.146,
            Z = z * 1.63,
            X = s * (1.45 + 0.13 * (j % 4));
          line(0, z, X, z, y + 0.02, 0.62, l);
          line(X, z, X + s * Math.abs(Z - z), Z, y + 0.02, 0.62, l);
          line(X + s * Math.abs(Z - z), Z, s * 2.94, Z, y + 0.02, 0.62, l);
          ring(s * 3, Z, y + 0.03, 0.066, 0.97, l);
        }
      }
      if (l === (mode ? 0 : 1)) {
        box(0, 0, y + 0.05, 2.16, 1.91, 0.45, 0.95, l);
        for (const s of signs)
          for (let i = -6; i <= 6; i++) {
            let u = i * 0.131;
            for (let k = 0; k < 3; k++) {
              line(
                u + k * 0.03,
                s * 1.22,
                u + k * 0.03,
                s * 0.97,
                y + 0.15,
                0.97,
                l,
              );
              line(
                s * 1.35,
                u + k * 0.03,
                s * 1.08,
                u + k * 0.03,
                y + 0.15,
                0.95,
                l,
              );
            }
          }
        ring(-0.8, 0.7, y + 0.52, 0.09, 1, l);
        for (let i = -3; i <= 3; i++)
          line(-0.43, i * 0.09, 0.43, i * 0.09, y + 0.52, 0.96, l);
        for (let i = -2; i <= 2; i++)
          for (const s of signs) {
            box(s * 2.46, i * 0.44, y + 0.05, 0.54, 0.26, 0.21, 0.87, l);
            box(i * 0.58, s * 1.86, y + 0.02, 0.29, 0.24, 0.16, 0.8, l);
          }
        for (const s of signs)
          for (const t of signs)
            box(s * 1.92, t * 1.68, y + 0.02, 0.56, 0.62, 0.32, 0.95, l);
      }
    }
  } else if (mode === 2) {
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          for (let n = 0; n < 1450; n++) {
            const a = n * 2.39996,
              c = (2 * n) / 1450 - 1,
              r = Math.sqrt(1 - c * c);
            p(
              i * 2.22 + r * 0.62 * Math.cos(a),
              j * 1.28 + c * 0.62,
              k * 2.22 + r * 0.62 * Math.sin(a),
              0.13 + 0.6 * Math.abs(c),
              j,
            );
          }
          for (let n = 0; n < 72; n++) {
            let u = n / 72;
            if (i < 1) p((i + u) * 2.22, j * 1.28, k * 2.22, 0.85, j);
            if (k < 1) p(i * 2.22, j * 1.28, (k + u) * 2.22, 0.85, j);
            if (j < 1) p(i * 2.22, (j + u) * 1.28, k * 2.22, 0.85, j + u);
          }
        }
  } else {
    for (let l = -1; l <= 1; l++) {
      box(0, 0, l * 0.91 - 0.46, 5.35, 3.68, 0.76, 0.83, l);
      for (let j = 0; j < 14; j++)
        box(-2.25 + j * 0.34, 1.89, l * 0.91 - 0.27, 0.15, 0.08, 0.33, 1, l);
      for (let j = 0; j < 10; j++)
        line(2.72, -1.4 + j * 0.28, 2.72, -1.29 + j * 0.28, l * 0.91, 0.99, l);
      for (let i = 0; i < 10; i++)
        ring(0, 0, l * 0.91 + 0.35, 0.42 + i * 0.1, 0.77, l);
    }
  }
  if (!assembly) return { dots, colors, layers, lattice: new Float32Array(0) };
  // Each point has both a home in the hardware model and an initial
  // location on a bonded lattice. No CPU geometry updates during the morph.
  const lattice = new Float32Array(dots.length);
  for (let n = 0; n < layers.length; n++) {
    const i = (n % 3) - 1,
      j = (Math.floor(n / 3) % 3) - 1,
      k = (Math.floor(n / 9) % 3) - 1;
    const a = n * 2.39996,
      c = 2 * ((n * 0.41421356237) % 1) - 1,
      r = Math.sqrt(1 - c * c);
    const u = (n * 0.61803399) % 1;
    let x = 0.66 * r * Math.cos(a),
      y = 0.66 * c,
      z = 0.66 * r * Math.sin(a);
    const axis = Math.floor(n / 27) % 18;
    if (axis === 0 && i < 1) {
      x = u * 2.35;
      y = z = 0;
    }
    if (axis === 1 && j < 1) {
      y = u * 2.08;
      x = z = 0;
    }
    if (axis === 2 && k < 1) {
      z = u * 2.35;
      x = y = 0;
    }
    lattice[3 * n] = i * 2.35 + x;
    lattice[3 * n + 1] = j * 2.08 + y;
    lattice[3 * n + 2] = k * 2.35 + z;
  }
  return { dots, colors, layers, lattice };
}

// Resample to a common particle budget. Pack xyz and light intensity together.
// The same index always returns to the same PCB point at the loop boundary.
export function targets(count = 56000) {
  return [0, 1, 2, 3].map((mode) => {
    const { dots, colors, layers } = sculpture(mode, false);
    const data = new Float32Array(count * 4);
    const density = layers.length / count;
    for (let n = 0; n < count; n++) {
      const k = Math.floor(n * density);
      data[4 * n] = dots[3 * k];
      data[4 * n + 1] = dots[3 * k + 1] + layers[k] * 1.12;
      data[4 * n + 2] = dots[3 * k + 2];
      data[4 * n + 3] = colors[3 * k + 1] * density;
    }
    return data;
  });
}
