import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Preserve the official logo paths; reverse only the mark colors for blue backgrounds.
const source = await readFile(new URL('../public/brand/usterka-light.svg', import.meta.url), 'utf8');
const logo = source
  .replace('id="logotyp-blue"', 'id="logotyp-white-mark"')
  .replace('fill="#047BEB"', 'fill="white"')
  .replace(/(<path fill-rule="evenodd"[^>]+)fill="white"/, '$1fill="#047BEB"');
await writeFile(new URL('../public/brand/usterka-light-white-mark.svg', import.meta.url), logo);
await sharp(Buffer.from(logo)).resize(447, 108).png().toFile(new URL('../functions/assets/usterka-email-logo.png', import.meta.url).pathname);
