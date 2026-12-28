"use client";

import { useState, type ReactNode } from "react";

export function CollectionHighlights({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="collection-highlights">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Collection highlights
      </button>
      {children}
    </div>
  );
}
