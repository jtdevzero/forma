import {id} from './identity.js'
function requireValue(ok){if(!ok)throw Error('Érvénytelen FORMA-mentés')}
function num(x,min,max,int=true){requireValue(Number.isFinite(x)&&x>=min&&x<=max&&(!int||Number.isInteger(x)));return x}
function str(x,max=70){requireValue(typeof x==='string'&&x.length<=max);return x}
function date(x){requireValue(/^\d{4}-\d{2}-\d{2}$/.test(str(x))&&new Date(x).toISOString().slice(0,10)===x);return x}
function arr(x,fn,max=50000){requireValue(Array.isArray(x)&&x.length<=max);return x.map(fn)}
function identity(x){const value=id(str(x.move));requireValue(x.move.trim()&&(!x.exerciseId||x.exerciseId===value));return value}
const set=x=>({exerciseId:identity(x),move:str(x.move),reps:num(x.reps,1,999),weight:num(x.weight,0,2000,false),rpe:x.rpe==null?null:num(x.rpe,1,10,false),rir:x.rir==null?null:num(x.rir,0,20)})
const steps=x=>arr(x,a=>({exerciseId:identity(a),move:str(a.move),reps:num(a.reps,1,999),kg:num(a.kg,0,2000,false),count:num(a.count,1,30)}),40)
function plan(x){requireValue(x.items.length>0);return {mode:num(x.mode??0,0,4),limit:num(x.limit??10,1,90),name:str(x.name,60),items:steps(x.items),date:x.date?date(x.date):'',rest:num(x.rest,0,3600)}}
function entry(x){
 const base={date:date(x.date),type:x.type}
 if(x.type==='train')return {...base,minutes:num(x.minutes,1,1440),sets:arr(x.sets,set)}
 if(x.type==='mobility')return {...base,move:str(x.move),seconds:num(x.seconds,1,3600)}
 if(x.type==='mass')return {...base,kg:num(x.kg,1,1000,false)}
 requireValue(x.type==='rest')
 return {...base,sleep:num(x.sleep,0,24,false),energy:num(x.energy,1,5)}
}
export function parseBackup(text){
 const x=JSON.parse(text),d=x.draft
 requireValue([1,2].includes(x.version)&&Object.hasOwn(x,'draft')&&Object.hasOwn(x,'goal'))
 const m=x.mobility
 const mobility=m==null?null:{move:str(m.move),total:num(m.total,1000,3600000),left:num(m.left,0,m.total),end:num(m.end,0,Date.now()+86400000)}
 const measures=arr(x.measures??[],v=>({date:date(v.date),fat:v.fat===null?null:num(v.fat,0,100,false),waist:v.waist===null?null:num(v.waist,1,500,false)}))
 requireValue(measures.every(v=>v.fat!==null||v.waist!==null))
 const profile=x.profile==null?null:{goal:num(x.profile.goal,0,2),place:str(x.profile.place,20),gear:arr(x.profile.gear,s=>str(s,40),20)}
 return {version:2,profile,measures,mobility,entries:arr(x.entries,entry),goal:x.goal===null?null:num(x.goal,1,99),plans:arr(x.plans??[],plan,1000),list:steps(x.list??[]),fav:arr(x.fav??[],s=>str(s,160),2000),title:str(x.title??'',60),rest:num(x.rest??60,0,3600),draft:d===null?null:{start:num(d.start,0,Date.now()+86400000),until:num(d.until??0,0,Date.now()+86400000),sets:arr(d.sets,set),plan:d.plan?plan(d.plan):null}}
}
export function csv(entries){
 const cell=x=>{let s=String(x);if(/^[\s\x00-\x1f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 return '\ufeff'+[['Dátum','Típus','Edzés (perc)','Gyakorlat','Ismétlés','Plusz súly (kg)','Alvás','Energia','Testtömeg (kg)','Mobilitás (mp)','RPE','RIR'],...entries.flatMap(x=>(x.sets||[{}]).map((s,i)=>[x.date,x.type,i?'':x.minutes??'',s.move??x.move??'',s.reps??'',s.weight??'',x.sleep??'',x.energy??'',x.kg??'',x.seconds??'',s.rpe??'',s.rir??'']))].map(row=>row.map(cell).join(';')).join('\r\n')
}