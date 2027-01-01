// Seven rows of 0.20 mm silk. Mirrored in board coordinates so the legend
// reads left-to-right when viewed from the back, including in the Gerber.
const letters: Record<string, number[]> = {
  M: [17, 27, 21, 21, 17, 17, 17],
  a: [0, 0, 14, 1, 15, 17, 15],
  d: [1, 1, 15, 17, 17, 17, 15],
  e: [0, 0, 14, 17, 31, 16, 15],
  t: [4, 4, 31, 4, 4, 4, 3],
  S: [15, 16, 16, 14, 1, 1, 30],
  h: [16, 16, 30, 17, 17, 17, 17],
  i: [4, 0, 12, 4, 4, 4, 14],
  p: [0, 30, 17, 17, 30, 16, 16],
  A: [14, 17, 17, 31, 17, 17, 17],
  o: [0, 0, 14, 17, 17, 17, 14],
  m: [0, 0, 26, 21, 21, 21, 21],
  s: [0, 0, 15, 16, 14, 1, 30],
};
export function signatureLetters(W: number, H: number, template: number) {
  const line = "Made at ShipAtoms";
  const top = H - (template === 4 ? 73 : template === 2 ? 28 : 20);
  const end = Math.floor((W + line.length * 6) / 2);
  return Array.from(line).flatMap((letter, i) => {
    const right = end - i * 6;
    return letters[letter]
      ? [
          {
            rows: letters[letter],
            top,
            bottom: top + 7,
            right,
            left: right - 5,
          },
        ]
      : [];
  });
}

export function signature(W: number, H: number, template: number) {
  const bits = new Uint8Array(W * H);
  for (const { rows, top, right } of signatureLetters(W, H, template))
    rows.forEach((row, j) => {
      for (let k = 0; k < 5; k++)
        if (row & (16 >> k)) bits[(top + j) * W + right - 1 - k] = 1;
    });
  return bits;
}
