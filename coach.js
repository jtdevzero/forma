import {exercise,id,title} from './identity.js'

export const modes=['Hagyományos','Szuperszett','Dropszett','AMRAP','EMOM']
export const goals=['Izomépítés','Erő','Izom-állóképesség']
const equipment=['Kézisúlyzó','Gumiszalag','Gép','Csiga']
const pool=('Bodyweight_Squat Butt_Lift_Bridge Pushups Dead_Bug Crunches Air_Bike Glute_Kickback Single_Leg_Glute_Bridge Dumbbell_Squat Dumbbell_Lunges Dumbbell_Floor_Press Bent_Over_Two-Dumbbell_Row Side_Lateral_Raise Dumbbell_Bicep_Curl Band_Pull_Apart Shoulder_Press_-_With_Bands Lateral_Raise_-_With_Bands Machine_Bench_Press Leg_Press Leg_Extensions Leverage_High_Row Machine_Shoulder_Military_Press Wide-Grip_Lat_Pulldown Seated_Cable_Rows').split(' ').map(exercise).filter(Boolean)
export function proposals(profile,favs=[]){
 const options=pool.filter(x=>x[4]==='Saját testsúly'||profile.gear.includes(x[4]))
 const rank=x=>(favs.includes(x[0])?100:0)+(x[4]==='Saját testsúly'?0:5)
 options.sort((a,b)=>rank(b)-rank(a))
 const selected=[]
 for(const x of options)if(!selected.some(y=>y[3]===x[3]))selected.push(x)
 return {options,selected:selected.slice(0,profile.size)}
}
export function generate(profile,selected,day){
 const plans=[]
 for(let i=0;i<profile.weeks;i++){
  const d=new Date(profile.date+'T12:00:00');d.setDate(d.getDate()+7*i)
  const light=profile.light===i+1
  const reps=profile.reps+profile.delta*(light?0:i)
  const rounds=light?Math.max(1,Math.floor(profile.sets/2)):profile.sets
  const items=selected.map(x=>({move:x[1],kg:0,reps,count:rounds}))
  plans.push({name:goals[profile.goal]+' · '+(i+1)+'. hét'+(light?' · Könnyített':''),mode:profile.mode,date:day(d),items,rest:profile.rest,limit:profile.limit})
 }
 return plans
}
export function records(entries,esc){
 const by=new Map(),ws=entries.filter(x=>x.type==='train')
 for(const w of ws)for(const s of w.sets){
  const k=id(s.move),r=by.get(k)||{move:title(s.move),weight:0,reps:0}
  r.weight=Math.max(s.weight,r.weight);r.reps=Math.max(s.reps,r.reps);by.set(k,r)
 }
 return '<p>'+ws.length+' befejezett edzés · '+by.size+' gyakorlat</p>'+[1,5,10,25,50,100].map(n=>'<span class="badge '+(ws.length>=n?'achieved':'')+'">'+n+' edzés '+(ws.length>=n?'✓':'')+'</span>').join('')+'<h3>Egyéni rekordok</h3><p>Legtöbb ismétlés és legnagyobb plusz súly külön-külön.</p>'+[...by.values()].map(r=>'<div class="record">'+esc(r.move)+'<b>'+r.reps+' ism. / '+r.weight+' kg</b></div>').join('')
}
export function coach({db,save,card,grid,field,esc,day,today,say}){
 const saved=db.profile||{gear:[],place:'Otthon',goal:0}
 const options=(xs,choice)=>xs.map((x,i)=>'<option value="'+i+'" '+(choice===i?'selected':'')+'>'+x+'</option>').join('')
 const view='<a href="#terv">← Tervező</a>'+grid(card('Programgenerátor','<p>Ismétlésalapú tervek a saját felszerelésedhez. A célok szerkeszthető kiinduló példák. Ellenőrizd a kiválasztott gyakorlatokat mentés előtt.</p><form id="builder">'+
 '<label>Helyszín<select name="place"><option>Otthon</option><option '+(saved.place==='Edzőterem'?'selected':'')+'>Edzőterem</option></select></label><fieldset><legend>Saját testsúly mellett</legend>'+equipment.map(g=>'<label><input type="checkbox" name="gear" value="'+g+'" '+(saved.gear.includes(g)?'checked':'')+'>'+g+'</label>').join('')+'</fieldset>'+
 '<label>Cél<select name="goal">'+options(goals,saved.goal)+'</select></label><label>Módszer<select name="mode">'+options(modes,0)+'</select></label><p id="method"></p><div class="row">'+field('Gyakorlatok','size',2,6,1,4)+field('Sorozatok','sets',1,10,1,2)+'</div><div class="row">'+field('Ismétlés','reps',1,80,1,[10,5,16][saved.goal])+field('Pihenő (mp)','rest',0,600,1,90)+'</div><label>Kezdés · hetente azonos napon<input type="date" name="date" required min="'+today+'" max="9998-12-31" value="'+today+'"></label><div class="row">'+field('Hetek','weeks',1,12,1,4)+field('Heti plusz ism.','delta',0,2,1,0)+'</div>'+field('Könnyített hét (0 = nincs)','light',0,12,1,0)+field('Időkeret (perc) · AMRAP / EMOM','limit',1,90,1,10)+'<button type="submit">Terv összeállítása</button></form>'),
 '<div><article id="suggest"><h2>Edzésterv</h2><p>A kedvencek előnyt kapnak a válogatott gyakorlatok közül. Az eszközeidet a terv mentésekor jegyezzük meg.</p></article>'+card('Mérföldkövek',records(db.entries,esc))+'</div>')
 function mount(){
  const form=document.querySelector('#builder'),e=form.elements,out=document.querySelector('#suggest')
  const description=['A sorozatok után a beállított pihenő indul.','A gyakorlatok párokban váltakoznak. Pihenő a párok végén.','Sorozatonként te állítod a csökkenő plusz súlyt. Nincs automatikus súlyválasztás.','Időkeretes körök. Az ismétlésszám a körönkénti cél.','Minden új percben következő gyakorlat. A percjelző az edzés kezdetétől számol.']
  const update=()=>{document.querySelector('#method').textContent=description[e.mode.value];e.limit.parentElement.hidden=+e.mode.value<3}
  update();e.mode.onchange=update
  e.place.onchange=()=>{for(const box of form.querySelectorAll('[name=gear]'))box.checked=e.place.value==='Edzőterem'}
  e.goal.onchange=()=>{e.reps.value=[10,5,16][e.goal.value];e.sets.value=[3,3,2][e.goal.value]}
  form.oninput=()=>{out.innerHTML='<p>A beállítások módosultak. Állítsd össze újra a tervet.</p>'}
  form.onsubmit=event=>{
   event.preventDefault()
   const fd=new FormData(form),p=Object.fromEntries(fd)
   for(const k of ['goal','mode','size','sets','weeks','reps','delta','light','rest','limit'])p[k]=Number(p[k])
   p.gear=fd.getAll('gear')
   if(p.light>p.weeks)return say('A könnyített hét legyen a programon belül.')
   if(p.mode===1&&p.size%2)return say('Szuperszetthez páros számú gyakorlatot válassz.')
   const {options,selected}=proposals(p,db.fav)
   if(selected.length<p.size)for(const x of options)if(!selected.includes(x)&&selected.length<p.size)selected.push(x)
   if(selected.length<p.size)return say('Válassz kevesebb gyakorlatot vagy több eszközt.')
   const paint=()=>{
    const plans=generate(p,selected,day),busy=new Set((db.plans||[]).map(x=>x.date))
    out.innerHTML='<small>'+modes[p.mode]+'</small><h2>'+goals[p.goal]+'</h2><p>Azonos izomcsoportú cserék elöl, majd más elérhető gyakorlatok.</p>'+selected.map((x,i)=>'<label>'+x[3]+' · '+x[4]+'<select data-change="'+i+'">'+[...options].sort((a,b)=>Number(b[3]===x[3])-Number(a[3]===x[3])).filter(y=>y===x||!selected.includes(y)).map(y=>'<option value="'+esc(y[0])+'" '+(y===x?'selected':'')+'>'+esc(y[1])+' · '+y[3]+'</option>').join('')+'</select></label>').join('')+'<h3>Heti beosztás</h3>'+plans.map(q=>'<p>'+q.date+' · '+(busy.has(q.date)?'Foglalt, kimarad':q.items[0].count+' × '+q.items[0].reps+' ism.'+(q.name.includes('Könnyített')?' · könnyített':''))+'</p>').join('')+'<button class="cta" id="adopt">Szabad napok mentése</button>'
    out.querySelectorAll('[data-change]').forEach(sel=>sel.onchange=()=>{selected[+sel.dataset.change]=exercise(sel.value);paint()})
    out.querySelector('#adopt').onclick=()=>{
     const free=plans.filter(x=>!busy.has(x.date))
     if(!free.length)return say('Minden kiválasztott dátum foglalt.')
     if(save({profile:{place:p.place,gear:p.gear,goal:p.goal},plans:[...(db.plans||[]),...free]})){location.hash='terv';say(free.length+' edzés mentve.')}
    }
   }
   paint();out.scrollIntoView({block:'start'})
  }
 }
 return {view,mount}
}