"use client";
import { useEffect, useRef, useState } from "react";
export type Block = [number, number, number, number, string, number?, number?];
// Quantize coplanar blocks to preserve their order across JS engines.
function depth(b: Block) {
  return Math.round((b[0] + b[1] + b[2]) * 1e6);
}
export function VoxelField({
  blocks,
  paused = false,
}: {
  blocks: Block[];
  paused?: boolean;
}) {
  const [fallback, showFallback] = useState(false);
  const [aspect, setAspect] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(blocks),
    update = useRef<((next: Block[]) => void) | undefined>(undefined);
  useEffect(() => {
    latest.current = blocks;
    update.current?.(blocks);
  }, [blocks]);
  useEffect(() => {
    const host = ref.current!;
    if (!window.IntersectionObserver) {
      showFallback(true);
      return;
    }
    let visible = false,
      epoch = 0,
      dispose: (() => void) | undefined;
    function sync() {
      const id = ++epoch;
      dispose?.();
      dispose = undefined;
      if (!visible || document.hidden) return;
      import("@/lib/voxelField")
        .then(({ mount }) => {
          if (id !== epoch) return;
          const canvas = document.createElement("canvas");
          canvas.style.cssText =
            "position:absolute;inset:0;width:100%;height:100%;opacity:0";
          const lost = () => {
            showFallback(true);
            host.dataset.ready = "";
            canvas.style.opacity = "0";
          };
          canvas.addEventListener("webglcontextlost", lost);
          host.append(canvas);
          try {
            const field = mount(canvas, latest.current);
            update.current = field.update;
            host.dataset.ready = "yes";
            dispose = () => {
              canvas.removeEventListener("webglcontextlost", lost);
              canvas.remove();
              update.current = undefined;
              field.dispose();
              host.dataset.ready = "";
            };
          } catch {
            showFallback(true);
            canvas.remove();
          }
        })
        .catch(() => showFallback(true));
    }
    const resize = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) setAspect(width / (height * 1.5));
    });
    resize.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(host);
    document.addEventListener("visibilitychange", sync);
    return () => {
      epoch++;
      resize.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      dispose?.();
    };
  }, []);
  return (
    <div
      ref={ref}
      className="voxelField"
      data-paused={paused}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0 }}
    >
      {fallback && (
        <svg
          preserveAspectRatio="none"
          viewBox="-6 -4 12 8"
          width="100%"
          height="100%"
        >
          {[...blocks]
            .sort((a, b) => depth(a) - depth(b))
            .map(([x, y, z, s, c, a = 0, b = 0], i) => (
              <g
                key={i}
                transform={`translate(${(x - z) / Math.sqrt(2)} ${(a + b + (x + z - a - b - 2 * y) * aspect) / Math.sqrt(6)}) scale(${s} ${s * aspect})`}
                fill={c}
              >
                <path d="M0 -.816 .707 -.408V.408L0 .816 -.707 .408V-.408Z" />
                <path
                  fill="#123"
                  opacity=".24"
                  d="M0 0 .707 -.408V.408L0 .816Z"
                />
                <path
                  fill="white"
                  opacity=".24"
                  d="M0 0 -.707 -.408 0 -.816 .707 -.408Z"
                />
              </g>
            ))}
        </svg>
      )}
    </div>
  );
}
