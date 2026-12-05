/** Budget model, 2026-12-05. Source: Drive Kalkulacja_WPC_LCL + volume analysis.
 * Historical EXW and estimated freight; customs reserve is NOT a duty rate.
 * Update assumptions together after a supplier / forwarder quotation.
 */
export const fencePricing = {
  usdPln: 4.1175, exwModuleUsd: 1992.86 / 20, wicketCost: 850,
  moduleWidth: 2, referenceHeight: 180, margin: 0.25, vatRate: 0.23,
  origin: 1800, agency: 450, domestic: 1600, reserve: 2650,
  referenceGoods: 70 * (2442.4 / 23) * 4.0808 + 3400,
  minimumWM: 1, batchLength: 140, batchWickets: 4, extraDelivery: 250,
};
export type DeliveryMode = 'dedicated' | 'shared';
export type FenceInput = {
  length: number; height: number; wickets: number; model: string;
  delivery: DeliveryMode; sections?: number[]; gate?: boolean;
};
// MAG Qingdao–Gdańsk, 2026-12-05: ocean + documents + THC + release.
// Intermediate volumes are budget interpolations, not forwarder quotations.
const freightPoints = [[2.6451, 436], [9.5, 1459]];
const round = (n: number) => Math.round(n * 100) / 100;

export function freightUsd(wm: number): number {
  if (!Number.isFinite(wm) || wm <= 0 || wm > 9.5) throw new RangeError('Freight requires an individual quote.');
  const paid = Math.max(wm, fencePricing.minimumWM);
  if (paid <= 2.6451) return 35 + 401 * paid / 2.6451;
  for (let i = 1; i < freightPoints.length; i++) {
    const [x0, y0] = freightPoints[i - 1], [x1, y1] = freightPoints[i];
    if (paid <= x1) return y0 + (y1 - y0) * (paid - x0) / (x1 - x0);
  }
  throw new RangeError('Freight requires an individual quote.');
}

function shipment(modules: number, wickets: number) {
  const p = fencePricing;
  const goods = modules * p.exwModuleUsd * p.usdPln + wickets * p.wicketCost;
  const volume = modules * 2.6451 / 23 + wickets * ((9.5 - 70 * 2.6451 / 23) / 4);
  const tonnes = (modules * 1530 / 23 + wickets * ((5000 - 70 * 1530 / 23) / 4)) / 1000;
  const wm = Math.max(volume, tonnes);
  return { goods, volume, wm };
}

function landedCost(s: ReturnType<typeof shipment>) {
  const p = fencePricing;
  return s.goods + freightUsd(s.wm) * p.usdPln + p.origin + p.agency + p.domestic + p.reserve * s.goods / p.referenceGoods;
}

export function estimateFence(input: FenceInput) {
  const p = fencePricing;
  const { length, height, wickets, model, delivery, sections } = input;
  const manual = (reason: string) => ({ status: 'manual' as const, reason });
  if (!Number.isFinite(length) || length < .1 || length > 1000 ||
      !Number.isFinite(height) || height < 20 || height > 300 ||
      !Number.isInteger(wickets) || wickets < 0 || wickets > 99 ||
      !['dedicated', 'shared'].includes(delivery)) return manual('Uzupełnij poprawne wymiary, liczbę furtek i sposób dostawy.');
  if (model !== 'Pełny' || height !== p.referenceHeight) return manual('Ten model lub wysokość wymaga indywidualnej wyceny. Automatyczny szacunek dotyczy pełnego F-02 o wysokości 180 cm.');
  if (sections && (!sections.length || sections.some(n => !Number.isFinite(n) || n <= 0) || Math.abs(sections.reduce((a,b) => a+b,0)-length) > .001)) return manual('Suma długości odcinków musi odpowiadać długości przęseł. Oddziel odcinki średnikami, np. 10; 7,5; 2,5.');
  const modules = (sections ?? [length]).reduce((sum, n) => sum + Math.ceil(n / p.moduleWidth), 0);
  const own = shipment(modules, wickets);
  let cost: number;
  if (delivery === 'shared') {
    if (modules > p.batchLength / p.moduleWidth || wickets > p.batchWickets) return manual('To zamówienie wymaga osobnego uzgodnienia dostawy łączonej. Porównaj osobną dostawę lub prześlij zapytanie.');
    const batch = shipment(p.batchLength / p.moduleWidth, p.batchWickets);
    cost = landedCost(batch) * own.goods / batch.goods + p.extraDelivery;
  } else {
    if (own.wm > 9.5) return manual('Dla tej wielkości zamówienia ustalimy indywidualną cenę transportu i całej dostawy.');
    cost = landedCost(own);
  }
  const net = round(cost / (1 - p.margin));
  const fenceShare = modules * p.exwModuleUsd * p.usdPln / own.goods;
  const fence = round(net * fenceShare), wicket = round(net - fence);
  return { status: input.gate ? 'partial' as const : 'estimated' as const, fence, wicket, net, gross: round(net * (1+p.vatRate)),
    perMeter: round(fence / length), modules, delivery, cost: round(cost),
    reason: delivery === 'shared'
      ? 'Szacunek przy dołączeniu do większej dostawy. Dostępność partii, termin i koszt dowozu potwierdzimy w ofercie.'
      : 'Szacunek osobnej dostawy, uwzględniający wielkość zamówienia. Termin i transport pod wskazany adres potwierdzimy w ofercie.' };
}

/** Maximum continuous fence length supported by the quoted delivery model. */
export function automaticLengthLimit(wickets: number, delivery: DeliveryMode): number {
  if (!Number.isInteger(wickets) || wickets < 0 || wickets > 99) return 0;
  if (delivery === 'shared') return wickets <= fencePricing.batchWickets ? fencePricing.batchLength : 0;
  if (delivery !== 'dedicated') return 0;
  let modules = 0;
  while (shipment(modules + 1, wickets).wm <= 9.5) modules++;
  return modules * fencePricing.moduleWidth;
}
