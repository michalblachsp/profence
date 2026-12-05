import sharp from 'sharp';
import { copyFile, writeFile } from 'node:fs/promises';

const mark = new URL('../public/brand/usterka-mark.svg', import.meta.url);
const publicFile = (name) => new URL(`../public/${name}`, import.meta.url);
await copyFile(mark, publicFile('favicon.svg'));
const png = await sharp(mark.pathname).resize(32, 32).png().toBuffer();
await writeFile(publicFile('favicon-32x32.png'), png);
await sharp(mark.pathname).resize(148, 148).flatten({ background: '#ffffff' }).extend({ top: 16, bottom: 16, left: 16, right: 16, background: '#ffffff' }).png().toFile(publicFile('apple-touch-icon.png').pathname);
// An ICO directory entry can contain a PNG image.
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header[6] = 32;
header[7] = 32;
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18);
await writeFile(publicFile('favicon.ico'), Buffer.concat([header, png]));
