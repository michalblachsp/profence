import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

// Validate the actual artifact, not only the environment used to invoke deploy.
// The SEO suite checks every canonical route, sitemap, metadata, graph and 404.
const origin = 'https://www.usterka.net';
const robots = fs.readFileSync('dist/robots.txt', 'utf8');
if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) {
  throw new Error('Production deploy blocked: staging/invalid robots.txt. Run npm run build:production.');
}
const config = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
if (config.hosting.headers.some(rule => rule.headers.some(header =>
  header.key.toLowerCase() === 'x-robots-tag' && /noindex/i.test(header.value)))) {
  throw new Error('Production deploy blocked: noindex HTTP header.');
}
const result = spawnSync(process.execPath, ['--test', 'tests/seo.test.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, SEO_ENV: 'production', SEO_SITE_URL: origin, SEO_DOMAIN_CONFIRMED: 'true' },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
