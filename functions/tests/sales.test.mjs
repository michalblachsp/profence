import test from 'node:test';
import assert from 'node:assert/strict';
import {salesUpdate,updateLeadSales} from '../lib/sales.js';
const finance={revenueNetPLN:10000,goodsNetPLN:5000,logisticsNetPLN:500,installationNetPLN:0,otherNetPLN:0};
test('sales lifecycle is sequential, idempotent and uses actual financials',()=>{
 let record={stage:'new',createdAt:100};
 for(const [i,stage] of ['qualified','quoted','won'].entries()) {
  const input={eventId:`test-event-${i}`,expectedStage:record.stage,stage,...(stage==='won'?{financials:finance}:{})};
  const patch=salesUpdate(record,input,200+i);record={...record,...patch};
  assert.equal(salesUpdate(record,input),null);
  assert.throws(()=>salesUpdate(record,{...input,stage:'lost'}));
 }
 assert.deepEqual(record.stageReached,{new:100,qualified:200,quoted:201,won:202});
 assert.deepEqual(record.financials,finance);
 assert.throws(()=>salesUpdate({stage:'new',createdAt:100},{eventId:'test-skip-1',expectedStage:'new',stage:'won',financials:finance}));
 assert.throws(()=>salesUpdate({stage:'quoted',createdAt:100},{eventId:'test-money',expectedStage:'quoted',stage:'won'}));
 assert.throws(()=>salesUpdate({stage:'quoted',createdAt:100},{eventId:'test-money',expectedStage:'quoted',stage:'won',financials:{...finance,goodsNetPLN:-1}}));
});
test('dry run never writes; applying updates both sales and attribution atomically',async()=>{
 const calls=[];const id='a'.repeat(64),record={stage:'new',createdAt:100};
 const db={collection:name=>({doc:id=>({path:`${name}/${id}`})}),runTransaction:fn=>fn({get:async()=>({exists:true,data:()=>record}),update:(...args)=>calls.push(args)})};
 const input={eventId:'qualified-123',expectedStage:'new',stage:'qualified'};
 assert.equal((await updateLeadSales(db,id,input)).applied,false);assert.equal(calls.length,0);
 assert.equal((await updateLeadSales(db,id,input,true)).applied,true);assert.equal(calls.length,2);
 assert.deepEqual(calls[0][1],calls[1][1]);
});
