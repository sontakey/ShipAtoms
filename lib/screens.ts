export function draw(
  c: CanvasRenderingContext2D,
  i: number,
  m: number,
  t: number,
  x: number,
  y: number,
) {
  const { width: w, height: h } = c.canvas;
  c.save();
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.scale(w / 400, h / 240);
  const ink = "#14202a",
    mint = "#77ffca",
    amber = "#ffab48";
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function label(s: string, x: number, y: number, size = 22, color = "white") {
    c.fillStyle = color;
    c.font = "bold " + size + "px monospace";
    c.fillText(s, x, y);
  }
  function arc(
    x: number,
    y: number,
    r: number,
    color: string,
    a = 0,
    b = Math.PI * 2,
    width = 0,
  ) {
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.lineWidth = width;
    c.fillStyle = c.strokeStyle = color;
    width ? c.stroke() : c.fill();
  }
  rect(0, 0, 400, 240, i === 1 ? "#ffa548" : "#10171f");
  if (i === 0) {
    const white = "#effffd",
      blink = t % 4 > 3.84;
    for (const side of [-1, 1]) {
      const u = 200 + side * 91 + x * 24,
        v = 108 + y * 16;
      if (blink || m === 2) rect(u - 23, v, 46, 6, white);
      else if (m === 4) {
        c.beginPath();
        c.moveTo(u, v + 29);
        c.bezierCurveTo(u - 72, v - 14, u - 20, v - 46, u, v - 14);
        c.bezierCurveTo(u + 20, v - 46, u + 72, v - 14, u, v + 29);
        c.fillStyle = "#ff728b";
        c.fill();
      } else if (m === 0 || m === 5)
        arc(u, v + 13, 25, white, Math.PI, 2 * Math.PI, 10);
      else {
        arc(u, v, m === 1 && side === 1 ? 31 : 21, white);
        arc(u + 6, v - 5, 8, ink);
      }
      rect(u - 24, v + 43, 48, 8, "#ff8294");
    }
    arc(
      200 + x * 16,
      145 + y * 12,
      m === 3 ? 17 : 28,
      white,
      0,
      m === 3 ? Math.PI * 2 : Math.PI,
      7,
    );
  } else if (i === 1) {
    for (let k = 0; k < 400; k += 5) rect(k, 0, 1, 240, "#ed943a");
    label(m ? "Sub-GHz   RX" : "FLIPPER    98%", 18, 38, 30, ink);
    if (!m) {
      const rows = [
        "       ###",
        "     ######",
        "    ###########",
        "   ###  ########",
        "  ############",
        "  ######",
        " ####  ##",
        " ###    #",
        " ##",
        "####",
      ];
      rows.forEach((s, j) =>
        [...s].forEach((v, k) => {
          if (v === "#")
            rect(38 + k * 10, 65 + j * 11 + Math.sin(t * 4) * 8, 10, 11, ink);
        }),
      );
      label("LEVEL 03", 216, 112, 30, ink);
      label("Ready", 216, 152, 26, ink);
    } else label("433.92 MHz", 36, 138, 54, ink);
    for (let j = 0; j < 90; j++)
      rect(20 + j * 4, 207 - 14 * Math.sin(j * 0.5 + t * 6), 4, 6, ink);
  } else if (i === 4) {
    c.scale(1, 0.6);
    arc(200, 200, 161, "#324453", 2.3, 7.12, 13);
    arc(200, 200, 161, mint, 2.3, 2.31 + m * 0.048, 13);
    for (let j = 0; j <= 50; j++)
      arc(
        200 + 137 * Math.cos(2.3 + j * 0.096),
        200 + 137 * Math.sin(2.3 + j * 0.096),
        2,
        "white",
      );
    c.textAlign = "center";
    label(m + "%", 200, 228, 78);
    label("LIGHT", 200, 142, 23, mint);
    label("M5 DIAL", 200, 324, 22);
  } else if (i === 2) {
    ["> boot / S3", "MicroHydra", "/sd/"].forEach((s, j) => {
      if (m === j) label(s, 18, 55, 42, mint);
    });
    label(["WiFi    OK", "Apps   Tools", "main.py"][m], 18, 123, 39);
    label(
      ["$ run", "Settings", "lib/"][m] + (t % 1 < 0.5 ? "_" : ""),
      18,
      193,
      38,
      mint,
    );
  } else if (i === 3) {
    label("MESHTASTIC", 20, 34, 23, mint);
    label("868", 324, 34);
    if (m === 2) {
      label("Base   12:08", 24, 98, 26, mint);
      label("Made it to camp.", 24, 148, 30);
    } else {
      for (let j = 0; j < 16; j++) rect(j * 27, 53, 1, 180, "#254251");
      for (let j = 0; j < 7; j++) rect(0, 53 + j * 27, 400, 1, "#254251");
      c.beginPath();
      for (const [a, b] of [
        [43, 178],
        [183, 99],
        [281, 157],
        [349, 80],
      ]) {
        c.lineTo(a, b);
        c.strokeStyle = mint;
        c.lineWidth = 3;
        c.stroke();
        arc(a, b, 8, amber);
        c.beginPath();
        c.moveTo(a, b);
      }
      arc(183, 99, 12 + ((t * 24) % 46), mint, 0, 6.28, 2);
      label(m ? "PING   42 ms" : "4 nodes", 18, 222);
    }
  } else if (i === 7 && !m) {
    for (let j = 0; j < 45; j++) {
      const a =
        6 +
        Math.abs(Math.sin(j * 0.53 + t * 4)) *
          70 *
          Math.sin((j / 45) * Math.PI);
      rect(21 + j * 8, 102 - a, 5, a * 2, "hsl(" + (150 + j * 3) + " 90% 65%)");
    }
    label("Listening", 126, 214, 28);
  } else {
    label(
      i === 7 ? "HOME   /   STUDIO" : m ? "SENSOR LOG" : "LAB   /   LIVE",
      18,
      40,
      25,
      mint,
    );
    (i === 7
      ? ["Desk", "Hall", "On", "Off"]
      : m
        ? ["420 ppm", "52 %", "1013 hPa", "26 C"]
        : ["23.4 C", "48 %", "3.31 V", "12:06"]
    ).forEach((s, j) => {
      let a = 14 + (j % 2) * 190,
        b = 56 + Math.floor(j / 2) * 88;
      rect(a, b, 180, 78, ["#14665d", "#2852a0", "#663ca1", "#963f32"][j]);
      label(s, a + 12, b + 50, 30);
    });
  }
  c.restore();
}
