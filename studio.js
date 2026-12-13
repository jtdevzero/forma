import {inspector,picture} from './inspector.js'
import {bodyMap} from './body.js'
import catalog from './catalog.js'
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')

export const targets=d=>d?.plan?.items.flatMap(x=>Array(x.count).fill(x))||[]
export function nextStep(d){
 const done=d?.sets.slice()||[]
 for(const x of targets(d)){
  const i=done.findIndex(s=>s.move===x.move)
  if(i<0)return x
  done.splice(i,1)
 }
}
export function studio({db,save,render,esc,card,field,form,bind,today,say}){
 const plans=db.plans||[],fav=db.fav||[],list=db.list||[]
 const select=(id,label,i)=>'<label>'+label+'<select id="'+id+'"><option value="">Mind</option>'+[...new Set(catalog.map(x=>x[i]))].sort((a,b)=>a.localeCompare(b,'hu')).map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label>'
 const buttons=(p,i)=>'<details><summary>'+esc(p.name)+' · '+p.items.length+' gyakorlat</summary><ol>'+p.items.map(x=>'<li>'+esc(x.move)+' · '+x.count+' × '+x.reps+' · '+x.kg+' kg</li>').join('')+'</ol><div class="row">'+(db.draft?'<a href="#edzes">Aktív edzés →</a>':'<button class="cta" data-go="'+i+'">Indítás</button>')+'<button data-copy="'+i+'">Másolás</button><button data-delete="'+i+'">Törlés</button></div><label>Tervezett nap<input type="date" data-date="'+i+'" value="'+esc(p.date||'')+'"></label></details>'
 const schedule=plans.map((p,i)=>[p,i]).sort(([a],[b])=>(a.date||'z').localeCompare(b.date||'z'))
 const panel=card('Edzéstervek',schedule.map(([p,i])=>'<small>'+(p.date===today?'Ma':esc(p.date||'Sablon'))+'</small>'+buttons(p,i)).join('')||'<p>Válassz gyakorlatokat az atlaszból. A mentett tervedet később újra elindíthatod.</p>')
 const editor=card('Új terv · '+list.length,list.length?'<form id="plan"><label>Terv neve<input name="title" required maxlength="60" value="'+esc(db.title||'')+'"></label>'+list.map((x,i)=>'<div class="exercise"><div class="row"><strong>'+esc(x.move)+'</strong><div>'+(i?'<button type="button" data-up="'+i+'" aria-label="Előrébb">↑</button>':'')+'<button type="button" data-drop="'+i+'" aria-label="Eltávolítás">×</button></div></div><div class="row">'+field('Sorozat','c'+i,1,30,1,x.count)+field('Ismétlés','r'+i,1,999,1,x.reps)+field('Kg','k'+i,0,2000,.01,x.kg)+'</div></div>').join('')+'<label>Pihenő (másodperc)<input name="rest" required type="number" min="0" max="3600" value="'+(db.rest??60)+'"></label><button type="submit">Terv mentése</button></form>':'<p>A + gombbal adhatsz gyakorlatokat a tervhez.</p>')
 const atlas=card('Gyakorlatatlasz','<details id="body"><summary>Forgatható testtérkép</summary><p>Sematikus ábra. Koppints egy területre az atlasz szűréséhez, vagy válassz izomcsoportot a listából.</p><div class="row mapbuttons"><button id="front">Elöl</button><button id="back">Hátul</button><button id="clearzone">Mind</button></div><p id="region" aria-live="polite"></p><canvas width="420" height="500" aria-label="Izomcsoportok"></canvas><div class="row"><label>Forgatás<input id="turn" type="range" min="0" max="360" value="0"></label><label>Nagyítás<input id="zoom" type="range" min="0.8" max="1.7" step="0.1" value="1"></label></div></details><label>Keresés magyar vagy angol névvel<input id="search" type="search" placeholder="pl. guggolás, squat"></label><div class="filters">'+select('muscle','Izomcsoport',3)+select('gear','Eszköz',4)+select('level','Szint',5)+select('category','Típus',6)+'</div><label><input id="stars" type="checkbox"> Kedvencek</label><p id="count"></p><div id="results"></div><button id="more">További találatok</button><p><a href="https://github.com/yuhonas/free-exercise-db/tree/eeaaab2f1ce627b2f543fc0ca3f4d7b2c13548d9" target="_blank" rel="noopener">Free Exercise DB ↗</a></p>')
 const view='<div class="grid"><div>'+atlas+'</div><div>'+editor+panel+'</div></div>'
 const $=s=>document.querySelector(s)
 function mount(){
  const all=(attr,fn)=>document.querySelectorAll('[data-'+attr+']').forEach(el=>el.onclick=()=>fn(+el.dataset[attr]))
  const update=o=>{if(save(o))render()}
  all('go',i=>{if(!db.draft&&save({draft:{plan:plans[i],start:Date.now(),sets:[]}}))location.hash='edzes'})
  all('delete',i=>{if(confirm('Törlöd a sablont?'))update({plans:plans.filter((_,j)=>i!==j)})})
  all('copy',i=>{if(!list.length||confirm('Lecseréled a készülő tervet?')){const p=plans[i];update({list:p.items,title:p.name,rest:p.rest})}})
  document.querySelectorAll('[data-date]').forEach(el=>el.onchange=()=>update({plans:plans.map((p,i)=>i===+el.dataset.date?{...p,date:el.value}:p)}))
  if(!$('#search'))return
  const filter=['search','muscle','gear','level','category','stars']
  const values=window.atlasFilter||['','','','','',false]
  let limit=12
  function results(){
   window.atlasFilter=values
   const rows=catalog.filter(x=>clean(x.slice(1,4).join(' ')).includes(clean(values[0]))&&values.slice(1,5).every((v,i)=>!v||v===x[i+3])&&(!values[5]||fav.includes(x[0])))
   $('#count').textContent=rows.length+' találat · '+catalog.length+' gyakorlat'
   $('#more').hidden=rows.length<=limit
   $('#results').innerHTML=rows.slice(0,limit).map((x,i)=>'<div class="pick"><div><button class="open-exercise" data-inspect="'+i+'">'+picture(x[0])+'<small>'+esc(x[6])+'</small><strong>'+esc(x[1])+' ↗</strong></button><button class="zone" data-map="'+i+'">'+esc(x[3])+' ↗</button><br><span>'+esc(x.slice(4,6).join(' · '))+'</span>'+(x[7]?'<br><span>Másodlagos · '+esc(x[7])+'</span>':'')+'</div><button aria-label="Kedvenc" aria-pressed="'+fav.includes(x[0])+'" data-star="'+i+'">'+(fav.includes(x[0])?'★':'☆')+'</button><button aria-label="Tervhez adás" data-add="'+i+'">+</button></div>').join('')
   all('inspect',i=>inspector(rows[i],{db,esc,add:()=>$('[data-add="'+i+'"]').click(),map:()=>$('[data-map="'+i+'"]').click()}))
   all('map',i=>{
    const area=rows[i][3]
    $('#body').open=true
    $('#muscle').value=area
    $('#turn').value=['Farizom','Combhajlító','Tricepsz','Vádli','Csuklyásizom','Hátközép','Széles hátizom','Derék'].includes(area)?180:0
    $('#muscle').dispatchEvent(new Event('input'))
    $('#body').scrollIntoView({block:'start'})
    $('#front').focus({preventScroll:true})
   })
   all('star',i=>{const id=rows[i][0];update({fav:fav.includes(id)?fav.filter(x=>x!==id):[...fav,id]})})
   all('add',i=>{if(list.length>=40)return say('Egy tervbe 40 gyakorlat fér.');update({list:[...list,{move:rows[i][1],count:1,reps:1,kg:0}]});say('Hozzáadva · '+rows[i][1])})
  }
  filter.forEach((id,i)=>{const el=$('#'+id),prop=i===5?'checked':'value';el[prop]=values[i];el.oninput=()=>{values[i]=el[prop];limit=12;results()}})
  bodyMap($('canvas'),$('#muscle'))
  for(const [id,value] of [['front',0],['back',180]])bind(id,()=>{$('#turn').value=value;$('#turn').dispatchEvent(new Event('input'))})
  bind('clearzone',()=>{$('#muscle').value='';$('#muscle').dispatchEvent(new Event('input'))})
  bind('more',()=>{limit+=12;results()})
  results()
  const plan=$('#plan')
  if(!plan)return
  const draft=()=>{const v=Object.fromEntries(new FormData(plan));return {title:v.title,rest:+v.rest,list:list.map((x,i)=>({...x,count:+v['c'+i],reps:+v['r'+i],kg:+v['k'+i]}))}}
  plan.oninput=()=>{const d=draft();if([...plan.querySelectorAll('[type=number]')].every(x=>x.validity.valid))if(save(d))Object.assign(db,d)}
  all('up',i=>{const d=draft();if(!plan.checkValidity()&&!plan.elements.title.value)return say('Adj nevet a tervnek.');if(!plan.reportValidity())return;[d.list[i],d.list[i-1]]=[d.list[i-1],d.list[i]];update(d)})
  all('drop',i=>update({list:(db.list||[]).filter((_,j)=>j!==i)}))
  form('plan',()=>{const d=draft();if(!d.title.trim())return say('Adj nevet a tervnek.');update({plans:[...plans,{name:d.title.trim(),items:d.list,rest:d.rest,date:''}],title:'',list:[]});say('Edzésterv mentve.')})
 }
 return {view,panel,mount}
}