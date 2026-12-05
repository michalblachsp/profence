import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrice } from '../src/lib/pricing-calculator.ts';
const base = { people: 3, reporters: 100, price: 36, annual: false, care: false, setup: false, training: false };
test('monthly cost charges operators only', () => {
  assert.equal(calculatePrice(base).firstPayment, 108);
  assert.equal(calculatePrice({...base,reporters:10000}).monthly,108);
});
test('all extras split recurring and one-off costs', () => {
  const r=calculatePrice({...base,care:true,setup:true,training:true});
  assert.equal(r.monthly,457); assert.equal(r.oneOff,1980); assert.equal(r.firstPayment,2437);
});
test('annual 10% discount includes recurring care but excludes one-off services', () => {
  const r=calculatePrice({...base,annual:true,care:true,setup:true,training:true});
  assert.equal(r.recurringPayment,4935.6); assert.equal(r.firstPayment,6915.6); assert.equal(r.monthlyEquivalent,411.3);
});
test('all package prices and empty optional services',()=>{
  for(const price of [36,80,120]) assert.equal(calculatePrice({...base,price,people:1,annual:true}).recurringPayment,Math.round(price*12*.9*100)/100);
});
test('invalid counts never produce a misleading quote',()=>{
  for(const people of [0,-1,1.5,NaN,Infinity,10001]) assert.equal(calculatePrice({...base,people}),null);
  for(const reporters of [-1,1.5,NaN,1000001]) assert.equal(calculatePrice({...base,reporters}),null);
});

test('BUSINESS matches the approved subscription offer', () => {
  assert.equal(calculatePrice({...base, price: 80}).monthly, 240);
  assert.equal(calculatePrice({...base, price: 80, people: 1, annual: true}).recurringPayment, 864);
});
