// Queue and per-recipient delivery flags adapted from UsterkaLP/contactStore.ts.
import { createHash, randomUUID } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import { sanitizeAttribution, channelFor } from './attribution.js';
import type { Inquiry } from './inquiry.js';
import { quoteFor, quoteNumber, scope } from './quote.js';
import { fencePricing } from './fence-pricing.js';
export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
export class SubmissionError extends Error { constructor(message: string, readonly status: number) { super(message); } }
export type Submission = { payload: Inquiry; fingerprint: string; createdAt: number; expiresAt: number; ownerSentAt?: number; customerSentAt?: number; completedAt?: number; lastAttemptAt?: number; ownerSent: boolean; customerSent: boolean; lease: string; leaseUntil: number; attempts: number; nextAttempt: number; state: 'pending'|'sent'|'failed' };
export class InquiryStore {
  constructor(readonly db: Firestore) {}
  ref(id: string) { return this.db.collection('inquiries').doc(id); }
  async accept(requestId: string, payload: Inquiry, rateKeys: string[], rawAttribution: unknown = null, context: { origin?: string; pagePath?: unknown } = {}) {
    const id = hash(requestId), fingerprint = hash(JSON.stringify(payload)), now = Date.now();
    const ref = this.ref(id);
    const conversionRef = this.db.collection('leadConversions').doc(id);
    const leadRef = this.db.collection('leads').doc(id);
    const quote = payload.kind === 'calculator' ? quoteFor(payload) : null;
    const storedPayload = quote ? { ...payload, quoteSnapshot: quote } : payload;
    const pagePath = typeof context.pagePath === 'string' && /^\/[a-zA-Z0-9/_-]{0,200}$/.test(context.pagePath) ? context.pagePath : null;
    const attribution = sanitizeAttribution(rawAttribution, now);
    await this.db.runTransaction(async tx => {
      const existing = (await tx.get(ref)).data();
      const conversion = (await tx.get(conversionRef)).data();
      const lead = (await tx.get(leadRef)).data();
      if (existing || conversion || lead) {
        if ((existing || conversion || lead)!.fingerprint !== fingerprint) throw new SubmissionError('Dane zgłoszenia uległy zmianie. Odśwież formularz.', 409);
        return;
      }
      const rates = rateKeys.map(key => this.db.collection('inquiryLimits').doc(key));
      const snapshots = await Promise.all(rates.map(r => tx.get(r)));
      for (let i=0;i<rates.length;i++) {
        const count = snapshots[i].data()?.count || 0;
        if (count >= (i === 2 ? 100 : 5)) throw new SubmissionError('Wysłano zbyt wiele zapytań. Spróbuj ponownie za godzinę lub zadzwoń.', 429);
        tx.set(rates[i], { count: count + 1, expiresAt: now + 86400000 });
      }
      tx.create(conversionRef, { event:'generate_lead', stage:'new', formId:payload.kind, fingerprint, createdAt:now, expiresAt:now + 365*86400000, attribution, channel:channelFor(attribution?.last), attributionModel:'last_non_direct_90d' });
      tx.create(leadRef, {
        schemaVersion: 1, requestId, inquiryId: id, fingerprint, stage: 'new',
        createdAt: now, updatedAt: now, expiresAt: now + 365*86400000,
        customer: { email: payload.email, phone: payload.fields.phone || null, postal: payload.fields.postal || null },
        formId: payload.kind, fields: payload.fields,
        attachments: payload.attachments.map(file => ({ filename: file.filename, contentType: file.contentType, bytes: Buffer.byteLength(file.content, 'base64'), sha256: createHash('sha256').update(Buffer.from(file.content, 'base64')).digest('hex') })),
        quote: quote ? { number: quoteNumber(id), generatedAt: now, currency: 'PLN', vatRate: fencePricing.vatRate, result: quote, pricing: fencePricing, pricingHash: hash(JSON.stringify(fencePricing)), scope } : null,
        source: { origin: context.origin || null, pagePath, attribution, channel: channelFor(attribution?.last) },
        delivery: { state: 'pending', ownerSent: false, customerSent: false, attempts: 0, ownerMessageId: `<profence-${id}-owner@profence.pro>`, customerMessageId: `<profence-${id}-customer@profence.pro>` },
      });
      tx.create(ref, { payload: storedPayload, fingerprint, createdAt: now, expiresAt: now + 30*86400000, ownerSent: false, customerSent: false, lease: '', leaseUntil: 0, attempts: 0, nextAttempt: now, state: 'pending' } satisfies Submission);
    });
    return id;
  }
  async claim(id: string) {
    return this.db.runTransaction(async tx => {
      const ref = this.ref(id), record = (await tx.get(ref)).data() as Submission | undefined;
      if (!record || record.state !== 'pending' || record.leaseUntil > Date.now() || record.nextAttempt > Date.now()) return;
      const patch = { lease: randomUUID(), leaseUntil: Date.now()+180000, attempts: record.attempts+1 };
      tx.update(ref, patch);
      return { ...record, ...patch };
    });
  }
  async save(id: string, lease: string, patch: Partial<Submission>) {
    await this.db.runTransaction(async tx => {
      const ref = this.ref(id);
      if ((await tx.get(ref)).data()?.lease !== lease) throw new Error('Inquiry lease lost');
      const leadRef = this.db.collection('leads').doc(id);
      const lead = (await tx.get(leadRef)).data();
      tx.update(ref, patch);
      // Archive delivery state in the same transaction as the queue checkpoint.
      const delivery = Object.fromEntries(Object.entries(patch).filter(([key]) => ['state','ownerSent','customerSent','ownerSentAt','customerSentAt','attempts','lastAttemptAt','completedAt','nextAttempt'].includes(key)));
      if (lead) tx.set(leadRef, { updatedAt: Date.now(), delivery }, { merge: true });
    });
  }
}
export async function processInquiry(store: Pick<InquiryStore,'claim'|'save'>, id: string, send: (payload:Inquiry, recipient:'owner'|'customer', id:string, createdAt:number)=>Promise<void>) {
  const record = await store.claim(id);
  if (!record) return;
  try {
    for (const recipient of ['owner','customer'] as const) {
      const field = recipient === 'owner' ? 'ownerSent' : 'customerSent';
      if (!record[field]) { await send(record.payload, recipient, id, record.createdAt); await store.save(id, record.lease, { [field]: true, [recipient === 'owner' ? 'ownerSentAt' : 'customerSentAt']: Date.now(), attempts: record.attempts, lastAttemptAt: Date.now() }); }
    }
    await store.save(id, record.lease, { state:'sent', completedAt: Date.now(), attempts: record.attempts, nextAttempt:Number.MAX_SAFE_INTEGER, leaseUntil:0 });
  } catch {
    const failed = record.attempts >= 12;
    await store.save(id, record.lease, { state:failed?'failed':'pending', attempts: record.attempts, lastAttemptAt: Date.now(), leaseUntil:0, nextAttempt:failed?Number.MAX_SAFE_INTEGER:Date.now()+Math.min(3600000,60000*2**Math.min(record.attempts,6)) });
    // Never log SMTP errors or form data: they may contain addresses or credentials.
    if (failed) console.error('inquiry_delivery_failed', { id, attempts:record.attempts });
    else console.warn('inquiry_delivery_retry', { id, attempts:record.attempts });
  }
}
