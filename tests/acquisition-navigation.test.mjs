import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';

// Execute the production DOM wiring as well as URL sanitization. No external requests.
function setup(initialConsent = false, savedCampaign = undefined) {
  let statistics = initialConsent;
  const listeners = { window: new Map(), document: new Map() };
  const events = [];
  class Element {
    closest(selector) { return selector === 'a' || selector === 'a, button' ? this : null; }
    getBoundingClientRect() { return { width: 0, height: 0 }; }
  }
  class Anchor extends Element {
    constructor(href) { super(); this.href = href; }
    getAttribute(name) { return name === 'href' ? this.href : null; }
  }
  const hero = new Anchor('https://app2.usterka.net/register');
  const login = new Anchor('https://app2.usterka.net/login');
  const unrelated = new Anchor('https://other.example/register?utm_source=untouched');
  const anchors = [hero, login, unrelated];
  const modules = {};
  const location = { pathname: '/', href: 'https://www.usterka.net/?utm_source=qa&utm_medium=manual_test&utm_campaign=crm_environment_20261101&utm_id=campaign1&utm_content=hero&utm_term=cmms&email=private@example.com&gclid=secret&analytics_debug=1' };
  const base = { URL, Element, HTMLAnchorElement: Anchor, location, setTimeout, clearTimeout,
    window: { addEventListener: (name, fn) => listeners.window.set(name, fn) },
    document: { visibilityState: 'hidden', querySelectorAll: selector => selector === 'a[href]' ? anchors : selector === '[data-cta-location="home-hero-primary"]' ? [hero] : [],
      addEventListener: (name, fn) => listeners.document.set(name, fn) },
    IntersectionObserver: class { observe() {} disconnect() {} },
    exports: {}, require: id => id.endsWith('google-ads.json') ? { default: { tagId: 'AW-17689312654', demoLabel: '' } } : modules[id.split('/').at(-1)],
  };
  for (const name of ['analytics-config', 'analytics-url', 'acquisition-link']) {
    const exports = {};
    const code = ts.transpileModule(fs.readFileSync(`src/lib/${name}.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    vm.runInNewContext(code, { ...base, exports }); modules[name] = exports;
  }
  modules['form-attribution'] = { formAttribution: () => statistics ? savedCampaign : undefined };
  modules.analytics = { hasConsent: () => statistics, trackEvent: (name, params) => events.push({ name, params }),
    destinationFor: value => { const url = new URL(value); return url.origin + url.pathname; },
    updateAnalyticsDebug() {}, clearAttribution() {}, rememberCta() {} };
  const code = ts.transpileModule(fs.readFileSync('src/scripts/analytics.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, base);
  return { hero, login, unrelated, anchors, Anchor, events, location,
    grant(value) { statistics = value; listeners.window.get('usterka:consent')(); },
    restore() { listeners.window.get('pageshow')(); },
    activate(target, type = 'click') { listeners.document.get(type)({ target }); },
  };
}

test('confirmed consent decorates links before any click, including a copy or context-menu open', () => {
  const s = setup();
  assert.equal(s.hero.href, 'https://app2.usterka.net/register');
  assert.equal(s.login.href, 'https://app2.usterka.net/login');
  s.grant(true);
  const url = new URL(s.hero.href);
  for (const [key, value] of new URL(s.location.href).searchParams) {
    if (key.startsWith('utm_')) assert.equal(url.searchParams.get(key), value);
  }
  assert.equal(url.searchParams.get('originating_cta'), 'hero_trial');
  assert.equal(new URL(s.login.href).searchParams.get('originating_cta'), 'navigation_login');
  for (const key of ['email', 'gclid', 'analytics_debug']) assert.equal(url.searchParams.has(key), false);
  assert.equal(s.unrelated.href, 'https://other.example/register?utm_source=untouched');
  assert.equal(s.events.length, 0); // Decorating a link does not count as a click.
});

test('initial confirmed consent, withdrawal, restoration and repeated consent stay consistent', () => {
  const s = setup(true);
  const decorated = s.hero.href;
  assert.ok(decorated.includes('utm_source=qa'));
  s.grant(true); s.restore();
  assert.equal(s.hero.href, decorated);
  s.grant(false);
  assert.equal(s.hero.href, 'https://app2.usterka.net/register');
  assert.equal(s.login.href, 'https://app2.usterka.net/login');
  s.restore();
  assert.equal(s.hero.href, 'https://app2.usterka.net/register');
  s.grant(true);
  assert.equal(s.hero.href, decorated);
});

test('primary click on a nested CTA keeps campaign and sends exactly one click event', () => {
  const s = setup(true);
  const nested = { closest: () => s.hero };
  Object.setPrototypeOf(nested, Object.getPrototypeOf(Object.getPrototypeOf(s.hero)));
  s.activate(nested);
  assert.equal(new URL(s.hero.href).searchParams.get('utm_campaign'), 'crm_environment_20261101');
  assert.equal(s.events.filter(event => event.name === 'hero_trial_click').length, 1);
});

test('middle-click fallback decorates dynamically inserted app links and respects refusal', () => {
  const s = setup(true);
  const dynamic = new s.Anchor('https://app2.usterka.net/register');
  s.anchors.push(dynamic);
  s.activate(dynamic, 'auxclick');
  assert.equal(new URL(dynamic.href).searchParams.get('utm_source'), 'qa');
  s.grant(false);
  s.activate(dynamic, 'auxclick');
  assert.equal(dynamic.href, 'https://app2.usterka.net/register');
  assert.equal(s.events.length, 0);
});

test('keeps saved campaign on an internal page and strips it after refusal', () => {
  const s = setup(true, { utm_source: 'google', utm_id: '24415254912', utm_term: 'program do obsługi serwisu' });
  s.location.href = 'https://www.usterka.net/cennik/abonament';
  s.restore();
  const result = new URL(s.hero.href);
  assert.equal(result.searchParams.get('utm_id'), '24415254912');
  assert.equal(result.searchParams.get('utm_term'), 'program do obsługi serwisu');
  s.grant(false);
  assert.equal(s.hero.href, 'https://app2.usterka.net/register');
});
