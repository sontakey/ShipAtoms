"use client";
import { useRef, useEffect, useState, type ReactNode } from "react";

export function SectionRail({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, set] = useState({ start: true, end: true });
  useEffect(() => {
    const el = rail.current!;
    function sync() {
      set({
        start: el.scrollLeft < 2,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      });
    }
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    el.addEventListener("scroll", sync);
    sync();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, []);
  function arrow(back: boolean) {
    return (
      <button
        type="button"
        aria-label={back ? "Previous links" : "More links"}
        disabled={back ? edges.start : edges.end}
        onClick={() => {
          const el = rail.current!;
          // The back arrow takes space only after the first scroll on mobile.
          const step = (el.parentElement?.clientWidth ?? el.clientWidth) * 0.7;
          el.scrollBy({ left: back ? -step : step });
        }}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={back ? "M12 5l-5 5 5 5" : "M8 5l5 5-5 5"} />
        </svg>
      </button>
    );
  }
  return (
    <nav
      className="section-nav"
      aria-label={label}
      data-scroll={!(edges.start && edges.end)}
    >
      {arrow(true)}
      <div ref={rail}>{children}</div>
      {arrow(false)}
    </nav>
  );
}
