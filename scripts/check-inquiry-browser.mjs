import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,channel:'chrome'});
try {
 for(const width of [390,1440]) {
  const page=await browser.newPage({viewport:{width,height:900}});
  const requests=[];let fail=true;
  await page.route('**/api/inquiry',async route=>{
   requests.push(route.request().postDataJSON());
   await route.fulfill({status:fail?503:202,contentType:'application/json',body:JSON.stringify(fail?{ok:false,error:'Test chwilowej awarii'}:{ok:true})});
  });
  for(const [path,id] of [['kontakt','contact-inquiry'],['kalkulator','calculator-form']]) {
   await page.goto(`${process.env.INQUIRY_TEST_URL || 'http://127.0.0.1:4324'}/${path}`);
   const reject=page.locator('#pf-consent-reject');if(await reject.isVisible())await reject.click();
   const form=page.locator(`#${id}`);await form.locator('[name=email]').fill('browser-test@example.com');
   if(path==='kalkulator')await form.locator('#calc-files').setInputFiles({name:'szkic.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.7\ntest')});
   await form.locator('[name=length]').fill('25');
   const button=form.locator('button[type=submit]');fail=true;await button.click();
   await page.waitForFunction(()=>[...document.querySelectorAll('[role=status]')].some(x=>x.textContent.includes('Test chwilowej awarii')));
   const first=requests.at(-1);fail=false;await button.click();
   await page.waitForFunction(()=>[...document.querySelectorAll('[role=status]')].some(x=>x.textContent.includes('Zapisaliśmy Twoje zapytanie')));
   assert.equal(requests.at(-1).requestId,first.requestId);assert.equal(await button.isDisabled(),true);
   assert.equal(requests.at(-1).kind,path==='kontakt'?'contact':'calculator');
   if(path==='kalkulator')assert.equal(requests.at(-1).attachments.length,1);
   await form.locator('[name=message]').fill('Nowe zapytanie');await button.click();
   await page.waitForFunction(()=>[...document.querySelectorAll('button[type=submit]')].some(x=>x.textContent==='Zapytanie wysłane'));
   assert.notEqual(requests.at(-1).requestId,first.requestId);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }
  await page.close();console.log(`OK forms: ${width}px, error/retry/success, idempotency, attachment, new submission`);
 }
} finally {await browser.close();}
