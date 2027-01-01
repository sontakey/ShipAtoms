"use client";
import { useState, useEffect } from "react";
import { FilterChips } from "./Filters";

export function RobotScene({
  art = "hero",
  children,
}: {
  art?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="pa-loop">
      <div className="pa-scene">
        <img
          srcSet={
            art.endsWith("hero")
              ? `/physical/${art}-small.webp 600w, /physical/${art}.webp 1050w`
              : undefined
          }
          sizes="(max-width:760px) 90vw, 560px"
          src={"/physical/" + art + ".webp"}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        {art === "hero" && <i aria-hidden="true" />}
      </div>
      {children}
    </div>
  );
}

export function SignalLoop() {
  const [expanded, expand] = useState(false);
  const [step, setStep] = useState("Sense");
  const [visible, show] = useState(true);
  const [distance, move] = useState(65);
  const stop = !visible || distance <= 30;
  return (
    <>
      <button
        type="button"
        className="pa-demo-toggle"
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
      >
        {expanded ? "Close rover demo" : "Try the rover demo"}
      </button>
      <RobotScene>
        <div className="pa-console">
          <FilterChips
            label="Walk through one camera frame"
            options={["Sense", "Think", "Act"]}
            value={step}
            onSelect={setStep}
          />
          <p aria-live="polite">
            {step === "Sense"
              ? visible
                ? "The camera sees a marker " + distance + " cm ahead."
                : "The camera lost the marker. Distance is unknown."
              : step === "Think"
                ? !visible
                  ? "No fresh reading. Reject the last command."
                  : stop
                    ? "At or inside the 30 cm boundary. Request a stop."
                    : "More than 30 cm away. Allow one 5 cm step."
                : stop
                  ? "Stopped. The controller blocks motion."
                  : "Ready. Advance 5 cm, then check the next frame."}
          </p>
          <div>
            <button
              onClick={() => {
                show(!visible);
                setStep("Sense");
              }}
            >
              {visible ? "Cover camera" : "Uncover camera"}
            </button>
            <button
              onClick={() => {
                if (step === "Act") {
                  if (stop) {
                    move(65);
                    show(true);
                  } else move(distance - 5);
                  setStep("Sense");
                } else setStep(step === "Sense" ? "Think" : "Act");
              }}
            >
              {step === "Act"
                ? stop
                  ? "Reset demo"
                  : "Move 5 cm"
                : step === "Sense"
                  ? "Next · Think"
                  : "Next · Act"}{" "}
              →
            </button>
          </div>
        </div>
      </RobotScene>
    </>
  );
}

export function Checklist({ id, tasks }: { id: string; tasks: string[] }) {
  const key = "shipatoms:lab:" + id;
  const [done, set] = useState<string[]>([]);
  const [local, save] = useState(true);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      set(Array.isArray(v) ? v : []);
    } catch {
      save(false);
    }
  }, [key]);
  return (
    <fieldset className="pa-list">
      <legend>
        Bench checklist · {tasks.filter((t) => done.includes(t)).length}/
        {tasks.length}
      </legend>
      {tasks.map((t) => (
        <label key={t}>
          <input
            type="checkbox"
            checked={done.includes(t)}
            onChange={(e) => {
              const next = e.target.checked
                ? [...done, t]
                : done.filter((v) => v !== t);
              set(next);
              try {
                localStorage.setItem(key, JSON.stringify(next));
              } catch {
                save(false);
              }
            }}
          />
          {t}
        </label>
      ))}
      <small>{local ? "Saved on this device" : "Session only"}</small>
    </fieldset>
  );
}
