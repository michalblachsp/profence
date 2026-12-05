import sharp from 'sharp';
import { readFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { guideVisuals } from '../src/data/guide-visuals.ts';

const root = new URL('../', import.meta.url);
const file = path => fileURLToPath(new URL(path, root));
const guides = JSON.parse(await readFile(new URL('src/data/guide-content.json', root), 'utf8'));
await mkdir(new URL('public/og/poradnik/', root), { recursive: true });
const mark = await sharp(file('public/brand/landing/16531.svg'), { density: 600 }).resize(320, 320).png().toBuffer();
const logo = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#ffffff' } }).composite([{ input: mark, left: 96, top: 96 }]).png().toBuffer();
await sharp(logo).toFile(file('public/brand/profence/logo.png'));
await sharp(logo).resize(180, 180).toFile(file('public/brand/profence/apple-touch-icon.png'));
const xml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function wrap(text, length = 22) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    if ((lines.at(-1) + ' ' + word).trim().length > length && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  return lines;
}
// A centered square crop of 1200×630 keeps x=285…915. Keep all copy
// inside x=330…870, including a margin for rounded preview corners.
async function card(path, title, source) {
  // Diagram labels become illegible fragments behind a crop; use a photograph instead.
  const background = source.endsWith('.svg') || source.includes('fence-parts') ? '/profence/hero.webp' : source;
  const photograph = await sharp(file('public' + background), { density: 144 })
    .resize(1200, 260, { fit: 'cover', background: '#f3f5f2' })
    .flatten({ background: '#f3f5f2' }).toBuffer();
  const lines = wrap(title, 26);
  const fontSize = Math.min(36, Math.floor(210 / lines.length) - 8);
  if (fontSize < 24) throw new Error(`Social title is too long: ${title}`);
  const lineHeight = fontSize + 8;
  const firstBaseline = 440 - (lines.length - 1) * lineHeight / 2;
  const label = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect y="260" width="1200" height="370" fill="#0f2a43"/>
    <g text-anchor="middle" font-family="sans-serif" fill="#fff">
      <text x="600" y="315" font-size="42" font-weight="bold">ProFence</text>
      ${lines.map((line, i) => `<text x="600" y="${firstBaseline + i * lineHeight}" font-size="${fontSize}" font-weight="bold">${xml(line)}</text>`).join('')}
      <text x="600" y="594" font-size="23" fill="#b7dada">profence.pro</text>
    </g>
  </svg>`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0f2a43' } })
    .composite([{ input: photograph, left: 0, top: 0 }, { input: label, left: 0, top: 0 }])
    .jpeg({ quality: 88, mozjpeg: true }).toFile(file('public' + path));
}
// Preserve the supplied Figma compositions at every size: export, never crop or redraw.
const social = JSON.parse(await readFile(new URL('src/assets/social/manifest.json', root), 'utf8'));
await mkdir(new URL('public/og/sizes/', root), { recursive: true });
for (const asset of social.assets) {
  const source = file('src/assets/social/' + asset.source);
  const metadata = await sharp(source).metadata();
  if (metadata.width !== asset.width || metadata.height !== asset.height) {
    throw new Error(`Unexpected Figma export dimensions: ${asset.source}`);
  }
  await sharp(source).flatten({ background: '#ffffff' })
    .jpeg({ quality: 94, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(file('public/og/' + asset.output));
}
// Keep the old URL functional; metadata uses a fresh URL to avoid the old artwork cache.
await copyFile(file('public/og/profence-figma.jpg'), file('public/og/profence.jpg'));
for (const guide of guides) await card(`/og/poradnik/${guide.slug}.jpg`, guide.title, guideVisuals[guide.slug].images[0].src);
console.log(`Generated logo, touch icon, ${social.assets.length} Figma exports and ${guides.length} article previews.`);
