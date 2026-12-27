export const expressions = [
  "Neutral",
  "Happy",
  "Angry",
  "Sad",
  "Doubt",
  "Sleepy",
] as const;
export type Face = {
  expression: (typeof expressions)[number];
  h: number;
  v: number;
  mouth: number;
  eyes: number;
  blink: boolean;
  text: string;
  primary: string;
  background: string;
};
export const initial: Face = {
  expression: "Neutral",
  h: 0,
  v: 0,
  mouth: 0,
  eyes: 1,
  blink: false,
  text: "",
  primary: "#ffffff",
  background: "#191d23",
};
export function rgb565(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return (
    "0x" +
    (((n >> 8) & 0xf800) | ((n >> 5) & 0x7e0) | ((n >> 3) & 31))
      .toString(16)
      .padStart(4, "0")
      .toUpperCase()
  );
}
export function sketch(f: Face) {
  const gaze = [f.v, f.h].map((x) => x.toFixed(2) + "f").join(", ");
  return `#include <M5Unified.h>
#include <Avatar.h>
using namespace m5avatar;

Avatar avatar;

void setup() {
  auto cfg = M5.config();
  M5.begin(cfg);
  ColorPalette cp;
  cp.set(COLOR_PRIMARY, ${rgb565(f.primary)});
  cp.set(COLOR_BACKGROUND, ${rgb565(f.background)});
  avatar.setColorPalette(cp);
  avatar.init(8);
  avatar.setExpression(Expression::${f.expression});
  avatar.setMouthOpenRatio(${f.mouth.toFixed(2)}f);
  avatar.setEyeOpenRatio(${f.eyes.toFixed(2)}f);
  avatar.setLeftGaze(${gaze});
  avatar.setRightGaze(${gaze});
  avatar.setIsAutoBlink(${f.blink});${f.text ? "\n  avatar.setSpeechText(" + JSON.stringify(f.text) + ");" : ""}
}

void loop() {
  M5.update();
  delay(10);
}
`;
}
export function paint(canvas: HTMLCanvasElement, f: Face, closed = false) {
  const c = canvas.getContext("2d")!;
  c.fillStyle = f.background;
  c.fillRect(0, 0, 320, 240);
  c.fillStyle = c.strokeStyle = f.primary;
  c.lineWidth = 6;
  c.lineCap = "round";
  const mood = f.expression;
  for (const side of [-1, 1]) {
    const x = 160 + side * 72 + f.h * 21,
      y = 106 + f.v * 18;
    const open = closed
      ? 0
      : f.eyes *
        (mood === "Sleepy" ? 0.25 : mood === "Doubt" && side === 1 ? 0.55 : 1);
    c.beginPath();
    c.ellipse(x, y, 12, Math.max(2, 16 * open), 0, 0, Math.PI * 2);
    c.fill();
    if (mood !== "Neutral") {
      const slope =
        mood === "Angry"
          ? 10
          : mood === "Sad"
            ? -10
            : mood === "Doubt"
              ? side * 7
              : 0;
      const top = y - (mood === "Doubt" && side === -1 ? 44 : 30);
      c.beginPath();
      c.moveTo(x - side * 19, top + slope);
      c.quadraticCurveTo(
        x,
        top - (mood === "Happy" ? 16 : 0),
        x + side * 19,
        top - slope,
      );
      c.stroke();
    }
  }
  const bend =
    mood === "Happy" ? 32 : mood === "Sad" || mood === "Angry" ? -22 : 0;
  c.beginPath();
  c.moveTo(116, 164);
  c.quadraticCurveTo(160, 164 + bend - 23 * f.mouth, 204, 164);
  c.quadraticCurveTo(160, 164 + bend + 54 * f.mouth, 116, 164);
  c.fill();
  c.stroke();
  if (f.text) {
    c.beginPath();
    c.roundRect(12, 7, 296, 34, 12);
    c.fill();
    c.beginPath();
    c.moveTo(50, 39);
    c.lineTo(65, 51);
    c.lineTo(70, 39);
    c.fill();
    c.fillStyle = f.background;
    c.textAlign = "center";
    c.font = "bold 18px sans-serif";
    c.fillText(f.text, 160, 30, 272);
  }
  canvas.dispatchEvent(new Event("paint"));
}
