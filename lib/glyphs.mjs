// Five-bit rows. The characters are drawn from binary, hex and common element symbols.
const font = {
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  H: [17, 17, 17, 31, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  S: [15, 16, 16, 14, 1, 1, 30],
  i: [4, 0, 12, 4, 4, 4, 14],
  u: [0, 0, 17, 17, 17, 19, 13],
  "+": [0, 4, 4, 31, 4, 4, 0],
};
const colors = [
  [116, 255, 82],
  [46, 246, 153],
  [68, 212, 255],
  [193, 255, 90],
  [121, 153, 255],
  [54, 255, 106],
  [251, 193, 82],
  [46, 233, 217],
];
export const columns = 48,
  rows = 32,
  cellW = 6,
  cellH = 8;
export const width = columns * cellW,
  height = rows * cellH;
export function glyphs() {
  const pixels = new Uint8Array(width * height * 4);
  let state = 1969;
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  const labels = [
    "01",
    "10",
    "01",
    "10",
    "00",
    "11",
    "Si",
    "Cu",
    "C6",
    "H2",
    "N7",
    "O8",
    "P1",
    "F9",
    "A4",
    "B3",
    "D5",
    "E+",
    "0A",
    "1F",
  ];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x += 2) {
      const group = labels[Math.floor(random() * labels.length)];
      const rgb = colors[Math.floor(random() * colors.length)];
      for (let n = 0; n < 2; n++) {
        const code = font[group[n]];
        for (let a = 0; a < cellW; a++)
          for (let b = 0; b < cellH; b++) {
            const i = 4 * ((y * cellH + b) * width + (x + n) * cellW + a);
            const lit = b > 0 && b <= 7 && a < 5 && code[b - 1] & (16 >> a);
            pixels.set(rgb, i);
            pixels[i + 3] = lit ? 255 : 0;
          }
      }
    }
  return pixels;
}
