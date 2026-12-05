import { copyFile } from 'node:fs/promises';
// One pricing source for the browser and the server; never trust submitted totals.
await copyFile(new URL('../../src/data/fence-pricing.ts', import.meta.url), new URL('../src/fence-pricing.ts', import.meta.url));
