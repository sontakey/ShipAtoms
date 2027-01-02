// Run with node --import tsx scripts/pcb-art-assets.mjs. Use the real client
// component in isolation so no dev endpoints, UI flags or test hooks ship.
import { build } from "esbuild";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import {
  slugs,
  presets,
  starterPosters,
  starterPresets,
} from "../lib/pcb-art-studio/design.ts";

import { templateFor } from "../lib/pcb-art-studio/templates.ts";
const editions = process.argv.includes("--editions");
const landmarksOnly = process.argv.includes("--landmarks-only");

const dir = "public/pcb-art";
mkdirSync(dir + "/cards", { recursive: true });
mkdirSync(dir + "/og", { recursive: true });
const proof = editions
  ? ".cache/pcb-templates/webgl"
  : "verification/pcb-art-v2";
mkdirSync(proof, { recursive: true });
const bundle = await build({
  stdin: {
    loader: "tsx",
    resolveDir: process.cwd(),
    contents: `
    import {createRoot} from "react-dom/client";
    import {createRef} from "react";
    import Board from "./components/PcbBoard3D";
    import {board,starterPresets} from "./lib/pcb-art-studio/design";
    import {boardToSpec} from "./lib/pcb-art-studio/surface";
    const root=createRoot(document.querySelector("#root")), ref=createRef();
    window.show=(i,override={})=>{
      const d={...starterPresets[i],...override};
      root.render(<Board active spec={boardToSpec(board(d))} ref={ref} enableRayTracing={false} posterAlt="PCB art" />);
    };
    window.photo=async(side)=> {
      if(side) ref.current.resetView(side);
      const image=await ref.current.captureStudioPng({width:2048,height:1600,transparent:true,includeWordmark:false,reset:!side});
      const r=new FileReader();
      return new Promise(resolve=>{r.onload=()=>resolve(r.result);r.readAsDataURL(image)});
    };
  `,
  },
  jsx: "automatic",
  bundle: true,
  write: false,
  platform: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 800 },
    reducedMotion: "reduce",
  });
  page.on("console", (msg) => {
    if (["error", "warning"].includes(msg.type()))
      console.log(msg.text().slice(0, 900));
  });
  page.on("pageerror", (err) => console.error(err));
  await page.setContent(
    '<style>*{box-sizing:border-box;margin:0} .pcb3dRoot{width:100vw;height:100vh} canvas{width:100vw;height:100vh;position:absolute;inset:0}body{background:#eff8ee}</style><div id="root"></div>',
  );
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  for (const [i, name] of starterPosters.entries()) {
    const spec = templateFor(starterPresets[i]);
    if (landmarksOnly && spec?.sample == null) continue;
    if (!editions && spec?.sha256) continue;
    await page.evaluate((i) => window.show(i), i);
    await page.waitForSelector('[data-ready="1"]', {
      state: "attached",
      timeout: 18000,
    });
    await page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    );
    const src = await page.evaluate(() => window.photo());
    const raw = Buffer.from(src.split(",")[1], "base64");
    writeFileSync(proof + "/" + name + "-webgl.png", raw);
    if (editions) {
      for (const side of ["front", "back"]) {
        const face = await page.evaluate((side) => window.photo(side), side);
        writeFileSync(
          proof + "/" + name + "-" + side + ".png",
          Buffer.from(face.split(",")[1], "base64"),
        );
      }
      if (!spec?.sha256) continue;
    }
    const info = await sharp(raw)
      .resize({ width: 1344 })
      .webp({ quality: 85, alphaQuality: 82, effort: 6 })
      .toFile(dir + "/cards/" + name + ".webp");
    const thumb = await sharp(raw)
      .resize({ width: 384 })
      .webp({ quality: 77, alphaQuality: 75, effort: 6 })
      .toFile(dir + "/cards/" + name + "-small.webp");
    const mobile = await sharp(raw)
      .resize({ width: 640 })
      .webp({ quality: 77, alphaQuality: 76, effort: 6 })
      .toFile(dir + "/cards/" + name + "-medium.webp");
    console.log("WebGL", name, info.size, mobile.size, thumb.size);
  }
} finally {
  await browser.close();
}
if (!editions && !landmarksOnly && !process.argv.includes("--cards-only")) {
  const { artworkCard } = await import("../lib/pcb-art-studio/social.ts");
  for (const name of [
    ...slugs.slice(0, 5),
    "studio",
    "converter",
    "guide-pillar",
  ]) {
    const i = slugs.indexOf(name);
    const d =
      presets[
        i < 0 ? (name === "guide-pillar" ? 2 : name === "converter" ? 1 : 0) : i
      ];
    const png = await artworkCard(d, undefined, name);
    writeFileSync(dir + "/og/" + name + ".png", png);
    console.log("OG", name, png.length);
  }
}
