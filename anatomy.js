import {exercise} from './identity.js'
import {bodyMap} from './body.js'
const groups=[
 ['Mell',/pectoralis/],['Váll',/deltoid|supraspinatus|infraspinatus/],['Csuklyásizom',/trapezius/],
 ['Bicepsz',/biceps brachii|brachialis/],['Tricepsz',/triceps brachii/],
 ['Has',/abdomin|oblique muscle/],['Hátközép',/rhomboid/],['Széles hátizom',/latissimus/],
 ['Derék',/quadratus lumborum|iliocostalis lumborum|lumbar multifidus/],
 ['Alkar',/carpi|brachioradialis|pronator|supinator/],['Nyak',/sternocleidomastoid|scalene/],
 ['Farizom',/gluteus maximus/],['Combtávolító',/gluteus medius|gluteus minimus|tensor fascia/],
 ['Combközelítő',/adductor (magnus|brevis|longus)|gracilis/],
 ['Combfeszítő',/vastus|rectus femoris/],['Combhajlító',/biceps femoris|semitendinosus|semimembranosus/],
 ['Vádli',/soleus|gastrocnemius/]]
export function loadMap(entries,days){
 const counts=new Map(groups.map(([name])=>[name,0]))
 let unknown=0
 for(const e of entries)if(e.type==='train'&&days.includes(e.date))for(const s of e.sets){
  const area=exercise(s.move)?.[3]
  if(counts.has(area))counts.set(area,counts.get(area)+1)
  else unknown++
 }
 return {counts,unknown}
}
const tone=n=>!n?'#576674':n<4?'#41cdd0':n<9?'#c7ff35':'#ffaf50'
export function anatomy({db,days,card,grid}){
 const {counts,unknown}=loadMap(db.entries,days)
 const list=[...counts].sort((a,b)=>b[1]-a[1])
 const view='<a href="#haladas">← Haladás</a>'+grid(
 card('Izomtérkép','<div id="anatomy"><div class="muscles"><canvas width="420" height="500"></canvas><canvas width="420" height="500"></canvas></div></div><p id="part" aria-live="polite">Heti sorozatok · elöl és hátul</p><button class="cta" id="model">3D modell betöltése · 25 MB</button><div id="camera" hidden><button id="face">Elöl</button> <button id="rear">Hátul</button> <button id="home3">Alaphelyzet</button><p>Forgatás húzással, nagyítás két ujjal vagy görgővel. Koppints egy izomra.</p></div><p class="caption"><a href="ASSETS.md">BodyParts3D · DBCLS · CC BY-SA 2.1 JP és Z-Anatomy · Gauthier Kervyn · CC BY-SA 4.0 · BodyExplorer</a></p>'),
 card('Heti sorozatok','<p>'+days[0]+' – '+days[6]+'</p><p>Az atlasz szerinti elsődleges izomcsoportonként. A színek a sorozatok számát jelölik, az ábra nem méri a fáradtságot.</p><div class="scale"><span>1–3</span><span>4–8</span><span>9+</span></div><p>Be nem sorolható sorozat · '+unknown+'</p>'+list.map(([name,count])=>'<button class="part" aria-pressed="false" data-group="'+name+'">'+name+' <b>'+count+'</b></button>').join('')))
 let dispose=()=>{}
 function mount(){
  const $=s=>document.querySelector(s)
  const host=$('#anatomy'),label=$('#part'),button=$('#model')
  let selected='',repaint=()=>host.querySelectorAll('canvas').forEach((el,i)=>bodyMap(el,{value:selected},{angle:i*180,secondary:[],color:name=>tone(counts.get(name))}))
  function choose(name){
   selected=name===selected?'':name
   label.textContent=selected?selected+' · '+counts.get(selected)+' sorozat':'Heti sorozatok · összes izom'
   document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===selected)))
   repaint()
  }
  document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>choose(b.dataset.group))
  repaint()
  button.onclick=async()=>{
   button.disabled=true;button.textContent='Modell előkészítése…'
   try{
    const T=await import('./vendor/viewer.js')
    const gltf=await new T.GLTFLoader().loadAsync('vendor/anatomy.glb')
    if(!host.isConnected)return
    const model=gltf.scene,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.01,100)
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
    const parts=[]
    const size=()=>new T.Box3().setFromObject(model).getSize(new T.Vector3())
    if(size().z>size().y)model.rotation.x=-Math.PI/2
    model.scale.setScalar(2/size().y)
    model.position.sub(new T.Box3().setFromObject(model).getCenter(new T.Vector3()))
    model.traverse(o=>{
     if(!o.isMesh)return
     const name=(o.userData.name||o.name).replaceAll('_',' ').toLowerCase()
     o.userData.area=groups.find(([,re])=>re.test(name))?.[0]
     o.material=new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide})
     parts.push(o)
    })
    scene.add(model,new T.HemisphereLight(0xffffff,0x8292a3,1.65))
    const key=new T.DirectionalLight(0xffffff,2.1);key.position.set(3,5,4);scene.add(key)
    const canvas=renderer.domElement,controls=new T.OrbitControls(camera,canvas)
    controls.minDistance=.35;controls.maxDistance=8
    const draw=()=>renderer.render(scene,camera)
    const reset=(z=1)=>{controls.target.set(0,0,0);camera.position.set(0,0,z*3.6);controls.update();draw()}
    const resize=()=>{const w=host.clientWidth,h=Math.min(570,Math.round(w*1.52));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
    repaint=()=>{for(const p of parts){
     const g=p.userData.area
     p.material.color.set(selected?g===selected?'#c7ff35':'#394551':tone(counts.get(g)))
    }draw()}
    reset();repaint()
    host.replaceChildren(canvas);host.className='viewer';resize()
    const observer=new ResizeObserver(resize);observer.observe(host)
    controls.addEventListener('change',draw)
    let down
    canvas.onpointerdown=e=>down=[e.clientX,e.clientY]
    canvas.onclick=e=>{
     if(!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>6)return
     const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
     ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
     const hit=ray.intersectObjects(parts,false)[0]?.object
     if(hit?.userData.area)choose(hit.userData.area)
     else if(hit)label.textContent='Ez a rész nincs külön izomcsoporthoz rendelve.'
    }
    button.hidden=true;$('#camera').hidden=false
    $('#face').onclick=()=>reset();$('#rear').onclick=()=>reset(-1);$('#home3').onclick=()=>{choose(selected);reset()}
    label.textContent=parts.length+' modellrész · '+new Set(parts.map(p=>p.userData.area).filter(Boolean)).size+' azonosított izomcsoport'
    dispose=()=>{observer.disconnect();controls.dispose();parts.forEach(p=>{p.geometry.dispose();p.material.dispose()});renderer.dispose()}
   }catch(error){button.disabled=false;button.textContent='Újrapróbálás';label.textContent='A 3D nézethez WebGL2 és első alkalommal internet szükséges.';console.warn(error)}
  }
 }
 return {view,mount,close:()=>dispose()}
}