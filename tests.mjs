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

import {proposals,generate} from './coach.js'
import {sequence,delay} from './identity.js'
test('Otthoni terv, progresszió, könnyített hét és módszerek',()=>{
 const p={size:4,gear:[],goal:1,reps:5,delta:1,date:'2027-01-01',weeks:3,sets:3,mode:1,rest:90,limit:10,light:3}
 const {selected}=proposals(p)
 assert.equal(selected.length,4)
 assert.ok(selected.every(x=>x[4]==='Saját testsúly'))
 const plans=generate(p,selected,d=>d.toISOString().slice(0,10))
 assert.equal(plans[1].items[0].reps,6)
 assert.equal(plans[2].items[0].count,1)
 const d={plan:plans[0],start:0,sets:[]}
 assert.equal(delay(d),0)
 d.sets.push({move:selected[0][1],reps:5})
 assert.equal(sequence(d).move,selected[1][1])
 assert.equal(delay(d),90000)
 d.plan.mode=2
 assert.equal(delay(d),0)
 d.plan.mode=4
 assert.equal(sequence(d,60000).move,selected[1][1])
 assert.equal(sequence(d,600000),undefined)
 d.plan.mode=3
 assert.equal(sequence(d,0).move,selected[1][1])
})
import {cycle} from './coach.js'
test('Atlasz, foglalt nap, rotáció és terhelés',()=>{
 const p={gear:[],size:2,date:'2027-01-04',weeks:2,days:[0,2,4],sets:1,reps:5,delta:0,goal:0,auto:true}
 const groups=['Tolás','Húzás','Láb'].map(part=>({part,...proposals({...p,gear:['Rúd','Gép','Csiga','Kézisúlyzó']},[],part)}))
 const move=groups[0].selected[0][1]
 const plans=cycle(p,groups,d=>d.toISOString().slice(0,10),[{sets:[{move,reps:6,weight:12}]}],new Set(['2027-01-06']))
 assert.equal(plans.length,6)
 assert.equal(plans[0].items[0].kg,12)
 assert.equal(plans[0].items[0].reps,6)
 assert.match(plans[2].name,/Húzás/)
 assert.match(plans[3].name,/Láb/)
 assert.ok(proposals(p).options.length>24)
})

import {totals} from './hub.js'
test('Külső terhelés',()=>assert.deepEqual(totals([{minutes:22,sets:[{weight:5,reps:8},{weight:0,reps:12}]}]),{minutes:22,sessions:1,volume:40,sets:2}))

import {seal,open} from './photos.js'
test('Fotófájl visszaállítása és téves jelszó elutasítása',async()=>{
 const data=new Uint8Array([5,2,7])
 const file=await (await seal(data,'test-photo-password')).arrayBuffer()
 assert.deepEqual(new Uint8Array(await open(file,'test-photo-password')),data)
 await assert.rejects(open(file,'test-wrong-password'))
})
