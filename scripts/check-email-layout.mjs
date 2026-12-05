// Build functions and run preview-inquiry-emails.mjs first. Local files only; no mail sent.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  for (const fallback of [false, true]) {
    for (const variant of [
      "contact",
      "calculator",
      "partial",
      "manual",
      "long",
      "plot",
    ]) {
      for (const width of [320, 390, 640]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(
          pathToFileURL(resolve(`output/email/${variant}.html`)).href,
        );
        if (fallback)
          await page.addStyleTag({
            content:
              "*{font-family:Arial,sans-serif!important}img{visibility:hidden!important}",
          });
        const actual = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        assert.ok(
          actual <= width,
          `${variant}/${width}/fallback=${fallback}: scroll width ${actual}`,
        );
      }
    }
  }
  console.log(
    "36 layout checks passed (normal and Arial/hidden-image fallback).",
  );
} finally {
  await browser.close();
}
