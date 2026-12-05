import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateFence,freightUsd} from '../src/data/fence-pricing.ts';
const base={length:140,height:180,wickets:4,model:'Pełny',delivery:'dedicated'};
test('reference shipment reconciles with the saved business analysis at 25% margin',()=>{
 const r=estimateFence(base);
 assert.equal(r.status,'estimated');assert.equal(r.cost,44500.20);
 assert.equal(r.net,59333.60);assert.equal(r.gross,72980.33);
 assert.equal(Math.round((r.fence+r.wicket)*100),Math.round(r.net*100));
});
test('small dedicated shipments carry fixed costs; shared shipment includes additional delivery',()=>{
 const small=estimateFence({...base,length:20,wickets:0});
 const shared=estimateFence({...base,length:20,wickets:0,delivery:'shared'});
 assert.equal(small.cost,9137.09);assert.equal(small.perMeter,609.14);
 assert.equal(shared.cost,5934.24);assert.equal(shared.perMeter,395.62);
 assert.ok(small.perMeter>estimateFence({...base,wickets:0}).perMeter);
});
test('freight matches quote points and refuses extrapolation',()=>{
 for(const [wm,usd] of [[2.6451,436],[9.5,1459]]) assert.equal(freightUsd(wm),usd);
 assert.equal(freightUsd(.5),freightUsd(1));assert.throws(()=>freightUsd(9.5001));
});
test('round modules separately per section and validate totals',()=>{
 assert.equal(estimateFence({...base,length:10,wickets:0,sections:[5,5]}).modules,6);
 assert.equal(estimateFence({...base,length:10,wickets:0}).modules,5);
 assert.equal(estimateFence({...base,length:10,sections:[4,5]}).status,'manual');
 assert.equal(estimateFence({...base,sections:[-1,141]}).status,'manual');
});
test('unknown variants, oversized shipments and invalid inputs do not produce prices',()=>{
 for(const change of [{height:160},{model:'Mieszany'},{length:200},{length:0},{length:NaN},{wickets:1.5},{wickets:-1},{delivery:'wrong'},{delivery:'shared',wickets:5},{delivery:'shared',length:142}]){
  const r=estimateFence({...base,...change});assert.equal(r.status,'manual');assert.equal(r.net,undefined);
 }
});
test('all supported volumes retain target margin and reconcile display totals',()=>{
 for(const length of [1,10,20,25,40,46,70,100,140])for(const delivery of ['dedicated','shared']){
  const r=estimateFence({...base,length,wickets:0,delivery});
  assert.equal(r.status,'estimated');assert.ok(Math.abs((r.net-r.cost)/r.net-.25)<.00001);
  assert.equal(r.wicket,0);assert.equal(r.fence,r.net);
 }
});

test('gate marks an incomplete total and preserves the priced material subtotal',()=>{
 const full=estimateFence(base),partial=estimateFence({...base,gate:true});
 assert.equal(partial.status,'partial');assert.equal(partial.net,full.net);
 assert.equal(estimateFence({...base,gate:true,height:160}).status,'manual');
});
test('exhaustive length sweep: monotonic module prices, delivery boundaries, VAT and allocation',()=>{
 let checked=0;
 for(const delivery of ['shared','dedicated'])for(const wickets of [0,1,2,4,5,10,20,30,99]){
  let previous=null,manualReached=false;
  for(let decimeters=1;decimeters<=10000;decimeters++){
   const r=estimateFence({...base,length:decimeters/10,wickets,delivery});checked++;
   if(r.status==='manual'){manualReached=true;continue;}
   assert.equal(manualReached,false,'price must not reappear above freight limit');
   assert.ok(Number.isFinite(r.net)&&r.net>0);
   assert.equal(r.modules,Math.ceil(decimeters/20));
   assert.ok(Math.abs(r.net-r.fence-r.wicket)<.011);
   assert.equal(r.gross,Math.round(r.net*1.23*100)/100);
   if(previous){
    if(r.modules===previous.modules)assert.equal(r.net,previous.net);
    else assert.ok(r.net>previous.net);
   }
   previous=r;
  }
 }
 console.log(`Checked ${checked} length / wicket / delivery combinations`);
});
test('all heights, models, malformed sections and invalid numeric boundaries',()=>{
 for(let height=20;height<=300;height++)for(const model of ['Pełny','Z prześwitami','Mieszany','Pionowy','Potrzebuję pomocy w wyborze']){
  assert.equal(estimateFence({...base,height,model}).status,height===180&&model==='Pełny'?'estimated':'manual');
 }
 for(const sections of [[],[NaN],[Infinity],[-1,141],[0,140],[139.9]]) assert.equal(estimateFence({...base,sections}).status,'manual');
 for(const key of ['length','height','wickets'])for(const value of [NaN,Infinity,-Infinity,-1,1001]) assert.equal(estimateFence({...base,[key]:value}).status,'manual');
 for(const wickets of [0,1,2,3]){
  const a=estimateFence({...base,wickets}),b=estimateFence({...base,wickets:wickets+1});
  assert.ok(b.net>a.net);assert.ok(b.wicket>a.wicket);
 }
});
test('slider limits exactly match valid freight boundaries for each wicket count',async()=>{
 const {automaticLengthLimit}=await import('../src/data/fence-pricing.ts');
 for(const delivery of ['dedicated','shared'])for(let wickets=0;wickets<=99;wickets++){
  const length=automaticLengthLimit(wickets,delivery);
  if(length)assert.equal(estimateFence({...base,length,wickets,delivery}).status,'estimated');
  assert.equal(estimateFence({...base,length:length+.1,wickets,delivery}).status,'manual');
 }
});
