import { readdir, readFile } from 'node:fs/promises';
const root = new URL('../dist/', import.meta.url);
async function check(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
    if (/macrotech|alibaba|hebei/i.test(entry.name)) throw new Error(`Supplier asset in public output: ${path.pathname}`);
    if (entry.isDirectory()) await check(path);
    else if (/\.(js|json|html|map)$/.test(entry.name)) {
      const contents = await readFile(path, 'utf8');
      if (/macrotech|alibaba|hebei|exwModuleUsd|referenceGoods|usdPln|landedCost|freightPoints|wicketCost|1992\.86|4\.1175|margin\s*[:=]\s*(?:0?\.25)/i.test(contents)) {
        throw new Error(`Internal pricing data in public output: ${path.pathname}`);
      }
    }
  }
}
await check(root);
console.log('Public output contains no internal pricing inputs.');
