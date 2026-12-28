"use client";
import { ActionButton } from "@/components/ShellKit";
import { Children, useState, type ReactNode } from "react";
import { FilterChips } from "@/components/Filters";
const paths = [
  [
    "Move a cube",
    "SO-101",
    "/projects/huggingface--lerobot",
    "Inspect a recorded demonstration. Mark the frame where the gripper closes.",
  ],
  [
    "Stop at a marker",
    "LeKiwi",
    "/physical-ai",
    "Run the rover demo. Compare a missing frame with a marker inside the stop boundary.",
  ],
  [
    "Balance on two legs",
    "Microduck",
    "/lessons/microduck",
    "Try a virtual step. Find the point where the support foot changes.",
  ],
];
export function PathPicker({ children }: { children: ReactNode }) {
  const [goal, choose] = useState("Move a cube");
  const [kit, own] = useState("Computer only");
  const index = paths.findIndex((p) => p[0] === goal);
  const [, robot, href, plan] = paths[index];
  return (
    <div className="pa-picker">
      <div>
        <strong>I want to</strong>
        <FilterChips
          label="Goal"
          options={paths.map((p) => p[0])}
          value={goal}
          onSelect={choose}
        />
        <strong>I have</strong>
        <FilterChips
          label="Available hardware"
          options={["Computer only", ...paths.map((p) => p[1])]}
          value={kit}
          onSelect={own}
        />
      </div>
      <div aria-live="polite" className="pa-grid">
        {kit === robot ? (
          Children.toArray(children)[index]
        ) : (
          <article>
            <small>Start without motors</small>
            <h3>{goal}</h3>
            <p>{plan}</p>
            <a href={href}>Open exercise →</a>
            {kit !== "Computer only" && (
              <ActionButton
                onClick={() => choose(paths.find((p) => p[1] === kit)![0])}
              >
                Switch to the {kit} build
              </ActionButton>
            )}
            <details>
              <summary>See the {robot} build</summary>
              {Children.toArray(children)[index]}
            </details>
          </article>
        )}
      </div>
    </div>
  );
}
