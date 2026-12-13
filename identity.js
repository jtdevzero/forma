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
export function sequence(d,now=Date.now()){
 const {plan,sets,start}=d
 if(!plan||!plan.mode)return match(d).next
 const {items,mode}=plan
 if(mode>=3){
  const elapsed=Math.max(0,now-start)
  if(elapsed>=plan.limit*60000)return
  return items[(mode===4?Math.floor(elapsed/60000):sets.length)%items.length]
 }
 if(mode===2)return match(d).next
 const done=sets.slice()
 for(let j=0;j<items.length;j+=2){
  const pair=items.slice(j,j+2)
  for(let i=0;i<Math.max(...pair.map(x=>x.count));i++)for(const target of pair){
   if(i>=target.count)continue
   const index=done.findIndex(s=>id(s.move)===id(target.move)&&s.reps>=target.reps)
   if(index<0)return target
   done.splice(index,1)
  }
 }
}
export function delay(d){
 const p=d.plan
 if(!p||p.mode>=2||p.mode===1&&d.sets.length%2===0)return 0
 return p.rest*1000
}