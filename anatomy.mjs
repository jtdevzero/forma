import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1280,height:940}})
p.on('pageerror',e=>console.error(e));p.on('console',m=>console.log(m.text().slice(0,240)))
await p.goto('http://localhost:8090/forma/#izom')
await p.waitForFunction(()=>navigator.serviceWorker.controller)
for(const offline of [false,true]){
 if(offline){await p.setViewportSize({width:360,height:850});await p.context().setOffline(true);await p.reload()}
 await p.click('#model')
 await p.waitForSelector('#camera:not([hidden])',{timeout:45000})
 console.log(await p.innerText('#part'))
 await p.click('[data-group="Mell"]')
 assert.equal(await p.isVisible('#model'),false)
 await p.evaluate(()=>scrollTo(0,0))
 await p.screenshot({path:'model-'+offline+'.png'})
 await p.click('#rear')
 assert.ok(await p.isVisible('.viewer canvas'))
}
}finally{await b.close()}