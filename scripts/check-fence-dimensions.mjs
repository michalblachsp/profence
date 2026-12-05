import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 for(const width of [390,1440]) {
  const page=await browser.newPage({viewport:{width,height:900}});
  let request;
  await page.route('**/api/inquiry',async route=>{request=route.request().postDataJSON();await route.fulfill({status:202,contentType:'application/json',body:'{"ok":true}'});});
  for(const path of ['kontakt','kalkulator']) {
   await page.goto(`${process.env.INQUIRY_TEST_URL || 'http://127.0.0.1:4324'}/${path}`);
   const reject=page.locator('#pf-consent-reject');if(await reject.isVisible())await reject.click();
   const form=page.locator('form');
   await form.locator('[name=length]').fill('42');
   if(path==='kalkulator')await form.locator('[name=sections]').fill('20; 22');
   await form.locator('[name=lengthMode][value=plot]').check();
   assert.equal(await form.locator('[name=length]').inputValue(),'');
   assert.equal(await form.evaluate(f=>f.checkValidity()),false);
   await form.locator('[name=plotLength]').fill('30.5');await form.locator('[name=plotWidth]').fill('20.2');
   assert.equal(await form.locator('[name=length]').inputValue(),'101.4');
   assert.equal(await form.locator('[name=length]').evaluate(x=>x.readOnly),true);
   if(path==='kalkulator') {
    assert.equal(await form.locator('[name=sections]').inputValue(),'30.5; 20.2; 30.5; 20.2');
    assert.match(await page.locator('#summary-size').innerText(),/101,4 m/);
    assert.equal(await page.locator('[data-range=length]').isVisible(),false);
   }
   await form.locator('[name=plotWidth]').fill('');assert.equal(await form.locator('[name=length]').inputValue(),'');
   await form.locator('[name=plotWidth]').fill('-1');assert.equal(await form.locator('[name=length]').inputValue(),'');
   await form.locator('[name=plotLength]').fill('499');await form.locator('[name=plotWidth]').fill('499');assert.equal(await form.evaluate(f=>f.checkValidity()),false);
   await form.locator('[name=lengthMode][value=direct]').check();assert.equal(await form.locator('[name=length]').inputValue(),'42');
   assert.equal(await form.locator('[name=plotLength]').isDisabled(),true);
   if(path==='kalkulator')assert.equal(await form.locator('[name=sections]').inputValue(),'20; 22');
   await form.locator('[name=lengthMode][value=plot]').check();await form.locator('[name=plotLength]').fill('30');await form.locator('[name=plotWidth]').fill('20');
   await form.locator('[name=email]').fill('browser-test@example.com');await form.locator('button[type=submit]').click();
   await page.waitForFunction(()=>[...document.querySelectorAll('[role=status]')].some(x=>x.textContent.includes('Zapisaliśmy')));
   assert.equal(request.length,'100');assert.equal(request.plotLength,'30');assert.equal(request.plotWidth,'20');assert.equal(request.lengthMode,'plot');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }
  await page.close();console.log(`OK plot/direct modes, validation, summary, submitted perimeter: ${width}px`);
 }
}finally{await browser.close();}
