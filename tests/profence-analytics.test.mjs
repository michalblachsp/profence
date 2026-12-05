import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
const source=readFileSync(new URL('../public/profence/privacy.js',import.meta.url),'utf8');
const saved=(analytics,recordings,time=Date.now())=>({version:'2026-12-05.3',analytics,recordings,time});
function boot(consent=null,hostname='profence-lp.web.app',options={}){
 const listeners={}; const elements=new Map(),scripts=[],storage=new Map(consent?[['profence.consent.v2',JSON.stringify(consent)]]:[]);let reloads=0; for(const [k,v] of Object.entries(options.storage||{}))storage.set(k,v);
 const element=id=>{if(!elements.has(id))elements.set(id,{hidden:true,checked:false,setAttribute(){},addEventListener(k,v){this[k]=v;},focus(){}});return elements.get(id);};
 const document={getElementById:element,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild:s=>scripts.push(s)},cookie:'',referrer:'https://example.com/?email=private@example.com',addEventListener(k,v){listeners[k]=v;}};
 const window={addEventListener(){}};
 runInNewContext(source,{window,document,location:{hostname,origin:'https://'+hostname,pathname:'/kontakt',search:options.search??'?email=private@example.com&utm_source=google&utm_campaign=user@example.com',reload:()=>reloads++},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},crypto:{randomUUID},URL,URLSearchParams,Date,Element:class{}});
 return{element,scripts,window,storage,listeners,reloads:()=>reloads};
}
test('no tracking before choice; one-click acceptance and equally direct rejection',()=>{
 const a=boot();assert.equal(a.scripts.length,0);assert.equal(a.element('pf-consent').hidden,false);
 a.element('pf-consent-reject').click();assert.equal(a.scripts.length,0);
 a.element('pf-consent-accept').click();assert.equal(a.scripts.length,2);
 a.element('pf-consent-accept').click();assert.equal(a.scripts.length,2);
 assert.equal(a.window.clarity.q[0][1].ad_Storage,'denied');
 a.element('pf-consent-reject').click();assert.equal(a.reloads(),1);assert.equal(a.window.profencePrivacy.state().analytics,false);
});
test('granular consent independently controls providers and withdrawal',()=>{
 const ga=boot(saved(true,false));assert.equal(ga.scripts.length,1);assert.match(ga.scripts[0].src,/googletagmanager/);
 const cl=boot(saved(false,true));assert.equal(cl.scripts.length,1);assert.match(cl.scripts[0].src,/clarity.ms/);
 const a=boot(saved(true,true));a.element('pf-consent-clarity').checked=false;a.element('pf-consent-save').click();assert.equal(a.reloads(),1);assert.equal(a.window.profencePrivacy.state().analytics,true);assert.equal(a.window.profencePrivacy.state().recordings,false);
});
test('expired, future or wrong-version records never authorize analytics',()=>{
 for(const c of [saved(true,true,Date.now()-181*86400000),saved(true,true,Date.now()+86400000),{...saved(true,true),version:'old'}])assert.equal(boot(c).scripts.length,0);
 assert.equal(boot(saved(false,false)).element('pf-consent').hidden,true);
 for(const host of ['localhost','preview.example'])assert.equal(boot(saved(true,true),host).scripts.length,0);
});
test('campaign, URL, event parameters exclude personal payloads',()=>{
 const a=boot(saved(true,false));const config=a.window.dataLayer.find(x=>x[0]==='config')[2];
 assert.equal(config.page_location,'https://profence-lp.web.app/kontakt');assert.equal(config.page_referrer,'https://example.com');assert.equal(config.campaign_source,'google');assert.equal(config.campaign_name,undefined);
 a.window.profenceTrack('inquiry_prepared',{form_id:'contact',email:'private@example.com'});const event=a.window.dataLayer.at(-1);assert.equal(event[1],'inquiry_prepared');assert.deepEqual(Object.keys(event[2]),['form_id']);
 a.window.profenceTrack('generate_lead',{form_id:'calculator',email:'private@example.com'});const lead=a.window.dataLayer.at(-1);assert.equal(lead[1],'generate_lead');assert.deepEqual(Object.keys(lead[2]),['form_id']);
});
test('production custom domain enables consented analytics',()=>{
 for(const host of ['profence.pro','www.profence.pro'])assert.equal(boot(saved(true,true),host).scripts.length,2);
});

test('attribution requires consent, strips PII and survives internal navigation without resetting the window',()=>{
 const denied=boot();assert.equal(denied.window.profenceAttribution(),null);assert.equal(denied.storage.has('profence.attribution.v1'),false);
 const a=boot(saved(true,false),'profence.pro',{search:'?utm_source=google&utm_medium=cpc&utm_id=123456789&utm_campaign=ogrodzenia&utm_content=user@example.com&email=private@example.com'});
 const attr=a.window.profenceAttribution();assert.equal(attr.last.campaign_id,'123456789');assert.equal(attr.last.content,'');assert.equal(JSON.stringify(attr).includes('private@example.com'),false);
 const b=boot(saved(true,false),'profence.pro',{search:'',storage:{'profence.attribution.v1':a.storage.get('profence.attribution.v1')}});
 // The stub uses an external referrer; last touch changes but first touch and expiry remain.
 assert.equal(b.window.profenceAttribution().first.source,'google');assert.equal(JSON.parse(b.storage.get('profence.attribution.v1')).expiresAt,JSON.parse(a.storage.get('profence.attribution.v1')).expiresAt);
 a.element('pf-consent-reject').click();assert.equal(a.window.profenceAttribution(),null);assert.equal(a.storage.has('profence.attribution.v1'),false);
});
test('accepted lead emits once per submission ID; invalid signals and no-consent never emit',()=>{
 const a=boot(saved(true,false));const id=randomUUID();const before=a.window.dataLayer.length;
 a.listeners['profence:inquiry-submitted']({detail:{formId:'contact',requestId:id}});
 a.listeners['profence:inquiry-submitted']({detail:{formId:'contact',requestId:id}});
 a.listeners['profence:inquiry-submitted']({detail:{formId:'contact'}});
 assert.equal(a.window.dataLayer.length,before+1);assert.equal(a.window.dataLayer.at(-1)[1],'generate_lead');
 const denied=boot();denied.listeners['profence:inquiry-submitted']({detail:{formId:'contact',requestId:id}});assert.equal(denied.window.dataLayer.filter(x=>x[1]==='generate_lead').length,0);
});
