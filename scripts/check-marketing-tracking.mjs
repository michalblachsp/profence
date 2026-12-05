import {chromium} from 'playwright';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 for(const {analytics,width} of [{analytics:true,width:1440},{analytics:false,width:1440},{analytics:true,width:390}]) {
  const context=await browser.newContext({viewport:{width,height:950}});
  const requests=[];let fail=true;
  await context.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='https://profence.pro')return route.abort();
   if(u.pathname==='/api/inquiry') {
    const body=route.request().postDataJSON();requests.push(body);
    if(fail){fail=false;return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Test ponowienia'})});}
    return route.fulfill({status:202,contentType:'application/json',body:JSON.stringify({ok:true,requestId:body.requestId})});
   }
   try {
    let file=path.join(root,u.pathname);if((await stat(file)).isDirectory())file=path.join(file,'index.html');
    const ext=path.extname(file),types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
    await route.fulfill({status:200,body:await readFile(file),contentType:types[ext]||'application/octet-stream'});
   }catch{await route.fulfill({status:404,body:''});}
  });
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('https://profence.pro/?utm_source=google&utm_medium=cpc&utm_id=123456789&utm_campaign=ogrodzenia');
  await page.locator(analytics?'#pf-consent-accept':'#pf-consent-reject').click();
  if(analytics){
   await page.locator('[data-cta-id=home_hero_models]').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>window.dataLayer.some(x=>x[1]==='cta_view'&&x[2].cta_id==='home_hero_models'));
   assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='cta_view'&&x[2].cta_id==='header_mobile_quote').length),0);
   await page.locator('[data-cta-id=home_hero_models]').click();
   await page.locator('[data-cta-id=home_hero_models]').click();
   const ctaClicks=await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='cta_click'&&x[2].cta_id==='home_hero_models').map(x=>x[2].first_click));
   assert.deepEqual(ctaClicks,['true','false']);
   assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='cta_view'&&x[2].cta_id==='home_hero_models').length),1);
   await page.locator('#model-tab-1').click();
   await page.locator('[data-gallery-index="0"]').click();
   await page.locator('.gallery-close').click();
   const events=await page.evaluate(()=>window.dataLayer.filter(x=>x[0]==='event').map(x=>x[1]));
   assert.ok(events.includes('view_offer'));assert.ok(events.includes('view_project'));
  }
  if(analytics) await page.locator('[data-cta-id=home_colors_contact]').click();
  else await page.goto('https://profence.pro/kontakt');
  await page.locator('#contact-inquiry [name=length]').fill('20');
  await page.locator('#contact-inquiry [name=email]').fill('synthetic@example.com');
  await page.locator('#contact-inquiry button[type=submit]').click();
  await page.getByText('Test ponowienia',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='generate_lead').length),0);
  await page.locator('#contact-inquiry button[type=submit]').click();
  await page.getByText(/Dziękujemy! Zapisaliśmy/).waitFor();
  assert.equal(requests.length,2);assert.equal(requests[0].requestId,requests[1].requestId);
  if(analytics){assert.equal(requests[1].attribution.last.campaign_id,'123456789');assert.equal(requests[1].attribution.first.source,'google');assert.equal(requests[1].attribution.cta.last.cta_id,'home_colors_contact');assert.equal(requests[1].attribution.cta.submit.cta_id,'contact_submit');
   const lead=await page.evaluate(()=>window.dataLayer.find(x=>x[1]==='generate_lead')[2]);assert.equal(lead.cta_id,'home_colors_contact');assert.equal(lead.submit_cta_id,'contact_submit');}
  else assert.equal(requests[1].attribution,null);
  assert.equal(await page.evaluate(()=>window.dataLayer.filter(x=>x[1]==='generate_lead').length),analytics?1:0);
  assert.deepEqual(errors,[]);
  console.log(`PASS browser: consent=${analytics}, width=${width}, CTA visibility, unique clicks, cross-page CTA attribution, failure/retry, exactly one accepted-lead event; all network requests mocked.`);
  await context.close();
 }
}finally{await browser.close();}
// All contexts and assertions are complete; exit despite Chrome transport keep-alive handles.
process.exit(0);
