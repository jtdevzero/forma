// Orthographic projection of a schematic articulated figure. Coordinates are arbitrary.
export function bodyMap(canvas,select,preview=null){
 const ctx=canvas.getContext('2d'),parts=[]
 const piece=(group,x,y,z,w,h,d)=>parts.push({group,x,y,z,w,h,d})
 piece('',0,40,0,24,32,24)
 piece('Nyak',0,77,0,14,20,13)
 piece('',0,128,0,54,49,26)
 piece('',0,183,0,37,48,22)
 piece('',0,229,0,44,28,26)
 for(const side of [-1,1]){
  const add=(g,x,...args)=>piece(g,x*side,...args)
  add('Csuklyásizom',22,94,-13,27,13,12)
  add('Mell',25,120,21,26,23,10)
  add('Hátközép',21,122,-22,24,28,10)
  add('Széles hátizom',33,151,-16,16,36,12)
  add('Derék',14,189,-19,14,31,9)
  for(let i=0;i<4;i++)add('Has',12,151+i*17,22,12,9,6)
  add('Váll',57,112,0,20,24,20)
  add('Bicepsz',67,153,9,14,28,12)
  add('Tricepsz',67,153,-9,15,32,12)
  add('Alkar',75,210,3,13,37,14)
  add('',80,256,7,10,19,10)
  add('Farizom',22,236,-18,24,27,18)
  add('Combközelítő',11,274,3,11,40,13)
  add('Combtávolító',40,263,0,10,37,15)
  add('Combfeszítő',28,285,12,21,53,18)
  add('Combhajlító',28,286,-12,20,52,16)
  add('',29,340,0,14,18,14)
  add('',31,390,3,12,51,10)
  add('Vádli',31,382,-9,16,40,15)
  add('',31,444,12,14,12,28)
 }
 let drawn=[],angle=0
 const rotation=preview?{value:preview.angle}:document.querySelector('#turn'),zoom=preview?{value:1}:document.querySelector('#zoom')
 function draw(){
  angle=Number(rotation.value)*Math.PI/180
  const c=Math.cos(angle),s=Math.sin(angle),k=+zoom.value
  ctx.clearRect(0,0,420,500)
  drawn=parts.map(p=>({...p,X:210+k*(p.x*c+p.z*s),Y:250+k*(p.y-230),Z:p.z*c-p.x*s,W:k*Math.hypot(p.w*c,p.d*s),H:k*p.h})).sort((a,b)=>a.Z-b.Z)
  if(!preview)document.querySelector('#region').textContent=select.value||'Minden izomcsoport'
  ctx.strokeStyle='#344145';ctx.lineWidth=.6
  for(let y=25;y<500;y+=25){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(420,y);ctx.stroke()}
  for(const p of drawn){
   const active=p.group&&p.group===select.value
   const secondary=preview&&p.group&&preview.secondary.includes(p.group)
   const grad=ctx.createRadialGradient(p.X-p.W*.32,p.Y-p.H*.35,0,p.X,p.Y,Math.max(p.W,p.H))
   grad.addColorStop(0,active?'#e4ff91':secondary?'#91d8ff':preview?.color?.(p.group)||'#87959c')
   grad.addColorStop(1,active?'#719c13':secondary?'#205597':'#1a242a')
   ctx.fillStyle=grad;ctx.strokeStyle='#101419';ctx.lineWidth=1.5
   ctx.beginPath();ctx.ellipse(p.X,p.Y,p.W,p.H,0,0,Math.PI*2);ctx.fill();ctx.stroke();if(active){ctx.save();ctx.clip();ctx.strokeStyle="#527e3080";ctx.lineWidth=.8;for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(p.X,p.Y-p.H);ctx.quadraticCurveTo(p.X+i*p.W*.45,p.Y,p.X,p.Y+p.H);ctx.stroke()}ctx.restore()}
  }
 }
 if(preview)return draw()
 rotation.oninput=zoom.oninput=draw
 select.addEventListener('input',draw)
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*420/r.width,y=(e.clientY-r.top)*500/r.height
  const hit=drawn.findLast(p=>((x-p.X)/p.W)**2+((y-p.Y)/p.H)**2<=1)
  if(hit?.group){select.value=hit.group;select.dispatchEvent(new Event('input'))}
 }
 draw()
}