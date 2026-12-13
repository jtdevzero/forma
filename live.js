import catalog from './catalog.js'
import {picture,inspector,pastSessions,normalize} from './inspector.js'
const index=new Map()
for(const x of catalog)for(const name of x.slice(1,3))index.set(normalize(name),x)

export function live({db,esc,save,render,say}){
 const form=document.querySelector('#set')
 if(!form)return
 const {move,reps,weight}=form.elements
 const panel=document.querySelector('#reference')
 const sets=db.draft.sets
 function fill(s){
  reps.value=s.reps
  weight.value=s.weight
  reps.focus()
  panel.querySelector('[role=status]').textContent='Átvéve · mentés előtt módosítható.'
 }
 function refresh(){
  const name=normalize(move.value),x=index.get(name)
  const names=x?x.slice(1,3):[name]
  const last=pastSessions(db.entries,names)[0]
  panel.innerHTML=(x?'<button id="info" type="button">'+picture(x[0])+'<span>'+esc(x[1])+' ↗<small>'+esc(x[3])+' · '+esc(x[4])+'</small></span></button>':'')+
   (last?'<div class="previous"><small>Legutóbb · '+esc(last.date)+'</small><p role="status">Válassz egy sorozatot az értékek átvételéhez.</p><div>'+last.sets.map((s,i)=>'<button type="button" data-reuse="'+i+'">'+s.reps+' × '+s.weight+' kg</button>').join('')+'</div></div>':'')
  if(x)panel.querySelector('#info').onclick=()=>inspector(x,{db,esc})
  panel.querySelectorAll('[data-reuse]').forEach(b=>b.onclick=()=>fill(last.sets[+b.dataset.reuse]))
 }
 move.oninput=refresh
 refresh()
 document.querySelectorAll('[data-adjust]').forEach(b=>b.onclick=()=>{
  weight.value=Math.min(2000,Math.max(0,Math.round((Number(weight.value)+Number(b.dataset.adjust))*100)/100))
 })
 const minutes=document.querySelector('#finish [name=minutes]')
 if(minutes)minutes.oninput=()=>minutes.dataset.manual='yes'
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.edit,s=sets[i],d=document.createElement('dialog')
  d.className='inspect'
  d.setAttribute('aria-label','Sorozat javítása')
  d.innerHTML='<h2>'+esc(s.move)+'</h2><form><label>Ismétlés<input name="count" required type="number" min="1" max="999" value="'+s.reps+'"></label><label>Plusz súly (kg)<input name="kg" required type="number" min="0" max="2000" step=".01" value="'+s.weight+'"></label><button type="submit">Javítás mentése</button><button type="button">Mégse</button></form>'
  document.body.append(d)
  d.onclose=()=>d.remove()
  d.querySelector('[type=button]').onclick=()=>d.close()
  d.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const v=new FormData(e.target),next=sets.slice()
   next[i]={...s,reps:+v.get('count'),weight:+v.get('kg')}
   if(save({draft:{...db.draft,sets:next}})){d.close();render()}
   else {d.close();say('A javítást nem sikerült menteni.')}
  }
  d.showModal()
 })
}