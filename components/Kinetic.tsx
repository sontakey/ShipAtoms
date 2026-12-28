"use client";
import { useEffect, useRef } from "react";
import type { Kind } from "@/lib/kinetic";
import styles from "./Kinetic.module.css";

// Prefer the hero if a tall viewport contains both illustrations.
const visible = new Map<HTMLElement, Kind>();
let current: HTMLElement | undefined, release: (() => void) | undefined;
function reconcile() {
  const next = document.hidden
    ? undefined
    : ([...visible.keys()].find((el) => visible.get(el) !== "courier") ??
      visible.keys().next().value);
  if (next === current) return;
  release?.();
  release = undefined;
  current = next;
  if (!next) return;
  import("@/lib/kinetic")
    .then(({ mount }) => {
      if (current === next && !release)
        release = mount(next, visible.get(next)!);
    })
    .catch(() => {
      /* Keep the server-rendered illustration. */
    });
}

export default function Kinetic({ kind }: { kind: Kind | "cast" }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = ref.current!;
    if (!window.IntersectionObserver) return;
    // The studio render has two baked light passes and needs no WebGL context.
    let inView = false;
    const update = () => {
      if (kind === "cast") {
        host.toggleAttribute("data-playing", inView && !document.hidden);
        return;
      }
      if (inView) visible.set(host, kind);
      else visible.delete(host);
      reconcile();
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    io.observe(host);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      visible.delete(host);
      reconcile();
    };
  }, [kind]);
  if (kind === "cast")
    return (
      <span
        ref={ref}
        className={styles.cast}
        data-kinetic="cast"
        aria-hidden="true"
      >
        <img
          src="/brand/footer-cast-base.webp"
          width="1180"
          height="820"
          loading="lazy"
          fetchPriority="low"
          alt=""
        />
        <img
          src="/brand/footer-cast-rim.webp"
          width="1180"
          height="820"
          loading="lazy"
          fetchPriority="low"
          alt=""
        />
      </span>
    );
  return (
    <span
      ref={ref}
      className={styles.stage}
      data-kinetic={kind}
      aria-hidden="true"
    >
      {kind === "courier" && (
        <svg
          viewBox="0 0 120 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="M60 24V13M55 12h10M40 61v21h40V61M32 67v12m56-12 10-14M44 87h10m12 0h10" />
          <rect x="31" y="24" width="58" height="36" rx="9" />
          <path d="M49 38v9m22-9v9" />
        </svg>
      )}
    </span>
  );
}
