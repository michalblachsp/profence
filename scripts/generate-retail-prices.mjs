import { writeFile } from 'node:fs/promises';
import { estimateFence, fencePricing } from '../src/data/fence-pricing.ts';

// Build-time only: publish final sale prices, never procurement inputs or margin.
const prices = {};
for (const delivery of ['dedicated', 'shared']) {
  for (let wickets = 0; wickets <= 99; wickets++) {
    for (let modules = 1; modules <= 500; modules++) {
      const quote = estimateFence({ length: modules * fencePricing.moduleWidth,
        height: fencePricing.referenceHeight, model: 'Pełny', wickets, delivery });
      if (quote.status === 'manual') break;
      prices[`${delivery}:${wickets}:${modules}`] = [quote.net, quote.gross, quote.fence, quote.wicket];
    }
  }
}
await writeFile(new URL('../src/data/fence-retail-prices.json', import.meta.url),
  JSON.stringify({ moduleWidth: fencePricing.moduleWidth, referenceHeight: fencePricing.referenceHeight, prices }) + '\n');
console.log(`Generated ${Object.keys(prices).length} retail prices (no internal costs).`);
