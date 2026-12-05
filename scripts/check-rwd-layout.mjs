import { chromium, webkit } from "playwright";
import { writeFile, mkdir } from "node:fs/promises";
const outputDir = process.env.RWD_OUTPUT || "output/rwd-2026-12-05";
await mkdir(outputDir, { recursive: true });
const engine = process.env.RWD_BROWSER || "chrome";
const browser = await (engine === "webkit"
  ? webkit.launch()
  : chromium.launch({ channel: "chrome", headless: true }));
const origin = process.env.RWD_URL || "http://127.0.0.1:4323";
const sitemapResponse = await fetch(new URL('/sitemap.xml', origin));
if (!sitemapResponse.ok) throw new Error(`Sitemap HTTP ${sitemapResponse.status}`);
const sitemap = await sitemapResponse.text();
const routes = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname))];
if (!routes.length) throw new Error('No routes found in sitemap');
routes.push('/404');
const results = [];
for (const width of engine === "webkit"
  ? [320, 390, 768, 1440]
  : [320, 390, 600, 768, 900, 1024, 1101, 1440]) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    reducedMotion: "reduce",
  });
  for (const route of routes) {
    const errors = [];
    const handler = (e) => errors.push(e.message);
    page.on("pageerror", handler);
    // Test the fallback for a missing URL: requesting /404 directly may return
    // HTTP 200 on a static preview server even though missing pages return 404.
    const requestPath = route === '/404' ? '/__profence_missing_page__' : route;
    const res = await page.goto(origin + requestPath);
    await page.evaluate(() => document.fonts.ready);
    if (await page.locator("#pf-consent-reject").isVisible())
      await page.locator("#pf-consent-reject").click();
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode().catch(() => {});
        }),
      );
    });
    const data = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      offenders: [...document.querySelectorAll("main *,header *,footer *")]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.width &&
            (r.right > innerWidth + 2 || r.left < -2) &&
            !e.closest(
              ".gallery-viewport,.wave,.inv-wave,.ed-wave,.material-wave,.seller-watermark,.calc-watermark,.ed-watermark,.ed-table-wrap",
            )
          );
        })
        .map((e) => ({
          tag: e.tagName,
          cls: e.className,
          text: e.textContent.trim().slice(0, 55),
        }))
        .slice(0, 15),
      broken: [...document.images]
        .filter((i) => i.hasAttribute("src") && !i.naturalWidth)
        .map((i) => i.getAttribute("src")),
      smallControls: [
        ...document.querySelectorAll("button,input,select,summary"),
      ]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24);
        })
        .map((e) => ({
          tag: e.tagName,
          cls: e.className,
          text: (e.textContent || e.getAttribute("name") || "")
            .trim()
            .slice(0, 35),
          height: Math.round(e.getBoundingClientRect().height),
        })),
    }));
    results.push({ width, route, status: res.status(), errors, ...data });
    page.off("pageerror", handler);
    if (
      width === 390 &&
      ["/", "/kontakt", "/kalkulator", "/poradnik"].includes(route)
    )
      await page.screenshot({
        path: `${outputDir}/${route.replaceAll("/", "_") || "home"}.png`,
        fullPage: true,
      });
  }
  await page.close();
  console.log("Scanned", width, routes.length);
}
await browser.close();
await writeFile(
  `${outputDir}/${engine}-scan.json`,
  JSON.stringify(results, null, 2),
);
console.log(
  JSON.stringify(
    results.filter((r) => r.overflow || r.broken.length || r.errors.length),
    null,
    2,
  ),
);

if (
  results.some(
    (r) =>
      r.overflow ||
      r.broken.length ||
      r.errors.length ||
      r.status !== (r.route === "/404" ? 404 : 200),
  )
)
  process.exitCode = 1;
