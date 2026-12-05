// Queue and per-recipient delivery flags adapted from UsterkaLP/contactStore.ts.
import { createHash, randomUUID } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { Inquiry } from './inquiry.js';
export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
export class SubmissionError extends Error { constructor(message: string, readonly status: number) { super(message); } }
export type Submission = { payload: Inquiry; fingerprint: string; createdAt: number; expiresAt: number; ownerSent: boolean; customerSent: boolean; lease: string; leaseUntil: number; attempts: number; nextAttempt: number; state: 'pending'|'sent'|'failed' };
export class InquiryStore {
  constructor(readonly db: Firestore) {}
  ref(id: string) { return this.db.collection('inquiries').doc(id); }
  async accept(requestId: string, payload: Inquiry, rateKeys: string[]) {
    const id = hash(requestId), fingerprint = hash(JSON.stringify(payload)), now = Date.now();
    const ref = this.ref(id);
    await this.db.runTransaction(async tx => {
      const existing = (await tx.get(ref)).data();
      if (existing) {
        if (existing.fingerprint !== fingerprint) throw new SubmissionError('Dane zgłoszenia uległy zmianie. Odśwież formularz.', 409);
        return;
      }
      const rates = rateKeys.map(key => this.db.collection('inquiryLimits').doc(key));
      const snapshots = await Promise.all(rates.map(r => tx.get(r)));
      for (let i=0;i<rates.length;i++) {
        const count = snapshots[i].data()?.count || 0;
        if (count >= (i === 2 ? 100 : 5)) throw new SubmissionError('Wysłano zbyt wiele zapytań. Spróbuj ponownie za godzinę lub zadzwoń.', 429);
        tx.set(rates[i], { count: count + 1, expiresAt: now + 86400000 });
      }
      tx.create(ref, { payload, fingerprint, createdAt: now, expiresAt: now + 30*86400000, ownerSent: false, customerSent: false, lease: '', leaseUntil: 0, attempts: 0, nextAttempt: now, state: 'pending' } satisfies Submission);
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
      tx.update(ref, patch);
    });
  }
}
export async function processInquiry(store: Pick<InquiryStore,'claim'|'save'>, id: string, send: (payload:Inquiry, recipient:'owner'|'customer', id:string, createdAt:number)=>Promise<void>) {
  const record = await store.claim(id);
  if (!record) return;
  try {
    for (const recipient of ['owner','customer'] as const) {
      const field = recipient === 'owner' ? 'ownerSent' : 'customerSent';
      if (!record[field]) { await send(record.payload, recipient, id, record.createdAt); await store.save(id, record.lease, { [field]: true }); }
    }
    await store.save(id, record.lease, { state:'sent', nextAttempt:Number.MAX_SAFE_INTEGER, leaseUntil:0 });
  } catch {
    const failed = record.attempts >= 12;
    await store.save(id, record.lease, { state:failed?'failed':'pending', leaseUntil:0, nextAttempt:failed?Number.MAX_SAFE_INTEGER:Date.now()+Math.min(3600000,60000*2**Math.min(record.attempts,6)) });
    // Never log SMTP errors or form data: they may contain addresses or credentials.
    if (failed) console.error('inquiry_delivery_failed', { id, attempts:record.attempts });
    else console.warn('inquiry_delivery_retry', { id, attempts:record.attempts });
  }
}
