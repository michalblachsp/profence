import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
// Costs must be one row per platform/campaign/day in PLN, including zero-spend days.
const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
const warsawDay = timestamp => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(timestamp));
export function calculateCpl(leads,costs,from,to) {
  if(!dayPattern.test(from)||!dayPattern.test(to)||from>to)throw Error('Use an inclusive YYYY-MM-DD date range.');
  const groups=new Map(),ctaGroups=new Map(),seenLeads=new Set(),seenCosts=new Set();
  const group=(platform,campaignId)=>{const key=JSON.stringify([platform,campaignId]);if(!groups.has(key))groups.set(key,{platform,campaignId,leads:0,spendPLN:null,cplPLN:null,costDays:0});return groups.get(key);};
  for(const cost of costs){
    if(!dayPattern.test(cost.date)||typeof cost.platform!=='string'||!cost.platform||typeof cost.campaignId!=='string'||!cost.campaignId||cost.currency!=='PLN'||typeof cost.spend!=='number'||!Number.isFinite(cost.spend)||cost.spend<0)throw Error('Invalid cost row; require date, platform, campaignId, currency=PLN and nonnegative spend.');
    if(cost.date<from||cost.date>to)continue;
    const key=JSON.stringify([cost.date,cost.platform,cost.campaignId]);if(seenCosts.has(key))throw Error('Duplicate daily campaign spend row.');seenCosts.add(key);
    const g=group(cost.platform,cost.campaignId);g.spendPLN=(g.spendPLN??0)+cost.spend;g.costDays++;
  }
  for(const lead of leads){
    if(typeof lead.id!=='string'||!lead.id||!Number.isFinite(lead.createdAt))throw Error('Invalid conversion record.');
    const date=warsawDay(lead.createdAt);if(date<from||date>to||seenLeads.has(lead.id))continue;seenLeads.add(lead.id);
    const g=group(lead.channel||'unattributed',lead.attribution?.last?.campaign_id||'(unknown)');g.leads++;
    const cta=lead.attribution?.cta?.last;const ctaKey=JSON.stringify([cta?.cta_id||'(unknown)',cta?.cta_page||'(unknown)']);
    if(!ctaGroups.has(ctaKey))ctaGroups.set(ctaKey,{ctaId:cta?.cta_id||'(unknown)',page:cta?.cta_page||'(unknown)',leads:0});
    ctaGroups.get(ctaKey).leads++;
  }
  const rows=[...groups.values()];
  for(const row of rows){if(row.spendPLN!==null){row.spendPLN=Math.round(row.spendPLN*100)/100;if(row.leads)row.cplPLN=Math.round(row.spendPLN/row.leads*100)/100;}}
  return {ctaLeadRows:[...ctaGroups.values()],from,to,timeZone:'Europe/Warsaw',currency:'PLN',attribution:'last_non_direct_90d',note:'CPL uses attributed accepted inquiries, not unique people. Null cost means missing cost data; null CPL means no leads or no cost data. Verify complete spend coverage for the entire range.',rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [leadsPath,costsPath,from,to,outputPath]=process.argv.slice(2);
  if(!outputPath)throw Error('Usage: node scripts/lead-cpl.mjs leads.json costs.json FROM TO report.json');
  const result=calculateCpl(JSON.parse(await readFile(leadsPath,'utf8')),JSON.parse(await readFile(costsPath,'utf8')),from,to);
  await writeFile(outputPath,JSON.stringify(result,null,2)+'\n');console.log(`Saved ${result.rows.length} campaign rows to ${outputPath}`);
}
