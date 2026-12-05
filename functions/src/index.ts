import { createHmac } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { Pipelines } from '@google-cloud/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret } from 'firebase-functions/params';
import nodemailer from 'nodemailer';
import { buildEmail, InputError, validateInquiry } from './inquiry.js';
import { buildInquiryAttachments } from './mail-attachments.js';
import { InquiryStore, processInquiry, SubmissionError } from './store.js';
initializeApp();
const db = () => getFirestore('profence-inquiries');
const SMTP_HOST = defineSecret('SMTP_HOST'), SMTP_PORT = defineSecret('SMTP_PORT');
const SMTP_USER = defineSecret('SMTP_USER'), SMTP_PASS = defineSecret('SMTP_PASS');
const SMTP_SECURE = defineSecret('SMTP_SECURE'), CONTACT_FROM_EMAIL = defineSecret('CONTACT_FROM_EMAIL');
const secrets = [SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASS,SMTP_SECURE,CONTACT_FROM_EMAIL];
const origins = new Set(['https://profence.pro','https://www.profence.pro','https://profence-lp.web.app','https://profence-lp.firebaseapp.com']);
const region = 'europe-west1';
export const submitInquiry = onRequest({ region, maxInstances:3, concurrency:20, timeoutSeconds:30, invoker:'public', secrets:[SMTP_PASS] }, async (req,res) => {
  res.set('Cache-Control','no-store');
  const origin = req.get('origin') || '';
  const local = process.env.FUNCTIONS_EMULATOR === 'true' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  if (!origins.has(origin) && !local) { res.status(403).json({ok:false,error:'Niedozwolone źródło zapytania.'}); return; }
  res.set('Access-Control-Allow-Origin',origin).set('Vary','Origin');
  if (req.method === 'OPTIONS') { res.set('Access-Control-Allow-Methods','POST').set('Access-Control-Allow-Headers','Content-Type').status(204).send(''); return; }
  if (req.method !== 'POST') { res.set('Allow','POST').status(405).json({ok:false,error:'Użyj formularza.'}); return; }
  if (!req.is('application/json')) { res.status(415).json({ok:false,error:'Nieprawidłowy format danych.'}); return; }
  if (!req.rawBody || req.rawBody.length > 750000) { res.status(413).json({ok:false,error:'Zgłoszenie jest zbyt duże.'}); return; }
  try {
    const { requestId, payload } = validateInquiry(req.body);
    const hour = Math.floor(Date.now()/3600000);
    const key = (value:string)=>createHmac('sha256',SMTP_PASS.value()).update(value).digest('hex');
    const store = new InquiryStore(db());
    await store.accept(requestId,payload,[key(`ip:${req.ip}:${hour}`),key(`email:${payload.email}:${hour}`),key(`global:${hour}`)], req.body.attribution, { origin, pagePath: req.body.pagePath });
    res.status(202).json({ok:true,requestId});
  } catch(error) {
    if (error instanceof InputError || error instanceof SubmissionError) { res.status(error instanceof SubmissionError?error.status:400).json({ok:false,error:error.message}); return; }
    console.error('inquiry_accept_failed');
    res.status(503).json({ok:false,error:'Nie udało się potwierdzić zapisu zgłoszenia. Spróbuj ponownie lub napisz na m.blach@sppro.io.'});
  }
});
export const sendInquiryEmails = onSchedule({ region, schedule:'every 1 minutes', maxInstances:1, timeoutSeconds:120, secrets }, async () => {
  const store = new InquiryStore(db());
  const transport = nodemailer.createTransport({host:SMTP_HOST.value(),port:Number(SMTP_PORT.value()),secure:SMTP_SECURE.value()==='true',requireTLS:SMTP_SECURE.value()!=='true',auth:{user:SMTP_USER.value(),pass:SMTP_PASS.value()},connectionTimeout:8000,greetingTimeout:8000,socketTimeout:10000});
  const records = await store.db.pipeline().collection('inquiries').where(Pipelines.field('nextAttempt').lessThanOrEqual(Date.now())).sort(Pipelines.ascending('nextAttempt')).limit(10).execute();
  await Promise.all(records.results.map(record=>processInquiry(store,record.id!,async(payload,recipient,id,createdAt)=>{
    const to = recipient === 'owner' ? 'm.blach@sppro.io' : payload.email;
    const result = await transport.sendMail({from:{name:'ProFence',address:CONTACT_FROM_EMAIL.value()},to,replyTo:recipient==='owner'?payload.email:'m.blach@sppro.io',messageId:`<profence-${id}-${recipient}@profence.pro>`,...buildEmail(payload,recipient,id,createdAt),attachments:await buildInquiryAttachments(payload,recipient,id,createdAt),disableFileAccess:true,disableUrlAccess:true});
    if (!result.accepted?.length || result.rejected?.length) throw new Error('Recipient rejected');
  })));
});
export const cleanupInquiries = onSchedule({region,schedule:'every day 03:00',timeZone:'Europe/Warsaw',maxInstances:1,timeoutSeconds:120},async()=>{
  const database = db();
  for (const collection of ['inquiries','inquiryLimits','leadConversions','leads']) {
    for (let page=0; page<100; page++) {
      const expired = await database.pipeline().collection(collection).where(Pipelines.field('expiresAt').lessThanOrEqual(Date.now())).limit(400).execute();
      if (!expired.results.length) break;
      const batch=database.batch(); for(const record of expired.results) batch.delete(record.ref!); await batch.commit();
      if (expired.results.length < 400) break;
    }
  }
});
