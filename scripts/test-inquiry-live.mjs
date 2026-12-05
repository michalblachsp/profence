// Real SMTP delivery. Explicit --live, recipient and selected case(s) required.
import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {quoteFor,quoteNumber} from '../functions/lib/quote.js';
const recipient=process.env.INQUIRY_TEST_EMAIL;
if(!process.argv.includes('--live')||!recipient||!process.env.INQUIRY_TEST_CASES)throw Error('Requires --live, INQUIRY_TEST_EMAIL and INQUIRY_TEST_CASES. Sends actual messages.');
const origin='https://profence.pro', dir='output/inquiry-e2e';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 for(const variant of process.env.INQUIRY_TEST_CASES.split(',')){
 assert.ok(['contact','calculator','partial','manual'].includes(variant));
 const width=variant==='contact'||variant==='manual'?1440:390;
 const page=await browser.newPage({viewport:{width,height:950}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const path=variant==='contact'?'kontakt':'kalkulator';
 await page.goto(`${origin}/${path}`);
 if(await page.locator('#pf-consent-reject').isVisible())await page.locator('#pf-consent-reject').click();
 const form=page.locator(variant==='contact'?'#contact-inquiry':'#calculator-form');
 const marker=`TEST E2E PROFENCE ${new Date().toISOString()} ${variant}`;
 await form.locator('[name=email]').fill(recipient);
 await form.locator('[name=length]').fill('20');
 await form.locator('[name=height]').fill(variant==='manual'?'160':'180');
 await form.locator('[name=message]').fill(`${marker}\nTest techniczny formularza i dostarczenia maila. Nie realizować jako zamówienia. Polskie znaki: ąćęłńóśźż.`);
 let sourceFileHash;
 if(variant!=='contact'){
 await form.locator('[name=wickets]').fill('1');
 await form.locator('[name=delivery]').selectOption('dedicated');
 await form.locator('[name=surface]').selectOption('Szczotkowana');
 await form.locator('[name=postal]').fill('54-413');
 if(variant==='partial'){
 await form.locator('[name=lengthMode][value=plot]').check();
 await form.locator('[name=plotLength]').fill('10');await form.locator('[name=plotWidth]').fill('5');
 await form.locator('[name=gate]').check();
 }
 if(variant==='calculator'){
 const buffer=await readFile('output/pdf/wycena-calculator.pdf');sourceFileHash=createHash('sha256').update(buffer).digest('hex');
 await form.locator('#calc-files').setInputFiles({name:'TEST-zalacznik-klienta.pdf',mimeType:'application/pdf',buffer});
 }
 }
 const price=variant==='contact'?null:await page.locator('#summary-price').innerText();
 const wait=page.waitForResponse(r=>r.url()===`${origin}/api/inquiry`&&r.request().method()==='POST');
 await form.locator('button[type=submit]').click();
 const response=await wait,body=await response.json(),submitted=response.request().postDataJSON();
 const id=createHash('sha256').update(submitted.requestId).digest('hex');
 const record={variant,marker,width,recipient,at:new Date().toISOString(),status:response.status(),response:body,requestId:submitted.requestId,id,quoteNumber:quoteNumber(id),displayedPrice:price,expected:variant==='contact'?null:quoteFor({kind:'calculator',email:recipient,fields:submitted,attachments:[]}),sourceFileHash,submitted:{...submitted,attachments:submitted.attachments.map(({filename,contentType})=>({filename,contentType}))},errors};
 await writeFile(`${dir}/${variant}.json`,JSON.stringify(record,null,2));
 assert.equal(response.status(),202);assert.equal(body.ok,true);
 await page.waitForFunction(()=>[...document.querySelectorAll('[role=status]')].some(x=>x.textContent.includes('Zapisaliśmy Twoje zapytanie')));
 assert.equal(await form.locator('button[type=submit]').isDisabled(),true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 await page.screenshot({path:`${dir}/${variant}.png`,fullPage:true});
 console.log(JSON.stringify({variant,status:record.status,id,quoteNumber:record.quoteNumber,displayedPrice:price,expected:record.expected}));
 await page.close();
 }
}finally{await browser.close();}
