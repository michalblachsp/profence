import { cp, mkdir, rm, writeFile, readFile, readdir } from 'node:fs/promises';
const destination = new URL('../output/firebase-profence/', import.meta.url);
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
for (const path of ['index.html', 'cookies', 'polityka-prywatnosci', 'regulamin', 'profence/privacy.js', 'dokumenty', 'dla-inwestorow', 'kalkulator', 'kontakt', 'poradnik', 'brand/editorial', '_astro', 'fonts', 'brand/landing', 'brand/calculator', 'brand/material', 'brand/investors', 'brand/mounting', 'brand/comparison', 'brand/process', 'brand/contact-v2', 'brand/surfaces', 'brand/landing-v2', 'profence/hero.webp', 'profence/contact.webp', 'profence/gallery-street.webp', 'profence/gallery-entrance.webp', 'profence/brown.webp', 'profence/dark.webp', 'profence/fence-parts-hd.webp', 'profence/full.webp', 'profence/open.webp', 'profence/vertical.webp', 'profence/surfaces', 'brand/profence/favicon.svg']) {
  const target = new URL(path, destination);
  await mkdir(new URL('./', target), { recursive: true });
  await cp(new URL(`../dist/${path}`, import.meta.url), target, { recursive: true });
}
await cp(new URL('../dist/404.html', import.meta.url), new URL('404.html', destination));
await writeFile(new URL('robots.txt', destination), 'User-agent: *\nAllow: /\n');
console.log('Prepared ProFence Hosting files (home + investor page).');

async function htmlFiles(dir) { const result=[]; for (const entry of await readdir(dir,{withFileTypes:true})) { const path=new URL(entry.name+(entry.isDirectory()?'/':''),dir); if(entry.isDirectory()) result.push(...await htmlFiles(path)); else if(entry.name.endsWith('.html')) result.push(path); } return result; }
const html=(await Promise.all((await htmlFiles(destination)).map(path=>readFile(path,'utf8')))).join('');
const usedAssets = new Set([...html.matchAll(/\/_astro\/([^"'\s<>]+)/g)].map(match => match[1]));
for (const file of await readdir(new URL('_astro/', destination))) {
  if (!usedAssets.has(file)) await rm(new URL(`_astro/${file}`, destination));
}
if (/usterka|cmms/i.test(html)) throw new Error('Legacy content found in Hosting pages');
