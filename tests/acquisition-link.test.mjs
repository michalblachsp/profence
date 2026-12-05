import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';
const modules = {};
for (const name of ['analytics-url', 'acquisition-link']) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(`src/lib/${name}.ts`, 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText;
  vm.runInNewContext(code, {exports, URL, require: key => modules[key.replace('./', '')]});
  modules[name] = exports;
}
const { acquisitionLink } = modules['acquisition-link'];
test('app link carries safe campaign and CTA only after statistics consent', () => {
  const link = acquisitionLink('https://app2.usterka.net/register', 'https://www.usterka.net/?utm_source=google&utm_campaign=test&email=private@example.com&gclid=secret', 'hero_trial', true);
  const url = new URL(link);
  assert.equal(url.searchParams.get('utm_source'), 'google');
  assert.equal(url.searchParams.get('originating_cta'), 'hero_trial');
  assert.equal(url.searchParams.has('email'), false);
  assert.equal(url.searchParams.has('gclid'), false);
});
test('revocation removes earlier campaign decoration; unrelated links remain unchanged', () => {
  assert.equal(acquisitionLink('https://app2.usterka.net/register?utm_source=old&originating_cta=hero_trial', 'https://www.usterka.net', 'hero_trial', false), 'https://app2.usterka.net/register');
  assert.equal(acquisitionLink('https://other.example/path', 'https://www.usterka.net', 'hero_trial', true), 'https://other.example/path');
});

test('numeric campaign IDs and Polish keyword phrases survive consented navigation', () => {
  const source = new URL('https://www.usterka.net/');
  source.searchParams.set('utm_id', '24415254912');
  source.searchParams.set('utm_term', 'program do obsługi serwisu');
  const result = new URL(acquisitionLink('https://app2.usterka.net/register', source.href, 'hero_trial', true));
  assert.equal(result.searchParams.get('utm_id'), '24415254912');
  assert.equal(result.searchParams.get('utm_term'), 'program do obsługi serwisu');
  source.searchParams.set('utm_term', 'private@example.com');
  assert.equal(new URL(acquisitionLink('https://app2.usterka.net/register', source.href, 'hero_trial', true)).searchParams.has('utm_term'), false);
});
