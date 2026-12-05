import sharp from 'sharp';
import { readFile, mkdir } from 'node:fs/promises';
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
async function card(path, title, source) {
  const photograph = await sharp(file('public' + source), { density: 144 }).resize(620, 630, { fit: source.endsWith('.svg') || source.includes('fence-parts') ? 'contain' : 'cover', background: '#f3f5f2' }).flatten({ background: '#f3f5f2' }).toBuffer();
  const lines = wrap(title);
  const fontSize = lines.length > 5 ? 32 : 36;
  const label = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="580" height="630" fill="#0f2a43"/><text x="44" y="78" font-family="sans-serif" font-size="36" font-weight="bold" fill="#fff">ProFence</text><text x="44" y="143" font-family="sans-serif" font-size="17" fill="#7cc4c4" letter-spacing="3">OGRODZENIA KOMPOZYTOWE</text>${lines.map((line, i) => `<text x="44" y="${236 + i * (fontSize + 14)}" font-family="sans-serif" font-size="${fontSize}" font-weight="bold" fill="#fff">${xml(line)}</text>`).join('')}<text x="44" y="584" font-family="sans-serif" font-size="21" fill="#fff">profence.pro</text></svg>`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0f2a43' } }).composite([{ input: photograph, left: 580, top: 0 }, { input: label, left: 0, top: 0 }]).jpeg({ quality: 88, mozjpeg: true }).toFile(file('public' + path));
}
await card('/og/profence.jpg', 'Ogrodzenie dopasowane do Twojego domu', '/profence/hero.webp');
for (const guide of guides) await card(`/og/poradnik/${guide.slug}.jpg`, guide.title, guideVisuals[guide.slug].images[0].src);
console.log(`Generated logo, touch icon and ${guides.length + 1} social previews.`);
