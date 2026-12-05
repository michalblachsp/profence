import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { validateInquiry, summary, buildEmail } from '../lib/inquiry.js';
import { processInquiry } from '../lib/store.js';
const base=()=>({requestId:randomUUID(),kind:'calculator',email:'test@example.com',model:'Pełny',length:'20',height:'180',wickets:'0',delivery:'dedicated'});
test('contact requires email/model but permits unknown dimensions',()=>{
 const p=validateInquiry({...base(),kind:'contact',length:'',height:''}).payload;
 assert.equal(p.kind,'contact');assert.equal(p.fields.length,'');
});
test('reject malformed fields, spam trap, recipient injection and inconsistent dimensions',()=>{
 for(const patch of [{email:'x@example.com\r\nBcc: other@example.com'},{website:'bot'},{kind:'other'},{length:'-1'},{wickets:'2.5'},{delivery:'wrong'},{model:'wrong'},{sections:'2;3'},{postal:'12345'},{phone:'<script>'},{message:'x'.repeat(4001)}]) assert.throws(()=>validateInquiry({...base(),...patch}));
});
test('server computes quote and ignores any client price; manual and partial remain explicit',()=>{
 const p=validateInquiry({...base(),price:'1',net:'1'}).payload;
 assert.match(summary(p),/Szacunek orientacyjny:/);assert.doesNotMatch(summary(p),/: 1\.00 zł/);
 assert.match(summary(validateInquiry({...base(),gate:'on'}).payload),/Częściowy szacunek bez bramy/);
 assert.match(summary(validateInquiry({...base(),height:'160'}).payload),/Wycena indywidualna/);
});
test('escape customer HTML and never create headers from free text',()=>{
 const p=validateInquiry({...base(),message:'<script>alert(1)</script>'}).payload;
 const mail=buildEmail(p,'owner','id');assert.doesNotMatch(mail.html,/<script>/);assert.match(mail.html,/&lt;script&gt;/);assert.doesNotMatch(mail.subject,/script/);
});
test('attachments validate signature, count, size and sanitized filename',()=>{
 const pdf={filename:'../../test.pdf',contentType:'application/pdf',content:Buffer.from('%PDF-1.7\n').toString('base64')};
 const p=validateInquiry({...base(),attachments:[pdf]}).payload;assert.equal(p.attachments[0].filename.includes('/'),false);
 for(const attachments of [[{...pdf,content:Buffer.from('<html>').toString('base64')}],Array(4).fill(pdf),[{...pdf,content:Buffer.alloc(500*1024+1).toString('base64')}]])assert.throws(()=>validateInquiry({...base(),attachments}));
});
function memoryStore(overrides={}) {
 const record={payload:validateInquiry(base()).payload,ownerSent:false,customerSent:false,attempts:0,lease:'',leaseUntil:0,state:'pending',nextAttempt:0,...overrides};
 return {record,async claim(){if(record.state!=='pending'||record.leaseUntil>Date.now())return;record.lease='lease';record.leaseUntil=Date.now()+160000;record.attempts++;return {...record};},async save(id,lease,patch){assert.equal(lease,record.lease);Object.assign(record,patch);}};
}
test('customer failure retries only the customer, preserving accepted owner mail',async()=>{
 const store=memoryStore();const calls=[];
 await processInquiry(store,'id',async(p,r)=>{calls.push(r);if(r==='customer')throw Error('SMTP');});
 assert.equal(store.record.ownerSent,true);assert.equal(store.record.customerSent,false);
 await processInquiry(store,'id',async(p,r)=>{calls.push(r);});
 assert.deepEqual(calls,['owner','customer','customer']);assert.equal(store.record.state,'sent');
});
test('owner failure never sends customer confirmation; exhausted retries are visible as failed',async()=>{
 const store=memoryStore({attempts:11});const calls=[];
 await processInquiry(store,'id',async(p,r)=>{calls.push(r);throw Error('SMTP');});
 assert.deepEqual(calls,['owner']);assert.equal(store.record.state,'failed');
});
test('worker lease prevents concurrent duplicate delivery',async()=>{
 const store=memoryStore();const calls=[];
 await Promise.all([processInquiry(store,'id',async(p,r)=>{calls.push(r);}),processInquiry(store,'id',async(p,r)=>{calls.push(r);})]);
 assert.deepEqual(calls,['owner','customer']);
});

test('transaction deduplicates request IDs, rejects changed payload and enforces limits without persisting rejected leads',async()=>{
 const {InquiryStore,hash}=await import('../lib/store.js');
 const docs=new Map();
 const db={collection:name=>({doc:id=>({path:`${name}/${id}`})}),async runTransaction(fn){
  const staged=new Map(docs);
  const tx={get:async ref=>({data:()=>staged.get(ref.path)}),set:(ref,data)=>staged.set(ref.path,data),create:(ref,data)=>{assert.equal(staged.has(ref.path),false);staged.set(ref.path,data);},update:(ref,data)=>staged.set(ref.path,{...staged.get(ref.path),...data})};
  const result=await fn(tx);docs.clear();for(const [k,v]of staged)docs.set(k,v);return result;
 }};
 const store=new InquiryStore(db),p=validateInquiry(base()).payload,id=randomUUID();
 await store.accept(id,p,['ip','email','global']);await store.accept(id,p,['ip','email','global']);
 assert.equal(docs.get('inquiryLimits/ip').count,1);
 assert.equal([...docs.keys()].filter(k=>k.startsWith('leadConversions/')).length,1);
 assert.equal(docs.get(`leadConversions/${hash(id)}`).channel,'unattributed');
 assert.equal(docs.get(`leadConversions/${hash(id)}`).payload,undefined);
 await assert.rejects(()=>store.accept(id,{...p,email:'other@example.com'},['ip','email','global']),e=>e.status===409);
 for(let i=0;i<4;i++)await store.accept(randomUUID(),p,['ip','email','global']);
 const rejected=randomUUID();await assert.rejects(()=>store.accept(rejected,p,['ip','email','global']),e=>e.status===429);
 assert.equal(docs.has(`inquiries/${hash(rejected)}`),false);
 assert.equal(docs.has(`leadConversions/${hash(rejected)}`),false);
 docs.delete(`inquiries/${hash(id)}`);
 await store.accept(id,p,['ip','email','global']);
 assert.equal(docs.has(`inquiries/${hash(id)}`),false);
 assert.equal(docs.get('inquiryLimits/ip').count,5);
});

test('HTTP endpoint rejects forbidden origins, methods, non-JSON and oversized input before database access',async()=>{
 const {submitInquiry}=await import('../lib/index.js');
 const cases=[
  [{origin:'https://attacker.example',method:'POST'},403],
  [{origin:'https://profence.pro',method:'GET'},405],
  [{origin:'https://profence.pro',method:'POST',json:false},415],
  [{origin:'https://profence.pro',method:'POST',size:750001},413],
  [{origin:'https://profence.pro',method:'POST',body:{}},400],
 ];
 for(const [input,expected] of cases){
  let status;
  const req={method:input.method,get:k=>k==='origin'?input.origin:undefined,is:()=>input.json!==false,rawBody:Buffer.alloc(input.size??2),body:input.body??{}};
  const res={set(){return this;},status(value){status=value;return this;},json(){return this;},send(){return this;},on(){return this;}};
  await submitInquiry(req,res);assert.equal(status,expected);
 }
});

test('plot dimensions recompute perimeter and four sections; submitted length cannot override them',()=>{
 for(const kind of ['contact','calculator']) {
  const p=validateInquiry({...base(),kind,lengthMode:'plot',plotLength:'30.5',plotWidth:'20.2',length:'1',sections:'1'}).payload;
  assert.equal(p.fields.length,'101.4');
  if(kind==='calculator')assert.equal(p.fields.sections,'30.5; 20.2; 30.5; 20.2');
  assert.match(summary(p),/101.4 m/);assert.match(summary(p),/bez odjęcia otworów/);
 }
 for(const patch of [{plotWidth:''},{plotLength:'0'},{plotLength:'-1'},{plotWidth:'NaN'},{plotWidth:'1.234'},{plotLength:'499',plotWidth:'499'}])assert.throws(()=>validateInquiry({...base(),lengthMode:'plot',plotLength:'30',plotWidth:'20',...patch}));
 assert.throws(()=>validateInquiry({...base(),kind:'contact',lengthMode:'direct',length:''}));
});

test('attribution validates consent, dates and allowlisted fields; channels distinguish paid from organic',async()=>{
 const {sanitizeAttribution,channelFor}=await import('../lib/attribution.js');
 const t={source:'google',medium:'cpc',campaign:'ogrodzenia',campaign_id:'123456789',time:Date.now(),landing_page:'/kontakt?email=private@example.com',referrer:'https://example.com/?email=private@example.com',email:'private@example.com'};
 const raw={version:1,consent:{analytics:true,version:'2026-12-05.3'},first:t,last:t};
 const result=sanitizeAttribution(raw);assert.equal(result.last.campaign_id,'123456789');assert.equal(result.last.landing_page,'/');assert.equal(result.last.referrer,'https://example.com');assert.equal(result.last.email,undefined);
 assert.equal(channelFor(result.last),'google_ads');assert.equal(channelFor({...result.last,source:'facebook',medium:'social'}),'other');assert.equal(channelFor({...result.last,source:'meta',medium:'paid_social'}),'meta_ads');
 assert.equal(sanitizeAttribution({...raw,consent:{analytics:false}}),null);
 assert.equal(sanitizeAttribution({...raw,last:{...t,time:Date.now()+86400000}}),null);
});

test('CTA attribution strips personal fields and rejects pre-campaign and malformed CTA data',async()=>{
 const {sanitizeAttribution}=await import('../lib/attribution.js');const now=Date.now();
 const touch={source:'google',medium:'cpc',time:now-1000};
 const cta={cta_id:'home_colors_contact',cta_page:'/',cta_placement:'kolory',cta_target:'contact',time:now,email:'private@example.com'};
 const raw={version:1,consent:{analytics:true,version:'2026-12-05.3'},first:touch,last:touch,cta:{last:cta,submit:{...cta,cta_id:'contact_submit',cta_page:'/kontakt',cta_target:'submit_form'}}};
 const a=sanitizeAttribution(raw);assert.equal(a.cta.last.cta_id,'home_colors_contact');assert.equal(a.cta.submit.cta_id,'contact_submit');assert.equal(a.cta.last.email,undefined);
 for(const patch of [{time:now-2000},{cta_page:'/kontakt?email=private@example.com'},{cta_id:'private@example.com'}])assert.equal(sanitizeAttribution({...raw,cta:{last:{...cta,...patch}}}).cta.last,null);
});
