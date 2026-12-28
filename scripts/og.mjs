import sharp from "sharp";
import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const asset = (file, type) =>
  "data:" + type + ";base64," + fs.readFileSync(file).toString("base64");
await p.setContent(
  `<style>@font-face{font-family:S;src:url(${asset("public/fonts/switzer-500.woff2", "font/woff2")})}body{background:linear-gradient(90deg,#050505 30%,transparent 75%),url(${asset("public/silicon.webp", "image/webp")}) 270px center/1100px auto no-repeat,#050505;color:white;margin:65px;font:42px S;letter-spacing:-.03em}h1{font:108px/.97 S;margin:97px 0 50px;letter-spacing:-.03em}span{color:#7cff6b}footer{font:19px monospace;color:#c9d6cb;letter-spacing:3px}</style><img width="242" src="${asset("public/brand/shipatoms-lockup.svg", "image/svg+xml")}"><h1>From bits<br>to <span>atoms.</span></h1><footer>THE HARDWARE INDEX</footer>`,
);
await p.evaluate(() => document.fonts.ready);
await sharp(await p.screenshot())
  .png({ palette: true, quality: 95 })
  .toFile("public/opengraph-image.png");
await b.close();
