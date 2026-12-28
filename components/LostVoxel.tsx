"use client";
import { useRef, useEffect } from "react";

export default function LostVoxel() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      disposed = false,
      pending = false;
    let scene: ReturnType<typeof import("@/lib/lostVoxel").mount> | undefined;
    async function sync() {
      const active = visible && !document.hidden && !motion.matches;
      if (scene) {
        scene.play(active);
        return;
      }
      if (!active || pending) return;
      pending = true;
      try {
        const { mount } = await import("@/lib/lostVoxel");
        if (disposed || motion.matches) return;
        scene = mount(canvas);
        scene.play(visible && !document.hidden);
      } catch {
        delete canvas.dataset.ready;
      } finally {
        pending = false;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void sync();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      scene?.dispose();
    };
  }, []);
  return <canvas aria-hidden="true" ref={ref} />;
}
