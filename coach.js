import {exercise,id,title} from './identity.js'

export const modes=['Hagyományos','Szuperszett','Dropszett','AMRAP','EMOM']
export const goals=['Izomépítés','Erő','Izom-állóképesség']
import catalog from './catalog.js'
const equipment=[...new Set(catalog.map(x=>x[4]))].filter(x=>x!=='Saját testsúly')
const parts={Tolás:['Mell','Váll','Tricepsz'],Húzás:['Széles hátizom','Hátközép','Bicepsz','Alkar','Csuklyásizom'],Láb:['Combfeszítő','Combhajlító','Farizom','Vádli','Combtávolító','Combközelítő']}
const splits=[['Teljes test'],['Tolás','Húzás','Láb'],['Felsőtest','Alsótest']]
parts.Felsőtest=parts.Tolás.concat(parts.Húzás)
parts.Alsótest=parts.Láb.concat('Has','Derék')
export function proposals(profile,favs=[],part){
 const options=catalog.filter(x=>(x[4]==='Saját testsúly'||profile.gear.includes(x[4]))&&(!parts[part]||parts[part].includes(x[3]))&&(!profile.level||['Kezdő','Középhaladó','Haladó'].indexOf(x[5])<+profile.level)&&(!profile.kind||x[6]===profile.kind))
 const rank=x=>(favs.includes(x[0])?100:0)+(x[4]==='Saját testsúly'?0:5)+(x[6]==='Erősítés'?20:0)+(x[5]==='Kezdő'?10:0)
 options.sort((a,b)=>rank(b)-rank(a))
 const selected=[]
 for(const x of options)if(!selected.some(y=>y[3]===x[3]))selected.push(x)
 return {options,selected:selected.concat(options.filter(x=>!selected.includes(x))).slice(0,profile.size)}
}
export function cycle(p,groups,day,entries,busy){
 const plans=[]
 let n=0
 for(let i=0;i<7*p.weeks;i++){
  const d=new Date(p.date+'T12:00:00');d.setDate(d.getDate()+i)
  if(p.days.length?!p.days.includes((d.getDay()+6)%7):i%7)continue
  const g=groups[n%groups.length],date=day(d),week=Math.floor(i/7)
  const plan=generate(p,g.selected,day)[week]
  plan.date=date;plan.name=g.part+' · '+plan.name
  for(const item of plan.items){
   const last=entries.find(x=>x.sets?.some(s=>id(s.move)===id(item.move)))
   const sets=last?.sets.filter(s=>id(s.move)===id(item.move))
   if(sets?.length){
    item.kg=sets.at(-1).weight
    if(p.auto && p.light!==week+1 && sets.length>=p.sets && sets.slice(-p.sets).every(s=>s.reps>=p.reps && s.weight>=item.kg))item.reps++
   }
  }
  plans.push(plan)
  if(!busy.has(date))n++
 }
 return plans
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
 '<label>Cél<select name="goal">'+options(goals,saved.goal)+'</select></label><label>Módszer<select name="mode">'+options(modes,0)+'</select></label><p id="method"></p><div class="row">'+field('Gyakorlatok','size',2,6,1,4)+field('Sorozatok','sets',1,10,1,2)+'</div><div class="row">'+field('Ismétlés','reps',1,80,1,[10,5,16][saved.goal])+field('Pihenő (mp)','rest',0,600,1,90)+'</div><label>Kezdés<input type="date" name="date" required min="'+today+'" max="9998-12-31" value="'+today+'"></label><label>Felosztás<select name="split"><option value="0">Teljes test</option><option value="1">Push / Pull / Legs</option><option value="2">Felsőtest / Alsótest</option></select></label><label>Legmagasabb szint<select name="level"><option value="1">Kezdő</option><option value="2">Középhaladó</option><option value="3">Haladó</option></select></label><label>Kategória<select name="kind">'+[...new Set(catalog.map(x=>x[6]))].map(k=>'<option>'+k+'</option>').join('')+'<option value="">Minden kategória</option></select></label><fieldset class="weekpick"><legend>Edzésnapok · üresen a kezdőnap ismétlődik</legend>'+['H','K','Sze','Cs','P','Szo','V'].map((d,i)=>'<label><input type="checkbox" name="days" value="'+i+'">'+d+'</label>').join('')+'</fieldset><label><input type="checkbox" name="auto">+1 ismétlés, ha legutóbb minden előírt sorozat sikerült az utolsó súllyal vagy nagyobbal</label><div class="row">'+field('Hetek','weeks',1,12,1,4)+field('Heti plusz ism.','delta',0,2,1,0)+'</div>'+field('Könnyített hét (0 = nincs)','light',0,12,1,0)+field('Időkeret (perc) · AMRAP / EMOM','limit',1,90,1,10)+'<button type="submit">Terv összeállítása</button></form>'),
 '<div><article id="suggest"><h2>Edzésterv</h2><p>A kedvencek előnyt kapnak a válogatott gyakorlatok közül. Az eszközeidet a terv mentésekor jegyezzük meg.</p></article>'+card('Mérföldkövek',records(db.entries,esc))+'</div>')
 function mount(){
  const form=document.querySelector('#builder'),e=form.elements,out=document.querySelector('#suggest')
  const description=['A sorozatok után a beállított pihenő indul.','A gyakorlatok párokban váltakoznak. Pihenő a párok végén.','Sorozatonként te állítod a csökkenő plusz súlyt. Nincs automatikus súlyválasztás.','Időkeretes körök. Az ismétlésszám a körönkénti cél.','Minden új percben következő gyakorlat. A percjelző az edzés kezdetétől számol.']
  const update=()=>{document.querySelector('#method').textContent=description[e.mode.value];e.limit.parentElement.hidden=+e.mode.value<3}
  update();e.mode.onchange=update
  e.place.onchange=()=>{for(const box of form.querySelectorAll('[name=gear]'))box.checked=e.place.value==='Edzőterem'&&!['Nincs megadva','Egyéb'].includes(box.value)}
  e.goal.onchange=()=>{e.reps.value=[10,5,16][e.goal.value];e.sets.value=[3,3,2][e.goal.value]}
  form.oninput=()=>{out.innerHTML='<p>A beállítások módosultak. Állítsd össze újra a tervet.</p>'}
  form.onsubmit=event=>{
   event.preventDefault()
   const fd=new FormData(form),p=Object.fromEntries(fd)
   for(const k of ['goal','mode','size','sets','weeks','reps','delta','light','rest','limit'])p[k]=Number(p[k])
   p.gear=fd.getAll('gear')
   if(p.light>p.weeks)return say('A könnyített hét legyen a programon belül.')
   if(p.mode===1&&p.size%2)return say('Szuperszetthez páros számú gyakorlatot válassz.')
   p.days=fd.getAll('days').map(Number)
   const groups=splits[p.split].map(part=>({part,...proposals(p,db.fav,part)}))
   for(const g of groups)if(g.selected.length<p.size)return say(g.part+' · csak '+g.selected.length+' találat. Bővítsd a szűrést vagy csökkentsd a darabszámot.')
   const paint=()=>{
    const busy=new Set(db.plans.map(x=>x.date)),plans=cycle(p,groups,day,db.entries,busy)
    out.innerHTML='<small>'+modes[p.mode]+'</small><h2>'+goals[p.goal]+'</h2>'+groups.map(({part,selected,options},j)=>'<h3>'+part+' · '+options.length+' találat</h3>'+selected.map((x,i)=>'<label>'+x[3]+' · '+x[4]+'<select data-part="'+j+'" data-change="'+i+'">'+[...options].sort((a,b)=>Number(b[3]===x[3])-Number(a[3]===x[3])).filter(y=>y===x||!selected.includes(y)).map(y=>'<option value="'+esc(y[0])+'" '+(y===x?'selected':'')+'>'+esc(y[1])+' · '+y[3]+'</option>').join('')+'</select></label>').join('')).join('')+'<h3>Beosztás</h3>'+plans.map(q=>'<p>'+q.date+' · '+(busy.has(q.date)?'Foglalt, kimarad':q.name+'<br>'+q.items.map(t=>esc(t.move)+' · '+t.count+' × '+t.reps+' / '+t.kg+' kg').join('<br>'))+'</p>').join('')+'<button class="cta" id="adopt">Szabad napok mentése</button>'
    out.querySelectorAll('[data-change]').forEach(sel=>sel.onchange=()=>{groups[sel.dataset.part].selected[+sel.dataset.change]=exercise(sel.value);paint()})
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