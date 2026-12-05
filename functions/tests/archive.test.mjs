import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {InquiryStore, processInquiry} from '../lib/store.js';
import {validateInquiry} from '../lib/inquiry.js';
import {quoteFor} from '../lib/quote.js';
import {fencePricing} from '../lib/fence-pricing.js';
const input = () => ({requestId:randomUUID(),kind:'calculator',email:'archive@example.com',model:'Pełny',length:'20',height:'180',wickets:'0',delivery:'dedicated',phone:'+48123456789',postal:'54-413'});
function database() {
 const docs=new Map();
 const db={collection:name=>({doc:id=>({path:`${name}/${id}`})}),async runTransaction(fn){
  const staged=structuredClone(docs);
  const tx={get:async r=>({data:()=>staged.get(r.path)}),create(r,d){assert.ok(!staged.has(r.path));staged.set(r.path,structuredClone(d));},set(r,d,options){const old=staged.get(r.path)||{};staged.set(r.path, options?.merge ? {...old,...d,delivery:{...old.delivery,...d.delivery}} : structuredClone(d));},update(r,d){assert.ok(staged.has(r.path));staged.set(r.path,{...staged.get(r.path),...structuredClone(d)});}};
  const result=await fn(tx);docs.clear();for(const [k,v] of staged)docs.set(k,v);return result;
 }};
 return {docs,store:new InquiryStore(db)};
}
test('archive survives queue removal and deduplicates; snapshots are server-owned and freeze prices',async()=>{
 const {docs,store}=database(),raw=input();
 const payload=validateInquiry({...raw,quoteSnapshot:{status:'estimated',gross:1}}).payload;
 const id=await store.accept(raw.requestId,payload,[],null,{origin:'https://profence.pro',pagePath:'/kalkulator'});
 const lead=docs.get(`leads/${id}`),queued=docs.get(`inquiries/${id}`);
 assert.equal(lead.customer.phone,raw.phone);assert.equal(lead.quote.generatedAt,queued.createdAt);
 assert.equal(lead.source.pagePath,'/kalkulator');assert.equal(lead.source.attribution,null);
 assert.ok(lead.quote.result.gross>1);assert.equal(lead.expiresAt-lead.createdAt,365*86400000);
 const previous=fencePricing.usdPln;
 try {fencePricing.usdPln=previous*2;assert.deepEqual(quoteFor(queued.payload),lead.quote.result);assert.notDeepEqual(quoteFor(payload),lead.quote.result);} finally {fencePricing.usdPln=previous;}
 docs.delete(`inquiries/${id}`);docs.delete(`leadConversions/${id}`);
 await store.accept(raw.requestId,payload,[]);
 assert.equal(docs.has(`inquiries/${id}`),false);
 assert.equal([...docs.keys()].filter(k=>k.startsWith('leads/')).length,1);
 await assert.rejects(()=>store.accept(raw.requestId,{...payload,email:'other@example.com'},[]),e=>e.status===409);
});
test('delivery checkpoints archive SMTP acceptance dates and preserve owner success during customer retry',async()=>{
 const {docs,store}=database(),raw=input(),payload=validateInquiry(raw).payload;
 const id=await store.accept(raw.requestId,payload,[]);
 await processInquiry(store,id,async(p,recipient)=>{if(recipient==='customer')throw Error('SMTP');});
 let lead=docs.get(`leads/${id}`);
 assert.equal(lead.delivery.ownerSent,true);assert.ok(lead.delivery.ownerSentAt);assert.equal(lead.delivery.customerSent,false);
 const ownerTime=lead.delivery.ownerSentAt;
 docs.get(`inquiries/${id}`).nextAttempt=0;
 const recipients=[];await processInquiry(store,id,async(p,r)=>{recipients.push(r);});
 lead=docs.get(`leads/${id}`);
 assert.deepEqual(recipients,['customer']);assert.equal(lead.delivery.ownerSentAt,ownerTime);
 assert.ok(lead.delivery.customerSentAt);assert.ok(lead.delivery.completedAt);assert.equal(lead.delivery.state,'sent');assert.equal(lead.delivery.attempts,2);
 await assert.rejects(()=>store.save(id,'wrong-lease',{state:'failed'}));
 assert.equal(docs.get(`leads/${id}`).delivery.state,'sent');
});
test('contact has no fabricated quote, strips URL parameters and archives only attachment metadata',async()=>{
 const {docs,store}=database(),raw={...input(),kind:'contact',attachments:[{filename:'plan.pdf',contentType:'application/pdf',content:Buffer.from('%PDF-1.7').toString('base64')}]};
 const id=await store.accept(raw.requestId,validateInquiry(raw).payload,[],null,{pagePath:'/kontakt?email=private@example.com'});
 const lead=docs.get(`leads/${id}`);
 assert.equal(lead.quote,null);assert.equal(lead.source.pagePath,null);assert.equal(lead.attachments[0].content,undefined);assert.equal(lead.attachments[0].bytes,8);assert.equal(lead.attachments[0].sha256.length,64);
});
