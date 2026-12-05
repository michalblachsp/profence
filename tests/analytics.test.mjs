import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';
function setup() {
  let granted = false;
  const store = new Map(); const commands = [];
  const window = { dataLayer: [], usterkaConsent: { state: () => ({ statistics: granted }) }, gtag: (...args) => commands.push(args) };
  const base = { window, location: { pathname: '/', origin: 'https://www.usterka.net', search: '' },
    URL, URLSearchParams, Date, matchMedia: () => ({ matches: true }),
    sessionStorage: { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) } };
  const modules = {};
  for (const name of ['conversion-outcomes','analytics-config','analytics']) {
    const exports = {};
    const code = ts.transpileModule(fs.readFileSync(`src/lib/${name}.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
    vm.runInNewContext(code, { ...base, exports, require: id => modules[id.replace('./','')] }); modules[name] = exports;
  }
  return { api: modules.analytics, config: modules['analytics-config'], window, commands, store, grant: value => { granted = value; } };
}
test('every supported event is blocked without confirmed consent, including conversions', () => {
  const s = setup(); for (const name of s.config.EVENT_NAMES) assert.equal(s.api.trackEvent(name), false);
  s.api.rememberCta('hero_trial'); assert.equal(s.store.size, 0); assert.equal(s.window.dataLayer.length, 0); assert.equal(s.commands.length, 0);
});
test('every CTA has distinct impression and click, exactly one GA command per event', () => {
  const s = setup(); s.grant(true);
  assert.equal(new Set(s.config.EVENT_NAMES).size, s.config.EVENT_NAMES.length);
  for (const [id, cta] of Object.entries(s.config.CTAS)) for (const suffix of ['view','click']) {
    assert.equal(s.api.trackEvent(`${id}_${suffix}`, { cta_id: id, cta_text: cta.text, cta_location: cta.placement, interaction_type: suffix }), true);
  }
  assert.equal(s.window.dataLayer.length, Object.keys(s.config.CTAS).length * 2);
  assert.equal(s.commands.length, s.window.dataLayer.length);
  for (let i = 0; i < s.commands.length; i++) {
    assert.equal(s.commands[i][1], s.window.dataLayer[i].event);
    assert.equal(s.commands[i][2].debug_mode, undefined);
    assert.notEqual(s.commands[i][1], 'cta_click');
  }
});
test('payload allowlist excludes form data, query strings and raw identifiers', () => {
  const s = setup(); s.grant(true);
  s.api.trackEvent('hero_trial_click', { email: 'private@example.com', phone: '123', bookingId: 'internal', cta_id: 'hero_trial' });
  const raw = JSON.stringify(s.window.dataLayer); assert.ok(!raw.includes('private')); assert.ok(!raw.includes('bookingId')); assert.ok(!raw.includes('phone'));
  assert.equal(s.api.destinationFor('https://app2.usterka.net/register?email=private#token'), 'https://app2.usterka.net/register');
  assert.equal(s.api.destinationFor('mailto:private@example.com'), undefined);
  assert.equal(s.api.trackEvent('invented_event'), false);
});
test('last consenting CTA wins once; withdrawal blocks and clears attribution', () => {
  const s = setup(); s.grant(true); s.api.rememberCta('hero_trial'); s.api.rememberCta('final_demo');
  assert.equal(s.api.originatingCta(), 'final_demo');
  s.grant(false); assert.equal(s.api.originatingCta(), undefined); assert.equal(s.api.trackEvent('contact_success'), false);
  s.api.clearAttribution(); assert.equal(s.store.size, 0);
});
test('expired attribution is not assigned to later conversions', () => {
  const s = setup(); s.grant(true); s.store.set('usterka.analytics.last-cta', JSON.stringify({ id: 'hero_trial', at: Date.now() - 1800001 }));
  assert.equal(s.api.originatingCta(), undefined);
});

test('home section navigation tracks each target once after consent without overwriting acquisition CTA', () => {
  const s = setup();
  for (const link of s.config.HOME_SECTION_LINKS) assert.equal(s.api.trackHomeSectionNavigation(link.id), false);
  assert.equal(s.commands.length, 0);
  s.grant(true); s.api.rememberCta('hero_trial');
  for (const link of s.config.HOME_SECTION_LINKS) {
    assert.equal(s.api.trackHomeSectionNavigation(link.id), true);
    const command = s.commands.at(-1);
    assert.equal(command[1], link.event);
    assert.equal(command[2].section_id, link.target);
    assert.equal(command[2].placement, 'home_section_nav');
  }
  assert.equal(s.commands.length, s.config.HOME_SECTION_LINKS.length);
  assert.equal(s.api.originatingCta(), 'hero_trial');
  assert.equal(s.api.trackHomeSectionNavigation('unknown'), false);
  s.grant(false);
  assert.equal(s.api.trackHomeSectionNavigation('faq'), false);
  assert.equal(s.commands.length, s.config.HOME_SECTION_LINKS.length);
});
