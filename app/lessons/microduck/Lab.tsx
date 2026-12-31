"use client";
import { Download } from "@/components/Download";
import { useEffect, useRef, useState } from "react";
import { Panel } from "@/components/LibraryKit";
import { Range, Save } from "../Controls";
import { initial, moves, pose, stand, valid, type Step } from "./motion";
import { bodies } from "@/public/models/microduck/kinematics.json";
const roles: Record<string, string> = {
  hip_yaw: "Turns the leg inward or outward",
  hip_roll: "Shifts the leg sideways",
  hip_pitch: "Swings the thigh forward and back",
  knee: "Folds the lower leg",
  ankle: "Changes the foot angle",
  neck_pitch: "Raises or lowers the neck",
  head_pitch: "Nods the head",
  head_yaw: "Looks left or right",
  head_roll: "Tilts the head sideways",
};
export const joints = bodies.flatMap((b) => (b.joint ? [b.joint] : []));
function jointLabel(name: string) {
  return name[0].toUpperCase() + name.slice(1).replaceAll("_", " ");
}
const deg = (r: number) => Math.round((r * 180) / Math.PI);
function Settings({
  step: s,
  edit,
}: {
  step: Step;
  edit: (patch: Partial<Step>) => void;
}) {
  const walk =
    s.move === "Walk Forward" ||
    s.move === "Waddle" ||
    s.move === "Custom pose";
  return (
    <>
      {s.move === "Custom pose" && (
        <>
          <Range
            label="Head yaw (°)"
            min={-170}
            max={170}
            step={1}
            value={s.yaw}
            change={(yaw) => edit({ yaw })}
          />
          <Range
            label="Head pitch (°)"
            min={-90}
            max={90}
            step={1}
            value={s.pitch}
            change={(pitch) => edit({ pitch })}
          />
        </>
      )}
      {s.move !== "Pause" && (
        <Range
          label="Speed (cycles/s)"
          min={0.25}
          max={2}
          value={s.speed}
          change={(speed) => edit({ speed })}
        />
      )}
      {walk && (
        <>
          <Range
            label="Stride length (relative)"
            value={s.stride}
            change={(stride) => edit({ stride })}
          />
          {s.move !== "Custom pose" && (
            <label>
              <input
                type="checkbox"
                checked={s.bob}
                onChange={(e) => edit({ bob: e.target.checked })}
              />{" "}
              Head bob
            </label>
          )}
        </>
      )}
    </>
  );
}
export default function Lab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [joint, select] = useState(joints[0]),
    [angles, setAngles] = useState(stand),
    [gait, setGait] = useState(initial),
    [steps, setSteps] = useState<Step[]>([
      initial,
      { ...initial, move: "Nod", duration: 1 },
    ]),
    [active, setActive] = useState(-1),
    [error, fail] = useState(false);
  const [rig] = useState(() => ({
    selected: joints[0].name,
    angles: { ...stand },
    steps: [initial],
    index: -1,
    paused: false,
    time: 0,
    last: 0,
    pick(name: string) {
      select(joints.find((j) => j.name === name)!);
      this.selected = name;
    },
    sample(now: number) {
      if (this.index < 0) return this.angles;
      if (this.last) this.time += (now - this.last) / 1000;
      this.last = now;
      let s = this.steps[this.index];
      if (this.index > 0 && this.time >= s.duration) {
        this.time = 0;
        this.index = this.index === this.steps.length - 1 ? -1 : this.index + 1;
        setActive(this.index);
        if (this.index < 0) {
          setAngles(this.angles);
          return this.angles;
        }
        s = this.steps[this.index];
      }
      if (s.move !== "Pause") this.angles = pose(s, this.time);
      return this.angles;
    },
  }));
  useEffect(() => {
    let dead = false,
      dispose: (() => void) | undefined;
    const el = canvas.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("../../microduck/model")
        .then(({ mount }) => {
          if (!dead)
            return mount(el, { color: "classic", pose: -1 }, rig).then((fn) => {
              if (dead) fn();
              else dispose = fn;
            });
        })
        .catch(() => fail(true));
    });
    observer.observe(el);
    return () => {
      dead = true;
      observer.disconnect();
      dispose?.();
    };
  }, [rig]);
  function stop(next = rig.angles) {
    rig.paused = rig.index === 0 && next === rig.angles;
    rig.index = -1;
    setActive(-1);
    rig.angles = { ...next };
    setAngles(rig.angles);
  }
  function play(index: number) {
    rig.steps = [gait, ...steps];
    rig.index = index;
    rig.last = 0;
    if (index !== 0 || !rig.paused) rig.time = 0;
    rig.paused = false;
    setActive(index);
  }
  const json = JSON.stringify(
    {
      format: "ShipAtoms kinematic behavior sequence",
      robot: "Microduck",
      units: "seconds, cycles/s, degrees, normalized stride",
      steps,
    },
    null,
    2,
  );
  return (
    <div className="lab">
      <div className="lab-preview">
        {error ? (
          <p>3D unavailable. Enable WebGL and reload to inspect motion.</p>
        ) : (
          <canvas
            className="duck"
            ref={canvas}
            tabIndex={0}
            aria-label="Microduck. Drag or use arrows to rotate. Select a limb to inspect its joint."
          />
        )}
        <div className="pose-tools">
          <small aria-live="polite">
            {active < 0
              ? "Inspecting " + jointLabel(joint.name)
              : active === 0
                ? gait.move
                : "Step " +
                  active +
                  " / " +
                  steps.length +
                  " · " +
                  steps[active - 1].move}
          </small>
          <div className="actions">
            {active >= 0 && <button onClick={() => stop()}>Pause</button>}
            <button onClick={() => stop(stand)}>Reset pose</button>
          </div>
        </div>
      </div>
      <div>
        <Panel title="Servo map" id="servo">
          <p>
            Drag to rotate. Tap a moving part or choose a servo below. The green
            dot marks the selected pivot.{" "}
            <Download url="/models/microduck/ATTRIBUTION.txt">
              Pollen Robotics · Apache-2.0
            </Download>
          </p>
          <p>
            Try the left hip pitch, then the knee. Notice which parts travel
            with each joint.
          </p>
          <strong>{jointLabel(joint.name)}</strong>{" "}
          <small className="joint-id">{joint.name}</small>
          <p>
            {roles[joint.name.replace(/^(left|right)_/, "")]}. Local axis [
            {joint.axis.join(", ")}]. Model limits{" "}
            {joint.range.map(deg).join(" to ")}° (
            {joint.range.map((x) => x.toFixed(3)).join(" to ")} rad). These
            limits do not guarantee collision-free hardware motion.
          </p>
          <Range
            label={jointLabel(joint.name) + " angle (°)"}
            min={deg(joint.range[0])}
            max={deg(joint.range[1])}
            step={1}
            value={deg(angles[joint.name])}
            change={(v) =>
              stop({ ...rig.angles, [joint.name]: (v * Math.PI) / 180 })
            }
          />
          <p>
            Each joint uses one Dynamixel XL330-M288-T bus servo. The servos
            share a daisy-chained TTL UART serial connection.
          </p>
          <div className="map">
            {joints.map((j) => (
              <button
                key={j.name}
                aria-pressed={j === joint}
                onClick={() => rig.pick(j.name)}
              >
                {jointLabel(j.name)}
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Kinematic gait simulation" id="gait">
          <p>
            Walk in place using Pollen Robotics’{" "}
            <a href="/models/microduck/kinematics.json">kinematics.json</a>{" "}
            joint hierarchy. Stride scales leg swing. For gravity, balance and
            foot contact, use the{" "}
            <a href="https://huggingface.co/spaces/pollen-robotics/microduck-simulator">
              official MuJoCo WASM + ONNX RL simulator
            </a>
            . This preview has no rigid-body physics.
          </p>
          <div className="actions">
            {moves.slice(0, 4).map((move) => (
              <button
                key={move}
                aria-pressed={move === gait.move}
                onClick={() => {
                  const g = { ...gait, move };
                  setGait(g);
                  rig.steps[0] = g;
                }}
              >
                {move === "Walk Forward" ? "Walk" : move}
              </button>
            ))}
          </div>
          <Settings
            step={gait}
            edit={(v) => {
              const g = { ...gait, ...v };
              setGait(g);
              rig.steps[0] = g;
            }}
          />
          <div className="actions">
            <button onClick={() => (active === 0 ? stop() : play(0))}>
              {active === 0 ? "Pause gait" : "Play gait"}
            </button>
          </div>
        </Panel>
        <Panel title="Behavior sequence" id="sequence">
          <p>
            Steps run once in order. Pause holds the previous pose. Custom poses
            set absolute head angles. Increase stride from zero to walk while
            holding the head steady.
          </p>
          <div className="actions">
            <button
              disabled={!valid(steps)}
              onClick={() => (active > 0 ? stop() : play(1))}
            >
              {active > 0 ? "Stop sequence" : "Play sequence"}
            </button>
          </div>
          {steps.map((s, i) => {
            function edit(v: Partial<Step>) {
              setSteps(
                steps.map((item, k) => (k === i ? { ...item, ...v } : item)),
              );
            }
            function swap(k: number) {
              const next = steps.slice();
              next[i] = steps[k];
              next[k] = s;
              setSteps(next);
            }
            return (
              <fieldset
                key={i}
                disabled={active > 0}
                className={active === i + 1 ? "current" : ""}
              >
                <legend>Step {i + 1}</legend>
                <select
                  aria-label={"Action " + (i + 1)}
                  value={s.move}
                  onChange={(e) =>
                    edit({
                      move: e.target.value as Step["move"],
                      stride:
                        e.target.value === "Custom pose"
                          ? 0
                          : s.stride || initial.stride,
                    })
                  }
                >
                  {moves.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <Range
                  label="Duration (s)"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={s.duration}
                  change={(duration) => edit({ duration })}
                />
                <Settings step={s} edit={edit} />
                <div className="actions">
                  <button disabled={!i} onClick={() => swap(i - 1)}>
                    Up
                  </button>
                  <button
                    disabled={i === steps.length - 1}
                    onClick={() => swap(i + 1)}
                  >
                    Down
                  </button>
                  <button
                    disabled={steps.length === 1}
                    onClick={() => setSteps(steps.filter((_, k) => k !== i))}
                  >
                    Remove
                  </button>
                </div>
              </fieldset>
            );
          })}
          <button
            disabled={active > 0}
            onClick={() => setSteps([...steps, { ...gait }])}
          >
            Add step
          </button>
          <p>
            ShipAtoms kinematic behavior sequence · JSON for this preview only.
          </p>
          <Save text={json} name="microduck.json" />
          <details>
            <summary>View JSON</summary>
            <pre>{json}</pre>
          </details>
        </Panel>
      </div>
    </div>
  );
}
