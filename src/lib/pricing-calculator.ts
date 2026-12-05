export const extraPrices = { care: 349, setup: 1490, training: 490 } as const;

/** Annual billing prepays 12 months with a 10% recurring-price discount. All amounts are net PLN. */
export function calculatePrice(input: {
  people: number; reporters: number; price: number; annual: boolean;
  care: boolean; setup: boolean; training: boolean;
}) {
  if (!Number.isSafeInteger(input.people) || input.people < 1 || input.people > 10000 ||
      !Number.isSafeInteger(input.reporters) || input.reporters < 0 || input.reporters > 1000000 ||
      !Number.isFinite(input.price) || input.price < 0) return null;
  const subscription = input.people * input.price;
  const care = input.care ? extraPrices.care : 0;
  const monthly = subscription + care;
  const oneOff = (input.setup ? extraPrices.setup : 0) + (input.training ? extraPrices.training : 0);
  const recurringPayment = Math.round(monthly * (input.annual ? 12 * 0.9 : 1) * 100) / 100;
  const monthlyEquivalent = Math.round(recurringPayment / (input.annual ? 12 : 1) * 100) / 100;
  return { subscription, care, monthly, monthlyEquivalent, oneOff, recurringPayment, firstPayment: recurringPayment + oneOff };
}
