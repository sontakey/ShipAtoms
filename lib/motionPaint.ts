export type Context = CanvasRenderingContext2D;
export type Point = [number, number];
type Paint = string | CanvasGradient;
const { PI, exp } = Math;
export const tau = PI * 2;
export const mint = "#95ffca",
  ice = "#7ce1ff",
  ember = "#ffab70",
  bone = "#edfdf5";
export const wrap = (n: number) => n - Math.floor(n);
export const bell = (x: number) => exp(-x * x);
export const fade = (n: number) => Math.min(1, Math.max(0, n));

export function stroke(
  c: Context,
  points: Point[],
  color: Paint,
  width = 1,
  alpha = 1,
  fill?: Paint,
) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.globalAlpha = alpha;
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

export function dot(
  c: Context,
  [x, y]: Point,
  r: number,
  color: Paint,
  alpha = 1,
) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.globalAlpha = alpha;
  c.fill();
}

export function glow(
  c: Context,
  p: Point,
  radius: number,
  color: string,
  alpha = 1,
) {
  const [x, y] = p;
  const light = c.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(0.32, color + "52");
  light.addColorStop(1, color + "00");
  dot(c, p, radius, light, alpha);
}

export function spark(c: Context, p: Point, color: string, size = 5) {
  glow(c, p, size * 7, color, 0.47);
  dot(c, p, size, color);
  dot(c, p, size * 0.48, bone);
}

export function curve(count: number, at: (u: number) => Point): Point[] {
  return Array.from({ length: count + 1 }, (_, i) => at(i / count));
}

export function ring(
  c: Context,
  [x, y]: Point,
  r: number,
  aspect: number,
  color: Paint,
  width = 1,
  alpha = 1,
) {
  c.beginPath();
  c.ellipse(x, y, r, r * aspect, 0, 0, tau);
  c.strokeStyle = color;
  c.globalAlpha = alpha;
  c.lineWidth = width;
  c.stroke();
}

export function gradient(c: Context, from: Point, to: Point, colors: string[]) {
  const g = c.createLinearGradient(...from, ...to);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
