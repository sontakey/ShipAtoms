"use client";
import { Arrow } from "./Arrow";
import { useEffect, useRef, useState } from "react";
import { devices, phases } from "@/lib/construction";

export default function Construction() {
  const host = useRef<HTMLDivElement>(null);
  const [{ index, phase }, show] = useState<{
    index: number;
    phase: keyof typeof phases;
  }>({ index: 0, phase: "hold" });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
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
    return () => controller.abort();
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
        {!ready && (
          <img
            className="buildFallback"
            src={"/products/" + slug + ".webp"}
            alt=""
          />
        )}
      </div>
      <div className="buildLabel">
        <span>{ready ? phases[phase] : "Official hardware reference"}</span>
        <a
          href={
            slug === "pollen-robotics-microduck"
              ? "/microduck"
              : "/products/" + slug
          }
        >
          {name} <Arrow />
        </a>
        {ready && (
          <small>
            <b>Example idea</b> “{thought}”
          </small>
        )}
      </div>
    </div>
  );
}
