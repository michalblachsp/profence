import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateFence as internal, automaticLengthLimit as internalLimit } from '../src/data/fence-pricing.ts';
import { estimateFence as retail, automaticLengthLimit as retailLimit } from '../src/data/fence-retail.ts';

test('public retail prices match internal estimates without exposing cost', () => {
  for (const delivery of ['dedicated','shared']) for (let wickets=0; wickets<=99; wickets++) {
    assert.equal(retailLimit(wickets,delivery), internalLimit(wickets,delivery));
    for (let length=0.1; length<=180; length+=1.3) {
      const input={length,height:180,wickets,model:'Pełny',delivery,gate:wickets%2===1};
      const {cost,...expected}=internal(input);
      assert.deepEqual(retail(input),expected);
      assert.equal('cost' in retail(input),false);
    }
  }
  for (const patch of [{sections:[5,5],length:10},{sections:[5,4],length:10},{height:160},{model:'Mieszany'},{length:NaN},{wickets:1.5},{length:1001}]) {
    const input={length:25,height:180,wickets:0,model:'Pełny',delivery:'shared',...patch};
    const {cost,...expected}=internal(input);
    assert.deepEqual(retail(input),expected);
  }
});
