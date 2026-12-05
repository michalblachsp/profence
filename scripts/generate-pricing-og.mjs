// Code-native share card: keep the logo/title inside the central 630px square.
// Run: node scripts/generate-pricing-og.mjs
import sharp from 'sharp';
import { readFile, mkdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const svgData = async path => `data:image/svg+xml;base64,${(await readFile(new URL(path,root))).toString('base64')}`;
const logo = await svgData('public/brand/usterka-net.svg');
const screen = await svgData('public/hero/active-issues-pl-optimized.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#E6F2FD"/>
<rect x="265" y="32" width="670" height="566" rx="32" fill="white"/>
<image href="${logo}" x="365" y="92" width="470" height="87"/>
<text x="600" y="251" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="52" font-weight="700" fill="#334155">Cennik</text>
<rect x="379" y="273" width="442" height="45" rx="22" fill="#E6F2FD"/>
<text x="600" y="303" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="600" fill="#0362BC">FREE · START · BUSINESS · PRO</text>
<rect x="323" y="345" width="554" height="215" rx="16" fill="#F8FAFC" stroke="#CDE5FB"/>
<image href="${screen}" x="337" y="358" width="526" height="189" preserveAspectRatio="xMidYMin slice"/>
</svg>`;
await mkdir(new URL('public/og/',root),{recursive:true});
await sharp(Buffer.from(svg)).jpeg({quality:92,mozjpeg:true}).toFile(new URL('public/og/usterka-pricing-v1.jpg',root).pathname);
