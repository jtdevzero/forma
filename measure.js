export function measurements({db,day,save,render,say,card,grid}){
 const rows=db.measures||[]
 const input=card('Testösszetétel','<p>A saját mérésed értékeit rögzítsd. Egy mező is elég.</p><form id="composition"><label>Testzsír (%)<input type="number" step=".1" min="0" max="100" name="fat"></label><label>Derékbőség (cm)<input type="number" step=".1" min="1" max="500" name="waist"></label><button type="submit">Mérés mentése</button></form>')
 const plot=card('Mérési trend','<select id="metric" aria-label="Mérőszám"><option value="fat">Testzsír (%)</option><option value="waist">Derékbőség (cm)</option><option value="kg">Testtömeg (kg)</option></select><canvas id="trend" width="640" height="250" aria-label="Legutóbbi mérések"></canvas><input id="point" type="range" min="0" value="0" aria-label="Korábbi mérés"><p aria-live="polite" id="reading"></p><details><summary>Mérési napló</summary>'+rows.map((m,i)=>'<div class="record">'+m.date+' · '+(m.fat??'–')+'% · '+(m.waist??'–')+' cm<button data-erase="'+i+'" aria-label="Mérés törlése">×</button></div>').join('')+'</details>')
 function mount(){
  const form=document.querySelector('#composition')
  form.onsubmit=e=>{
   e.preventDefault()
   const v=new FormData(form),value=k=>v.get(k)===''?null:Number(v.get(k))
   const fat=value('fat'),waist=value('waist')
   if(fat===null&&waist===null)return say('Adj meg legalább egy értéket.')
   if(save({measures:[{date:day(new Date()),fat,waist},...rows]}))render()
  }
  document.querySelectorAll('[data-erase]').forEach(b=>b.onclick=()=>{
   if(confirm('Törlöd ezt a mérést?')&&save({measures:rows.filter((_,i)=>i!==+b.dataset.erase)}))render()
  })
  const select=document.querySelector('#metric'),slider=document.querySelector('#point'),canvas=document.querySelector('#trend'),out=document.querySelector('#reading')
  const ctx=canvas.getContext('2d')
  let frame
  function redraw(reset){
   cancelAnimationFrame(frame)
   const metric=select.value,unit={fat:'%',waist:'cm',kg:'kg'}[metric]
   const data=(metric==='kg'?db.entries.filter(x=>x.type==='mass'):rows).filter(v=>v[metric]!=null).slice(0,30).reverse()
   canvas.hidden=slider.hidden=!data.length
   if(!data.length){out.textContent='Még nincs adat ehhez a mérőszámhoz.';return}
   slider.max=data.length-1
   slider.disabled=data.length===1
   if(reset)slider.value=slider.max
   const i=+slider.value,v=data[i],delta=v[metric]-data[0][metric]
   out.textContent=v.date+' · '+v[metric]+' '+unit+(i?' · Változás az első látható méréshez képest '+delta.toLocaleString('hu-HU',{signDisplay:'exceptZero',maximumFractionDigits:2})+' '+unit:'')
   const values=data.map(x=>x[metric]),lo=Math.min(...values),hi=Math.max(...values)
   const begin=performance.now()
   function draw(now){
    if(!canvas.isConnected)return
    const t=reset&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1,(now-begin)/480):1
    ctx.clearRect(0,0,640,250)
    ctx.strokeStyle='#344046';ctx.lineWidth=2
    for(let n=0;n<5;n++){ctx.beginPath();ctx.moveTo(20,25+n*50);ctx.lineTo(620,25+n*50);ctx.stroke()}
    ctx.strokeStyle='#83baff';ctx.lineWidth=5;ctx.beginPath()
    const points=values.map((v,j)=>[values.length===1?320:20+600*j/(values.length-1),225-t*(hi===lo?100:200*(v-lo)/(hi-lo))])
    points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()
    points.forEach(([x,y],j)=>{ctx.beginPath();ctx.arc(x,y,j===i?11:5,0,Math.PI*2);ctx.fillStyle=j===i?'#c7ff35':'#fff';ctx.fill()})
    if(t<1)frame=requestAnimationFrame(draw)
   }
   draw(begin)
  }
  if(!rows.some(x=>x.fat!==null))select.value=rows.length?'waist':'kg'
  select.onchange=()=>redraw(true);slider.oninput=()=>redraw(false);redraw(true)
 }
 return {view:grid(input,plot),mount}
}