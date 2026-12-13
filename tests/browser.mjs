import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try {
 for(const width of [360,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8090/forma/');
  await page.locator('#main .hero').waitFor({timeout:10000});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'screen-'+width+'.png',fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(await page.evaluate(async ()=>(await indexedDB.databases()).map(x=>x.name)),['forma3-bodylab']);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:15000});
  await page.context().setOffline(true);
  await page.reload();
  await page.locator('#main .hero').waitFor({timeout:10000});
  assert.deepEqual(errors,[]);
  console.log('Offline and layout OK',width);
  await page.close();
 }
} finally {await browser.close()}
