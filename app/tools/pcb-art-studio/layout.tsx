import type { Viewport } from "next";
import type { ReactNode } from "react";

export const viewport: Viewport = { viewportFit: "cover" };

export default function StudioLayout({ children }: { children: ReactNode }) {
  return children;
}
