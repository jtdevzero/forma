import {photos} from './photos.js'
import {toolsView,intervals} from './hub.js'
let snapshot,alarm
function refreshed(){snapshot=localStorage.getItem(key)}
function stale(){if(localStorage.getItem(key)===snapshot)return false;say('Másik ablakban változott a napló. Frissíts mentés előtt.');return true}
function signal(){
 try{navigator.vibrate?.([150,80,150]);if(alarm){const o=alarm.createOscillator(),g=alarm.createGain();g.gain.value=.08;o.connect(g).connect(alarm.destination);o.start();o.stop(alarm.currentTime+.25)}}catch{}
}
import {coach,modes} from './coach.js'
import {sequence,delay} from './identity.js'
import {measurements} from './measure.js'
import {welcome} from './welcome.js'
import {anatomy} from './anatomy.js'
let closeView=()=>{}
import {id,title,match,duration} from './identity.js'
import {key,historyKey,read,write,recover,empty} from './vault.js'
import {live} from './live.js'
import catalog from './catalog.js'
import {program,mobility} from './program.js'
import {trends} from './analytics.js'
import {parseBackup,csv} from './backup.js'
import {studio as makePlanner,nextStep,targets} from './studio.js'
const $=s=>document.querySelector(s), main=$('main')
const tabs={ma:'Ma',edzes:'Edzés',terv:'Tervező',pihen:'Pihenés',haladas:'Haladás',adat:'Adatok'}
let db={goal:null,entries:[],draft:null},locked=false,tick,msg
function say(s){clearTimeout(msg);$('#status').textContent=s;msg=setTimeout(()=>$('#status').textContent='',4500)}
let hasCopy=false,undoReady=false
try{
 const raw=snapshot=localStorage.getItem(key)
 db=raw?read(raw):empty()
 hasCopy=!!localStorage.getItem(historyKey)
}catch{locked=true;db=empty()}
function save(change){
 try{
  if(locked)throw Error();if(stale())return false
  undoReady=!!(change.entries?.length<db.entries.length||change.plans?.length<db.plans?.length||change.measures?.length<db.measures?.length||change.draft?.sets?.length<db.draft?.sets?.length||change.list?.length<db.list?.length||change.draft===null&&db.draft&&!change.entries)
  db=write(localStorage,{...db,...change});refreshed()
  hasCopy=!!localStorage.getItem(historyKey)
  return true
 }catch{say('Nem sikerült menteni. Ellenőrizd a bevitt adatokat és a szabad tárhelyet.');return false}
}
function restorePrevious(){
 if(!confirm('Az előző helyi mentés visszaállítása lecseréli az aktuális állapotot. Folytatod?'))return
 try{if(stale())return;db=recover(localStorage);refreshed();undoReady=false;locked=false;render();say('Előző állapot visszaállítva.')}catch{say('Nincs olvasható biztonsági másolat.')}
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const field=(label,name,min,max,step=1,value='')=>'<label>'+label+'<input required type="number" name="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>'
const submit=s=>'<button type="submit">'+s+'</button>'
const card=(title,s)=>'<article><h2>'+title+'</h2>'+s+'</article>'
const bind=(id,fn)=>{const el=document.getElementById(id);if(el)el.onclick=fn}
const form=(id,fn)=>{const el=document.getElementById(id);if(el)el.onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(el)))}}
const moves=[...new Set([...catalog.flatMap(x=>x.slice(1,3)),'Kitörés','Evezés','Bicepsz'])]
function render(){
 closeView();closeView=()=>{}
 clearInterval(tick)
 if(locked){
  main.innerHTML=card('A napló nem olvasható','<p>A tárolt adatokat nem írtuk felül. Mentsd le a sérült példányt a helyreállítás előtt.</p><button id="raw">Nyers adatok letöltése</button> <button id="previous">Korábbi mentés visszaállítása</button>')
  bind('raw',()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([localStorage.getItem(key)]));a.download='forma-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}catch{say('A tárhely nem érhető el.')}})
  bind('previous',restorePrevious);return
 }
 const route=location.hash==="#coach"?"coach":location.hash==="#izom"?"izom":location.hash==="#program"?"program":Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'ma'
 $('nav').innerHTML=Object.entries(tabs).map(([id,label])=>'<a id="'+id+'" href="#'+id+'" '+((route===id||route==='program'&&id==='terv')?'aria-current="page"':'')+'>'+label+'</a>').join('')
 const now=new Date(),today=day(now),days=Array.from({length:7},(_,i)=>day(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7+i)))
 $('#date').textContent=now.toLocaleDateString('hu-HU',{month:'short',day:'numeric',weekday:'short'})
 const {entries,goal,draft}=db,ws=entries.filter(x=>x.type==='train'),week=ws.filter(x=>days.includes(x.date)),rest=entries.find(x=>x.type==='rest'&&x.date===today)
 const scheduledDates=new Set((db.plans||[]).map(p=>p.date))
 const calendar=card('Ez a hét','<div class="row"><b>'+(goal?week.length+' / '+goal+' edzés':'Heti cél beállítható')+'</b><a href="#haladas">Haladás ↗</a></div>'+(goal?'<meter aria-label="Heti cél" max="'+goal+'" value="'+week.length+'"></meter>':'')+'<div class="days">'+days.map((d,i)=>{const n=week.filter(x=>x.date===d).length;return '<div>'+['H','K','Sze','Cs','P','Szo','V'][i]+'<strong class="'+(n?'hit':'')+'">'+(n||'–')+'</strong>'+(d===today?'<b>Ma</b>':d.slice(-2))+(scheduledDates.has(d)?'<em aria-label="Tervezett edzés">●</em>':'')+'</div>'}).join('')+'</div>')
 const recovery=card('Mai közérzet','<p>'+(rest?rest.sleep+' óra alvás · Energia '+rest.energy+'/5':'Hogy aludtál? Mennyi energiád van ma?')+'</p><a class="cta" href="#pihen">'+(rest?'Módosítás':'Rögzítés')+' ↗</a>')
 const history=card('Napló',entries.length?entries.map((x,i)=>'<details><summary>'+x.date+' · '+(x.type==='mobility'?'Mobilitás · '+x.seconds+' mp':x.type==='train'?'Edzés · '+x.minutes+' perc':x.type==='rest'?'Alvás · '+x.sleep+' óra':x.kg+' kg')+'</summary><p>'+(x.type==='mobility'?esc(x.move):x.type==='train'?x.sets.map(setLabel).join('<br>'):x.type==='rest'?'Energia '+x.energy+'/5':'Testtömeg')+'</p><button data-remove="'+i+'">Bejegyzés törlése</button></details>').join(''):'<p>Itt látod majd a mentett bejegyzéseidet.</p>')
 const grid=(a,b)=>'<div class="grid">'+a+b+'</div>'
 const sets=draft?.sets||[]
 const planner=makePlanner({db,save,render,esc,card,field,form,bind,today,say})
 const step=draft&&sequence(draft),target=step||sets.at(-1),past=step&&ws.flatMap(w=>w.sets).find(x=>id(x.move)===id(step.move))
 const timed=draft?.plan?.mode>=3
 const cue=draft?.plan?'<p>'+modes[draft.plan.mode||0]+'</p>'+(timed?'<p id="interval" class="tag"></p><button id="sync-move">Aktuális gyakorlat betöltése</button>':'')+'<p class="tag">'+esc(draft.plan.name)+' · '+(timed?sets.length+' sorozat':match(draft).count+' / '+targets(draft).length)+'</p><h2>'+(step?esc(title(step.move))+' · '+step.reps+' ism.':timed?'Időkeret vége':'A terv teljesítve')+'</h2>'+(past?'<p>Legutóbb · '+setLabel(past)+'</p>':'')+'<p id="rest"></p><button id="alarm" type="button">Pihenőjelzés bekapcsolása</button>':''
 const editor=draft&&route==="edzes"&&card('Sorozat hozzáadása',cue+'<form id="set"><label>Gyakorlat<input name="move" list="moves" required maxlength="70" placeholder="Válassz vagy írj be sajátot" value="'+esc(target?.move||'')+'"></label><datalist id="moves">'+moves.map(m=>'<option>'+esc(m)+'</option>').join('')+'</datalist><div id="reference"></div><div class="row">'+field('Ismétlés','reps',1,999,1,target?.reps||'')+field('Plusz súly (kg)','weight',0,2000,.01,step?.kg||past?.weight||target?.weight||0)+'</div><div class="adjust">'+[-5,-2.5,2.5,5].map(n=>'<button type="button" data-adjust="'+n+'">'+(n>0?'+':'')+n+' kg</button>').join('')+'</div>'+'<details><summary>Erőkifejtés · RPE / RIR</summary><div class="row"><label>Nehézség (1–10)<input name="rpe" type="number" step=".5" min="1" max="10"></label><label>Tartalék ismétlés<input name="rir" type="number" min="0" max="20"></label></div></details>'+submit('+ Sorozat mentése')+'</form>')
 const studio=card('Aktív edzés','<output></output><ol>'+sets.map((x,i)=>'<li>'+setLabel(x)+' <button data-edit="'+i+'">Javítás</button> <button data-undo="'+i+'" aria-label="Sorozat törlése">×</button></li>').join('')+'</ol>'+(sets.length?'<form id="finish"><p hidden id="elapsedWarning">Több mint 24 óra telt el. Írd be a tényleges edzésidőt percben.</p>'+field('Időtartam (perc)','minutes',1,1440,1,duration(draft.start))+submit('Edzés befejezése')+'</form>':'')+'<br><button id="cancel">Edzés elvetése</button>')
 const check=card('Napi bejegyzés','<form id="check">'+field('Alvás (óra)','sleep',0,24,.1,rest?.sleep??'')+field('Energia (1–5)','energy',1,5,1,rest?.energy??'')+submit('Mai állapot mentése')+'</form>')
 const stats=card('Összesített teljesítmény','<p>'+ws.length+' edzés · '+ws.reduce((n,x)=>n+x.minutes,0)+' perc</p>'+Array.from(new Set(ws.flatMap(x=>x.sets.map(s=>title(s.move))))).map(m=>{const a=ws.flatMap(x=>x.sets).filter(s=>id(s.move)===id(m));return '<details><summary>'+esc(m)+' · '+a.length+' sorozat</summary>'+a.reduce((n,s)=>n+s.reps,0)+' ismétlés · Legnagyobb plusz súly '+a.reduce((n,s)=>Math.max(n,s.weight),0)+' kg</details>'}).join(''))
 const ctx={db,today,day,esc,card,field,grid,save,say,render}
 const extra=route==='coach'?coach(ctx):route==='izom'?anatomy({...ctx,days}):route==='program'?program(ctx):route==='pihen'?mobility(ctx):null
 const minutes=week.reduce((n,w)=>n+w.minutes,0)
 const volume=week.reduce((n,w)=>n+w.sets.length,0)
 const scheduled=(db.plans||[]).filter(p=>days.includes(p.date))
 const summary='<div class="readings">'+[[week.length,'Edzés'],[minutes,'Perc'],[volume,'Sorozat'],[scheduled.length,'Beosztva']].map(([n,label])=>'<div><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div>'
 const metrics=route==='haladas'?measurements(ctx):null
 document.documentElement.dataset.route=route
 const views={
 coach:extra?.view,izom:extra?.view,program:extra?.view,
 terv:'<div class="row"><a class="cta" href="#coach">Programgenerátor ↗</a><a class="cta" href="#program">Heti program készítése →</a><small>1–12 hét</small></div>'+planner.view,
 ma:'<section class="cover"><img fetchpriority="high" src="sprint.webp" alt=""><span class="tag">BODY LAB &nbsp; / &nbsp; MA</span><h1>'+(draft?'Folytasd innen.':week.length?'Mozgásban.':'Kezdjük el.')+'</h1><p>'+(draft?sets.length+' mentett sorozat':goal?'Heti célod '+goal+' edzés.':'Állíts be egy heti célt, vagy indítsd el az első edzésed.')+'</p><a class="cta" href="#edzes">'+(draft?'Edzés folytatása':'Új edzés')+' →</a><a href="#program" class="secondary">Heti program ↗</a></section>'+(entries.length?'':'<button id="welcome" class="intro">Első lépések · FORMA bemutató →</button>')+summary+grid(calendar,recovery)+(db.plans?.some(p=>p.date===today)?planner.panel:'')+grid(card('Saját heti cél','<form id="goal">'+field('Edzések száma','goal',1,99,1,goal||'')+submit('Cél mentése')+'</form>'),stats),
 edzes:draft?grid(editor,studio):grid(card('Szabad edzés','<p>Rögzíts saját gyakorlatokat és sorozatokat. Az órát indításkor kapcsoljuk be.</p><p><a class="tag" href="#terv">Tervező és atlasz ↗</a></p><button class="cta" id="start">Edzés indítása →</button>'),planner.panel),
 pihen:(extra?.view||'')+grid(check,card('Alvás ezen a héten',days.map(d=>{const r=entries.find(x=>x.type==='rest'&&x.date===d);return r?'<p>'+d+' · '+r.sleep+' óra · '+r.energy+'/5</p>':''}).join('')||'<p>Még nincs bejegyzés.</p>')),
 haladas:'<a class="cta" href="#izom">3D izomtérkép ↗</a>'+grid(stats,card('Testtömeg','<form id="mass">'+field('Mai mérés (kg)','kg',1,1000,.01)+submit('Mérés mentése')+'</form>'))+(metrics?.view||'')+(route==="haladas"?trends({entries,ws,days,day,card,grid}):"")+grid(history,calendar),
 adat:'<button class="intro" id="welcome">Első lépések →</button>'+grid(card('Helyi adatok','<p>A napló ebben a böngészőben marad. A böngészőadatok törlése előtt töltsd le a mentést. Az export személyes adatokat tartalmaz.</p><button id="export">JSON letöltése</button> <button id="csv">CSV letöltése</button><label>Visszaállítás JSON-fájlból<input type="file" id="restore" accept=".json"></label>'),card('FORMA · 3.0 béta','<p>'+entries.length+' bejegyzés · '+(draft?'aktív edzés':'nincs aktív edzés')+'</p><button id="reset">Helyi napló törlése</button>'))
 }
 main.innerHTML=(undoReady&&route!=='adat'?'<button class="intro" id="undo">Utolsó módosítás visszavonása ↶</button>':'')+views[route]+(route==='adat'?card('Helyi védelem','<p>Adatformátum · v2. Minden sikeres módosítás előtt egy helyi másolat készül az előző állapotról. Ugyanabban a böngészőben marad, ezért időnként tölts le JSON-mentést is.</p>'+(hasCopy?'<button id="previous">Utolsó módosítás visszavonása</button>':'')):'')
 bind('previous',restorePrevious)
 bind('undo',restorePrevious)
 toolsView(ctx,route)
 if(route==='haladas')photos(today,say)
 planner.mount()
 metrics?.mount()
 bind('welcome',()=>welcome(ctx))
 if(route==='edzes'&&!draft)closeView=intervals(ctx)
 if(draft&&route==='edzes')live({db,esc,save,render,say})
 if(extra){tick=extra.mount();if(extra.close)closeView=extra.close}
 bind('alarm',async()=>{try{alarm??=new AudioContext();await alarm.resume();signal();say('Jelzés aktív ebben az ablakban.')}catch{say('Hangjelzés nem támogatott.')}})
 let ringing=!!(draft?.until>Date.now())
 bind('start',()=>{say('');if(save({draft:{start:Date.now(),sets:[]}}))render()})
 bind('cancel',()=>{if(confirm('Elveted a folyamatban lévő edzést?')&&save({draft:null}))render()})
 bind('sync-move',()=>{if(sequence(draft))render()})
 form('set',v=>{if(timed&&!sequence(draft))return say('Lejárt az időkeret. Zárd le az edzést.');if(!v.move.trim())return say('Adj nevet a gyakorlatnak.');if(save({draft:{...draft,until:Date.now()+delay(draft),sets:[...sets,{move:v.move.trim(),reps:+v.reps,weight:+v.weight,rpe:v.rpe===''?null:+v.rpe,rir:v.rir===''?null:+v.rir}]}}))render()})
 form('finish',v=>{if(Date.now()-draft.start>86400000&&!$('#finish [name=minutes]').dataset.manual){say('Add meg a tényleges edzésidőt.');return}if(save({draft:null,entries:[{date:day(new Date()),type:'train',sets,minutes:+v.minutes},...entries]})){location.hash="haladas";say("Edzés kész · "+v.minutes+" perc · "+sets.length+" sorozat · "+Math.round(sets.reduce((n,x)=>n+x.reps*x.weight,0))+" kg")}})
 form('goal',v=>{if(save({goal:+v.goal})){render();say('Heti cél mentve.')}})
 form('check',v=>{if(save({entries:[{type:'rest',date:day(new Date()),sleep:+v.sleep,energy:+v.energy},...entries.filter(x=>x.type!=='rest'||x.date!==day(new Date()))]}))location.hash='ma'})
 form('mass',v=>{if(save({entries:[{type:'mass',date:day(new Date()),kg:+v.kg},...entries]}))render()})
 main.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{if(save({draft:{...draft,sets:sets.filter((_,i)=>i!==+b.dataset.undo)}}))render()})
 main.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(confirm('Törlöd ezt a bejegyzést?')&&save({entries:entries.filter((_,i)=>i!==+b.dataset.remove)}))render()})
 bind('csv',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv(entries)],{type:'text/csv;charset=utf-8'}));a.download='forma-'+day(new Date())+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
 if($('#restore'))$('#restore').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>8000000)return say('A fájl meghaladja a 8 MB-os határt.')
   const next=parseBackup(await file.text())
   if(confirm(next.entries.length+' bejegyzés és '+next.plans.length+' terv. Lecseréled az összes helyi adatot, az aktív edzést is?')&&save(next)){render();say('Napló visszaállítva.')}
  }catch{say('Érvénytelen mentés. A napló változatlan.')}
 }
 bind('reset',()=>{if(confirm('A napló, a tervek, a mérések és a helyi biztonsági mentés végleg törlődik. Folytatod?')){try{if(stale())return;sessionStorage.removeItem("forma.interval");localStorage.removeItem(historyKey);localStorage.removeItem(key);refreshed();db=empty();hasCopy=false;undoReady=false;render()}catch{say('Nem sikerült a törlés.')}}})
 bind('export',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...db,version:2})],{type:'application/json'}));a.download='forma-'+day(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
 if(draft&&route==='edzes'){const clock=()=>{
 if(timed){
  const elapsed=Math.max(0,Math.floor((Date.now()-draft.start)/1000))
  const left=Math.max(0,draft.plan.limit*60-elapsed),current=sequence(draft)
  $('#interval').textContent=left?'Hátra '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · '+(draft.plan.mode===4?(60-elapsed%60)+' mp · ':'')+(current?.move||''):'Időkeret vége'
 }
 const mins=$('#finish [name=minutes]');if(mins){
 const expired=Date.now()-draft.start>86400000
 $('#elapsedWarning').hidden=!expired
 if(!mins.dataset.manual&&document.activeElement!==mins)mins.value=expired?'':duration(draft.start)
 }if($("#rest")){const sec=Math.ceil((draft.until-Date.now())/1000);if(sec<=0&&ringing){ringing=false;if(alarm)signal()}$("#rest").textContent=sec>0?"Pihenő · "+sec+" mp":""}const s=Math.max(0,Math.floor((Date.now()-draft.start)/1000));$('output').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};clock();tick=setInterval(clock,1000)}
}
function setLabel(s){return esc(title(s.move))+' · '+s.reps+' × '+s.weight+' kg'+(s.rpe!=null?' · RPE '+s.rpe:'')+(s.rir!=null?' · RIR '+s.rir:'')}
try{document.documentElement.classList.toggle('day',localStorage.getItem('forma.theme')==='light')}catch{}
const toggle=document.createElement('button');toggle.textContent='◐';toggle.setAttribute('aria-label','Világos vagy sötét téma');document.querySelector('header').append(toggle)
toggle.onclick=()=>{const light=document.documentElement.classList.toggle('day');try{localStorage.setItem('forma.theme',light?'light':'dark')}catch{}}
window.onhashchange=()=>{render();scrollTo(0,0)}
window.onstorage=e=>{if(e.key===key||e.key===null)say('Másik ablakban változott a napló. Frissítsd az oldalt.')}
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>say('Az offline mód nem elérhető.'))
