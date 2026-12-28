"use client";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

// Observe committed routes without intercepting clicks, history or focus.
export function RouteArrival() {
  const path = usePathname();
  const previous = useRef(path);
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = path;
    if (
      before === path ||
      [before, path].some((p) => p.startsWith("/newsletter")) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const main = document.getElementById("main-content");
    if (!main) return;
    main.classList.add("route-arrival");
    const clear = () => main.classList.remove("route-arrival");
    const timeout = window.setTimeout(clear, 240);
    return () => {
      clearTimeout(timeout);
      clear();
    };
  }, [path]);
  return null;
}
