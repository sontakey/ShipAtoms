import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { draw } from "./screens";

export function hardware(i: number) {
  const root = new T.Group(),
    head = new T.Group(),
    rotor = new T.Group();
  root.add(head, rotor);
  let parent = root;
  const white = "#eef0ea",
    black = "#181c23",
    grey = "#404650",
    silver = "#bdc5cd",
    gold = "#efb444",
    orange = "#ff700e",
    green = "#008559";
  const materials = new Map<string, T.MeshStandardMaterial>();
  function mat(color: string) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: [silver, gold].includes(color) ? 0.32 : 0.56,
          metalness: [silver, gold].includes(color) ? 0.45 : 0.06,
        }),
      );
    return materials.get(color)!;
  }
  function part(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    const obj = new T.Mesh<T.BufferGeometry, T.Material>(g, mat(color));
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    color: string,
    r = 0.045,
  ) {
    return part(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      color,
      x,
      y,
      z,
    );
  }
  function disk(
    r: number,
    d: number,
    x: number,
    y: number,
    z: number,
    color: string,
  ) {
    const o = part(
      new T.CylinderGeometry(r, r, d, r > 0.25 ? 80 : 20),
      color,
      x,
      y,
      z,
    );
    o.rotation.x = Math.PI / 2;
    return o;
  }
  function ring(
    r: number,
    t: number,
    x: number,
    y: number,
    z: number,
    color: string,
  ) {
    return part(new T.TorusGeometry(r, t, 10, 80), color, x, y, z);
  }
  function decal(
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    text = "",
    bg = black,
    fg = white,
    round = false,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = text ? (w < 0.4 ? 96 : 384) : 800;
    canvas.height = Math.max(40, Math.round((canvas.width * h) / w));
    const c = canvas.getContext("2d")!;
    c.fillStyle = bg;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = fg;
    c.font = "bold " + canvas.height * 0.82 + "px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(
      text,
      canvas.width / 2,
      canvas.height * 0.52,
      canvas.width * 0.96,
    );
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const o = part(
      round ? new T.CircleGeometry(w / 2, 100) : new T.PlaneGeometry(w, h),
      black,
      x,
      y,
      z,
    );
    o.material = new T.MeshBasicMaterial({ map });
    return { c, map };
  }
  let screen: ReturnType<typeof decal> | undefined;
  function display(...a: Parameters<typeof decal>) {
    screen = decal(...a);
  }
  let lamp: T.Mesh | undefined,
    bar: T.Mesh | undefined,
    boot: T.Mesh | undefined;
  function led(x: number, y: number, z: number, r = 0.045) {
    lamp = disk(r, 0.045, x, y, z, white);
    lamp.material = new T.MeshBasicMaterial();
  }
  function socket(x: number, y: number, z: number, w = 0.62) {
    box(w, 0.35, 0.23, x, y, z, silver);
    box(w * 0.8, 0.05, 0.14, x, y + 0.17, z, black);
    box(w * 0.58, 0.05, 0.04, x, y + 0.19, z, grey);
  }
  function screw(x: number, y: number, z: number, r = 0.085) {
    disk(r, 0.03, x, y, z, gold);
    disk(r * 0.65, 0.04, x, y, z, black);
  }
  function header(n: number, x: number, y: number, z: number, s: number) {
    box(n * s, s, 0.18, x, y, z, black);
    for (let j = 0; j < n; j++) {
      const u = x + (j - (n - 1) / 2) * s;
      box(s * 0.59, s * 0.59, 0.02, u, y, z + 0.09, grey, 0);
      box(s * 0.36, s * 0.36, 0.03, u, y, z + 0.09, "#070808", 0);
    }
  }
  function keys(
    rows: string[],
    width: number,
    y: number,
    step: number,
    z: number,
    light: boolean,
  ) {
    rows.forEach((row, k) =>
      [...row].forEach((key, j) => {
        const pitch = width / row.length,
          u = (j - (row.length - 1) / 2) * pitch,
          v = y - k * step;
        const color = j === 0 && k === 0 ? orange : light ? black : white;
        box(pitch * 0.93, step * 0.89, 0.11, u, v, z, color, 0.04);
        decal(
          pitch * 0.56,
          step * 0.56,
          u,
          v,
          z + 0.056,
          key,
          color,
          light ? white : black,
        );
      }),
    );
  }
  const sides = [-1, 1];
  if (i === 0) {
    function base(r: number, h: number, y: number, color: string) {
      disk(r, h, 0, y, 0, color).rotation.x = 0;
    }
    base(1.34, 0.36, -1.44, black);
    base(1.32, 0.07, -1.26, orange);
    base(1.27, 0.17, -1.15, grey);
    base(0.85, 0.27, -0.96, black);
    box(1.3, 0.76, 1.12, 0, -0.64, 0, grey, 0.15);
    for (const s of sides) {
      box(0.22, 1.23, 0.94, s * 1.05, -0.43, 0, black, 0.1);
      disk(0.29, 0.25, s * 1.09, 0.04, 0, silver).rotation.z = Math.PI / 2;
      disk(0.16, 0.28, s * 1.09, 0.04, 0, orange).rotation.z = Math.PI / 2;
      for (let j = 0; j < 5; j++)
        box(0.048, 0.17, 0.03, s * (0.25 + j * 0.075), -0.72, 0.56, black);
    }
    led(0, -1.43, 1.34);
    parent = head;
    box(2.95, 2.44, 1.39, 0, 0.85, 0, white, 0.24);
    box(2.87, 2.36, 0.31, 0, 0.85, 0.61, black, 0.15);
    display(2.63, 1.96, 0, 0.88, 0.769);
    ring(0.061, 0.013, 0, -0.207, 0.77, orange);
    box(0.54, 0.07, 0.21, -0.78, 2.07, 0, orange);
    for (let j = 0; j < 6; j++)
      box(0.025, 0.08, 0.62, 1.474, 0.47 + j * 0.14, 0, grey);
    box(2.32, 1.78, 0.06, 0, 0.86, -0.7, grey);
    for (const s of sides)
      for (const a of sides)
        disk(0.066, 0.08, s * 1.18, 0.86 + a * 0.91, -0.68, silver);
    header(12, 0, 1.59, -0.79, 0.15);
  } else if (i === 1) {
    box(5, 2.24, 1, 0, 0, 0, white, 0.42);

    box(2.44, 1.46, 0.12, -0.86, 0.12, 0.48, orange, 0.06);
    display(2.32, 1.34, -0.86, 0.12, 0.545);
    decal(1.56, 0.23, -0.76, -0.786, 0.505, "FLIPPER", white, orange);
    disk(0.69, 0.09, 1.27, 0.1, 0.49, "#dfd8c8");
    disk(0.64, 0.13, 1.27, 0.1, 0.51, "#ffa34d");
    disk(0.286, 0.16, 1.27, 0.1, 0.55, orange);
    for (let k = 0; k < 4; k++) {
      let a = (k * Math.PI) / 2;
      part(
        new T.CircleGeometry(0.076, 3),
        black,
        1.27 + 0.472 * Math.cos(a),
        0.1 + 0.472 * Math.sin(a),
        0.58,
      ).rotation.z = a;
    }
    disk(0.2, 0.14, 2.056, -0.32, 0.49, orange);
    decal(0.18, 0.14, 2.056, -0.32, 0.563, "<", orange, black);
    parent = new T.Group();
    root.add(parent);
    parent.position.y = 1.08;
    parent.rotation.x = -Math.PI / 2;
    header(18, 0, 0, 0, 0.18);
    parent = root;
    const ir = box(0.13, 1.3, 0.54, -2.48, 0, 0, "#580e19");
    ir.material = new T.MeshPhysicalMaterial({
      color: 0x610319,
      transparent: true,
      opacity: 0.86,
      roughness: 0.18,
    });
    ring(0.18, 0.062, 2.4, 0.69, 0, orange);
  } else if (i === 2) {
    box(5, 2.94, 0.69, 0, 0, 0, white, 0.16);
    box(4.9, 2.84, 0.23, 0, 0, -0.335, orange);
    box(1.99, 1.09, 0.12, -0.15, 0.84, 0.35, black);
    display(1.79, 0.92, -0.15, 0.84, 0.412);
    decal(1, 0.33, -1.77, 1, 0.35, "CARD", white, black);
    decal(1, 0.18, -1.77, 0.66, 0.35, "PUTER / S3", white, grey);
    box(1.34, 1, 0.08, 1.63, 0.85, 0.36, orange);
    for (const s of sides)
      for (let j = 0; j < 10; j++)
        box(0.065, 0.12, 0.05, 1.08 + j * 0.12, 0.85 + s * 0.42, 0.41, gold);
    box(0.75, 0.61, 0.1, 1.47, 0.85, 0.42, silver);
    decal(0.68, 0.17, 1.47, 0.85, 0.475, "StampS3", silver, black);
    for (let j = 0; j < 3; j++)
      box(0.23, 0.14, 0.12, 2.08, 0.65 + j * 0.21, 0.41, black);
    keys(
      ["`1234567890-=<", "TQWERTYUIOP[]|", "FASDFGHJKL;:/>", "^ZXCVBNM,.?+_*"],
      4.75,
      0.025,
      0.396,
      0.374,
      true,
    );
    box(0.16, 0.56, 0.32, -2.52, 0.83, 0, black);
    for (let j = 0; j < 4; j++)
      box(0.18, 0.04, 0.05, -2.54, 0.66 + j * 0.11, 0, gold);
  } else if (i === 3) {
    box(3, 4.41, 0.69, 0, 0, 0, black, 0.31);
    box(2.77, 2.37, 0.09, 0, 0.84, 0.35, grey);
    display(2.59, 2.18, 0, 0.84, 0.4);
    keys(
      ["QWERTYUIOP", "ASDFGHJKL", "^ZXCVBNM<", "12  ___  0"],
      2.72,
      -0.95,
      0.303,
      0.38,
      false,
    );
    disk(0.249, 0.1, 0, -0.61, 0.36, silver);
    led(0, -0.61, 0.44, 0.184);
    for (const s of sides)
      decal(
        0.77,
        0.2,
        s * 0.83,
        -0.6,
        0.351,
        s === 1 ? ">>>" : "<<<",
        black,
        silver,
      );
    disk(0.16, 0.44, 1.06, 2.23, 0, gold).rotation.x = 0;
    const whip = disk(0.091, 1.91, 1.37, 3.26, 0, black);
    whip.rotation.set(0, 0, -0.33);
    disk(0.19, 0.3, 1.08, 2.39, 0, grey);
    root.position.y = -0.91;
  } else if (i === 4) {
    disk(1.87, 0.74, 0, 0, 0, orange);
    disk(1.96, 0.52, 0, 0, 0.16, silver);
    disk(1.97, 0.17, 0, 0, 0.46, orange);
    disk(1.61, 0.115, 0, 0, 0.51, black);
    display(3.12, 3.12, 0, 0, 0.573, "", black, white, true);
    parent = rotor;
    for (let j = 0; j < 96; j++) {
      let a = (j * Math.PI) / 48;
      box(
        0.065,
        0.075,
        0.45,
        1.955 * Math.cos(a),
        1.955 * Math.sin(a),
        0.16,
        grey,
        0.014,
      ).rotation.z = a;
    }
    box(0.077, 0.24, 0.031, 0, 1.781, 0.55, white);
  } else if (i === 5 || i === 6) {
    const pico = i === 6,
      n = pico ? 20 : 7,
      w = pico ? 2 : 3.2,
      h = pico ? 5 : 3.86;
    box(w, h, 0.14, 0, 0, 0, pico ? green : black);
    for (const s of sides)
      for (let j = 0; j < n; j++) {
        let y = ((j - (n - 1) / 2) * h) / n;
        box(
          0.25,
          pico ? 0.17 : 0.32,
          0.16,
          s * (w / 2 - 0.11),
          y,
          0,
          gold,
          0.02,
        );
        disk(0.055, 0.17, s * (w / 2 - 0.145), y, 0, black);
        decal(
          0.16,
          0.092,
          s * (w / 2 - 0.36),
          y,
          0.074,
          String(s < 0 ? j + 1 : n * 2 - j),
          pico ? green : black,
        );
      }
    socket(0, h / 2 - 0.09, 0.18, pico ? 0.76 : 1.42);
    for (let j = 0; j < 28; j++)
      box(
        0.092,
        0.16,
        0.06,
        ((j % 7) - 3) * 0.17,
        0.66 + Math.floor(j / 7) * 0.18,
        0.095,
        j % 3 ? grey : silver,
        0.009,
      );
    if (pico) {
      box(1.31, 1.28, 0.19, 0, -1.2, 0.153, silver);
      decal(1.14, 0.21, 0, -1.21, 0.25, "Infineon", silver, grey);
      box(0.89, 0.89, 0.12, 0, 0.078, 0.13, black);
      decal(0.73, 0.16, 0, 0.07, 0.193, "RP2350");
      box(0.48, 0.4, 0.14, -0.38, 1.71, 0.151, silver);
      boot = disk(0.15, 0.15, -0.38, 1.71, 0.247, white);
      led(0.5, 2.16, 0.1, 0.077);
      decal(0.65, 0.13, 0.26, 1.71, 0.083, "BOOTSEL", green);
      decal(1.23, 0.13, 0, -2.14, 0.08, "Pico 2 W", green);
      for (const s of sides)
        for (const a of sides) screw(s * 0.62, a * 2.28, 0.08);
    } else {
      box(2.13, 2.65, 0.17, 0, -0.31, 0.27, grey);
      box(1.04, 1.51, 0.1, 0, -0.69, 0.39, "#b45c26");
      box(1.56, 1.44, 0.33, 0, 0.19, 0.57, black, 0.16);
      [0.72, 0.63, 0.56, 0.45, 0.35, 0.27].forEach((r, j) =>
        disk(
          r,
          0.12,
          0,
          0.19,
          0.75 + j * 0.08,
          [grey, black, grey, black, "#142c42", "#081322"][j],
        ),
      );
      disk(0.077, 0.03, -0.11, 0.31, 1.22, "#7eade1");
      box(1.91, 0.27, 0.2, 0, -1.4, 0.41, white);
      for (let j = 0; j < 20; j++)
        box(0.04, 0.22, 0.03, -0.86 + j * 0.09, -1.4, 0.52, silver);
      screw(-1.14, 1.31, 0.13, 0.19);
      box(0.37, 0.35, 0.18, 1.04, 1.22, 0.154, silver);
      disk(0.055, 0.02, 1.04, 1.22, 0.25, black);
      led(-1.16, -1.5, 0.12, 0.08);
    }
  } else if (i === 7) {
    box(4, 2.86, 1.46, 0, 0.3, 0, white, 0.24);
    box(3.81, 2.71, 0.22, 0, 0.3, 0.675, black, 0.11);
    display(3.37, 2.11, 0, 0.39, 0.79);
    led(0, -0.858, 0.78, 0.07);
    box(3.57, 0.72, 1.99, 0, -1.43, -0.05, grey, 0.14);
    for (let j = 0; j < 8; j++)
      disk(0.058, 0.15, (j - 3.5) * 0.19, -1.09, -0.83, gold).rotation.x = 0;
    for (const s of sides)
      disk(0.069, 0.05, s * 1.33, 1.73, 0, black).rotation.x = 0;
    bar = box(2, 0.04, 0.11, 0, 1.73, 0.32, "#16caed");
    bar.material = new T.MeshBasicMaterial();
  } else if (i === 8) {
    box(4.98, 3.21, 0.16, 0, 0, 0, "#ffca00");
    box(4.16, 3.02, 0.22, 0, 0, 0.17, black);
    display(3.91, 2.81, 0, 0, 0.283);
    for (const a of sides)
      for (const b of sides) screw(2.29 * a, 1.39 * b, 0.089, 0.133);
    socket(-2.23, 0.68, 0.19, 0.44);
    box(0.39, 0.76, 0.32, 2.29, 0, 0.21, white);
    led(-2.29, -0.86, 0.11, 0.076);
    parent = new T.Group();
    root.add(parent);
    parent.rotation.y = Math.PI;
    box(1.72, 2.31, 0.11, -1.05, 0, 0.13, green);
    box(1.52, 1.61, 0.19, -1.05, -0.21, 0.25, silver);
    decal(1.43, 0.23, -1.05, -0.2, 0.35, "ESP-WROOM-32", silver, black);
    for (let j = 0; j < 12; j++) {
      box(0.04, 0.32, 0.03, -1.74 + j * 0.12, 0.9, 0.2, gold);
      box(
        0.16,
        0.035,
        0.03,
        -1.68 + j * 0.12,
        0.9 + (j % 2 ? 0.16 : -0.16),
        0.2,
        gold,
      );
    }
    for (const a of sides)
      for (const b of sides) screw(2.29 * a, 1.39 * b, 0.089, 0.133);
    for (const a of sides)
      for (let j = 0; j < 14; j++) {
        box(
          0.15,
          0.055,
          0.05,
          -1.05 + a * 0.81,
          -0.94 + j * 0.117,
          0.19,
          gold,
          0,
        );
        box(
          0.16,
          0.048,
          0.049,
          0.94 + a * 0.46,
          -0.34 + j * 0.052,
          0.13,
          silver,
          0,
        );
      }
    for (let j = 0; j < 7; j++) {
      box(0.053, 0.28, 0.03, 0.27 + j * 0.22, -0.63, 0.09, "#e8a912", 0);
      box(
        0.15,
        0.08,
        0.09,
        0.27 + j * 0.22,
        0.61,
        0.124,
        j % 2 ? grey : silver,
      );
    }
    header(9, 1, 0.95, 0.18, 0.19);
    box(0.8, 0.8, 0.14, 0.94, 0, 0.16, black);
    decal(1.8, 0.19, 1, -0.98, 0.082, "ESP32-2432S028", "#ffca00", black);
  } else {
    box(5, 3.97, 0.15, 0, 0, -0.47, "#124534");
    for (const a of sides)
      for (const b of sides) screw(a * 2.27, b * 1.77, -0.39, 0.126);
    for (let j = 0; j < 2; j++) header(20, -0.32, 1.49 + j * 0.18, -0.28, 0.18);
    box(3.11, 2.88, 0.42, -0.42, -0.21, -0.13, black);
    for (let j = 0; j < 28; j++) {
      let u = (j - 13.5) * 0.11,
        l = 1.43 - Math.sqrt(Math.max(0, 1.19 ** 2 - u * u));
      for (const s of sides)
        box(
          0.062,
          l,
          0.68,
          u - 0.42,
          -0.21 + s * (1.43 - l / 2),
          0.406,
          grey,
          0.012,
        );
    }
    disk(1.2, 0.18, -0.42, -0.21, 0.19, black);
    ring(1.185, 0.053, -0.42, -0.21, 0.686, black);
    for (let j = 0; j < 5; j++) {
      const v = 1.32 - j * 0.69;
      box(1, 0.62, 0.76, 2.04, v, 0.001, j === 4 ? black : silver);
      if (j === 4) {
        disk(0.28, 0.52, 2.37, v, 0, black).rotation.z = Math.PI / 2;
        disk(0.19, 0.54, 2.37, v, 0, grey).rotation.z = Math.PI / 2;
      } else
        for (const s of j === 0 || j === 3 ? [0] : sides) {
          box(0.04, 0.49, 0.27, 2.54, v, s * 0.18, black);
          box(0.05, 0.38, 0.059, 2.55, v, s * 0.18, j === 0 ? gold : "#1478d5");
        }
    }
    led(-2.16, -1.28, -0.35, 0.085);
    parent = rotor;
    rotor.position.set(-0.42, -0.21, 0.52);
    for (let j = 0; j < 11; j++) {
      let a = (j * Math.PI * 2) / 11;
      const blade = part(
        new T.SphereGeometry(1, 22, 12),
        "#333941",
        0.738 * Math.cos(a),
        0.738 * Math.sin(a),
        0,
      );
      blade.scale.set(0.46, 0.186, 0.048);
      blade.rotation.set(0.46, 0, a + 0.49, "ZXY");
    }
    disk(0.44, 0.26, 0, 0, 0.036, black);
    disk(0.37, 0.04, 0, 0, 0.17, grey);
  }
  let lastScreen = "";
  return {
    root,
    update(t: number, m: number, x: number, y: number, dt: number) {
      const key = [
        m,
        Math.round(x * 50),
        Math.round(y * 50),
        [0, 1, 2, 3, 7].includes(i) ? Math.floor(t * 24) : 0,
      ].join("/");
      if (screen && key !== lastScreen) {
        lastScreen = key;
        draw(screen.c, i, m, t, x, y);
        screen.map.needsUpdate = true;
      }
      head.rotation.set(
        y * 0.19 + (m === 5 ? 0.17 * Math.sin(t * 6) : 0),
        x * 0.29,
        m === 1 ? 0.11 : 0,
      );
      if (i === 4) rotor.rotation.z = -m * 0.06283;
      if (i === 9) rotor.rotation.z -= dt * (m ? 16 : 1.8);
      if (boot) boot.position.z = 0.247 - (m ? 0.06 : 0);
      if (bar)
        (bar.material as T.MeshBasicMaterial).color.setHSL(
          m ? 0.35 : 0.52 + 0.16 * Math.sin(t * 3),
          1,
          0.58,
        );
      if (lamp) {
        const material = lamp.material as T.MeshBasicMaterial;
        material.color
          .set(
            i === 8
              ? "hsl(" + Math.floor((t * 100) % 360) + ",100%,55%)"
              : i === 3
                ? m === 1
                  ? "#ffac45"
                  : "#64eaff"
                : m
                  ? "#ff7629"
                  : "#41ff80",
          )
          .multiplyScalar(
            i === 6 && !m
              ? Math.sin(t * 5) < 0
                ? 0.08
                : 1
              : 0.89 + 0.4 * Math.sin(t * (m ? 10 : 4)),
          );
      }
    },
  };
}
