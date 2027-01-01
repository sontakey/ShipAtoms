import sharp from "sharp";
import { chromium } from "playwright";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const cards = [
  [
    "/blueprint",
    "featured-projects",
    "Hardware<br>blueprint",
    "Board specs, firmware and bench tests",
  ],
  [
    "/compare/ai-schematic-generators",
    "featured-software",
    "AI schematic<br>generators",
    "Nine tools compared for circuit design",
  ],
  [
    "/badges",
    "featured-collections",
    "Creator<br>badges",
    "Link your build from a README or site",
  ],
  [
    "/software/solidcraft",
    "featured-software",
    "SolidCraft",
    "Parametric CAD for a printed enclosure",
  ],
  [
    "/software/pcbx",
    "featured-software",
    "PCBX",
    "View and convert PCB layouts and schematics",
  ],
  [
    "/software/esphub",
    "featured-hero",
    "EspHub",
    "Explore wireless ESP32 development",
  ],
  [
    "/build-finder",
    "featured-robots",
    "Build finder",
    "Find a project for your hardware",
  ],
  [
    "/build-planner",
    "featured-blog",
    "Build planner",
    "Plan your next ESP32 project",
  ],
  [
    "/catalog",
    "featured-hero",
    "Hardware<br>catalog",
    "Explore boards, projects and software",
  ],
  [
    "/trends/daily",
    "featured-blog",
    "Daily trends",
    "Discover open-source hardware projects",
  ],
];
const data = (path, type) =>
  "data:" +
  type +
  ";base64," +
  readFileSync("public/" + path).toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
const paths = {
  "/physical-ai": "/share/physical-ai.jpg?v=b1",
  "/physical-ai/learn": "/share/physical-ai.jpg?v=b1",
};
mkdirSync("public/share", { recursive: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  for (const [route, scene, title, subtitle] of cards) {
    const file = readdirSync("public/scenes").find(
      (f) => f.startsWith(scene + "-") && f.endsWith("-1600.webp"),
    );
    await page.setContent(`<style>
      @font-face{font-family:Switzer;src:url(${data("fonts/switzer-600.woff2", "font/woff2")})}
      body{margin:0;background:#09140f;color:white;font:30px Switzer;letter-spacing:-.025em}
      main{position:absolute;inset:64px}
      aside{position:absolute;inset:26px 26px 26px auto;width:482px;border-radius:28px;background:url(${data("scenes/" + file, "image/webp")}) right center/auto 100%}
      h1{font:92px/.99 Switzer;letter-spacing:-.055em;margin:84px 0 26px;color:#80fa88}
      footer{position:absolute;bottom:0;font:20px monospace;letter-spacing:.1em;color:#a9beb2}
    </style><aside></aside><main><img width="212" src="${data("brand/shipatoms-lockup.svg", "image/svg+xml")}"><h1>${title}</h1>${subtitle}<footer>SHIPATOMS.COM</footer></main>`);
    await page.evaluate(() => document.fonts.ready);
    const bytes = await page.screenshot({ type: "jpeg", quality: 93 });
    const path =
      "/share/" +
      route.split("/").pop() +
      "-" +
      createHash("sha256").update(bytes).digest("hex").slice(0, 8) +
      ".jpg";
    writeFileSync("public" + path, bytes);
    paths[route] = path;
  }
  // Preserve the edge labels on the two reviewed film posters.
  for (const slug of ["ruvnet--ruview", "ahujasid--mcp-for-blender"]) {
    const bytes = await sharp("public/motion/" + slug + "/poster.webp")
      .resize(1120, 630)
      .extend({ left: 40, right: 40, extendWith: "copy" })
      .jpeg({ quality: 92 })
      .toBuffer();
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
    const path = "/share/" + slug + "-" + hash + ".jpg";
    writeFileSync("public" + path, bytes);
    paths["/projects/" + slug] = path;
  }
  writeFileSync(
    "data/share-images.json",
    JSON.stringify(paths, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
