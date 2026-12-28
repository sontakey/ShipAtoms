import assert from "node:assert/strict";

export async function checkPhotos(page) {
  for (const path of ["/", "/platforms"]) {
    await page.goto(path);
    const cards = page.locator('a[href^="/platforms/"]:has(h2,h3)');
    assert((await cards.count()) >= 7);
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        const img = card.locator("img").first();
        assert(await img.count(), await card.innerText());
        assert(
          await img.evaluate(async (el) => {
            await el.decode();
            const r = el.getBoundingClientRect();
            const c = el.closest("a").getBoundingClientRect();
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
              document
                .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
                ?.closest("a") === el.closest("a")
            );
          }),
          path + theme + (await card.innerText()),
        );
      }
      if (process.env.SCENE_SHOTS)
        await page
          .locator(
            path === "/" ? '[aria-labelledby="platform-heading"]' : ".pf-grid:has([data-platform])",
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
}
