export function welcome({db,save,render,say}){
 const d=document.createElement('dialog')
 d.className='inspect welcome'
 d.setAttribute('aria-label','Első lépések')
 const steps=[['01 / 03','A saját ritmusod','Az edzéseidet ebben a böngészőben tároljuk. Az Adatok menüből JSON-fájlba mentheted őket.'],['02 / 03','Mi a heti célod?','Adj meg egy saját célt, vagy hagyd üresen. Később módosíthatod.'],['03 / 03','Hogyan kezded?','Szabad edzést indíthatsz, vagy összeállíthatod a következő hetedet.']]
 let page=0,goal=db.goal
 function draw(){
  const [tag,h,p]=steps[page]
  d.innerHTML='<div class="row"><small>'+tag+'</small><button id="leave">Kihagyás</button></div><h2>'+h+'</h2><p>'+p+'</p><form>'+(page===1?'<label>Edzés hetente<input type="number" min="1" max="99" name="goal" value="'+(goal??'')+'"></label>':'')+'<button type="submit">'+(page===2?'Edzés megnyitása':'Tovább →')+'</button>'+(page===2?'<button type="button" id="plan-start">Heti program</button>':'')+(page?'<button type="button" id="prev">Vissza</button>':'')+'</form>'
  function finish(route){if(save({goal})){d.close();render();location.hash=route}else say('A cél mentése nem sikerült.')}
  d.querySelector('#leave').onclick=()=>d.close()
  if(page)d.querySelector('#prev').onclick=()=>{page--;draw()}
  if(page===2)d.querySelector('#plan-start').onclick=()=>finish('program')
  d.querySelector('form').onsubmit=e=>{e.preventDefault();if(page===1)goal=Number(new FormData(e.target).get('goal'))||goal;if(page===2)return finish('edzes');page++;draw()}
 }
 d.onclose=()=>d.remove();document.body.append(d);draw();d.showModal()
}