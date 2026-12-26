"use client";
import { useState } from "react";
import { processes } from "@/lib/spec";
export function Allowance({ method }: { method: number }) {
  const [shaft, change] = useState("20"),
    [clearance, set] = useState("0.2");
  const [name, rate, floor] = processes[method];
  const target = Number(shaft) + Number(clearance);
  // Solve D - max(floor, D * rate/100) >= target for a single printed bore.
  const bore =
    Math.ceil(
      Math.max(target + floor, target / (1 - rate / 100)) * 100 - 1e-8,
    ) / 100;
  return (
    <details
      className="allowance"
      onChange={() =>
        window.dispatchEvent(
          new CustomEvent("shipatoms", { detail: "tool_used" }),
        )
      }
    >
      <summary>Calculate a sliding clearance +</summary>
      <h3>Printed hole around a measured shaft</h3>
      <p>
        This separate fit check uses your selected {name} process. Use the
        largest measured shaft diameter and the total free gap you want across
        the diameter. The starting values are editable examples.
      </p>
      <div className="flex flex-wrap gap-4">
        <label>
          Shaft diameter (mm)
          <input
            type="number"
            min=".01"
            step=".01"
            value={shaft}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <label>
          Required gap (mm)
          <input
            type="number"
            min="0"
            step=".01"
            value={clearance}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <output aria-live="polite">
        {Number(shaft) > 0 &&
        clearance !== "" &&
        Number(clearance) >= 0 &&
        Number.isFinite(bore)
          ? "Model bore Ø " + bore.toFixed(2) + " mm"
          : "Enter a positive diameter and a nonnegative gap."}
      </output>
      <p>
        Choose the smallest bore whose low tolerance limit still clears the
        shaft and gap. Round up to 0.01 mm. A printed shaft has its own
        variation, so measure it first. This allowance does not apply to the
        insert pocket.
      </p>
    </details>
  );
}
