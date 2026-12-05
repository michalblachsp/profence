import retail from './fence-retail-prices.json' with { type: 'json' };

export type DeliveryMode = 'dedicated' | 'shared';
type FenceInput = { length: number; height: number; wickets: number; model: string;
  delivery: DeliveryMode; sections?: number[]; gate?: boolean };
const prices: Record<string, number[]> = retail.prices;
const round = (n: number) => Math.round(n * 100) / 100;

export function estimateFence(input: FenceInput) {
  const { length, height, wickets, model, delivery, sections } = input;
  const manual = (reason: string) => ({ status: 'manual' as const, reason });
  if (!Number.isFinite(length) || length < .1 || length > 1000 ||
      !Number.isFinite(height) || height < 20 || height > 300 ||
      !Number.isInteger(wickets) || wickets < 0 || wickets > 99 ||
      !['dedicated', 'shared'].includes(delivery)) return manual('Uzupełnij poprawne wymiary, liczbę furtek i sposób dostawy.');
  if (model !== 'Pełny' || height !== retail.referenceHeight) return manual(`Ten model lub wysokość wymaga indywidualnej wyceny. Automatyczny szacunek dotyczy pełnego F-02 o wysokości ${retail.referenceHeight} cm.`);
  if (sections && (!sections.length || sections.some(n => !Number.isFinite(n) || n <= 0) || Math.abs(sections.reduce((a,b) => a+b,0)-length) > .001)) return manual('Suma długości odcinków musi odpowiadać długości przęseł. Oddziel odcinki średnikami, np. 10; 7,5; 2,5.');
  const modules = (sections ?? [length]).reduce((sum, n) => sum + Math.ceil(n / retail.moduleWidth), 0);
  const price = prices[`${delivery}:${wickets}:${modules}`];
  if (!price) return manual(delivery === 'shared'
    ? 'To zamówienie wymaga osobnego uzgodnienia dostawy łączonej. Porównaj osobną dostawę lub prześlij zapytanie.'
    : 'Dla tej wielkości zamówienia ustalimy indywidualną cenę transportu i całej dostawy.');
  const [net, gross, fence, wicket] = price;
  return { status: input.gate ? 'partial' as const : 'estimated' as const,
    net, gross, fence, wicket, perMeter: round(fence / length), modules, delivery,
    reason: delivery === 'shared'
      ? 'Szacunek przy dołączeniu do większej dostawy. Dostępność partii, termin i koszt dowozu potwierdzimy w ofercie.'
      : 'Szacunek osobnej dostawy, uwzględniający wielkość zamówienia. Termin i transport pod wskazany adres potwierdzimy w ofercie.' };
}

export function automaticLengthLimit(wickets: number, delivery: DeliveryMode): number {
  if (!Number.isInteger(wickets) || wickets < 0 || wickets > 99 || !['dedicated','shared'].includes(delivery)) return 0;
  let modules = 0;
  while (prices[`${delivery}:${wickets}:${modules + 1}`]) modules++;
  return modules * retail.moduleWidth;
}
