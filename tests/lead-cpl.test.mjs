import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateCpl} from '../scripts/lead-cpl.mjs';
const lead={id:'a',createdAt:Date.parse('2026-12-04T23:30:00Z'),channel:'google_ads',stage:'new',attribution:{last:{campaign_id:'123'}}};
const cost={date:'2026-12-05',platform:'google_ads',campaignId:'123',currency:'PLN',spend:200};
test('CPL joins platform AND campaign, deduplicates leads, uses Warsaw date and preserves missing cost',()=>{
const r=calculateCpl([lead,lead,{...lead,id:'b',channel:'meta_ads'}],[cost],'2026-12-05','2026-12-05').rows;
assert.equal(r[0].leads,1);assert.equal(r[0].cplPLN,200);assert.equal(r[1].spendPLN,null);assert.equal(r[1].cplPLN,null);
assert.equal(calculateCpl([],[cost],'2026-12-05','2026-12-05').rows[0].cplPLN,null);
});
test('duplicate costs and mixed currencies fail rather than inflate CPL',()=>{
assert.throws(()=>calculateCpl([],[cost,cost],'2026-12-05','2026-12-05'));
assert.throws(()=>calculateCpl([],[{...cost,currency:'EUR'}],'2026-12-05','2026-12-05'));
});
