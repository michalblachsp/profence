import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import ts from 'typescript';
function setup(rpcError=null){
 let handler;const calls=[];
 const client={from:table=>{
  const q={};for(const method of ['select','insert','eq','ilike','order','limit'])q[method]=(...args)=>{calls.push({table,method,args});return q;};
  const result=()=>({data:table==='crm_dictionary_items'?[]:table==='crm_pipelines'?{id:'pipeline'}:table==='crm_stages'?{id:'stage',pipeline_id:'pipeline'}:{id:'TEST-'+table},error:null,count:0});
  q.single=q.maybeSingle=async()=>result();q.then=(resolve,reject)=>Promise.resolve(result()).then(resolve,reject);return q;
 },rpc:async(name,args)=>{calls.push({rpc:name,args});return {data:{success:true,id:'TEST-lead',deal_id:'TEST-deal',activity_id:'TEST-activity',followup_id:'TEST-call'},error:rpcError};}};
 const env={LEAD_API_KEY:'TEST-key',SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'TEST-service',CRM_CONTACT_ACTIVITY_TYPE:'note',CRM_ONLINE_MEETING_TYPE:'online_meeting'};
 const source=fs.readFileSync('integrations/crm/lead-capture/index.ts','utf8');
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,
 {exports:{},require:()=>({createClient:()=>client}),Deno:{env:{get:key=>env[key]},serve:fn=>handler=fn},Response,Request,URL,TextEncoder,crypto,console:{log(){},warn(){},error(){}},Date,Intl});
 return {calls,run:async body=>handler(new Request('https://test.invalid',{method:'POST',headers:{'x-api-key':'TEST-key','content-type':'application/json'},body:JSON.stringify(body)}))};
}
const base={contact_name:'TEST Organization',email:'test@example.invalid',company_name:'TEST organization',message:'TEST existing onboarding',source:'usterka_environment'};
test('legacy organization integration retains lead, default deal and call creation and sends no extra customer mail',async()=>{
 const s=setup();const response=await s.run(base);assert.equal(response.status,201);
 assert.equal((await response.json()).id,'TEST-leads');assert.equal(s.calls.some(c=>c.rpc),false);
 for(const table of ['leads','crm_deals','crm_activities'])assert.equal(s.calls.filter(c=>c.table===table&&c.method==='insert').length,1);
 const call=s.calls.find(c=>c.table==='crm_activities'&&c.method==='insert').args[0];
 assert.equal(call.type,'call');assert.equal(call.user_id,'49278b58-0e64-493a-8171-f4379b20a45e');
});
test('v2 uses one atomic RPC; a failed deal/activity never returns accepted',async()=>{
 for(const error of [null,{code:'23514'}]){
  const s=setup(error),response=await s.run({...base,protocol_version:2,kind:'contact',source:'usterka_contact',request_id:'a'.repeat(64)});
  assert.equal(response.status,error?503:201);assert.equal(s.calls.length,1);assert.equal(s.calls[0].rpc,'capture_usterka_lead_v2');
 }
});
test('v2 rejects demo without confirmed calendar details',async()=>{
 const s=setup();assert.equal((await s.run({...base,protocol_version:2,kind:'demo',source:'usterka_demo',request_id:'a'.repeat(64)})).status,400);assert.equal(s.calls.length,0);
});
