import {track} from "@/lib/analytics";
import { useState } from "react";
export function Range({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.05,
  change,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  change: (v: number) => void;
}) {
  return (
    <label className="dial">
      {label} <output>{Number(value.toFixed(2))}</output>
      <input
        type="range"
        aria-label={label}
        {...{ min, max, step, value }}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
export function Save({ name, text }: { name: string; text: string }) {
  const [status, set] = useState("");
  return (
    <div className="actions">
      <a
        download={name}
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
      >
        Download {name}
      </a>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
          if(name.endsWith("ino")) track("copy_code");
            set("Copied");
          } catch {
            set("Clipboard unavailable. Select the text below.");
          }
        }}
      >
        Copy {name.endsWith("ino") ? "code" : "JSON"}
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
