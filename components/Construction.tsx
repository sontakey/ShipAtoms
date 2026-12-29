"use client";
import { Arrow } from "./Arrow";
import { useEffect, useRef, useState } from "react";
import { devices, phases } from "@/lib/construction";

export default function Construction() {
  const host = useRef<HTMLDivElement>(null);
  const [{ index, phase }, show] = useState<{
    index: number;
    phase: keyof typeof phases;
  }>({ index: 0, phase: "bits" });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let controller: AbortController | undefined;
    function sync() {
      controller?.abort();
      setReady(false);
      show({ index: 0, phase: "bits" });
      if (motion.matches) return;
      controller = new AbortController();
      const { signal } = controller;
      import("@/lib/heroBricks")
        .then(({ mount }) => {
          if (!signal.aborted)
            return mount(host.current!, signal, (index, phase) => {
              setReady(true);
              show({ index, phase });
            });
        })
        .catch(() => {
          if (!signal.aborted) setReady(false);
        });
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      controller?.abort();
    };
  }, []);
  const [slug, name, thought] = devices[index];
  return (
    <div
      className="viewer main-view"
      data-device={slug}
      data-phase={phase}
      data-ready={ready}
    >
      <div className="stage" ref={host} aria-hidden="true">
        <div className="glassDisc" />
        <img className="buildFallback" src="/hero-bits.webp" fetchPriority="high" alt="" />
      </div>
      <div className="buildLabel">
        <span>{phases[phase]}</span>
        <a
          href={
            slug === "pollen-robotics-microduck"
              ? "/microduck"
              : "/products/" + slug
          }
        >
          {name} <Arrow />
        </a>
        {phase === "bits" && <small>“{thought}”</small>}
      </div>
    </div>
  );
}
