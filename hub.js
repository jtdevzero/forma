import {id,title} from './identity.js'
export function totals(entries){
 const sets=entries.flatMap(x=>x.sets||[])
 return {sessions:entries.length,minutes:entries.reduce((a,x)=>a+x.minutes,0),volume:Math.round(sets.reduce((a,x)=>a+x.weight*x.reps,0)),sets:sets.length}
}
export function toolsView({db,day,today,esc,field,save,say,render},route){
 const $=s=>document.querySelector(s)
 const all=db.entries.filter(x=>x.type==='train').sort((a,b)=>b.date.localeCompare(a.date))
 const plans=db.plans
 const button=(key,label)=>'<button type="button" id="'+key+'">'+label+'</button>'
 if(route==='ma'){
  const next=plans.filter(p=>p.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0]
  $('main').insertAdjacentHTML('beforeend','<article><small>KÖVETKEZŐ TERV</small><h2>'+(next?esc(next.name)+' · '+next.date:'Tervezd meg a heted')+'</h2><a href="#coach">Programgenerátor ↗</a> · <a href="#terv">Naptár ↗</a></article>')
 }
 if(route==='terv'){
  $('main').insertAdjacentHTML('afterbegin','<article class="agenda"><div class="row"><button id="backMonth" aria-label="Előző hónap">‹</button><b id="month"></b><button id="nextMonth" aria-label="Következő hónap">›</button></div><div id="dates"></div><div id="chosen"></div></article>')
  let cursor=new Date(today+'T12:00:00');cursor.setDate(1)
  function pick(date){
   $('#chosen').innerHTML='<h3>'+date+'</h3>'+all.filter(x=>x.date===date).map(x=>'<p>✓ '+x.minutes+' perc · '+x.sets.length+' sorozat</p>').join('')+plans.map((p,i)=>p.date===date?'<form data-shift="'+i+'"><b>'+esc(p.name)+'</b><label>Új időpont<input type="date" required value="'+date+'" max="9998-12-31"></label><button>Áthelyezés</button></form>':'').join('')+(!plans.some(p=>p.date===date)?'<p>Nincs beosztott terv.</p>':'')
   document.querySelectorAll('[data-shift]').forEach(f=>f.onsubmit=e=>{
    e.preventDefault();const date=f.querySelector('input').value
    if(plans.some(p=>p.date===date))return say('Ez a nap foglalt.')
    if(save({plans:plans.map((p,i)=>i===+f.dataset.shift?{...p,date}:p)})){render();say('Áthelyezve · '+date)}
   })
  }
  function draw(){
   $('#month').textContent=cursor.toLocaleDateString('hu',{month:'long',year:'numeric'})
   const d=new Date(cursor),h=$('#dates')
   h.innerHTML=['H','K','Sze','Cs','P','Szo','V'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat((d.getDay()+6)%7)
   while(d.getMonth()===cursor.getMonth()){
    const k=day(d)
    h.insertAdjacentHTML('beforeend','<button data-agenda="'+k+'" class="'+(k===today?'now ':'')+(plans.some(p=>p.date===k)?'planned':'')+'">'+d.getDate()+(all.some(x=>x.date===k)?'✓':'')+'</button>');d.setDate(d.getDate()+1)
   }
   h.querySelectorAll('button').forEach(b=>b.onclick=()=>pick(b.dataset.agenda))
   pick(today.startsWith(day(cursor).slice(0,7))?today:day(cursor))
  }
  $('#backMonth').onclick=()=>{cursor.setMonth(cursor.getMonth()-1);draw()}
  $('#nextMonth').onclick=()=>{cursor.setMonth(cursor.getMonth()+1);draw()}
  draw()
 }
 if(route==='haladas'){
  $('main').insertAdjacentHTML('afterbegin','<article id="report"><small>FORMA / TELJESÍTMÉNY</small><h2>Edzésriport</h2><div class="row"><select aria-label="Időszak" id="period"><option value="7">7 nap</option><option value="30">30 nap</option><option value="90">90 nap</option></select>'+button('printout','Nyomtatás / PDF')+'</div><div id="numbers"></div><h3>Becsült 1RM · Epley</h3><form id="maxrep"><div class="row">'+field('Súly (kg)','estimateKg',0.01,2000,.01,50)+field('Ismétlés','n',1,10,1,5)+'</div><button>Számítás</button> <strong id="answer"></strong></form></article>')
  $('#printout').onclick=()=>window.print()
  function update(){
   const span=+$('#period').value,d=new Date(today+'T12:00:00')
   d.setDate(d.getDate()-span+1)
   const start=day(d),rows=all.filter(x=>x.date>=start&&x.date<=today),t=totals(rows)
   d.setDate(d.getDate()-span)
   const prev=totals(all.filter(x=>x.date>=day(d)&&x.date<start))
   const groups=new Map()
   for(const x of rows)for(const s of x.sets){
    const k=id(s.move),g=groups.get(k)||{name:title(s.move),count:0,volume:0}
    g.count++;g.volume+=s.weight*s.reps;groups.set(k,g)
   }
   $('#numbers').innerHTML='<p>'+start+' – '+today+'</p><h2>'+t.sessions+' edzés · '+t.minutes+' perc</h2><p>'+t.sets+' sorozat · '+t.volume+' kg külső terhelés</p><p>Előző időszak · '+prev.sessions+' edzés · '+prev.volume+' kg</p>'+[...groups.values()].sort((a,b)=>b.volume-a.volume).map(g=>'<p>'+esc(g.name)+' · '+g.count+' sorozat · '+Math.round(g.volume)+' kg<progress max="'+Math.max(1,t.volume)+'" value="'+g.volume+'"></progress></p>').join('')
  }
  $('#period').onchange=update;update()
  $('#maxrep').onsubmit=e=>{e.preventDefault();const f=e.target.elements,n=+f.n.value;$('#answer').textContent=(+f.estimateKg.value*(n===1?1:1+n/30)).toFixed(1)+' kg'}
 }
 document.querySelectorAll('[data-remove]').forEach(b=>{
  const i=+b.dataset.remove,x=db.entries[i]
  const edit=document.createElement('button');edit.textContent='Javítás';b.before(edit)
  edit.onclick=()=>{
   const dialog=document.createElement('dialog');dialog.className='inspect'
   dialog.innerHTML='<form><h2>Bejegyzés javítása</h2><label>Dátum<input type="date" required name="date" value="'+x.date+'" max="'+today+'"></label>'+({train:field('Perc','minutes',1,1440,1,x.minutes)+(x.sets||[]).map((s,j)=>'<h3>'+esc(title(s.move))+'</h3>'+field('Ismétlés','r'+j,1,999,1,s.reps)+field('Plusz súly','w'+j,0,2000,.01,s.weight)).join(''),mass:field('Kg','kg',1,1000,.01,x.kg),rest:field('Alvás','sleep',0,24,.01,x.sleep)+field('Energia','energy',1,5,1,x.energy),mobility:field('Másodperc','seconds',1,3600,1,x.seconds)})[x.type]+'<button>Mentés</button>'+button('abortEdit','Mégse')+'</form>'
   document.body.append(dialog);dialog.onclose=()=>dialog.remove();$('#abortEdit').onclick=()=>dialog.close()
   dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target),v={...x,date:f.get('date')}
    for(const k of ['minutes','kg','sleep','energy','seconds'])if(f.has(k))v[k]=+f.get(k)
    if(v.sets)v.sets=v.sets.map((s,j)=>({...s,reps:+f.get('r'+j),weight:+f.get('w'+j)}))
    const entries=db.entries.slice();entries[i]=v
    if(save({entries:entries.sort((a,b)=>b.date.localeCompare(a.date))})){dialog.close();render()}
   };dialog.showModal()
  }
 })
}

export function intervals({db,field,save,day,say,render}){
 const host=document.createElement('article')
 host.innerHTML='<small>KARDIÓ / INTERVALLUM</small><h2>Váltott tempó</h2><form id="tempo"><label>Mozgás<input required maxlength="45" name="activity" value="Futás"></label>'+field('Körök','cycles',1,30,1,6)+'<div class="row">'+field('Munka (mp)','work',1,600,1,30)+field('Lazítás (mp)','pause',0,600,1,15)+'</div><button>Indítás</button></form><div id="phase" role="status"></div><button hidden id="stopTempo">Leállítás</button>'
 document.querySelector('main').append(host)
 const form=host.querySelector('form'),phase=host.querySelector('#phase'),stop=host.querySelector('#stopTempo')
 let clock
 function reset(){clearInterval(clock);form.hidden=false;stop.hidden=true;phase.textContent=''}
 stop.onclick=()=>{reset();sessionStorage.removeItem('forma.interval')}
 function play(data){
  const {start,activity,work,pause,cycles}=data, length=work+pause,total=cycles*length-pause
  form.hidden=true;stop.hidden=false
  const tick=()=>{
   const elapsed=Math.max(0,Math.floor((Date.now()-start)/1000)),pos=elapsed%length
   if(elapsed>=total){
    clearInterval(clock)
    phase.innerHTML='<h2>Kész</h2><button>Edzés mentése</button>'
    phase.querySelector('button').onclick=()=>{
     if(save({entries:[{date:day(new Date()),type:'train',minutes:Math.ceil(total/60),sets:[{move:'Kardió · '+activity,reps:cycles,weight:0} ]},...db.entries]})){
      sessionStorage.removeItem('forma.interval');render();say('Kardió mentve · az ismétlés a körök számát jelöli.')
     }
    }
    return
   }
   phase.textContent=activity+' · '+(Math.floor(elapsed/length)+1)+' / '+cycles+' · '+(pos<work?'Munka ':'Lazítás ')+((pos<work?work:length)-pos)+' mp'
  }
  clock=setInterval(tick,250);tick()
 }
 form.onsubmit=e=>{
  e.preventDefault();const f=form.elements
  if(!f.activity.value.trim())return
  const data={start:Date.now(),activity:f.activity.value.trim(),work:+f.work.value,pause:+f.pause.value,cycles:+f.cycles.value}
  sessionStorage.setItem('forma.interval',JSON.stringify(data));play(data)
 }
 try{const data=JSON.parse(sessionStorage.getItem('forma.interval'));if(data)play(data)}catch{}
 return ()=>clearInterval(clock)
}
