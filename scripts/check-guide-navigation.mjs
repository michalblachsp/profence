import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const origin = process.env.RWD_URL || 'http://127.0.0.1:4324';
const output = process.env.RWD_OUTPUT || 'output/performance/guide-navigation';
const response = await fetch(new URL('/sitemap.xml', origin));
assert.equal(response.status, 200);
const xml = await response.text();
const routes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
  .filter(route => route.startsWith('/poradnik/') && !route.startsWith('/poradnik/autorzy/'));
assert.ok(routes.length > 0);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of routes) {
      assert.equal((await page.goto(new URL(route, origin).href)).status(), 200);
      await page.evaluate(() => document.fonts.ready);
      if (await page.locator('#pf-consent-reject').isVisible()) await page.locator('#pf-consent-reject').click();
      const toc = page.locator('.ed-toc-details');
      assert.equal(await toc.evaluate(element => element.open), width > 760, `${route}: initial TOC state`);
      if (width <= 760) await toc.locator('summary').click();
      const links = toc.locator('nav a');
      const targets = await links.evaluateAll(elements => elements.map(element => element.hash));
      assert.ok(targets.length > 0);
      for (const target of targets) assert.equal(await page.locator(target).count(), 1, `${route}: ${target}`);
      for (const index of [...new Set([0, targets.length - 1])]) {
        await links.nth(index).click();
        assert.equal(new URL(page.url()).hash, targets[index]);
      }
      assert.ok(await page.locator('.ed-author-card a[rel="author"]').isVisible());
      assert.equal(await page.locator('.ed-related .ed-article-card').count(), 3);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route);
      if (route === routes[0]) {
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `${output}/article-${width}.png` });
      }
      results.push({ route, width, status: 'PASS', tocTargets: targets.length });
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS ${width}px: ${routes.length} articles, TOC state/targets/navigation, author and related articles, no overflow or JS errors.`);
  }
} finally {
  await browser.close();
}
await writeFile(`${output}/summary.json`, JSON.stringify(results, null, 2) + '\n');
