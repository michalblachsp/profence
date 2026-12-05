import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateSalesFunnel} from '../scripts/sales-funnel.mjs';
const lead={id:'a',createdAt:Date.parse('2026-12-05T10:00:00Z'),channel:'google_ads',formId:'calculator',stage:'won',stageReached:{qualified:1,quoted:2,won:3},attribution:{last:{campaign_id:'123'}},financials:{revenueNetPLN:10000,goodsNetPLN:5000,logisticsNetPLN:500,installationNetPLN:100,otherNetPLN:50}};
const cost={date:'2026-12-05',platform:'google_ads',campaignId:'123',currency:'PLN',spend:200};
test('funnel keeps stages, channels, deduplication and actual contribution',()=>{
 const report=calculateSalesFunnel([lead,lead,{...lead,id:'b',channel:'meta_ads'}],[cost],'2026-12-05','2026-12-05');
 const [google,meta]=report.rows;
 assert.equal(google.leads,1);assert.equal(google.qualified,1);assert.equal(google.quoted,1);assert.equal(google.won,1);
 assert.equal(google.contributionAfterAdsPLN,4150);assert.equal(google.roas,50);assert.equal(meta.contributionAfterAdsPLN,null);
 assert.equal(report.forms.calculator,2);
});
test('missing financials and incomplete spend do not invent profit',()=>{
 assert.equal(calculateSalesFunnel([{...lead,financials:undefined}],[cost],'2026-12-05','2026-12-05').rows[0].revenueNetPLN,null);
 assert.equal(calculateSalesFunnel([lead],[cost],'2026-12-04','2026-12-05').rows[0].contributionAfterAdsPLN,null);
 assert.equal(calculateSalesFunnel([{...lead,stage:'quoted',financials:undefined,stageReached:{qualified:1,quoted:2}}],[cost],'2026-12-05','2026-12-05').rows[0].revenueNetPLN,0);
 assert.throws(()=>calculateSalesFunnel([lead],[cost,cost],'2026-12-05','2026-12-05'));
});
