import type { Firestore } from 'firebase-admin/firestore';

export const salesStages = ['new', 'qualified', 'quoted', 'won', 'lost'] as const;
export type SalesStage = typeof salesStages[number];
export type SaleFinancials = { revenueNetPLN: number; goodsNetPLN: number; logisticsNetPLN: number; installationNetPLN: number; otherNetPLN: number };
type StageUpdate = { eventId: string; expectedStage: SalesStage; stage: SalesStage; financials?: SaleFinancials };
const next: Record<SalesStage, SalesStage[]> = { new: ['qualified','lost'], qualified: ['quoted','lost'], quoted: ['won','lost'], won: [], lost: [] };

export function salesUpdate(current: Record<string, any>, raw: unknown, now = Date.now()) {
  if (!raw || typeof raw !== 'object') throw new Error('Provide a sales update.');
  const input = raw as StageUpdate;
  if (Object.keys(input).some(k => !['eventId','expectedStage','stage','financials'].includes(k))) throw new Error('Unknown sales field.');
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(input.eventId || '')) throw new Error('A stable eventId is required.');
  if (!salesStages.includes(input.stage) || !salesStages.includes(input.expectedStage)) throw new Error('Unknown sales stage.');
  const financials = input.financials;
  if (financials) {
    const keys = ['revenueNetPLN','goodsNetPLN','logisticsNetPLN','installationNetPLN','otherNetPLN'] as const;
    if (Object.keys(financials).length !== keys.length || keys.some(k => typeof financials[k] !== 'number' || !Number.isFinite(financials[k]) || financials[k] < 0 || financials[k] > 1e9 || Math.abs(financials[k]*100-Math.round(financials[k]*100)) > .0001)) throw new Error('Provide all five actual net amounts in PLN, with at most two decimals.');
  }
  if (input.stage === 'won' && !financials) throw new Error('Won requires actual revenue and costs, not the calculator estimate.');
  if (input.stage !== 'won' && financials) throw new Error('Financials belong to a won order.');
  const signature = JSON.stringify({expectedStage:input.expectedStage,stage:input.stage,financials:financials ? Object.fromEntries(Object.keys(financials).sort().map(k=>[k,financials[k as keyof SaleFinancials]])) : null});
  const history: Record<string, any>[] = current.salesHistory || [];
  const existing = history.find(e => e.eventId === input.eventId);
  if (existing) { if (existing.signature !== signature) throw new Error('eventId already used for a different update.'); return null; }
  const stage = current.stage || 'new';
  if (stage !== input.expectedStage) throw new Error('Sales stage changed; read the current record before updating.');
  if (!next[stage as SalesStage]?.includes(input.stage)) throw new Error('Invalid stage transition. Record qualification and an offer before a won order.');
  const reached = { ...(current.stageReached || {}), new: current.createdAt, [input.stage]: now };
  return { stage: input.stage, stageReached: reached, updatedAt: now,
    salesHistory: [...history, {eventId:input.eventId,from:stage,to:input.stage,at:now,signature}],
    ...(financials ? {financials} : {}) };
}

// Admin-only operation: no public endpoint or browser access to sales records.
export async function updateLeadSales(db: Firestore, id: string, update: unknown, apply = false) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw new Error('Use the full archived lead ID.');
  return db.runTransaction(async tx => {
    const leadRef = db.collection('leads').doc(id), conversionRef = db.collection('leadConversions').doc(id);
    const [lead, conversion] = await Promise.all([tx.get(leadRef), tx.get(conversionRef)]);
    if (!lead.exists || !conversion.exists) throw new Error('Lead or conversion record does not exist.');
    const patch = salesUpdate(lead.data()!, update);
    if (patch && apply) { tx.update(leadRef, patch); tx.update(conversionRef, patch); }
    return {applied:!!patch && apply,duplicate:!patch,stage:patch?.stage || lead.data()!.stage};
  });
}
