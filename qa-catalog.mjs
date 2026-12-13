import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:360,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://localhost:8090/forma/#terv')
 const result=await p.evaluate(async()=>{
  const {default:catalog}=await import('./catalog.js')
  const {inspector,picture}=await import('./inspector.js')
  const {motions}=await import('./motion.js')
  let animationCount=0,photos=0
  for(const name of ['atlas','strength','cardio']){
   const img=new Image()
   img.src=name+'.webp';await img.decode()
  }
  for(const x of catalog){
   const image=picture(x[0])
   if(image)photos++
   inspector(x,{db:{entries:[]},esc:s=>String(s).replaceAll('<','&lt;')})
   const d=document.querySelector('dialog[open]')
   if(d.scrollWidth>d.clientWidth||d.querySelector('h2').textContent!==x[1])throw Error(x[0])
   if(motions.includes(x[0])){
    const slider=d.querySelector('#phase')
    const canvas=d.querySelector('#demo')
    const initial=canvas.toDataURL()
    slider.value=100;slider.dispatchEvent(new Event('input'))
    if(initial===canvas.toDataURL())throw Error('static '+x[0])
    animationCount++
   }
   d.close();d.remove()
   if((animationCount+photos)%10===0)await new Promise(r=>setTimeout(r,0))
  }
  return [catalog.length,photos,animationCount]
 })
 console.log('CATALOG',result)
 assert.deepEqual(result,[880,21,18])
 assert.deepEqual(errors,[])
}finally{await b.close()}