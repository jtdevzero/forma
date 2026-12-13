import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const width of [360,1280]){
  const p=await browser.newPage({viewport:{width,height:900}})
  p.setDefaultTimeout(7500)
  p.on('pageerror',console.error)
  await p.goto('http://localhost:8090/forma/#coach')
  await p.waitForFunction(()=>navigator.serviceWorker.controller)
  await p.context().setOffline(true)
  await p.selectOption('[name=place]','Edzőterem')
  await p.selectOption('[name=mode]','1')
  await p.fill('[name=light]','4')
  await p.click('#builder button')
  await p.waitForSelector('#adopt')
  await p.screenshot({path:'coach'+width+'.png',fullPage:true})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.click('#adopt')
  await p.locator('details:not(#body) summary').first().click()
  await p.locator('[data-go]').first().click()
  await p.click('#set summary')
  await p.fill('[name=rpe]','8')
  await p.fill('[name=rir]','2')
  await p.click('#set [type=submit]')
  await p.reload()
  await p.waitForSelector('li')
  assert.match(await p.innerText('li'),/RPE 8 · RIR 2/)
  console.log('COACH PASS',width)
  await p.close()
 }
}finally{await browser.close()}