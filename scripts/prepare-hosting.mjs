import { cp, mkdir, rm, readFile, readdir } from 'node:fs/promises';

// Validate the built output before it can enter the deployment directory.
await import('./check-seo.mjs');
await import('./check-public-pricing.mjs');

const source = new URL('../dist/', import.meta.url);
const destination = new URL('../output/firebase-profence/', import.meta.url);

async function htmlFiles(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
    if (entry.isDirectory()) result.push(...await htmlFiles(path));
    else if (entry.name.endsWith('.html')) result.push(path);
  }
  return result;
}

const html = (await Promise.all((await htmlFiles(source)).map(path => readFile(path, 'utf8')))).join('');
if (/usterka|cmms/i.test(html)) throw new Error('Legacy content found in Hosting pages');

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });
console.log('Prepared all ProFence pages and assets for Hosting.');
