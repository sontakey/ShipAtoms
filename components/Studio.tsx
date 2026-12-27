"use client";
import { useState, useRef, useEffect } from "react";
import { exhibits, backdrop } from "@/lib/showcases";
import "./studio.css";

export default function Studio({ product }: { product?: number }) {
  const [index, choose] = useState(product ?? 0),
    [mode, set] = useState(product === 4 ? 65 : 0),
    [ready, show] = useState(false),
    [photo, toggle] = useState(false),
    [failed, fail] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    engine = useRef<ReturnType<typeof import("@/lib/studio").studio> | null>(
      null,
    );
  const pointer = useRef<{ x: number; y: number; dist: number } | null>(null);
  const item = exhibits[index],
    hub = product === undefined;
  useEffect(() => {
    const node = canvas.current!;
    let gone = false,
      visible = false;
    const io = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible || photo) {
        engine.current?.run(false);
        return;
      }
      try {
        const { studio } = await import("@/lib/studio");
        if (gone || !visible) return;
        if (!engine.current) engine.current = studio(node);
        engine.current.select(index);
        engine.current.mode(Number(node.dataset.mode));
        engine.current.run(true);
        show(true);
      } catch {
        fail(true);
      }
    });
    io.observe(node);
    return () => {
      gone = true;
      io.disconnect();
      engine.current?.run(false);
    };
  }, [index, photo]);
  useEffect(
    () => () => {
      engine.current?.dispose();
      engine.current = null;
    },
    [],
  );
  useEffect(() => engine.current?.mode(mode), [mode]);
  function step() {
    set((v) =>
      index === 4 ? (Math.round(v) + 5) % 105 : (v + 1) % item.actions.length,
    );
  }
  const stage = (
    <div className="sa-studio" style={backdrop(hub ? -1 : index)}>
      <div className="sa-toolbar">
        {["Interactive 3D", "Product photo"].map((name, j) => (
          <button
            key={name}
            disabled={failed && !j}
            aria-pressed={(photo || failed) === !!j}
            onClick={() => toggle(!!j)}
          >
            {name}
          </button>
        ))}
        {!photo && !failed && (
          <button onClick={() => engine.current?.reset()}>Reset view</button>
        )}
      </div>
      <div className="sa-space">
        {(photo || !ready || failed) && (
          <img src={"/products/" + item.slug + ".webp"} alt={item.name} />
        )}
        <canvas
          ref={canvas}
          data-mode={mode}
          aria-label={item.name + " model. Arrow keys rotate, Enter activates."}
          tabIndex={photo || failed ? -1 : 0}
          style={{
            opacity: !photo && ready && !failed ? 1 : 0,
            pointerEvents: photo || failed ? "none" : "auto",
          }}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              engine.current?.drag(
                e.key === "ArrowRight" ? 18 : e.key === "ArrowLeft" ? -18 : 0,
                e.key === "ArrowUp" ? -18 : e.key === "ArrowDown" ? 18 : 0,
              );
            }
            if (e.key === "Enter") step();
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pointer.current = { x: e.clientX, y: e.clientY, dist: 0 };
          }}
          onPointerMove={(e) => {
            const p = pointer.current,
              r = e.currentTarget.getBoundingClientRect();
            if (p) {
              const dx = e.clientX - p.x,
                dy = e.clientY - p.y;
              p.dist += Math.hypot(dx, dy);
              if (
                index === 4 &&
                Math.hypot(
                  p.x - r.left - r.width / 2,
                  p.y - r.top - r.height / 2,
                ) <
                  Math.min(r.width, r.height) * 0.39
              ) {
                const angle = (x: number, y: number) =>
                  Math.atan2(
                    y - r.top - r.height / 2,
                    x - r.left - r.width / 2,
                  );
                const delta = angle(e.clientX, e.clientY) - angle(p.x, p.y);
                set(
                  (v) =>
                    (v +
                      Math.atan2(Math.sin(delta), Math.cos(delta)) * 16 +
                      101) %
                    101,
                );
              } else engine.current?.drag(dx, dy);
              p.x = e.clientX;
              p.y = e.clientY;
            } else
              engine.current?.move(
                (2 * (e.clientX - r.left)) / r.width - 1,
                (2 * (e.clientY - r.top)) / r.height - 1,
              );
          }}
          onPointerLeave={() => engine.current?.move(0, 0)}
          onPointerCancel={() => (pointer.current = null)}
          onPointerUp={() => {
            if (pointer.current && pointer.current.dist < 6) step();
            pointer.current = null;
          }}
        />
      </div>
      {!photo && !failed ? (
        <>
          <div className="sa-buttons">
            {item.actions.map((a, j) => (
              <button
                key={a}
                aria-pressed={index === 4 ? undefined : mode === j}
                onClick={() => (index === 4 ? step() : set(j))}
              >
                {a}
                {index === 4 ? " · " + Math.round(mode) + "%" : ""}
              </button>
            ))}
          </div>
          <div className="sa-help">
            {index === 4
              ? "Trace the ring to dim · Drag outside to orbit"
              : "Drag to orbit · Tap to cycle"}
          </div>
        </>
      ) : (
        <div className="sa-help">
          {failed ? "3D unavailable · " : ""}Product photo
        </div>
      )}
    </div>
  );
  if (!hub) return stage;
  return (
    <div className="wrap sa-hub">
      <div className="sa-title">
        <h1>Hardware in 3D</h1>
        <span>SHIPATOMS / 10 OBJECTS</span>
      </div>
      <div className="sa-layout">
        <div>{stage}</div>
        <aside>
          <small>{String(index + 1).padStart(2, "0")} / 10</small>
          <h2>{item.name}</h2>
          <p>{item.story}</p>
          <div className="sa-links">
            <a href={"/products/" + item.slug}>Explore hardware</a>
            <a href={"/catalog?q=" + encodeURIComponent(item.name)}>Catalog</a>
          </div>
          <div className="sa-list">
            {exhibits.map((e, j) => (
              <button
                key={e.slug}
                style={{ ...backdrop(j), animationDelay: j * 32 + "ms" }}
                data-exhibit={j}
                aria-pressed={j === index}
                onClick={() => {
                  if (j !== index) {
                    show(false);
                    choose(j);
                    set(j === 4 ? 65 : 0);
                  }
                  toggle(false);
                  if (matchMedia("(max-width:900px)").matches)
                    canvas.current?.closest(".sa-studio")?.scrollIntoView({
                      block: "center",
                      behavior: matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                        ? "instant"
                        : "smooth",
                    });
                }}
              >
                <span>{String(j + 1).padStart(2, "0")}</span>
                {e.name}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
