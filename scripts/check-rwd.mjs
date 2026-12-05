import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const origin = process.env.RWD_URL || "http://127.0.0.1:4323";
const browser = await (process.env.RWD_BROWSER === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome", headless: true }));
const errors = [];
try {
  for (const viewport of [
    { width: 320, height: 740 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 768, height: 1024 },
  ]) {
    const context = await browser.newContext({
      viewport,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(origin);
    await page.locator("#pf-consent-customize").click();
    await page.locator("#pf-consent-save").click();
    await page.locator(".mobile-nav summary").click();
    const menu = page.locator(".mobile-nav nav");
    assert.ok(await menu.isVisible());
    assert.ok(
      await menu.evaluate(
        (e) => e.getBoundingClientRect().bottom <= innerHeight,
      ),
      "menu must fit landscape viewport",
    );
    await page.keyboard.press("Escape");
    assert.equal(await menu.isVisible(), false);
    await page.locator(".mobile-nav summary").click();
    await page.mouse.click(5, 76);
    assert.equal(await menu.isVisible(), false);
    await page.locator(".mobile-nav summary").click();
    await menu.locator('a[href="/#modele"]').click();
    assert.equal(await menu.isVisible(), false);
    await page.locator("#model-tab-2").click();
    assert.ok(await page.locator("#model-panel-2").isVisible());
    assert.equal(await page.locator("#model-panel-0").isVisible(), false);
    await page.locator("#model-tab-2").press("ArrowRight");
    assert.equal(
      await page.locator("#model-tab-3").getAttribute("aria-selected"),
      "true",
    );
    await page.locator('[data-gallery-index="0"]').click();
    assert.ok(await page.locator(".gallery-lightbox").isVisible());
    await page.locator(".gallery-lightbox-next").click();
    assert.match(
      await page.locator(".gallery-lightbox-count").innerText(),
      /^2 /,
    );
    await page.locator(".gallery-close").click();
    assert.equal(await page.locator(".gallery-lightbox").isVisible(), false);
    await page.waitForFunction(() => document.body.style.overflow === "");
    await page.goto(origin + "/kalkulator");
    const before = await page.locator("#summary-price").innerText();
    const wickets = Number(await page.locator("[name=wickets]").inputValue());
    await page.locator('[data-count="1"]').click();
    assert.equal(
      await page.locator("[name=wickets]").inputValue(),
      String(wickets + 1),
    );
    assert.notEqual(await page.locator("#summary-price").innerText(), before);
    await page.locator("[name=length]").fill("20");
    assert.equal(await page.locator("[data-range=length]").inputValue(), "20");
    await page.locator("[name=height]").fill("180");
    assert.match(await page.locator("#summary-price").innerText(), /zł brutto/);
    await page.locator("[name=height]").fill("160");
    assert.equal(
      await page.locator("#summary-price").innerText(),
      "Wycena indywidualna",
    );
    for (const selector of [
      ".calc-counter button",
      ".calc-range input",
      ".calc-surface-field select",
    ]) {
      assert.ok(
        await page
          .locator(selector)
          .evaluateAll((es) =>
            es.every((e) => e.getBoundingClientRect().height >= 44),
          ),
        selector + " touch targets",
      );
    }
    await page.goto(origin + "/poradnik");
    await page.locator('[data-filter="Montaż"]').click();
    assert.ok((await page.locator(".ed-article-card:visible").count()) > 0);
    assert.ok(
      await page
        .locator(".ed-article-card:visible")
        .evaluateAll((es) => es.every((e) => e.dataset.category === "Montaż")),
    );
    await page.locator("#guide-search").fill("zzzz-brak-wynikow");
    assert.ok(await page.locator("#guide-empty").isVisible());
    await page.locator("#guide-search").fill("");
    await page.locator('[data-filter="Wszystkie"]').click();
    assert.equal(await page.locator("#guide-empty").isVisible(), false);
    assert.ok(
      await page
        .locator(".ed-categories button")
        .evaluateAll((es) =>
          es.every((e) => e.getBoundingClientRect().height >= 44),
        ),
    );
    assert.ok(
      await page
        .locator("#guide-search")
        .evaluate((e) => parseFloat(getComputedStyle(e).fontSize) >= 16),
      "avoid iOS input zoom",
    );
    await page.goto(origin + "/kontakt");
    assert.equal(
      await page.locator("form").evaluate((e) => e.checkValidity()),
      false,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "no page overflow",
    );
    await page.locator("[data-pf-cookie-settings]").click();
    assert.ok(await page.locator("#pf-consent").isVisible());
    await page.locator("#pf-consent-reject").click();
    await context.close();
    console.log(
      `PASS ${viewport.width}×${viewport.height}: menu, models, gallery, calculator, guide, form validation, privacy`,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
