"use client";

import { useId, useState, type ReactNode } from "react";

/** Secondary links stay visible at desktop widths, independent of mobile state. */
export function MoreResources({ children }: { children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className="resource-toggle"
        onClick={() => setOpen(!open)}
      >
        {open ? "Fewer resources" : "More resources"}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div id={id} className="resource-links">
        {children}
      </div>
    </>
  );
}
