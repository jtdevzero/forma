import {test} from 'node:test'
import assert from 'node:assert/strict'
import {match,id,duration} from './identity.js'
import {empty,write,read,key,recover,historyKey} from './vault.js'
import {parseBackup} from './backup.js'
import catalog from './catalog.js'
test('Azonosítók',()=>{
 assert.equal(id('pushups'),id(' Fekvőtámasz '))
 assert.equal(id('FEKVŐTÁMASZ'),id('Pushups'))
 assert.equal(new Set(catalog.map(x=>x[0])).size,880)
})
test('Egy sorozat egy célt teljesít',()=>{
 const d={plan:{items:[{move:'Fekvőtámasz',count:2,reps:12}]},sets:[{move:'pushups',reps:1}]}
 assert.equal(match(d).count,0)
 d.sets.push({move:'fekvőtámasz',reps:12})
 assert.equal(match(d).count,1)
 d.sets.push({move:'Pushups',reps:13})
 assert.equal(match(d).next,undefined)
})
test('Időhatár',()=>{assert.equal(duration(0,90000000),1440);assert.equal(duration(0,1),1)})
test('v1 migráció, validáció, visszaállítás',()=>{
 const s=new Map(),storage={getItem:k=>s.get(k),setItem:(k,v)=>s.set(k,v)}
 const v=read('{"entries":[],"draft":null,"goal":3}')
 assert.equal(v.version,2)
 write(storage,v);write(storage,{...v,goal:5})
 assert.throws(()=>write(storage,{...v,goal:123}))
 assert.equal(read(s.get(key)).goal,5)
 assert.equal(read(s.get(historyKey)).goal,3)
 s.set(key,'{')
 assert.throws(()=>write(storage,v))
 assert.equal(recover(storage).goal,3)
 assert.throws(()=>parseBackup('{"version":3,"entries":[],"draft":null,"goal":3}'))
})
import {loadMap} from './anatomy.js'
test('Minden magyar és angol név ugyanarra az azonosítóra mutat',()=>{
 for(const x of catalog){assert.equal(id(x[1]),x[0]);assert.equal(id(x[2]),x[0])}
})
test('Hőtérkép csak az adott napokat összesíti',()=>{
 const {counts,unknown}=loadMap([{type:'train',date:'2026-12-01',sets:[{move:'Pushups'},{move:'egyedi'}]},{type:'train',date:'2026-12-02',sets:[{move:'Pushups'}]}],['2026-12-01'])
 assert.equal(counts.get('Mell'),1);assert.equal(unknown,1)
})
