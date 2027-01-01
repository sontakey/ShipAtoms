import * as T from "three";
import { useEffect, useRef, useState } from "react";
import type { Board } from "@/lib/pcb-art-studio/design";
export default function Tilt({
  b,
  canvas,
  map,
}: {
  b: Board;
  canvas: HTMLCanvasElement;
  map: HTMLCanvasElement;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: el,
        alpha: true,
        antialias: true,
      });
    } catch {
      fail(true);
      return;
    }
    const { w, h, thickness } = b;
    const shape = new T.Shape(
      b.outline.map(([x, y]) => new T.Vector2(x, h - y)),
    );
    for (const { x, y, r, slot } of b.holes) {
      const path = new T.Path();
      path.absarc(x + slot / 2, h - y, r, -Math.PI / 2, Math.PI / 2, false);
      path.absarc(x - slot / 2, h - y, r, Math.PI / 2, Math.PI * 1.5, false);
      shape.holes.push(path);
    }
    const geo = new T.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
    });
    geo.center();
    const color = new T.CanvasTexture(canvas),
      rough = new T.CanvasTexture(map);
    color.colorSpace = T.SRGBColorSpace;
    for (const texture of [color, rough]) texture.repeat.set(1 / w, 1 / h);
    const face = new T.MeshStandardMaterial({
      map: color,
      metalnessMap: rough,
      roughnessMap: rough,
      metalness: 0.72,
      roughness: 1,
    });
    const side = new T.MeshStandardMaterial({ color: 0xab9155 });
    const mesh = new T.Mesh(geo, [face, side]);
    mesh.rotation.set(-0.28, -0.37, 0.09);
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(34, w / h, 0.1, 2000);
    camera.position.z = h * 2.26;
    const sun = new T.DirectionalLight(0xfff6dc, 2.3);
    sun.position.set(-2, 2, 4);
    scene.add(mesh, sun, new T.AmbientLight(0xffffff, 1.85));
    renderer.setSize(w * 9, h * 9, false);
    const draw = () => renderer.render(scene, camera);
    draw();
    el.onpointerdown = (e) => el.setPointerCapture(e.pointerId);
    el.onpointermove = (e) => {
      if (el.hasPointerCapture(e.pointerId)) {
        mesh.rotation.y = T.MathUtils.clamp(
          mesh.rotation.y + e.movementX * 0.012,
          -1.4,
          1.4,
        );
        mesh.rotation.x = T.MathUtils.clamp(
          mesh.rotation.x + e.movementY * 0.012,
          -1.3,
          1.3,
        );
        draw();
      }
    };
    return () => {
      el.onpointerdown = el.onpointermove = null;
      for (const obj of [geo, face, side, color, rough, renderer])
        obj.dispose();
    };
  }, [b, canvas, map]);
  return failed ? (
    <p>WebGL unavailable. Return to 2D to inspect the board.</p>
  ) : (
    <canvas
      ref={ref}
      aria-label="Drag to tilt board"
      style={{ touchAction: "none", cursor: "grab" }}
    />
  );
}
