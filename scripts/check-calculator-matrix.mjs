import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import { estimateFence, automaticLengthLimit } from '../src/data/fence-pricing.ts';
await mkdir('output/calculator-audit',{recursive:true});
const origin=process.env.CALCULATOR_URL||'http://127.0.0.1:4323';
const money=n=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(n);
let scenarios=0;
for(const engine of [chromium,webkit].filter(e=>!process.env.TEST_ENGINE||e.name()===process.env.TEST_ENGINE)){
 const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chrome'}:{})});
 try{
 for(const width of [1440,390,320].filter(w=>!process.env.TEST_WIDTH||w===Number(process.env.TEST_WIDTH))){
 const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 // Matrix tests must never send actual email, including against production.
 await page.route('**/api/inquiry',route=>route.fulfill({status:202,contentType:'application/json',body:JSON.stringify({ok:true})}));
 await page.goto(origin+'/kalkulator');
 await page.locator('#summary-price').filter({hasText:'netto'}).waitFor();
 if(await page.locator('#pf-consent-reject').isVisible())await page.locator('#pf-consent-reject').click();
 const fill=async(name,value)=>page.locator(`[name="${name}"]`).fill(String(value));
 for(const delivery of ['dedicated','shared'])for(const wickets of [0,1,4,5,30]){
  await page.locator('[name=delivery]').selectOption(delivery);await fill('wickets',wickets);
  const limit=automaticLengthLimit(wickets,delivery);
  assert.equal(await page.locator('[data-range=length]').isDisabled(),!limit);
  for(const length of [.1,1.9,2,2.1,20,25,26,26.1,140,limit||1,(limit||0)+.1,1000]){
   await fill('length',length);
   const expected=estimateFence({length,height:180,wickets,delivery,model:'Pełny'});
   assert.equal(await page.locator('#summary-price').innerText(),expected.status==='estimated'?`${money(expected.net)} netto`:'Wycena indywidualna');
   if(expected.status==='estimated')assert.equal(await page.locator('#summary-modules').innerText(),String(expected.modules));
   scenarios++;
  }
 }
 await fill('wickets',0);await page.locator('[name=delivery]').selectOption('dedicated');await fill('length',20);
 const slider=page.locator('[data-range=length]');
 await slider.focus();await page.keyboard.press('End');
 assert.equal(await page.locator('[name=length]').inputValue(),String(automaticLengthLimit(0,'dedicated')));
 assert.notEqual(await page.locator('#summary-price').innerText(),'Wycena indywidualna');
 await page.keyboard.press('Home');assert.equal(await page.locator('[name=length]').inputValue(),'0.1');
 await fill('length',20);const before=await page.locator('#summary-price').innerText();
 await page.locator('[name=gate]').check();
 assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');
 assert.ok((await page.locator('#summary-partial').innerText()).includes(before));
 await page.locator('[name=gate]').uncheck();assert.equal(await page.locator('#summary-price').innerText(),before);
 for(const height of [20,159,180,161,160,300]){
  await fill('height',height);assert.equal((await page.locator('#summary-price').innerText())==='Wycena indywidualna',height!==180);scenarios++;
 }
 await fill('height',180);
 for(const model of ['Pełny','Z prześwitami','Mieszany','Pionowy','Potrzebuję pomocy w wyborze']){
  await page.locator(`[name=model][value="${model}"]`).locator('..').click();
  assert.equal((await page.locator('#summary-price').innerText())==='Wycena indywidualna',model!=='Pełny');scenarios++;
 }
 await page.locator('[name=model][value="Pełny"]').locator('..').click();
 for(const color of ['Teak','Maple','Coffee','Antique Gray','Silver Gray','Gray','Charcoal','Dark Black']){
  await page.locator(`[name=color][value="${color}"]`).locator('..').click();assert.equal(await page.locator('#summary-color').innerText(),color);assert.equal(await page.locator('#summary-price').innerText(),before);scenarios++;
 }
 for(const surface of ['Ryflowana','Gładka','Słój 3D','Szczotkowana','Słój drewna']){
  await page.locator('[name=surface]').selectOption(surface);assert.equal(await page.locator('#summary-surface').innerText(),surface);scenarios++;
 }
 for(const ground of ['W gruncie','Na fundamencie','Na istniejącym murku','Nie znam szczegółów']){
  await page.locator(`[name=ground][value="${ground}"]`).locator('..').click();assert.equal(await page.locator('#summary-ground').innerText(),ground);scenarios++;
 }
 await fill('length',10);await fill('sections','5; 5');assert.equal(await page.locator('#summary-modules').innerText(),'6');
 await fill('sections','2,5; 7,5');assert.equal(await page.locator('#summary-modules').innerText(),'6');
 for(const sections of ['4;5','10;','abc','-1;11','0;10']){
  await fill('sections',sections);assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');scenarios++;
 }
 await fill('sections','');
 for(const [name,value] of [['length',''],['length','0'],['length','1001'],['height',''],['height','19'],['wickets','1.5'],['wickets','-1'],['wickets','100']]){
  await fill(name,value);assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');assert.match(await page.locator('#summary-delivery').innerText(),/poprawne/);
  await fill('length',20);await fill('height',180);await fill('wickets',0);scenarios++;
 }
 await page.locator('[data-count="-1"]').click();assert.equal(await page.locator('[name=wickets]').inputValue(),'0');
 await page.locator('[data-count="1"]').click();assert.equal(await page.locator('[name=wickets]').inputValue(),'1');assert.notEqual(await page.locator('#summary-price').innerText(),before);
 await fill('wickets',99);await page.locator('[data-count="1"]').click();assert.equal(await page.locator('[name=wickets]').inputValue(),'99');
 await page.goto(origin+'/kalkulator?height=160&length=200&gate=1&wickets=2&delivery=shared&model=Pionowy&color=Teak&surface=Gładka');
 await page.locator('#summary-price').filter({hasText:'Wycena indywidualna'}).waitFor();
 assert.equal(await page.locator('#summary-model').innerText(),'Pionowy');assert.equal(await page.locator('#summary-gate').innerText(),'Tak');
 await page.goto(origin+'/kalkulator?height=bad&length=-1&wickets=100&model=invalid&delivery=invalid');
 await page.locator('#summary-price').filter({hasText:'netto'}).waitFor();
 assert.equal(await page.locator('[name=height]').inputValue(),'180');assert.equal(await page.locator('[name=length]').inputValue(),'25');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
 // Native validation blocks submission; valid forms emit success after a mocked 202.
 await page.evaluate(()=>{window.inquiries=0;document.addEventListener('profence:inquiry-submitted',()=>window.inquiries++);});
 const submit=page.locator('button[type=submit]');
 await submit.click();assert.equal(await page.evaluate(()=>window.inquiries),0);
 await fill('email','invalid');await submit.click();assert.equal(await page.evaluate(()=>window.inquiries),0);
 await fill('email','calculator-test@example.com');await fill('postal','123');await submit.click();assert.equal(await page.evaluate(()=>window.inquiries),0);
 await fill('postal','00-001');
 await page.locator('#calc-files').setInputFiles({name:'test-plan.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test fixture')});
 assert.equal(await page.locator('#calc-file-list').innerText(),'test-plan.pdf');
 await submit.click();await page.waitForFunction(()=>window.inquiries===1);
 assert.equal(await page.evaluate(()=>window.inquiries),1);
 assert.match(await page.locator('#calc-status').innerText(),/Zapisaliśmy Twoje zapytanie/);
 await page.locator('#summary-price').scrollIntoViewIfNeeded();
 await page.screenshot({path:`output/calculator-audit/${engine.name()}-${width}.png`,fullPage:true});
 assert.deepEqual(errors,[]);
 console.log(`PASS ${engine.name()} ${width}px`);await page.close();
 }
 }finally{await browser.close();}
}
console.log(`PASS ${scenarios} browser matrix cases plus slider keyboard, gate, counters, query params and responsive checks`);
