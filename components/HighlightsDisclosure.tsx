"use client";

import { useState, type ReactNode } from "react";

export function HighlightsDisclosure({ children, picks, demos }: { children: ReactNode; picks: number; demos: number }) {
  const [open, setOpen] = useState(false);
  const counts = [
    picks && (picks === 1 ? "1 pick" : picks + " picks"),
    demos && (demos === 1 ? "1 demo" : demos + " demos"),
  ].filter(Boolean).join(", ");
  return (
    <div className="collection-highlights">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Highlights: {counts}
      </button>
      {children}
    </div>
  );
}
