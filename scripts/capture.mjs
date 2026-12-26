import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const sites = {
  atopile: "atopile.io",
  tscircuit: "tscircuit.com",
  jitx: "www.jitx.com",
  quilter: "www.quilter.ai",
  flux: "www.flux.ai",
  zoo: "zoo.dev",
  "altium-monkey": "wavenumber-eng.github.io/altium_monkey/",
  heypcb: "heypcb.ai",
  jlcpcb: "jlcpcb.com",
  pcbway: "www.pcbway.com",
  seeed: "www.seeedstudio.com/fusion_pcb.html",
  oshpark: "oshpark.com",
  kicad: "www.kicad.org",
  build123d: "build123d.readthedocs.io/en/latest/",
  altium: "www.altium.com",
  prusa: "www.prusa3d.com",
  lcsc: "www.lcsc.com",
  mouser: "www.mouser.com",
  espressif: "www.espressif.com",
  macrofab: "www.macrofab.com",
};
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-background-networking"],
});
const jobs = Object.entries(sites),
  results = {};
async function worker() {
  while (jobs.length) {
    const [slug, domain] = jobs.shift(),
      url = "https://" + domain;
    const page = await browser.newPage({
      viewport: { width: 1440, height: 940 },
    });
    try {
      const response = await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      await page.waitForTimeout(3900);
      const title = await page.title(),
        body = await page.locator("body").innerText({ timeout: 5000 });
      fs.writeFileSync(".cache/" + slug + ".html", await page.content());
      fs.writeFileSync(".cache/" + slug + ".txt", body);
      const logos = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            'header svg,nav svg,a[href="/"] svg,svg[class*=logo i],svg[id*=logo i]',
          ),
        )
          .slice(0, 25)
          .map((e) => e.outerHTML),
      );
      fs.writeFileSync(".cache/" + slug + ".json", JSON.stringify(logos));
      if (
        !response?.ok() ||
        /Access Denied|Just a moment|Attention Required|Robot Check|Error 404|Page Not Found|Security Check|captcha/i.test(
          title,
        ) ||
        body.length < 55
      )
        throw Error(response?.status() + " " + title);
      await sharp(await page.screenshot({ timeout: 13000 }))
        .resize(1000)
        .webp({ quality: 85 })
        .toFile("public/snapshots/" + slug + ".webp");
      results[slug] = {
        url,
        title,
        checked: new Date().toISOString().slice(0, 10),
      };
    } catch (error) {
      results[slug] = { url, error: String(error).slice(0, 150) };
    }
    console.log(slug, results[slug]);
    await page.close();
  }
}
await Promise.all(Array.from({ length: 3 }, worker));
await browser.close();
fs.writeFileSync("data/captures.json", JSON.stringify(results, null, 2));
