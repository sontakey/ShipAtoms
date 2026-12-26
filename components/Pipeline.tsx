"use client";
import { useState } from "react";
import Viewer from "./Viewer";
export default function Pipeline({ steps }: { steps: string[][] }) {
  const [step, change] = useState(0);
  return (
    <section id="pipeline" className="shelf">
      <div>
        <a className="eyebrow" href="/glossary/bits-to-atoms">
          Bits → DFM Gate → Atoms
        </a>
        <h2>Review before release</h2>
        {steps.map(([name, detail], i) => (
          <div key={name} className="step">
            <button
              aria-expanded={i === step}
              aria-controls={"step-" + i}
              onClick={() => change(i)}
            >
              <small>0{i + 1}</small>
              {name}
              <span>{step === i ? "−" : "+"}</span>
            </button>
            <div hidden={step !== i} id={"step-" + i}>
              <p>{detail}</p>
              <a
                href={
                  [
                    "/guides/code-first-eda",
                    "/glossary/dfm-dfa",
                    "/guides/fab-mcps-and-apis",
                  ][i]
                }
              >
                Read the {["design guide", "DFM notes", "factory guide"][i]} →
              </a>
            </div>
          </div>
        ))}
      </div>
      <Viewer step={step} names={steps.map((s) => s[0])} />
    </section>
  );
}
