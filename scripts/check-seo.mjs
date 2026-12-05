import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { productionOrigin } from '../src/lib/site-config.mjs';

const guideAuthors = JSON.parse(await readFile(new URL('../src/data/guide-authors.json', import.meta.url), 'utf8'));
const root = path.resolve(process.env.SEO_OUTPUT_DIR || 'dist');
const preview = (process.env.SEO_EXPECT_MODE || process.env.SEO_ENV) === 'preview';
const origin = process.env.SEO_EXPECT_ORIGIN || productionOrigin;
const failures = [], titles = new Set(), descriptions = new Set(), indexed = new Set();
const check = (condition, message) => { if (!condition) failures.push(message); };
const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m => [m[1], decode(m[2] ?? m[3] ?? m[4])]));
async function files(dir) {
  const all = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = path.join(dir, entry.name);
    if (entry.isDirectory()) all.push(...await files(name)); else all.push(name);
  }
  return all;
}
const all = await files(root), htmlFiles = all.filter(file => file.endsWith('.html'));
const localExists = async url => {
  const pathname = decodeURIComponent(new URL(url, origin).pathname);
  const target = path.join(root, pathname);
  for (const candidate of [target, path.join(target, 'index.html'), target + '.html']) {
    try { await access(candidate); return true; } catch {}
  }
  return false;
};
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const route = '/' + path.relative(root, file).replace(/\/index\.html$/, '').replace(/^index\.html$/, '');
  const notFound = route === '/404.html';
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(m => attrs(m[0]));
  const meta = name => metas.find(m => (m.name || m.property) === name)?.content;
  const canonical = [...html.matchAll(/<link\b[^>]*>/g)].map(m => attrs(m[0])).filter(a => a.rel === 'canonical');
  const title = decode(html.match(/<title>(.*?)<\/title>/s)?.[1] || '');
  check(Boolean(title) && !titles.has(title), `${route}: missing/duplicate title`); titles.add(title);
  check(Boolean(meta('description')) && !descriptions.has(meta('description')), `${route}: missing/duplicate description`); descriptions.add(meta('description'));
  check((html.match(/<h1(?:\s|>)/g) || []).length === 1, `${route}: expected one h1`);
  check(/<html[^>]+lang="pl"/.test(html), `${route}: missing Polish language`);
  const noindex = notFound || preview;
  check(noindex ? /^noindex,/.test(meta('robots')) : /^index,/.test(meta('robots')), `${route}: wrong robots policy`);
  if (!noindex) indexed.add(origin + route);
  check(notFound ? canonical.length === 0 : canonical.length === 1 && canonical[0].href === origin + route, `${route}: wrong canonical`);
  check(meta('og:title') === title && meta('twitter:title') === title, `${route}: inconsistent sharing title`);
  check(meta('twitter:card') === 'summary_large_image', `${route}: missing social card`);
  if (!notFound) check(meta('og:url') === origin + route, `${route}: wrong og:url`);
  for (const name of ['og:image', 'twitter:image']) {
    check(meta(name)?.startsWith(origin + '/'), `${route}: noncanonical ${name}`);
    if (meta(name)) check(await localExists(meta(name)), `${route}: missing ${name} file`);
  }
  const nodes = [];
  for (const match of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    try { const data = JSON.parse(match[1]); check(data['@context'] === 'https://schema.org', `${route}: missing JSON-LD context`); nodes.push(...(data['@graph'] || [data])); }
    catch (error) { failures.push(`${route}: invalid JSON-LD: ${error.message}`); }
  }
  if (!notFound) check(nodes.some(n => ['WebPage','ContactPage','CollectionPage','ProfilePage'].includes(n['@type'])), `${route}: missing page schema`);
  if (route === '/') check(nodes.some(n => n['@type'] === 'Organization') && nodes.some(n => n['@type'] === 'WebSite'), 'Home: missing site/organization schema');
  if (route.startsWith('/poradnik/') && !route.includes('/autorzy/')) {
    const articles = nodes.filter(n => n['@type'] === 'Article');
    check(articles.length === 1, `${route}: expected one Article`);
    const authorSlug = guideAuthors[route.slice('/poradnik/'.length)] || 'michal-blach';
    check(articles[0]?.author?.url === origin + '/poradnik/autorzy/' + authorSlug, `${route}: author not connected`);
    check(html.includes(`href="/poradnik/autorzy/${authorSlug}" rel="author"`), `${route}: visible author not connected`);
    check(meta('og:type') === 'article', `${route}: missing article OG type`);
  }
  if (html.includes('class="pf-breadcrumb"')) check(nodes.filter(n => n['@type'] === 'BreadcrumbList').length === 1, `${route}: missing breadcrumb schema`);
  for (const tag of html.matchAll(/<(?:a|img|script|link|source)\b[^>]*>/g)) {
    const a = attrs(tag[0]);
    const urls = [a.href, a.src, ...(a.srcset || '').split(',').map(s => s.trim().split(/\s/)[0])].filter(Boolean);
    for (const url of urls) if (url.startsWith('/') && !url.startsWith('//')) check(await localExists(url), `${route}: broken local URL ${url}`);
  }
  check(!/localhost|127\.0\.0\.1|usterka\.net/i.test(JSON.stringify(nodes)), `${route}: stale structured data origin`);
}
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => decode(m[1]));
check(new Set(locs).size === locs.length, 'Sitemap contains duplicate URLs');
check(locs.length === indexed.size && locs.every(url => indexed.has(url)), 'Sitemap does not match indexable HTML pages');
check(!/<priority>|<changefreq>/.test(sitemap), 'Sitemap contains ignored scheduling fields');
const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
check(/User-agent: \*\nAllow: \//.test(robots) && !/Disallow: \/\s*$/.test(robots), 'Crawlers cannot read page indexing rules');
check(preview ? !robots.includes('Sitemap:') : robots.includes(`Sitemap: ${origin}/sitemap.xml`), 'Wrong sitemap declaration');
const firebase = JSON.parse(await readFile(new URL('../firebase.json', import.meta.url), 'utf8'));
check(!firebase.hosting.rewrites?.some(r => r.source === '**'), 'Catch-all rewrite would create soft 404s');
check(!firebase.hosting.headers.some(r => r.source === '**' && r.headers.some(h => h.key.toLowerCase() === 'x-robots-tag' && h.value.includes('noindex'))), 'Hosting globally blocks indexing');
assert.deepEqual(failures, [], failures.join('\n'));
console.log(`PASS SEO (${preview ? 'preview' : 'production'}): ${htmlFiles.length} pages, ${locs.length} sitemap URLs; metadata, canonical, robots, JSON-LD and local references.`);
