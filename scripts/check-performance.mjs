import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = process.env.PERFORMANCE_URL || 'http://127.0.0.1:4324';
const output = path.resolve(process.env.PERFORMANCE_OUTPUT || 'output/performance/current');
await mkdir(output, { recursive: true });
const results = [];
const sitemapResponse = await fetch(new URL('/sitemap.xml', origin));
if (!sitemapResponse.ok) throw new Error(`Sitemap HTTP ${sitemapResponse.status}`);
const sitemap = await sitemapResponse.text();
const paths = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname))];
if (!paths.length) throw new Error('No routes found in sitemap');
const requested = process.env.PERFORMANCE_ROUTES?.split(',').map(route => route.trim());
if (requested?.some(route => !paths.includes(route))) throw new Error('Requested route missing from sitemap');
const routes = requested || paths;
// Run sequentially: concurrent browser audits distort CPU measurements.
for (const route of routes) {
  const name = route === '/' ? 'home' : route.slice(1).replaceAll('/', '--');
  for (const mode of ['mobile', 'desktop']) {
    const report = path.join(output, `${name}-${mode}`);
    const args = ['--yes', 'lighthouse@13.7.0', new URL(route, origin).href,
      '--chrome-flags=--headless --no-sandbox', '--output=json', '--output=html',
      `--output-path=${report}`, '--quiet'];
    if (mode === 'desktop') args.push('--preset=desktop');
    const run = spawnSync('npx', args, { stdio: 'inherit', timeout: 180_000 });
    if (run.error) throw run.error;
    if (run.status !== 0) throw new Error(`Lighthouse failed: ${route} ${mode}`);
    const data = JSON.parse(await readFile(`${report}.report.json`, 'utf8'));
    if (data.runtimeError) throw new Error(JSON.stringify(data.runtimeError));
    const result = {
      route, mode, time: data.fetchTime, lighthouse: data.lighthouseVersion,
      scores: Object.fromEntries(['performance', 'accessibility', 'best-practices', 'seo']
        .map(key => [key, Math.round(data.categories[key].score * 100)])),
      metrics: Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint',
        'cumulative-layout-shift', 'total-blocking-time'].map(key => [key, data.audits[key].numericValue])),
    };
    results.push(result);
    console.log(JSON.stringify(result));
    await writeFile(path.join(output, 'summary.json'), JSON.stringify(results, null, 2) + '\n');
  }
}
