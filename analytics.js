export function trends({entries,ws,days,day,card,grid}){
 const weeks=Array.from({length:8},(_,i)=>{
 const start=new Date(days[0]+'T12:00:00')
 start.setDate(start.getDate()-7*(7-i))
 const from=day(start)
 start.setDate(start.getDate()+7)
 const until=day(start),w=ws.filter(x=>x.date>=from&&x.date<until)
 return {from,minutes:w.reduce((n,x)=>n+x.minutes,0),sets:w.reduce((n,x)=>n+x.sets.length,0),count:w.length}
 })
 const chart=metric=>{
 const high=Math.max(1,...weeks.map(w=>w[metric]))
 return weeks.map(w=>'<div class="bar"><span>'+w.from.slice(5).replace('-','.')+'</span><meter min="0" max="'+high+'" value="'+w[metric]+'" aria-label="'+w.from+'"></meter><b>'+w[metric]+'</b></div>').join('')
 }
 const masses=entries.filter(x=>x.type==='mass').slice(0,10).reverse()
 const nights=entries.filter(x=>x.type==='rest'&&days.includes(x.date))
 const mean=k=>(nights.reduce((n,x)=>n+x[k],0)/nights.length).toLocaleString('hu-HU',{maximumFractionDigits:1})
 return grid(card('Edzésidő · 8 hét','<p>Hétfői kezdőnap · perc</p>'+chart('minutes')+'<details><summary>Heti sorozatok</summary>'+chart('sets')+'</details>'),card('Heti közérzet',nights.length?'<p>'+nights.length+' rögzített nap átlaga</p><h2>'+mean('sleep')+' óra alvás</h2><p>Energia · '+mean('energy')+' / 5</p>':'<p>Még nincs heti adat.</p>') .replace('</article>','<h2>Testsúly változása</h2>'+(masses.length>1?'<p>'+masses[0].date+' → '+masses.at(-1).date+'</p><b>'+Number((masses.at(-1).kg-masses[0].kg).toFixed(2)).toLocaleString('hu-HU',{signDisplay:'exceptZero'})+' kg</b><p>Az utolsó '+masses.length+' mérés alapján.</p>':'<p>Legalább két mérés szükséges.</p>')+'</article>'))
}