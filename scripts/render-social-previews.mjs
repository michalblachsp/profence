import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const root = new URL('../', import.meta.url);
const dir = new URL('output/metadata-audit/figma/', root);
await mkdir(dir, { recursive: true });
const manifest = JSON.parse(await readFile(new URL('src/assets/social/manifest.json', root), 'utf8'));
const images = [];
for (const asset of manifest.assets) {
  const buffer = await readFile(new URL('public/og/' + asset.output, root));
  const metadata = await sharp(buffer).metadata();
  if (metadata.width !== asset.width || metadata.height !== asset.height) throw new Error('Wrong dimensions: ' + asset.output);
  images.push({ ...asset, uri: 'data:image/jpeg;base64,' + buffer.toString('base64') });
}
const html = `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ProFence — grafiki z Figmy</title>
<style>*{box-sizing:border-box}body{margin:0;padding:32px;background:#edf1f4;color:#0f2a43;font-family:Arial,sans-serif}h1{font-size:26px;margin:0 0 12px}p{font-size:14px;line-height:1.6;margin:0 0 24px;color:#526373}.grid{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start;max-width:1000px}figure{margin:0;max-width:100%}figcaption{font-size:13px;font-weight:bold;margin:0 0 10px}img{display:block;max-width:100%;height:auto}.masters{border-bottom:1px solid #c8d1d9;padding-bottom:24px;margin-bottom:24px}</style>
<h1>ProFence — grafiki podglądów z Figmy</h1><p>Eksport samych grafik, bez planszy prezentacyjnej. Osobne projekty poziome i kwadratowe; bez dodatkowego kadrowania.</p>
<div class="grid masters">${images.slice(0,2).map((a,i)=>`<figure><figcaption>${a.width} × ${a.height} px · pokazane w szerokości ${i?300:600} px</figcaption><img src="${a.uri}" width="${i?300:600}" alt="${i?'Kwadratowy':'Poziomy'} projekt ProFence"></figure>`).join('')}</div>
<div class="grid">${images.slice(2).map(a=>`<figure><figcaption>${a.width} × ${a.height} px · 1:1</figcaption><img src="${a.uri}" width="${a.width}" height="${a.height}" alt="Projekt ProFence ${a.width} × ${a.height}"></figure>`).join('')}</div>
<p style="margin-top:24px">To podgląd wyeksportowanych plików, nie zrzut z komunikatora. Metadane udostępniają oba duże formaty; aplikacja wybiera obraz i sposób jego wyświetlenia.</p></html>`;
await writeFile(new URL('index.html', dir), html);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(new URL('index.html', dir).href);
  const geometry = await page.locator('img').evaluateAll(nodes => nodes.map(n => ({ width:n.width, height:n.height, naturalWidth:n.naturalWidth, naturalHeight:n.naturalHeight, valid:n.complete && n.naturalWidth > 0 && Math.abs(n.width/n.height-n.naturalWidth/n.naturalHeight)<0.02 })));
  if (geometry.some(g=>!g.valid)) throw new Error('Invalid image geometry');
  await page.screenshot({path:fileURLToPath(new URL('overview.png',dir)),fullPage:true});
  await writeFile(new URL('verification.json',dir), JSON.stringify(geometry,null,2));
  console.log('PASS: all eight Figma exports, exact source dimensions, proportional display.');
} finally { await browser.close(); }
