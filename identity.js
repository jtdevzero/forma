import catalog from './catalog.js'
const clean=s=>s.trim().replace(/\s+/g,' ').toLocaleLowerCase('hu')
const lookup=new Map()
for(const x of catalog)for(const label of x.slice(0,3))lookup.set(clean(label),x)
export const exercise=s=>lookup.get(clean(s))
export const id=s=>exercise(s)?.[0]??'custom:'+clean(s)
export const title=s=>exercise(s)?.[1]??s
export function match(draft){
 const done=draft?.sets.slice()||[]
 const required=draft?.plan?.items.flatMap(x=>Array(x.count).fill(x))||[]
 const missing=[]
 for(const x of [...required].sort((a,b)=>b.reps-a.reps)){
  const i=done.findIndex(s=>id(s.move)===id(x.move)&&s.reps>=x.reps)
  if(i<0)missing.push(x)
  else done.splice(i,1)
 }
 return {next:required.find(x=>missing.includes(x)),count:required.length-missing.length}
}
export const duration=(start,now=Date.now())=>Math.max(1,Math.min(1440,Math.ceil((now-start)/60000)))