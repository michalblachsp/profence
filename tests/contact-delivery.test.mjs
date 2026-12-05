import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(fs.readFileSync('functions/contactDelivery.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {deliverContact}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('owner failure rejects the form without counting a lead or mailing customer',async()=>{
  let accepted=0,customer=0;
  await assert.rejects(deliverContact(async()=>{throw new Error('SMTP unavailable')},async()=>{customer++},()=>{accepted++}));
  assert.equal(accepted,0);assert.equal(customer,0);
});
test('customer acknowledgement failure preserves an accepted lead',async()=>{
  let accepted=0;
  const result=await deliverContact(async()=>{},async()=>{throw new Error('SMTP timeout')},()=>{accepted++});
  assert.equal(accepted,1);assert.equal(result.confirmationPending,true);
});
test('successful delivery counts once and runs in the expected order',async()=>{
  const order=[];
  assert.equal((await deliverContact(async()=>{order.push('owner')},async()=>{order.push('customer')},()=>{order.push('accepted')})).confirmationPending,false);
  assert.deepEqual(order,['owner','accepted','customer']);
});
