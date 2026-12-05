import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {calculateCpl} from './lead-cpl.mjs';
const day=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
const round=n=>Math.round(n*100)/100;
export function calculateSalesFunnel(leads,costs,from,to) {
 const cpl=calculateCpl(leads,costs,from,to);
 const expectedDays=Math.round((Date.parse(to)-Date.parse(from))/86400000)+1;
 const rows=cpl.rows.map(row=>({...row,qualified:0,quoted:0,won:0,lost:0,financialRecords:0,revenueNetPLN:0,goodsNetPLN:0,logisticsNetPLN:0,installationNetPLN:0,otherNetPLN:0}));
 const byKey=new Map(rows.map(row=>[JSON.stringify([row.platform,row.campaignId]),row]));
 const seen=new Set(),forms={contact:0,calculator:0,other:0};
 for(const lead of leads){
  if(day(lead.createdAt)<from||day(lead.createdAt)>to||seen.has(lead.id))continue;seen.add(lead.id);
  forms[['contact','calculator'].includes(lead.formId)?lead.formId:'other']++;
  const row=byKey.get(JSON.stringify([lead.channel||'unattributed',lead.attribution?.last?.campaign_id||'(unknown)']));
  const reached=lead.stageReached||{};
  for(const stage of ['qualified','quoted','won'])if(Number.isFinite(reached[stage])||lead.stage===stage)row[stage]++;
  if(lead.stage==='lost')row.lost++;
  if(lead.stage==='won'&&lead.financials){
   const keys=['revenueNetPLN','goodsNetPLN','logisticsNetPLN','installationNetPLN','otherNetPLN'];
   if(keys.some(k=>!Number.isFinite(lead.financials[k])||lead.financials[k]<0))throw Error('Incomplete or invalid actual order financials.');
   row.financialRecords++;for(const key of keys)row[key]+=lead.financials[key];
  }
 }
 for(const row of rows){
  row.spendComplete=row.costDays===expectedDays;
  row.leadToOrderRate=row.leads?row.won/row.leads:null;
  row.costPerOrderPLN=row.spendComplete&&row.won?round(row.spendPLN/row.won):null;
  if(row.financialRecords!==row.won){for(const key of ['revenueNetPLN','goodsNetPLN','logisticsNetPLN','installationNetPLN','otherNetPLN'])row[key]=null;}
  else for(const key of ['revenueNetPLN','goodsNetPLN','logisticsNetPLN','installationNetPLN','otherNetPLN'])row[key]=round(row[key]);
  row.contributionBeforeAdsPLN=row.revenueNetPLN===null?null:round(row.revenueNetPLN-row.goodsNetPLN-row.logisticsNetPLN-row.installationNetPLN-row.otherNetPLN);
  row.contributionAfterAdsPLN=row.spendComplete&&row.contributionBeforeAdsPLN!==null?round(row.contributionBeforeAdsPLN-row.spendPLN):null;
  row.roas=row.spendComplete&&row.spendPLN>0&&row.revenueNetPLN!==null?row.revenueNetPLN/row.spendPLN:null;
 }
 return {from,to,timeZone:'Europe/Warsaw',currency:'PLN',basis:'Lead acquisition cohort; latest recorded sales state, not sales booked within the date range. All financial amounts are net.',note:'Missing costs or order financials remain null. Contribution excludes unrecorded overhead and income taxes. No calculator estimate is treated as revenue.',forms,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [leadsPath,costsPath,from,to,outputPath]=process.argv.slice(2);
 if(!outputPath)throw Error('Usage: node scripts/sales-funnel.mjs leads.json costs.json FROM TO report.json');
 const report=calculateSalesFunnel(JSON.parse(await readFile(leadsPath,'utf8')),JSON.parse(await readFile(costsPath,'utf8')),from,to);
 await writeFile(outputPath,JSON.stringify(report,null,2)+'\n',{mode:0o600});console.log(`Saved ${report.rows.length} campaign funnel rows.`);
}
