// Isolated Firestore integration check: synthetic data, no SMTP, automatic cleanup.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {Firestore} from '@google-cloud/firestore';
import {OAuth2Client} from 'google-auth-library';
import {InquiryStore,processInquiry} from '../lib/store.js';
import {validateInquiry} from '../lib/inquiry.js';
const globalModules=execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim();
const auth=createRequire(import.meta.url)(`${globalModules}/firebase-tools/lib/auth.js`);
const account=auth.getProjectDefaultAccount(process.cwd());
if(!account)throw Error('Run firebase login first.');
const {access_token:token}=await auth.getAccessToken(account.tokens.refresh_token,['https://www.googleapis.com/auth/cloud-platform']);
const authClient=new OAuth2Client();
authClient.setCredentials({access_token:token});
const db=new Firestore({projectId:'profence-lp',databaseId:'profence-inquiries',authClient});
const root=db.collection('archiveVerification').doc(randomUUID());
const refs=[];
const adapter={collection(name){const c=root.collection(name);return {doc(id){const r=c.doc(id);refs.push(r);return r;}};},runTransaction:fn=>db.runTransaction(fn)};
try {
 const store=new InquiryStore(adapter);
 const raw={requestId:randomUUID(),kind:'calculator',email:'archive-test@example.invalid',model:'Pełny',length:'20',height:'180',wickets:'0',delivery:'dedicated'};
 const {payload}=validateInquiry(raw);
 const ids=await Promise.all([store.accept(raw.requestId,payload,[]),store.accept(raw.requestId,payload,[])]);
 assert.equal(ids[0],ids[1]);
 await processInquiry(store,ids[0],async()=>{});
 const lead=(await root.collection('leads').doc(ids[0]).get()).data();
 const queue=(await root.collection('inquiries').doc(ids[0]).get()).data();
 assert.equal(lead.delivery.ownerSent,true);assert.equal(lead.delivery.customerSent,true);assert.equal(lead.delivery.state,'sent');
 assert.ok(lead.delivery.ownerSentAt);assert.ok(lead.delivery.customerSentAt);assert.ok(lead.delivery.ownerMessageId);
 assert.deepEqual(lead.quote.result,queue.payload.quoteSnapshot);
 assert.equal(lead.customer.email,raw.email);
 console.log('PASS: real Firestore transaction, concurrent deduplication, quote snapshot, merged delivery timestamps. No email sent.');
} finally {
 const batch=db.batch();for(const ref of new Map(refs.map(r=>[r.path,r])).values())batch.delete(ref);await batch.commit();
 console.log('Removed isolated verification records.');
}
