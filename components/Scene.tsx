"use client";
import { useEffect, useRef, type ReactNode } from "react";
let observer: IntersectionObserver | undefined;

// Share one observer across grids. CSS selects the active theme before fetching.
function reveal(node: Element) {
  node.setAttribute("data-visible", "");
  observer?.unobserve(node);
}

export function Scene({
  art,
  children,
  variant = "tile",
  eager = false,
}: {
  art: string;
  children?: ReactNode;
  variant?: "tile" | "banner" | "frame" | "capture" | "backdrop";
  eager?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || eager) return;
    if (!("IntersectionObserver" in window)) return reveal(node);
    observer ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) reveal(entry.target);
      },
      { rootMargin: "300px" },
    );
    observer.observe(node);
    return () => observer?.unobserve(node);
  }, [eager]);
  return (
    <span
      ref={ref}
      className={"scene scene-" + variant}
      data-art={art}
      aria-hidden={children ? undefined : true}
      data-visible={eager ? "" : undefined}
    >
      {children}
    </span>
  );
}
