// Local browser integration. All APIs and Google scripts are intercepted; no real email/calendar/CRM/Ads writes.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const page=await browser.newPage();
 let posts=0,receipt='',tokens=0;
 await page.route('**/recaptcha/enterprise.js*',route=>route.fulfill({contentType:'application/javascript',body:`window.grecaptcha={enterprise:{ready:fn=>fn(),execute:async()=> 'TEST_TOKEN_' + crypto.randomUUID()}};`}));
 await page.route('**/api/demo*',route=>route.fulfill({json:{ok:true,slots:[]}}));
 await page.route('**/api/consent',route=>route.fulfill({status:503,json:{ok:false}}));
 await page.route('**/api/contact*',async route=>{
  if(route.request().method()==='GET')return route.fulfill({json:{ok:true,requestId:receipt}});
  const body=route.request().postDataJSON();posts++;tokens++;
  assert.ok(body.captchaToken.startsWith('TEST_TOKEN_'));assert.ok(body.requestId);receipt=body.requestId;
  if(posts===1)return route.abort('failed'); // Accepted remotely, response lost.
  return route.fulfill({json:{ok:true,requestId:receipt}});
 });
 await page.goto('http://127.0.0.1:4335/kontakt');
 const form=page.locator('#contact-form');
 for(const [field,value] of Object.entries({firstName:'TEST',lastName:'Contact',email:'test@example.invalid',company:'TEST browser',message:'TEST lost response'}))await form.locator(`[name=${field}]`).fill(value);
 await form.locator('select').selectOption('Chcę zobaczyć demo');
 await page.evaluate(()=>{const form=document.querySelector('#contact-form');form.dispatchEvent(new Event('submit',{cancelable:true}));form.dispatchEvent(new Event('submit',{cancelable:true}));});
 await page.locator('#contact-form-status').filter({hasText:'fetch'}).waitFor();
 assert.equal(posts,1);
 assert.equal(await form.locator('[name=message]').inputValue(),'TEST lost response');
 await page.locator('#contact-submit').click();
 await page.locator('#contact-form-status').filter({hasText:'zapisana'}).waitFor();
 assert.equal(posts,1);assert.equal(tokens,1);
 assert.equal(await form.locator('[name=message]').inputValue(),'');
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('usterka.contact.pending')),null);
 for(const width of [390,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 console.log('PASS: browser double submit, response loss, status recovery, stable ID, preserved fields, cleared successful form, no duplicate POST, mobile/desktop overflow.');
}finally{await browser.close();}
