import assert from "node:assert/strict";

export async function checkPhotos(page) {
  const platforms = [
    "waveshare",
    "raspberry-pi",
    "seeed-studio",
    "adafruit",
    "arduino",
    "m5stack",
    "lilygo",
  ];
  const routes = [
    ["/", 'a[href^="/platforms/"]:has(h3)', platforms.length],
    ["/platforms", '.pf-grid a[href^="/platforms/"]', platforms.length],
    ...platforms.map((id) => [
      "/platforms/" + id,
      '.pf-device, .resource-link[href^="/platforms/"]',
      3,
    ]),
    ["/collections", '.resource-link[href^="/collections/"]', 7],
    ["/catalog?type=hardware", '.uCard[href^="/products/"]', 1],
    ["/products", '.bc-link[href^="/products/"]', 1],
    ["/microduck", "#directory article", 1],
    ["/products/m5stack-stackchan", '.bc-link[href^="/products/"]', 1],
    ["/physical-ai", ".pa-grid article:has(.pa-guide[href^='/products/'])", 1],
    ["/directory/board", '.card[href="/projects/ruvnet--ruview"]', 1],
    [
      "/projects/pollen-robotics--microduck",
      '.resource-link[href^="/products/"]',
      1,
    ],
  ];
  for (const [path, selector, min] of routes) {
    await page.goto(path);
    const cards = page.locator(selector);
    await cards.first().waitFor({ timeout: 8000 });
    assert((await cards.count()) >= min, path);
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      for (const card of await cards.all()) {
        const img = card.locator("img").first();
        assert(await img.count(), await card.innerText());
        await img.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        assert(
          await img.evaluate(async (el) => {
            await el.decode();
            const r = el.getBoundingClientRect();
            const c = el
              .closest(
                "article.pf-device, #directory article, .pa-grid article, a",
              )
              .getBoundingClientRect();
            return (
              el.checkVisibility({
                opacityProperty: true,
                visibilityProperty: true,
              }) &&
              r.width >= 80 &&
              r.height >= 65 &&
              r.left >= c.left &&
              r.right <= c.right &&
              r.top >= c.top &&
              r.bottom <= c.bottom &&
              el
                .closest(
                  "article.pf-device, #directory article, .pa-grid article, a",
                )
                .contains(
                  document.elementFromPoint(
                    r.x + r.width / 2,
                    r.y + r.height / 2,
                  ),
                )
            );
          }),
          path + theme + (await card.innerText()),
        );
      }
      if (process.env.SCENE_SHOTS && ["/", "/platforms"].includes(path))
        await page
          .locator(
            path === "/"
              ? '[aria-labelledby="platform-heading"]'
              : ".pf-grid:has([data-platform])",
          )
          .screenshot({
            path:
              process.env.SCENE_SHOTS +
              "/" +
              theme +
              page.viewportSize().width +
              (path === "/" ? "home" : "index") +
              ".png",
          });
    }
  }

  await page.keyboard.press("Control+k");
  const search = page.locator(".command input");
  await search.fill("Cardputer");
  const thumb = page.locator('.matches a[href^="/products/"] img').first();
  await thumb.waitFor({ timeout: 5000 });
  assert(
    await thumb.evaluate(async (img) => {
      await img.decode();
      return (
        img.clientWidth >= 36 && img.checkVisibility({ opacityProperty: true })
      );
    }),
  );
  await page.keyboard.press("Escape");
}
