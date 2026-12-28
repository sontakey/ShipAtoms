import type { Block } from "@/components/VoxelField";
export type Landmark = {
  kind: number;
  id: string;
  name: string;
  x: number;
  y: number;
  count: number;
  href: string;
};
const pine = "#22775e",
  leaf = "#65b994",
  lime = "#b9dfa2",
  mist = "#d2efe0",
  cream = "#ffefd5",
  apricot = "#ff9d64",
  ink = "#19493e";
export function landscape(nodes: Landmark[], small: boolean, active: string) {
  const blocks: Block[] = [];
  for (const [index, n] of nodes.entries()) {
    const u = (n.x - 50) * 0.12,
      v = (n.y - 50) * 0.08;
    const a = u / Math.sqrt(2) + v * Math.sqrt(1.5),
      b = -u / Math.sqrt(2) + v * Math.sqrt(1.5);
    const chosen = n.id === active;
    const unit =
      (small ? 1.66 : 1) *
      (n.kind === 0 ? 0.335 : n.kind === 1 ? (chosen ? 0.285 : 0.205) : 0.238);
    const angle =
      n.kind === 0 && index % 3 === 1 ? -0.36 : 0.12 * Math.sin(index * 2);
    function cube(i: number, h: number, j: number, c: string, k = 1) {
      const dx = (i * Math.cos(angle) - j * Math.sin(angle)) * unit,
        dz = (i * Math.sin(angle) + j * Math.cos(angle)) * unit;
      blocks.push([a + dx, h * unit, b + dz, unit * k, c, a, b]);
    }
    function tree(x: number, z: number, h: number) {
      cube(x, 0.54, z, "#935e44", 0.28);
      cube(x, 0.94, z, pine, 0.77);
      cube(x, 1.46, z, leaf, 0.62);
      if (h > 1) cube(x, 1.9, z, lime, 0.41);
    }
    const r = n.kind === 0 ? 3 : 2;
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.23) continue;
        const height = n.kind === 0 ? 0.12 * Math.sin(i * 2 + j + index) : 0;
        const top =
          n.kind === 0
            ? [mist, "#a8d6aa", "#bfdfad", "#96cabb"][
                Math.abs(i * 3 + j + index) % 4
              ]
            : n.kind === 1
              ? chosen
                ? "#ffe0ad"
                : mist
              : "#b9e0d9";
        cube(i, height - 0.32, j, top, 0.995);
        if (d < r - 0.2)
          cube(
            i,
            -1.25,
            j,
            n.kind === 2 ? "#609992" : d < 1.5 ? pine : "#79b997",
            0.98,
          );
        if (n.kind === 0 && d < 1.65) cube(i, -2.15, j, "#4b937c", 0.9);
      }
    if (n.kind === 0) {
      const motif = /robot|physical-ai/.test(n.id)
        ? 1
        : /voice|audio/.test(n.id)
          ? 0
          : /e-ink|display/.test(n.id)
            ? 2
            : index % 4;
      if (motif === 0) {
        for (let i = -2; i <= 2; i++) {
          const h = [1.2, 2.5, 3.5, 1.85, 1][i + 2];
          for (let j = 0; j < h; j += 0.68)
            cube(
              i * 0.7,
              j + 0.54,
              -0.48,
              j + 0.68 >= h ? apricot : j > 1 ? leaf : pine,
              0.65,
            );
        }
        tree(-1.65, 1.32, 2);
        tree(1.65, 1, 1);
      } else if (motif === 1) {
        cube(0, 0.72, 0, pine, 1.25);
        for (let i = -1; i <= 1; i++)
          for (let j = 0; j <= 1; j++)
            for (let k = -1; k <= 0; k++)
              cube(i * 0.91, 1.72 + j * 0.91, k * 0.91, cream, 0.925);
        for (let i = -1; i <= 1; i++) cube(0.88 * i, 2.12, 0.53, ink, 0.89);
        for (const s of [-1, 1]) {
          cube(s * 0.7, 2.19, 0.97, "#c0ffc5", 0.31);
          cube(s * 1.57, 2.17, -0.36, apricot, 0.56);
        }
        cube(0, 3.21, -0.4, ink, 0.22);
        cube(0, 3.56, -0.4, apricot, 0.46);
        tree(-1.58, 1.4, 1);
      } else if (motif === 3) {
        // A miniature fabrication gantry with a suspended print head.
        for (const side of [-1, 1]) {
          for (let h = 0; h < 5; h++)
            cube(
              side * 1.55,
              0.62 + h * 0.64,
              -0.65,
              h === 4 ? apricot : ink,
              0.64,
            );
          tree(side * 1.72, 1.24, 2);
        }
        for (let i = -2; i <= 2; i++) cube(i * 0.61, 3.18, -0.65, leaf, 0.62);
        cube(0.35, 2.64, -0.65, cream, 0.86);
        cube(0.35, 2.07, -0.65, apricot, 0.38);
        for (let i = -1; i <= 1; i++)
          for (let k = -1; k <= 1; k++)
            cube(i * 0.62, 0.56, k * 0.62, apricot, 0.6);
        cube(0, 1.15, 0, cream, 0.64);
      } else {
        for (let i = -2; i <= 2; i++)
          for (let j = 0; j < 4; j++)
            cube(
              i * 0.69,
              0.54 + j * 0.69,
              -0.8,
              j === 3 || Math.abs(i) === 2 || !j
                ? ink
                : i === 1 && j === 2
                  ? apricot
                  : j === 2
                    ? cream
                    : leaf,
              0.678,
            );
        tree(1.95, 0.6, 2);
        tree(-1.67, 1.12, 2);
        tree(-0.98, 1.6, 1);
      }
      for (const [x, z] of [
        [1.1, 1.9],
        [-0.4, 2.35],
        [2.32, -0.82],
      ])
        cube(x, 0.42, z, apricot, 0.32);
    } else if (n.kind === 1) {
      const levels = 1 + (index % 3);
      if (index % 3 === 1) {
        for (const s of [-1, 1])
          for (let i = 0; i < 3; i++)
            cube(
              s * 0.65,
              0.49 + i * 0.58,
              -0.36,
              i === 2 ? apricot : pine,
              0.6,
            );
        cube(0, 2.19, -0.36, cream, 0.74);
        tree(-0.74, 0.98, 1);
        if (chosen) cube(0, 3.12, -0.36, apricot, 0.47);
        continue;
      }
      if (index % 3 === 2) {
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++)
            cube(i * 0.72, 0.64, j * 0.72, i === j ? apricot : leaf, 0.7);
        cube(0, 1.33, 0, ink, 0.88);
        cube(0, 2.02, 0, chosen ? apricot : cream, 0.59);
        continue;
      }
      for (let i = -1; i <= 1; i++) {
        for (let j = 0; j < (i === 0 ? levels + 1 : 1); j++)
          cube(
            i * 0.78,
            0.62 + j * 0.75,
            -0.25,
            i === 0
              ? j === levels
                ? apricot
                : chosen
                  ? "#ed8750"
                  : pine
              : leaf,
            0.76,
          );
      }
      if (chosen) {
        cube(0, 1.83 + levels * 0.75, -0.25, apricot, 0.5);
        tree(-1.1, 0.72, 1);
      } else cube(0.82, 0.51, 0.88, cream, 0.47);
    } else {
      if (index % 3 === 0) {
        for (let i = -1; i <= 1; i++)
          for (let j = 0; j < 3; j++)
            if (i || j === 2)
              cube(
                i * 0.78,
                j * 0.72 + 0.58,
                0,
                j === 2 ? "#70c9bb" : "#28746c",
                0.76,
              );
        cube(0, 0.61, 0, apricot, 0.57);
      } else if (index % 3 === 1) {
        for (const side of [-1, 1])
          for (let j = 0; j < 2; j++)
            cube(
              side * 0.62,
              0.7 + j * 0.82,
              side * 0.25,
              j === 1 ? "#5bb4a3" : pine,
              0.92,
            );
        cube(0, 2.35, 0, apricot, 0.62);
      } else
        for (let x = -1; x <= 1; x++)
          for (let z = -1; z <= 1; z++) {
            cube(
              x * 0.72,
              0.56,
              z * 0.72,
              x === 0 && z === 0 ? apricot : "#387f79",
              0.69,
            );
            if ((x + z + index) % 3 === 0)
              cube(x * 0.72, 1.15, z * 0.72, "#85c6ba", 0.53);
          }
      for (const s of [-1, 1])
        for (let i = -1; i <= 1; i++) cube(i * 0.62, 0.37, s * 1.4, gold, 0.27);
    }
  }
  return blocks;
}
const gold = "#ffba76";
