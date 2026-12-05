import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const origin=process.env.CALCULATOR_URL||'http://127.0.0.1:4324';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/kalkulator');
 if(await page.locator('#pf-consent-reject').isVisible())await page.locator('#pf-consent-reject').click();
 await page.locator('[name=length]').fill('20');await page.locator('[name=wickets]').fill('0');
 assert.match(await page.locator('#summary-price').innerText(),/12\s809,41/);
 assert.match(await page.locator('#summary-per-meter').innerText(),/640,47/);
 await page.locator('[name=delivery]').selectOption('shared');
 assert.match(await page.locator('#summary-price').innerText(),/8\s?569,37/);
 assert.match(await page.locator('#summary-per-meter').innerText(),/428,47/);
 await page.locator('[name=height]').fill('180');
 assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');
 assert.equal(await page.locator('#summary-fence-price').innerText(),'—');
 await page.locator('[name=height]').fill('160');
 await page.locator('[name=length]').fill('10');await page.locator('[name=sections]').fill('5; 5');
 assert.equal(await page.locator('#summary-modules').innerText(),'6');
 await page.locator('[name=sections]').fill('4; 5');
 assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');
 await page.locator('[name=sections]').fill('');await page.locator('[name=length]').fill('140');
 await page.locator('[name=wickets]').fill('4');await page.locator('[name=delivery]').selectOption('dedicated');
 assert.match(await page.locator('#summary-price').innerText(),/64\s114,19/);
 assert.match(await page.locator('#summary-gross').innerText(),/78\s860,45/);
 await page.locator('[name=gate]').check();
 assert.match(await page.locator('#summary-price-scope').innerText(),/Brama do osobnej wyceny/);
 await page.locator('[name=model][value=Mieszany]').check({force:true});
 assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');
 await page.locator('[name=model][value=Pełny]').check({force:true});
 await page.locator('[name=length]').fill('200');
 assert.equal(await page.locator('#summary-price').innerText(),'Wycena indywidualna');
 await page.locator('[name=length]').fill('20');await page.locator('[name=wickets]').fill('0');await page.locator('[name=delivery]').selectOption('shared');
 await page.locator('[name=gate]').uncheck();
 await mkdir('output/calculator-release-2026-12-05',{recursive:true});
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:1000});await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
  await page.locator('#summary-price').scrollIntoViewIfNeeded();
  await page.screenshot({path:`output/calculator-release-2026-12-05/calculator-${width}.png`});
 }
 assert.deepEqual(errors,[]);
 console.log('PASS '+origin+': dedicated/shared prices, full reference, unsupported variants, sections, large order, desktop/mobile, no JS errors.');
}finally{await browser.close()}
