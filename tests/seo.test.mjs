import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalUrl, productionOrigin, resolveSeoEnvironment, robotsValue, serializeJsonLd } from '../src/lib/site-config.mjs';

test('production always uses the confirmed HTTPS origin; preview is explicit', () => {
  assert.deepEqual(resolveSeoEnvironment(), { siteUrl: 'https://profence.pro', indexable: true, mode: 'production' });
  assert.equal(resolveSeoEnvironment({ DEV: true }).indexable, false);
  assert.equal(resolveSeoEnvironment({ SEO_ENV: 'preview' }).indexable, false);
  for (const SEO_SITE_URL of ['https://profence-lp.web.app', 'https://www.profence.pro', 'http://profence.pro', 'https://profence.pro/path', 'https://user:pass@profence.pro', 'https://profence.pro/?x=1']) {
    assert.throws(() => resolveSeoEnvironment({ SEO_SITE_URL }));
  }
  assert.throws(() => resolveSeoEnvironment({ SEO_ENV: 'prodution' }));
});
test('canonical removes tracking, configurations, fragments and duplicate URL forms', () => {
  for (const path of ['/kalkulator?model=Pe%C5%82ny&utm_source=google#formularz', '/kalkulator/', '/kalkulator.html', '/kalkulator/index.html']) {
    assert.equal(canonicalUrl(path), productionOrigin + '/kalkulator');
  }
  assert.equal(canonicalUrl('/index.html'), productionOrigin + '/');
  assert.throws(() => canonicalUrl('https://example.com/kalkulator'));
});
test('indexable pages permit snippets; previews remain crawlable to read noindex', () => {
  assert.match(robotsValue(true), /max-image-preview:large/);
  assert.match(robotsValue(true), /max-snippet:-1/);
  assert.equal(robotsValue(false), 'noindex, follow');
});
test('JSON-LD remains parseable without permitting script termination', () => {
  const data = { headline: '</script><script>alert(1)</script>', text: '\u2028\u2029' };
  const serialized = serializeJsonLd(data);
  assert.ok(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), data);
});
