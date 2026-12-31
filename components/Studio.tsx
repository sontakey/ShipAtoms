"use client";
import { Download } from "@/components/Download";
import { thumbnailProps } from "@/lib/thumbnails";
import { Breadcrumb } from "@/components/PageKit";
import { useState, useRef } from "react";
import { exhibits } from "@/lib/showcases";
import { Viewer } from "@/app/microduck/Play";
import { hardwareModel } from "@/lib/hardwareModels";
import HardwareModelViewer from "./HardwareModelViewer";
import "./studio.css";

export default function Studio({
  product,
  photoCredit,
}: {
  product?: number;
  photoCredit?: React.ReactNode;
}) {
  const [index, choose] = useState(product ?? 0),
    [zoom, setZoom] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const item = exhibits[index],
    hub = product === undefined,
    duck = item.slug === "pollen-robotics-microduck";
  const stage = hardwareModel(item.slug) ? (
    <div ref={stageRef} className="sa-studio">
      <div className="sa-toolbar">
        <strong>Official photo and 3D reference</strong>
      </div>
      <HardwareModelViewer
        key={item.slug}
        slug={item.slug}
        photoCredit={photoCredit}
      />
      <div className="sa-help">Drag or use arrow keys to rotate</div>
    </div>
  ) : (
    <div ref={stageRef} className="sa-studio">
      <div className="sa-toolbar">
        <strong>
          {duck ? "Official 3D model" : "Official hardware reference"}
        </strong>
        {!duck && (
          <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            {zoom ? "Fit image" : "Zoom in"}
          </button>
        )}
      </div>
      <div className="sa-space" key={item.slug}>
        {duck ? (
          <Viewer kind={0} />
        ) : (
          <img
            src={"/products/" + item.slug + ".webp"}
            {...thumbnailProps(
              "/products/" + item.slug + ".webp",
              "(max-width: 760px) 90vw, 620px",
            )}
            fetchPriority="high"
            alt={item.name}
            draggable={false}
            style={{ transform: zoom ? "scale(1.85)" : "scale(.91)" }}
            onPointerMove={(e) => {
              if (!zoom) return;
              const box =
                e.currentTarget.parentElement!.getBoundingClientRect();
              e.currentTarget.style.transformOrigin =
                (100 * (e.clientX - box.left)) / box.width +
                "% " +
                (100 * (e.clientY - box.top)) / box.height +
                "%";
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse")
                e.currentTarget.style.transformOrigin = "center";
            }}
          />
        )}
      </div>
      <div className="sa-help">
        {duck ? (
          <>
            In 3D, drag or use arrow keys to rotate ·{" "}
            <a href="https://huggingface.co/spaces/pollen-robotics/microduck-simulator">
              Pollen Robotics
            </a>{" "}
            ·{" "}
            <Download url="/models/microduck/ATTRIBUTION.txt">
              Apache-2.0 · Sources and licenses
            </Download>
          </>
        ) : zoom ? (
          "Move across the image or tap a detail to inspect"
        ) : (
          item.name + " · Product photo"
        )}
      </div>
    </div>
  );
  if (!hub) return stage;
  return (
    <div className="wrap sa-hub">
      <Breadcrumb>Hardware studio</Breadcrumb>
      <div className="sa-title">
        <h1>Hardware studio</h1>
        <span>{exhibits.length} DEVICES</span>
      </div>
      <div className="sa-layout">
        <div>{stage}</div>
        <aside>
          <small>
            {String(index + 1).padStart(2, "0")} / {exhibits.length}
          </small>
          <h2>{item.name}</h2>
          <p>{item.story}</p>
          <div className="sa-links">
            <a href={"/products/" + item.slug}>Hardware guide</a>
            <a href={item.repo}>Source code</a>
            {duck && <a href="/microduck">Try poses</a>}
          </div>
          <div className="sa-list">
            {exhibits.map((e, j) => (
              <button
                key={e.slug}
                style={{ animationDelay: j * 32 + "ms" }}
                data-exhibit={j}
                aria-pressed={j === index}
                onClick={() => {
                  choose(j);
                  setZoom(false);
                  if (matchMedia("(max-width:900px)").matches)
                    stageRef.current?.scrollIntoView({ block: "center" });
                }}
              >
                <span>{String(j + 1).padStart(2, "0")}</span>
                {e.name}
                {e.slug === "pollen-robotics-microduck" || hardwareModel(e.slug)
                  ? " · 3D"
                  : ""}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
