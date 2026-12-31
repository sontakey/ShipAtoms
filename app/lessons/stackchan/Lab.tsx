"use client";
import { Download } from "@/components/Download";
import HardwareModelViewer from "@/components/HardwareModelViewer";
import { Panel } from "@/components/LibraryKit";
import { useEffect, useRef, useState } from "react";
import { Range, Save } from "../Controls";
import { initial, expressions, rgb565, paint, sketch } from "./avatar";
export default function Lab() {
  const [face, set] = useState(initial),
    lcd = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = lcd.current!;
    paint(canvas, face);
    if (!face.blink || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let timer: number;
    const interval = setInterval(() => {
      paint(canvas, face, true);
      timer = window.setTimeout(() => paint(canvas, face), 150);
    }, 3300);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [face]);
  const code = sketch(face);
  return (
    <div className="lab">
      <div className="lab-preview">
        <HardwareModelViewer slug="m5stack-stackchan" display={lcd} />
        <figure>
          <canvas
            className="lcd"
            width={320}
            height={240}
            ref={lcd}
            aria-label="CoreS3 face preview"
          />
          <figcaption>LCD preview</figcaption>
        </figure>
      </div>
      <div>
        <Panel title="Face editor" id="face">
          <p>
            CoreS3 · 320 × 240 pixels. Both views approximate the Avatar
            drawing. Reduced motion suppresses preview blinking.{" "}
            <Download url="/models/showcase/ATTRIBUTION.txt">
              M5Stack K151 model · MIT
            </Download>
          </p>
          <p>
            Choose Doubt and shift the gaze sideways. Watch how one raised
            eyebrow changes the expression.
          </p>
          <div className="actions">
            {expressions.map((expression) => (
              <button
                key={expression}
                aria-pressed={face.expression === expression}
                onClick={() => set({ ...face, expression })}
              >
                {expression}
              </button>
            ))}
          </div>
          {(["h", "v", "mouth", "eyes"] as const).map((key, i) => (
            <Range
              key={key}
              label={
                [
                  "Horizontal gaze",
                  "Vertical gaze",
                  "Mouth open ratio",
                  "Eye open ratio",
                ][i]
              }
              value={face[key]}
              min={i < 2 ? -1 : 0}
              change={(v) => set({ ...face, [key]: v })}
            />
          ))}
          <label>
            <input
              type="checkbox"
              checked={face.blink}
              onChange={(e) => set({ ...face, blink: e.target.checked })}
            />{" "}
            Auto-blink
          </label>
          <div className="actions">
            <label>
              Speech balloon{" "}
              <input
                type="text"
                maxLength={26}
                placeholder="Short phrase"
                value={face.text}
                onChange={(e) => set({ ...face, text: e.target.value })}
              />
            </label>
          </div>
          <p>
            RGB565 packs red, green and blue into 5, 6 and 5 bits. Compare the
            hex values as you change the palette.
          </p>
          <div className="actions">
            {[
              ["Chalk", "#ffffff", "#191d23"],
              ["Mint", "#9affcd", "#103431"],
              ["Ink", "#172240", "#ffdf89"],
            ].map(([name, primary, background]) => (
              <button
                key={name}
                onClick={() => set({ ...face, primary, background })}
              >
                {name}
              </button>
            ))}
          </div>
          {(["primary", "background"] as const).map((key) => (
            <div className="actions" key={key}>
              <label>
                {key === "primary" ? "Primary" : "Background"}{" "}
                <input
                  type="color"
                  value={face[key]}
                  onChange={(e) => set({ ...face, [key]: e.target.value })}
                />
              </label>
              <output>
                {face[key]} → {rgb565(face[key])}
              </output>
            </div>
          ))}
          <button onClick={() => set(initial)}>Reset face</button>
        </Panel>
        <Panel title="Arduino sketch" id="sketch">
          <p>
            Generated from verified{" "}
            <a href="https://github.com/meganetaaan/m5stack-avatar">
              meganetaaan/m5stack-avatar
            </a>{" "}
            and <a href="https://github.com/m5stack/M5Unified">M5Unified</a>{" "}
            APIs. The browser preview does not test hardware.
          </p>
          <p>
            Install M5Unified and M5Stack-Avatar in Arduino IDE or PlatformIO.
            Select M5Stack CoreS3 or Core2, connect over USB, then compile and
            flash. Font coverage and 8-bit palette rendering can differ on the
            device.
          </p>
          <Save name="StackChan.ino" text={code} />
          <pre>{code}</pre>
        </Panel>
      </div>
    </div>
  );
}
