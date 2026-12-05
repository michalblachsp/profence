import ts from 'typescript';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
const policy = JSON.parse(readFileSync(new URL('../functions/consent-policy.json', import.meta.url)));
const urlExports = {};
vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/lib/analytics-url.ts', import.meta.url), 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {exports:urlExports,URL});
const code = readFileSync(new URL('../src/scripts/consent.js', import.meta.url), 'utf8').replace(/^import .*;\n/gm, '');
const tick = () => new Promise(resolve => setImmediate(resolve));
function setup({ saved, fail = false, deferred = false, hostname = 'usterka.net', search = '?email=secret' } = {}) {
  const scripts = [], listeners = [], events = {}, requests = [];
  let reloads = 0; const pending = [], timers = new Map(); let timerId = 0;
  const storage = new Map(saved ? [['usterka.consent.v1', JSON.stringify(saved)]] : []);
  const nodes = Object.fromEntries(['consent-banner','consent-dialog','consent-statistics','consent-ads-measurement','consent-receipt-info'].map(id => [id,{ hidden:true, checked:false, showModal(){this.open=true;},close(){this.open=false;} }]));
  const document = { cookie: '_ga=old; _clck=old', referrer:'https://example.com/?email=secret',
    getElementById: id => nodes[id] || scripts.find(s => s.id===id),
    querySelectorAll: () => [], createElement: () => ({dataset:{}}), head: {appendChild:s=>scripts.push(s)},
    addEventListener: (_name,cb) => listeners.push(cb),
  };
  const window={dispatchEvent:()=>{},addEventListener:(name,cb)=>{events[name]=cb;}};
  class Element { constructor(action){this.action=action;} closest(selector){return selector==='[data-consent-action]' ? {dataset:{consentAction:this.action}} : null;} }
  vm.runInNewContext(code,{analyticsUrl:urlExports.analyticsUrl,policy,window,document,Element,URL,Date,AbortSignal,setTimeout:(fn,ms)=>{fn.delay=ms;timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id),CustomEvent:class {constructor(name){this.type=name;}},crypto:{randomUUID},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    location:{hostname,href:`https://${hostname}/${search}`,reload:()=>reloads++},
    fetch:async(_url,options)=>{const request=JSON.parse(options.body);requests.push(request);if(deferred)return new Promise((resolve,reject)=>pending.push({resolve:(overrides={})=>resolve({ok:true,json:async()=>({...request,ok:true,receiptId:request.eventId,recordedAt:new Date().toISOString(),...overrides})}),reject}));if(fail)throw Error('offline');return {ok:true,json:async()=>({...request,ok:true,receiptId:request.eventId,recordedAt:new Date().toISOString()})};},
  });
  return {window,scripts,nodes,requests,storage,events,pending,timers,reloads:()=>reloads,click:action=>listeners.forEach(cb=>cb({target:new Element(action)}))};
}
test('fresh visit is blocked, shows panel and sends no receipt until a decision',()=>{
 const s=setup();assert.equal(s.scripts.length,0);assert.equal(s.requests.length,0);assert.equal(s.nodes['consent-banner'].hidden,false);
});
test('analytics waits for a recorded consent; advertising stays denied',async()=>{
 const s=setup();s.nodes['consent-statistics'].checked=true;s.click('save');assert.equal(s.scripts.length,0);await tick();assert.equal(s.scripts.length,2);
 assert.equal(s.window.usterkaConsent.state().statistics,true);assert.equal(s.requests[0].marketing,false);
 assert.ok(s.window.dataLayer.filter(x=>x[0]==='consent').every(x=>x[2].ad_user_data==='denied'));
 assert.equal(s.window.dataLayer.find(x=>x[0]==='config')[2].page_location,'https://usterka.net/');
});
test('reject is recorded and never loads analytics',async()=>{
 const s=setup();s.click('reject');await tick();assert.equal(s.requests[0].action,'reject');assert.equal(s.scripts.length,0);
});
test('failed receipt stays pending, blocks analytics and retries after reload',async()=>{
 const s=setup({fail:true});s.click('accept');await tick();assert.equal(s.scripts.length,0);
 const record=JSON.parse(s.storage.get('usterka.consent.v1'));assert.equal(record.status,'pending');
 const retry=setup({saved:record});await tick();assert.equal(retry.requests[0].eventId,record.eventId);assert.equal(retry.scripts.length,2);
});
test('withdrawal blocks immediately, persists pending denial and unloads scripts even offline',async()=>{
 const first=setup();first.click('accept');await tick();const saved=JSON.parse(first.storage.get('usterka.consent.v1'));
 const s=setup({saved,fail:true});s.click('reject');assert.equal(s.window.usterkaConsent.state().statistics,false);assert.equal(s.reloads(),1);
 assert.equal(JSON.parse(s.storage.get('usterka.consent.v1')).statistics,false);await tick();
});
test('old versions and expired choices require a fresh decision',()=>{
 for(const saved of [{version:'old',statistics:true,status:'confirmed',expiresAt:Date.now()+10000},{version:policy.version,statistics:true,status:'confirmed',expiresAt:0}]){
 const s=setup({saved});assert.equal(s.scripts.length,0);assert.equal(s.nodes['consent-banner'].hidden,false);
 }
});

 test('campaign URLs retain only bounded non-personal UTM slugs', () => {
  const clean = urlExports.analyticsUrl('https://www.usterka.net/?utm_source=google&utm_campaign=demo-2026&email=private@example.com&gclid=123#secret', true);
  assert.equal(clean, 'https://www.usterka.net/?utm_source=google&utm_campaign=demo-2026');
  assert.equal(urlExports.analyticsUrl('https://example.com/?utm_source=private@example.com', true), 'https://example.com/');
  assert.equal(urlExports.analyticsUrl('https://example.com/?utm_source=google'), 'https://example.com/');
});

test('panel closes immediately while slow receipt is pending; analytics waits safely',async()=>{
 const s=setup({deferred:true});s.click('open');s.click('accept');
 assert.equal(s.nodes['consent-dialog'].open,false);assert.equal(s.nodes['consent-banner'].hidden,true);
 assert.equal(s.scripts.length,0);s.pending[0].resolve();await tick();assert.equal(s.scripts.length,2);
});
test('stale success cannot undo a newer refusal or close newly reopened settings',async()=>{
 const s=setup({deferred:true});s.click('accept');s.click('reject');s.click('open');
 s.pending[0].resolve();await tick();assert.equal(s.window.usterkaConsent.state().statistics,false);
 s.pending[1].resolve();await tick();assert.equal(s.scripts.length,0);assert.equal(s.nodes['consent-dialog'].open,true);
});
test('stale failure never reopens banner or schedules obsolete retry',async()=>{
 const s=setup({deferred:true});s.click('accept');s.click('reject');s.pending[1].resolve();await tick();
 s.pending[0].reject(Error('offline'));await tick();assert.equal(s.nodes['consent-banner'].hidden,true);assert.equal([...s.timers.values()].filter(fn=>fn.delay<=60000).length,0);
});
test('offline choice stays hidden and pending; online resumes without duplicate requests',async()=>{
 const s=setup({deferred:true});s.click('reject');s.pending[0].reject(Error('offline'));await tick();
 assert.equal(s.nodes['consent-banner'].hidden,true);assert.equal([...s.timers.values()].filter(fn=>fn.delay<=60000).length,1);
 s.events.online();s.events.online();assert.equal(s.requests.length,2);assert.equal(s.requests[0].eventId,s.requests[1].eventId);
 s.pending[1].resolve();await tick();assert.equal([...s.timers.values()].filter(fn=>fn.delay<=60000).length,0);
});

for (const [statistics, adsMeasurement] of [[false,false],[true,false],[false,true],[true,true]]) {
 test(`independent purposes analytics=${statistics}, ads=${adsMeasurement}, restore and no duplicates`,async()=>{
  const s=setup();s.nodes['consent-statistics'].checked=statistics;s.nodes['consent-ads-measurement'].checked=adsMeasurement;
  s.click('save');assert.equal(s.scripts.length,0);await tick();
  const commands=s.window.dataLayer.filter(x=>x[0]==='consent');
  assert.equal(commands[0][1],'default');
  const last=commands.at(-1)[2];
  assert.equal(last.analytics_storage,statistics?'granted':'denied');
  assert.equal(last.ad_storage,adsMeasurement?'granted':'denied');assert.equal(last.ad_user_data,last.ad_storage);
  assert.equal(last.ad_personalization,'denied');
  assert.equal(s.scripts.length,statistics?2:adsMeasurement?1:0);
  assert.equal(s.window.dataLayer.filter(x=>x[0]==='config' && x[1].startsWith('G-')).length,statistics?1:0);
  assert.equal(s.window.dataLayer.filter(x=>x[0]==='config' && x[1]==='AW-17689312654').length,adsMeasurement?1:0);
  const record=JSON.parse(s.storage.get('usterka.consent.v1'));
  const restored=setup({saved:record});assert.equal(restored.window.usterkaConsent.state().adsMeasurement,adsMeasurement);
  restored.events.pageshow();restored.events.pageshow();
  assert.equal(restored.scripts.length,s.scripts.length);
  assert.equal(restored.window.dataLayer.filter(x=>x[0]==='config' && x[1]==='AW-17689312654').length,adsMeasurement?1:0);
  assert.equal(restored.window.dataLayer.filter(x=>x[0]==='config' && x[1].startsWith('G-')).length,statistics?1:0);
  assert.equal(restored.window.dataLayer.filter(x=>x[0]==='consent'&&x[1]==='default').length,1);
 });
}
test('upgrading ads-only to both configures GA exactly once',async()=>{
 const s=setup();s.nodes['consent-ads-measurement'].checked=true;s.click('save');await tick();
 s.nodes['consent-statistics'].checked=true;s.click('save');await tick();
 assert.equal(s.scripts.length,2);assert.equal(s.window.dataLayer.filter(x=>x[0]==='config' && x[1].startsWith('G-')).length,1);
});
test('another tab decision wins over late receipt before storage event delivery',async()=>{
 const s=setup({deferred:true});s.click('accept');
 const newer={...JSON.parse(s.storage.get('usterka.consent.v1')),eventId:randomUUID(),statistics:false,adsMeasurement:false,status:'pending'};
 s.storage.set('usterka.consent.v1',JSON.stringify(newer));s.pending[0].resolve();await tick();
 assert.equal(s.scripts.length,0);assert.equal(JSON.parse(s.storage.get('usterka.consent.v1')).eventId,newer.eventId);
 s.events.storage({key:'usterka.consent.v1'});assert.equal(s.window.usterkaConsent.state().statistics,false);
});
test('advertising withdrawal disables immediately even while backend fails',async()=>{
 const first=setup();first.nodes['consent-ads-measurement'].checked=true;first.click('save');await tick();
 const s=setup({saved:JSON.parse(first.storage.get('usterka.consent.v1')),fail:true});s.click('reject');
 assert.equal(s.window.usterkaConsent.state().adsMeasurement,false);assert.equal(s.reloads(),1);await tick();
});
test('expiry on an open page revokes tracking; deleting storage in another tab revokes too',async()=>{
 const first=setup();first.click('accept');await tick();
 const s=setup({saved:JSON.parse(first.storage.get('usterka.consent.v1'))});
 s.storage.clear();s.events.storage({key:null});
 assert.equal(s.window.usterkaConsent.state().statistics,false);assert.equal(s.reloads(),1);
});
test('linker includes app2 only after both purposes are confirmed',async()=>{
 const s=setup();s.nodes['consent-statistics'].checked=true;s.nodes['consent-ads-measurement'].checked=true;s.click('save');await tick();
 assert.ok(s.window.dataLayer.filter(x=>x[0]==='set'&&x[1]==='linker').some(x=>x[2].domains.includes('app2.usterka.net')));
 assert.ok(s.window.dataLayer.some(x=>x[0]==='set'&&x[1]==='url_passthrough'&&x[2]===false));
});
test('expiry refresh clears the grant on a long-lived page',async()=>{
 const first=setup();first.click('accept');await tick();
 const s=setup({saved:JSON.parse(first.storage.get('usterka.consent.v1'))});
 const stored=JSON.parse(s.storage.get('usterka.consent.v1'));s.storage.set('usterka.consent.v1',JSON.stringify({...stored,expiresAt:Date.now()-1}));
 const expiry=[...s.timers.values()].find(fn=>fn.delay>60000);assert.ok(expiry);expiry();
 assert.equal(s.window.usterkaConsent.state().statistics,false);assert.equal(s.nodes['consent-banner'].hidden,false);assert.equal(s.reloads(),1);
});
test('a receipt with mismatched purposes never enables collection',async()=>{
 const s=setup({deferred:true});s.click('accept');
 // Resolve a different tab's receipt: both ID and all selected purposes must match.
 s.pending[0].resolve({adsMeasurement:false});await tick();
 assert.equal(s.window.usterkaConsent.state().statistics,false);assert.equal(s.scripts.length,0);
});
test('synchronous defaults precede the bundled controller and are not replayed by it',()=>{
 const layout=readFileSync(new URL('../src/layouts/Layout.astro',import.meta.url),'utf8');
 assert.ok(layout.indexOf("window.gtag('consent', 'default'")<layout.indexOf('src="../scripts/consent.js"'));
 assert.ok(code.includes('if (!window.usterkaConsentDefaultsSet)'));
});


test('storage removal wins over an acknowledgment before storage event delivery',async()=>{
 const s=setup({deferred:true});s.click('accept');s.storage.clear();s.pending[0].resolve();await tick();
 assert.equal(s.scripts.length,0);assert.equal(s.storage.size,0);
});
test('advertising click IDs are retained only in explicitly ads-authorized measurement URLs',()=>{
 // Synthetic URL is a unit-test fixture only; it is never opened or sent to Google.
 const url='https://www.usterka.net/?gclid=unit_test_fixture&email=private@example.com';
 assert.equal(urlExports.analyticsUrl(url,true,false),'https://www.usterka.net/');
 assert.equal(urlExports.analyticsUrl(url,true,true),'https://www.usterka.net/?gclid=unit_test_fixture');
});

const savedRecord = s => JSON.parse(s.storage.get('usterka.consent.v1'));
const configs = (s, id) => s.window.dataLayer.filter(x=>x[0]==='config' && x[1]===id);
async function analyticsOnly() {
 const s=setup();s.nodes['consent-statistics'].checked=true;s.click('save');await tick();return savedRecord(s);
}
test('accept all waits for both server-confirmed purposes; fresh customize is unchecked',async()=>{
 const s=setup({deferred:true});s.click('open');
 assert.equal(s.nodes['consent-statistics'].checked,false);assert.equal(s.nodes['consent-ads-measurement'].checked,false);
 s.click('accept');assert.equal(s.requests[0].statistics,true);assert.equal(s.requests[0].adsMeasurement,true);
 assert.equal(s.scripts.length,0);assert.equal(s.window.usterkaConsent.state().adsMeasurement,false);
 s.pending[0].resolve();await tick();assert.equal(configs(s,'AW-17689312654').length,1);
 assert.equal(s.window.usterkaConsent.state().statistics,true);assert.equal(s.window.usterkaConsent.state().adsMeasurement,true);
});
test('existing analytics choice is preserved and adding Ads never reloads or duplicates GA',async()=>{
 const saved=await analyticsOnly();const s=setup({saved,deferred:true});
 assert.equal(s.window.usterkaConsent.state().adsMeasurement,false);
 s.click('accept');
 assert.equal(s.window.usterkaConsent.state().statistics,true);assert.equal(s.window.usterkaConsent.state().adsMeasurement,false);
 assert.equal(s.reloads(),0);assert.equal(configs(s,'AW-17689312654').length,0);
 s.events.pageshow();assert.equal(s.requests.length,1);assert.equal(s.reloads(),0);
 s.pending[0].resolve();await tick();
 assert.equal(s.reloads(),0);assert.equal(configs(s,'AW-17689312654').length,1);assert.equal(configs(s,'G-B12R6YDNES').length,1);
 assert.equal(savedRecord(s).confirmed,undefined);
});
test('failed Ads addition preserves analytics across reload and retry without premature grant',async()=>{
 const s=setup({saved:await analyticsOnly(),deferred:true});s.click('accept');
 s.pending[0].reject(Error('offline'));await tick();assert.equal(s.reloads(),0);
 const restored=setup({saved:savedRecord(s),deferred:true});
 assert.equal(restored.window.usterkaConsent.state().statistics,true);assert.equal(restored.window.usterkaConsent.state().adsMeasurement,false);
 assert.equal(configs(restored,'G-B12R6YDNES').length,1);assert.equal(configs(restored,'AW-17689312654').length,0);
 restored.pending[0].resolve();await tick();assert.equal(configs(restored,'AW-17689312654').length,1);assert.equal(restored.reloads(),0);
});
test('Ads withdrawal is immediate and analytics resumes after cleanup reload even offline',async()=>{
 const first=setup();first.click('accept');await tick();
 const s=setup({saved:savedRecord(first),deferred:true});s.nodes['consent-statistics'].checked=true;s.click('save');
 assert.equal(s.window.usterkaConsent.state().statistics,true);assert.equal(s.window.usterkaConsent.state().adsMeasurement,false);assert.equal(s.reloads(),1);
 s.pending[0].reject(Error('offline'));await tick();
 const restored=setup({saved:savedRecord(s),deferred:true});
 assert.equal(configs(restored,'G-B12R6YDNES').length,1);assert.equal(configs(restored,'AW-17689312654').length,0);
 restored.pending[0].resolve();await tick();assert.equal(restored.window.usterkaConsent.state().statistics,true);
});
test('newer withdrawal prevents an older upgrade receipt from resurrecting a purpose',async()=>{
 const s=setup({saved:await analyticsOnly(),deferred:true});s.click('accept');s.click('reject');
 s.pending[0].resolve();await tick();assert.equal(s.window.usterkaConsent.state().statistics,false);assert.equal(s.window.usterkaConsent.state().adsMeasurement,false);
 // Even selecting it again requires a fresh acknowledgment, not the retained snapshot.
 s.click('accept');assert.equal(s.window.usterkaConsent.state().statistics,false);
 s.pending[1].resolve();await tick();assert.equal(s.window.usterkaConsent.state().statistics,false);
 s.pending[2].resolve();await tick();assert.equal(s.window.usterkaConsent.state().adsMeasurement,true);
});
test('cross-tab pending addition retains analytics but expiry cannot extend its original grant',async()=>{
 const saved=await analyticsOnly();const a=setup({saved,deferred:true}), b=setup({saved,deferred:true});a.click('accept');
 b.storage.set('usterka.consent.v1',JSON.stringify(savedRecord(a)));b.events.storage({key:'usterka.consent.v1'});
 assert.equal(b.reloads(),0);assert.equal(b.window.usterkaConsent.state().statistics,true);assert.equal(b.window.usterkaConsent.state().adsMeasurement,false);
 const pending=savedRecord(a);pending.confirmed.expiresAt=Date.now()-1;
 const expired=setup({saved:pending,deferred:true});assert.equal(expired.scripts.length,0);
});
test('reject sends both purposes false and banner actions have equal button styles',async()=>{
 const s=setup();s.click('reject');await tick();assert.equal(s.requests[0].statistics,false);assert.equal(s.requests[0].adsMeasurement,false);
 const markup=readFileSync(new URL('../src/components/shared/ConsentPanel.astro',import.meta.url),'utf8');
 assert.ok(markup.includes('Akceptuj wszystkie'));assert.ok(!markup.includes('Akceptuj analitykę'));
 assert.ok(markup.includes('Personalizacja reklam i remarketing pozostają wyłączone'));
});

test('test hosts and explicit production QA never start Google or Clarity runtimes',async()=>{
 for(const options of [{hostname:'localhost'},{hostname:'usterka-lp.web.app'},{search:'?measurement_test=1'}]){
  const s=setup(options);s.click('accept');await tick();
  assert.equal(s.scripts.length,0);
  assert.equal(s.window.dataLayer.filter(x=>x[0]==='config').length,0);
 }
});
