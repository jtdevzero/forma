import catalog from './catalog.js'

export function schedule({start,weeks,days,templates,plans,day}){
 const used=new Set(plans.map(p=>p.date))
 const rows=[]
 let index=0
 for(let i=0;i<weeks*7;i++){
  const d=new Date(start+'T12:00:00')
  d.setDate(d.getDate()+i)
  if(!days.includes((d.getDay()+6)%7))continue
  const date=day(d),busy=used.has(date)
  rows.push({date,busy,plan:templates[index%templates.length]})
  if(!busy)index++
 }
 return rows
}

export function program({db,today,day,esc,card,field,grid,save,say,render}){
 const plans=db.plans||[], starred=new Set(db.fav||[])
 const choices=catalog.filter(x=>starred.has(x[0]))
 const presets=plans.map((p,i)=>'<label><input type="checkbox" name="template" value="'+i+'">'+esc(p.name)+' · '+(p.date||'Sablon')+'</label>').join('')
 const names=['H','K','Sze','Cs','P','Szo','V']
 const builder=card('Heti program',plans.length?
 '<p>A kijelölt terveket felváltva osztjuk be. A foglalt napok kimaradnak.</p><form id="schedule"><fieldset><legend>Edzéstervek</legend>'+presets+'</fieldset><label>Kezdés<input required type="date" name="start" min="'+today+'" max="9998-12-31" value="'+today+'"></label>'+field('Hetek száma','weeks',1,12,1,4)+'<fieldset class="weekpick"><legend>Edzésnapok</legend>'+names.map((n,i)=>'<label><input name="weekday" type="checkbox" value="'+i+'">'+n+'</label>').join('')+'</fieldset><button type="submit">Beosztás előnézete</button></form><div id="preview"></div>':
 '<p>Az első programhoz készíts egy sablont a kedvenceidből vagy az atlaszban.</p><a class="cta" href="#terv">Atlasz megnyitása</a>')
 const routine=card('Terv a kedvenceidből',choices.length?
 '<p>Azonos sorozat- és ismétlésszámmal készülő sablon. A terhelést edzés közben adhatod meg.</p><form id="routine"><label>Név<input required maxlength="60" name="title"></label><label>Eszköz<select name="gear"><option value="">Mind</option>'+[...new Set(choices.map(x=>x[4]))].map(g=>'<option>'+esc(g)+'</option>').join('')+'</select></label><fieldset><legend>Gyakorlatok</legend>'+choices.map((x,i)=>'<label><input name="exercise" type="checkbox" value="'+i+'">'+esc(x[1])+' · '+esc(x[4])+'</label>').join('')+'</fieldset><div class="row">'+field('Sorozat','count',1,30)+field('Ismétlés','reps',1,999)+'</div>'+field('Pihenő (mp)','rest',0,3600)+'<button type="submit">Sablon létrehozása</button></form>':
 '<p>Jelöld csillaggal a gyakorlataidat, majd itt közös sorozatszámmal készíthetsz belőlük tervet.</p><a href="#terv" class="tag">Gyakorlatatlasz ↗</a>')
 const view='<a href="#terv">← Tervező</a>'+grid(builder,routine)
 function mount(){
  const s=document.querySelector('#schedule'),r=document.querySelector('#routine')
  if(r){
   r.elements.gear.onchange=()=>{
    for(const box of r.querySelectorAll('[name=exercise]')){
     const g=r.elements.gear.value
     box.disabled=box.parentElement.hidden=!!g&&choices[box.value][4]!==g
    }
   }
   r.onsubmit=e=>{
    e.preventDefault()
    const f=new FormData(r),name=f.get('title').trim()
    const items=f.getAll('exercise').map(i=>({move:choices[i][1],count:+f.get('count'),reps:+f.get('reps'),kg:0}))
    if(!name||!items.length||items.length>40)return say('Adj nevet és jelölj ki 1–40 gyakorlatot.')
    if(plans.length>=1000)return say('Megtelt a tervtár.')
    if(save({plans:[...plans,{name,items,rest:+f.get('rest'),date:''}]})){render();say('Sablon mentve.')}
   }
  }
  if(!s)return
  const out=document.querySelector('#preview')
  s.oninput=()=>out.replaceChildren()
  s.onsubmit=e=>{
   e.preventDefault()
   const f=new FormData(s),days=f.getAll('weekday').map(Number),templates=f.getAll('template').map(i=>plans[i])
   if(!days.length||!templates.length)return say('Válassz tervet és edzésnapot is.')
   const rows=schedule({start:f.get('start'),weeks:+f.get('weeks'),days,templates,plans,day})
   const additions=rows.filter(x=>!x.busy).map(x=>({...x.plan,date:x.date}))
   out.innerHTML='<h3>'+additions.length+' új edzés</h3>'+rows.map(x=>'<p>'+x.date+' · '+(x.busy?'Foglalt, kimarad':esc(x.plan.name))+'</p>').join('')+(additions.length?'<button class="cta" id="commit">Beosztás mentése</button>':'')
   const commit=document.querySelector('#commit')
   if(commit)commit.onclick=()=>{
    if(plans.length+additions.length>1000)return say('Nincs elég hely a tervtárban.')
    if(save({plans:[...plans,...additions]}))location.hash='terv'
   }
  }
 }
 return {view,mount}
}

const stretches=catalog.filter(x=>x[6]==='Nyújtás')
export function mobility({db,save,esc,card,field,render,say,day}){
 const m=db.mobility
 const view=card('Mobilitás',m?
 '<div class="timer"><span class="tag">'+esc(m.move)+'</span><output id="remaining"></output><div class="row"><button id="pause"></button><button id="complete" class="cta">Naplózás</button><button id="discard">Elvetés</button></div></div>':
 '<form id="mobility"><label>Terület<select id="zone">'+[...new Set(stretches.map(x=>x[3]))].sort().map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label><label>Gyakorlat<select name="move"></select></label>'+field('Saját időkeret (másodperc)','seconds',1,3600)+'<button type="submit">Időzítő indítása</button></form>')
 function mount(){
  const $=id=>document.getElementById(id)
  const form=$('mobility')
  const change=v=>{if(save({mobility:v}))render()}
  if(form){
   const filter=()=>{form.elements.move.innerHTML=stretches.filter(x=>x[3]===$('zone').value).map(x=>'<option>'+esc(x[1])+'</option>').join('')}
   $('zone').onchange=filter;filter()
   form.onsubmit=e=>{e.preventDefault();const total=+form.elements.seconds.value*1000;change({move:form.elements.move.value,total,left:total,end:Date.now()+total})}
  }
  if(!$('remaining'))return
  const left=()=>m.end?Math.min(m.left,Math.max(0,m.end-Date.now())):m.left
  function update(){
   const seconds=Math.ceil(left()/1000)
   $('remaining').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
   $('pause').hidden=!seconds
   $('pause').textContent=m.end?'Szünet':'Folytatás'
  }
  $('pause').onclick=()=>change({...m,left:left(),end:m.end?0:Date.now()+m.left})
  $('discard').onclick=()=>change(null)
  $('complete').onclick=()=>{
   const seconds=Math.floor((m.total-left())/1000)
   if(!seconds)return say('Még nem telt el egy másodperc.')
   if(save({mobility:null,entries:[{date:day(new Date()),type:'mobility',move:m.move,seconds},...db.entries]}))location.hash='haladas'
  }
  update()
  return setInterval(update,250)
 }
 return {view,mount}
}