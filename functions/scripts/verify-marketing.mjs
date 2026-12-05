// Real Firestore transaction test in isolated subcollections. Never sends email.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {Firestore,Pipelines} from '@google-cloud/firestore';
import {OAuth2Client} from 'google-auth-library';
import {InquiryStore} from '../lib/store.js';
import {validateInquiry} from '../lib/inquiry.js';
const modules=execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim();
const auth=createRequire(import.meta.url)(`${modules}/firebase-tools/lib/auth.js`);
const account=auth.getProjectDefaultAccount(process.cwd());
if(!account)throw Error('Firebase CLI login required.');
const token=await auth.getAccessToken(account.tokens.refresh_token,['https://www.googleapis.com/auth/cloud-platform']);
const authClient=new OAuth2Client();authClient.setCredentials({access_token:token.access_token});
const db=new Firestore({projectId:'profence-lp',databaseId:'profence-inquiries',authClient});
const root=db.collection('marketingVerification').doc(randomUUID()),refs=new Map();
const adapter={collection(name){return {doc(id){const r=root.collection(name).doc(id);refs.set(r.path,r);return r;}};},runTransaction:fn=>db.runTransaction(fn)};
try {
 const store=new InquiryStore(adapter),requestId=randomUUID();
 const payload=validateInquiry({requestId,kind:'contact',email:'synthetic@example.invalid',model:'Pełny'}).payload;
 const now=Date.now(),touch={source:'google',medium:'cpc',campaign:'synthetic',campaign_id:'123',time:now,landing_page:'/'};
 const attribution={version:1,consent:{analytics:true,version:'2026-12-05.3'},first:touch,last:touch,cta:{last:{cta_id:'home_colors_contact',cta_page:'/',cta_placement:'kolory',cta_target:'contact',time:now},submit:{cta_id:'contact_submit',cta_page:'/kontakt',cta_placement:'form',cta_target:'submit_form',time:now}}};
 const ids=await Promise.all([store.accept(requestId,payload,['ip','email','global'],attribution),store.accept(requestId,payload,['ip','email','global'],attribution)]);
 assert.equal(ids[0],ids[1]);
 const record=(await root.collection('leadConversions').doc(ids[0]).get()).data();
 assert.equal(record.channel,'google_ads');assert.equal(record.attribution.cta.last.cta_id,'home_colors_contact');assert.equal(record.attribution.cta.submit.cta_id,'contact_submit');assert.equal(record.payload,undefined);
 assert.equal((await root.collection('inquiryLimits').doc('ip').get()).data().count,1);
 const result=await db.pipeline().collection(root.path+'/leadConversions').where(Pipelines.field('createdAt').greaterThanOrEqual(now-1000)).select(Pipelines.field('__name__').documentId().as('id'),'channel','attribution').execute();
 assert.equal(result.results.length,1);assert.equal(result.results[0].data().id,ids[0]);
 console.log('PASS real Firestore: atomic lead+conversion, concurrent retry deduplication, campaign and CTA attribution, export projection. No email or GA event sent.');
} finally {const batch=db.batch();for(const ref of refs.values())batch.delete(ref);await batch.commit();await db.terminate();console.log('Removed isolated marketing verification records.');}
