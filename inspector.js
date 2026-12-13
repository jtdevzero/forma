import {motions,motion} from './motion.js'
import {id} from './identity.js'
import {bodyMap} from './body.js'

const photos=new Map([['Pushups','push'],['Bodyweight_Squat','squat'],['Dumbbell_Bicep_Curl','curl'],['Pullups','pull']])
export function picture(id){
 const cardio=['Running_Treadmill','Bicycling_Stationary','Rowing_Stationary','Rope_Jumping',null,'Elliptical_Trainer','Farmers_Walk','Battling_Ropes','Sled_Push'].indexOf(id)
 if(cardio>=0)return '<span class="exercise-photo cardio shot'+cardio+'" aria-hidden="true"></span>'
 const group=['Barbell_Squat','Barbell_Deadlift','Plank','Dumbbell_Shoulder_Press','Side_Lateral_Raise','Crunches','Dumbbell_Bench_Press','Seated_Cable_Rows','Leg_Extensions'].indexOf(id)
 if(group>=0)return '<span class="exercise-photo strength shot'+group+'" aria-hidden="true"></span>'
 const pos=photos.get(id)
 return pos?'<span class="exercise-photo '+pos+'" aria-hidden="true"></span>':''
}
export const normalize=s=>s.trim().replace(/\s+/g,' ').toLocaleLowerCase('hu')
export function pastSessions(entries,names){
 const keys=new Set(names.map(id))
 return entries.filter(e=>e.type==='train').map(e=>({
  date:e.date,sets:e.sets.filter(s=>keys.has(id(s.move)))
 })).filter(e=>e.sets.length)
}
export function inspector(x,{db,esc,add,map}){
 const dialog=document.createElement('dialog')
 dialog.className='inspect'
 dialog.setAttribute('aria-labelledby','exercise-title')
 const sessions=pastSessions(db.entries,[x[1],x[2]])
 const best=sessions.reduce((n,e)=>Math.max(n,...e.sets.map(s=>s.weight)),0)
 const history=sessions.length?'<p>'+sessions.length+' edzés · '+best+' kg legnagyobb plusz súly</p>'+sessions.slice(0,5).map(e=>'<div class="record"><time>'+esc(e.date)+'</time><span>'+e.sets.map(s=>s.reps+' × '+s.weight+' kg').join(' · ')+'</span></div>').join(''):'<p>Ezzel a névvel még nincs mentett sorozat.</p>'
 const photo=picture(x[0])
 dialog.innerHTML='<div class="row"><small>'+esc(x[6])+' / '+esc(x[5])+'</small><button autofocus aria-label="Bezárás" id="dismiss">×</button></div>'+
 '<h2 id="exercise-title">'+esc(x[1])+'</h2><p>'+(x[1]===x[2]?'':esc(x[2])+' · ')+esc(x[4])+'</p>'+
 '<div class="figures">'+photo+'<div class="muscles"><canvas aria-label="Elölnézet" width="420" height="500"></canvas><canvas aria-label="Hátulnézet" width="420" height="500"></canvas></div></div>'+
 '<div class="legend"><b>● '+esc(x[3])+'</b>'+(x[7]?'<span>● '+esc(x[7])+'</span>':'')+'</div>'+
 '<p class="caption">Zölddel az elsődleges, kékkel a másodlagos izomcsoportok. Sematikus ábra.'+(photo?' A generált kép illusztráció.':'')+'</p>'+
 '<div class="row"><button id="inspect-map">Testtérkép ↗</button><button class="cta" id="inspect-add">+ Tervhez adás</button></div>'+
 '<h3>Saját előzmények</h3>'+history+
 '<p class="caption">Az atlasz forrása a Free Exercise DB.</p>'
 if(motions.includes(x[0]))dialog.querySelector('h3').insertAdjacentHTML('beforebegin','<details class="motion"><summary>Mozgás lejátszása</summary><canvas id="demo" width="480" height="400" aria-label="Sematikus mozgás"></canvas><button id="play">Lejátszás</button><label>Mozgásfázis<input id="phase" type="range" min="0" max="100" value="0"></label><p class="caption">Egyszerűsített mozgásábra, technikai oktatásra nem alkalmas.</p></details>')
 document.body.append(dialog)
 motion(dialog,x[0])
 dialog.querySelectorAll('.muscles canvas').forEach((el,i)=>bodyMap(el,{value:x[3]},{angle:i*180,secondary:x[7].split(', ')}))
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('#dismiss').onclick=()=>dialog.close()
 dialog.querySelector('#inspect-map').onclick=()=>{dialog.close();map()}
 dialog.querySelector('#inspect-add').onclick=()=>{dialog.close();add()}
 if(!map)dialog.querySelector('#inspect-map').remove()
 if(!add)dialog.querySelector('#inspect-add').remove()
 dialog.showModal()
}