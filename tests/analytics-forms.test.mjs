import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';

// Execute the production event wiring, with no HTTP/Calendar/SMTP side effects.
const adsConfig = JSON.parse(fs.readFileSync('src/lib/google-ads.json','utf8'));
function setup(store = new Map(), demoLabel = adsConfig.demoLabel, origin = 'https://www.usterka.net', search = '') {
  const listeners = new Map(), events = [];
  let consent = true, ads = false;
  const adsCommands = [];
  const config = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/analytics-config.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {exports:config});
  const allowed = new Set(config.EVENT_NAMES);
  const tracking = {
    trackEvent: (name, params) => { if (!consent || !allowed.has(name)) return false; events.push({name,params}); return true; },
    hasConsent: () => consent, originatingCta: () => 'hero_demo', clearAttribution() {}, updateAnalyticsDebug() {},
  };
  const window = {usterkaConsent:{state:()=>({statistics:consent,adsMeasurement:ads})},gtag:(...args)=>adsCommands.push(args),addEventListener:(name,fn)=>listeners.set(name,fn)};
  const document = {querySelectorAll:()=>[],addEventListener(){}};
  const code = ts.transpileModule(fs.readFileSync('src/scripts/analytics.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const outcomes = {};
  const sessionStorage = { getItem: key=>store.get(key), setItem:(key,value)=>store.set(key,value) };
  const location = { pathname: '/kontakt', origin, search };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/conversion-outcomes.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, {exports:outcomes,sessionStorage,location,URLSearchParams});
  vm.runInNewContext(code, {exports:{},require:id=>id.endsWith('form-attribution')?{formAttribution:()=>undefined}:id.endsWith('conversion-outcomes')?outcomes:id.endsWith('google-ads.json')?{default:{tagId:adsConfig.tagId,demoLabel}}:id.endsWith('analytics-config')?config:tracking,window,document,
    sessionStorage: { getItem: key=>store.get(key), setItem:(key,value)=>store.set(key,value) }, location, IntersectionObserver:class {observe(){} disconnect(){}},setTimeout,clearTimeout});
  return {events, adsCommands, grantAds:v=>{ads=v}, grant:v=>{consent=v}, form:(name,code,submissionId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')=>listeners.get('usterka:form')({detail:{name,code,submissionId}})};
}
test('pending, failed and selected booking never become conversions; confirmed success is deduplicated',()=>{
  const s=setup();
  for(const name of ['demo_slot_select','demo_booking_pending','demo_booking_error']) s.form(name,'conflict');
  assert.equal(s.events.filter(e=>e.params.interaction_type==='conversion').length,0);
  s.form('demo_booking_success');s.form('demo_booking_success');
  assert.equal(s.events.filter(e=>e.name==='demo_booking_success').length,1);
  assert.equal(s.events.at(-1).params.originating_cta,'hero_demo');
});
test('form error code is bounded; arbitrary events and raw server errors do not enter analytics',()=>{
  const s=setup();s.form('contact_error','SQL error private@example.com');s.form('invented_success');
  assert.equal(s.events.length,1);assert.equal(s.events[0].params.error_code,undefined);
  s.form('contact_success');assert.equal(s.events.at(-1).params.interaction_type,'conversion');
});
test('consent refusal blocks all form outcomes, including successful bookings',()=>{
  const s=setup();s.grant(false);
  for(const name of ['contact_success','demo_booking_success','contact_form_start','demo_booking_pending'])s.form(name);
  assert.equal(s.events.length,0);
});
test('one canonical lead per accepted submission; distinct contacts remain countable',()=>{
  const s=setup();
  const first='11111111-1111-4111-8111-111111111111';
  const second='22222222-2222-4222-8222-222222222222';
  s.form('contact_success',undefined,first);s.form('contact_success',undefined,first);
  s.form('contact_success',undefined,second);
  s.form('demo_booking_success');s.form('demo_booking_success');
  const leads=s.events.filter(e=>e.name==='generate_lead');
  assert.equal(leads.length,3);
  assert.deepEqual(leads.map(e=>e.params.lead_type),['contact','contact','demo']);
  assert.ok(!JSON.stringify(s.events).includes(first));
});
test('failed and pending forms never generate leads; denied consent is not replayed on grant',()=>{
  const s=setup();
  for(const name of ['contact_error','demo_booking_error','demo_booking_pending','contact_form_start'])s.form(name);
  s.grant(false);s.form('contact_success');s.grant(true);
  assert.equal(s.events.filter(e=>e.name==='generate_lead').length,0);
});

for (const statistics of [false, true]) for (const ads of [false, true]) {
 test(`native contact conversion is consent gated and deduplicated: statistics=${statistics}, ads=${ads}`,()=>{
  const s=setup();s.grant(statistics);s.grantAds(ads);
  for(const name of ['contact_error','demo_booking_pending','demo_booking_success'])s.form(name,undefined,'invalid');
  assert.equal(s.adsCommands.length,0);
  const id='11111111-1111-4111-8111-111111111111';
  s.form('contact_success',undefined,id);s.form('contact_success',undefined,id);
  assert.equal(s.adsCommands.length,ads?1:0);
  assert.equal(s.events.filter(e=>e.name==='contact_success').length,statistics?1:0);
  if(ads){
   assert.equal(s.adsCommands[0][1],'conversion');
   assert.equal(s.adsCommands[0][2].send_to,'AW-17689312654/YvBdCLuKoLIdEI779fJB');
   assert.ok(!JSON.stringify(s.adsCommands).includes(id));
  }
  s.grantAds(false);s.form('contact_success',undefined,'22222222-2222-4222-8222-222222222222');
  assert.equal(s.adsCommands.length,ads?1:0);
 });
}

for (const statistics of [false,true]) for (const ads of [false,true]) {
 test(`confirmed demo is independent and once: statistics=${statistics}, ads=${ads}`,()=>{
  const store=new Map(),s=setup(store);s.grant(statistics);s.grantAds(ads);
  const id='33333333-3333-4333-8333-333333333333';
  for(const name of ['demo_slot_select','demo_booking_pending','demo_booking_error'])s.form(name,undefined,id);
  assert.equal(s.adsCommands.length,0);
  s.form('demo_booking_success',undefined,id);s.form('demo_booking_success',undefined,id);
  assert.equal(s.adsCommands.length,ads?1:0);
  assert.equal(s.events.filter(e=>e.name==='demo_booking_success').length,statistics?1:0);
  if(ads){assert.equal(s.adsCommands[0][2].send_to,'AW-17689312654/O73eCLTjo7IdEI779fJB');assert.ok(!JSON.stringify(s.adsCommands).includes(id));
   const reload=setup(store);reload.grantAds(true);reload.form('demo_booking_success',undefined,id);assert.equal(reload.adsCommands.length,0);
  } else { s.grantAds(true);s.form('demo_booking_success',undefined,id);assert.equal(s.adsCommands.length,0); }
 });
}
test('missing demo label blocks only demo Ads, never GA4 or contact Ads',()=>{
 for(const label of ['', 'YvBdCLuKoLIdEI779fJB', 'bad/label']){
  const s=setup(new Map(),label);s.grantAds(true);
  s.form('demo_booking_success',undefined,'44444444-4444-4444-8444-444444444444');
  assert.equal(s.adsCommands.length,0);assert.equal(s.events.filter(e=>e.name==='demo_booking_success').length,1);
  s.form('contact_success');assert.equal(s.adsCommands[0][2].send_to,'AW-17689312654/YvBdCLuKoLIdEI779fJB');
 }
});
test('both direct and asynchronous booking confirmations use the recovery UUID',()=>{
 const page=fs.readFileSync('src/pages/kontakt.astro','utf8');
 assert.ok(page.includes('analytics("demo_booking_success", undefined, bookingRequestId)'));
 assert.ok(page.includes('response.ok && result.status === "confirmed"'));
});

for (const name of ['contact_success','demo_booking_success']) {
 test(`${name} is not replayed after reload or a later consent grant`,()=>{
  const store=new Map(), id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const first=setup(store); first.grantAds(true); first.form(name,undefined,id);
  assert.equal(first.adsCommands.length,1);
  const reloaded=setup(store); reloaded.grantAds(true); reloaded.form(name,undefined,id);
  assert.equal(reloaded.adsCommands.length,0); assert.equal(reloaded.events.length,0);
  const denied=setup(); denied.grant(false); denied.form(name,undefined,id);
  denied.grant(true); denied.grantAds(true); denied.form(name,undefined,id);
  assert.equal(denied.adsCommands.length,0); assert.equal(denied.events.length,0);
 });
 test(`${name} is suppressed on dev and in explicit production test mode`,()=>{
  for(const [origin,search] of [['http://localhost:4321',''],['https://usterka-lp.web.app',''],['https://www.usterka.net','?measurement_test=1']]) {
   const s=setup(new Map(),adsConfig.demoLabel,origin,search);s.grantAds(true);s.form(name);
   assert.equal(s.events.length,0);assert.equal(s.adsCommands.length,0);
  }
 });
}
