const variants={'Barbell_Curl':'Dumbbell_Bicep_Curl','EZ-Bar_Curl':'Dumbbell_Bicep_Curl','Hammer_Curls':'Dumbbell_Bicep_Curl','Chin-Up':'Pullups','Push-Ups_-_Close_Triceps_Position':'Pushups','Close-Grip_Barbell_Bench_Press':'Barbell_Bench_Press_-_Medium_Grip','Standing_Military_Press':'Dumbbell_Shoulder_Press'}
// Planar forward kinematics. Each link has fixed length, angles are in degrees.
export const motions=[...Object.keys(variants),'Pushups','Pullups','Dumbbell_Bench_Press','Barbell_Bench_Press_-_Medium_Grip','Crunches','Bodyweight_Squat','Barbell_Squat','Dumbbell_Bicep_Curl','Side_Lateral_Raise','Dumbbell_Shoulder_Press','Leg_Extensions']
export function motion(dialog,kind){
 if(Object.hasOwn(variants,kind)){
  kind=variants[kind]
  const note=document.createElement('p');note.textContent='Mozgáscsalád szemléltetése. A fogás, a testhelyzet és az eszköz eltérhet.';dialog.querySelector('#demo')?.before(note)
 }
 const canvas=dialog.querySelector('#demo')
 if(!canvas)return
 const ctx=canvas.getContext('2d'),toggle=dialog.querySelector('#play'),slider=dialog.querySelector('#phase')
 const polar=([x,y],r,degrees)=>[x+r*Math.cos(degrees*Math.PI/180),y+r*Math.sin(degrees*Math.PI/180)]
 function line(a,b,w,color){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 function paint(t){
  ctx.clearRect(0,0,480,400)
  const lime='#c7ff35',bone='#abc3cf',ink='#42535f'
  line([32,366],[448,366],3,ink)
  const dot=(p,r,c)=>{ctx.beginPath();ctx.fillStyle=c;ctx.arc(...p,r,0,Math.PI*2);ctx.fill()}
  const bent=(a,b,len,side)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
   const k=side*Math.sqrt(Math.max(0,len*len-d*d/4))/Math.max(1,d)
   const joint=[(a[0]+b[0])/2-dy*k,(a[1]+b[1])/2+dx*k]
   line(a,joint,15,lime);line(joint,b,12,lime);dot(joint,4,ink)
  }
  if(kind==='Pushups'){
   const toe=[66,356],angle=-22+15*t,hip=polar(toe,166,angle),shoulder=polar(toe,274,angle)
   line(toe,hip,21,bone);line(hip,shoulder,32,bone)
   dot(polar(shoulder,36,angle),19,bone)
   bent(shoulder,[325,355],52,1);line([322,356],[349,356],11,bone)
   return
  }
  if(kind==='Pullups'){
   line([98,49],[382,49],10,ink)
   const h=161-83*t
   dot([240,h-32],19,bone);line([240,h],[240,h+89],40,bone)
   for(const s of [-1,1]){
    const shoulder=[240+s*34,h]
    line([240,h],shoulder,23,bone)
    bent(shoulder,[240+s*67,49],59,s)
    line([240+s*13,h+89],[240+s*20,h+191],22,bone)
   }
   return
  }
  if(kind==='Crunches'||kind.includes('Bench_Press')){
   const crunch=kind==='Crunches',y=crunch?343:250,angle=crunch?-34*t:0
   if(!crunch){line([56,278],[252,278],18,ink);line([130,280],[130,356],14,ink)}
   const hip=[245,y],shoulder=polar(hip,107,180-angle)
   line(hip,shoulder,32,bone);dot(polar(shoulder,36,180-angle),18,bone)
   const knee=crunch?[313,272]:[330,255]
   line(hip,knee,22,bone);line(knee,[360,354],17,bone)
   if(crunch){line(shoulder,polar(shoulder,90,angle),13,lime);line(hip,shoulder,8,lime)}
   else{const hand=[145,142+73*t];bent(shoulder,hand,55,1);dot(hand,kind==='Dumbbell_Bench_Press'?16:26,ink)}
   return
  }
  const seated=kind==='Leg_Extensions',squat=kind.endsWith('Squat')
  if(seated){line([110,278],[245,278],16,ink);line([150,278],[150,360],12,ink)}
  for(const s of [-1,1]){
   const ankle=[240+s*(squat?5:28),354]
   const knee=seated?[255,260]:polar(ankle,88,-90+(squat?30*t:0))
   const hip=seated?[165,260]:polar(knee,90,-90-(squat?82*t:0))
   const shoulder=polar(hip,kind==='Dumbbell_Shoulder_Press'?78:100,-90+(squat?38*t:0))
   const neck=polar(shoulder,32,-90+(squat?18*t:0))
   const foot=seated?polar(knee,88,90-85*t):ankle
   const color=s===1||squat||seated||kind==='Dumbbell_Bicep_Curl'?bone:ink
   line(foot,[foot[0]+22,foot[1]+4],12,color)
   line(foot,knee,18,seated?lime:color);line(knee,hip,24,squat?lime:color)
   line(hip,shoulder,30,color);line(shoulder,neck,12,color);ctx.fillStyle=color;ctx.beginPath();ctx.arc(...neck,18,0,Math.PI*2);ctx.fill()
   let upper=83,lower=80
   if(squat){upper=52-52*t;lower=upper}
   if(kind==='Barbell_Squat'){upper=60;lower=-109;line([shoulder[0]-30,shoulder[1]],[shoulder[0]+10,shoulder[1]],12,ink)}
   if(kind==='Dumbbell_Bicep_Curl'){upper=90;lower=76-139*t}
   if(kind==='Side_Lateral_Raise'){upper=80-80*t;lower=upper+6}
   if(kind==='Dumbbell_Shoulder_Press'){upper=5-77*t;lower=-90}
   if(seated){upper=100;lower=60}
   const elbow=polar(shoulder,48,upper),hand=polar(elbow,46,lower)
   const arm=squat||seated?color:lime
   line(shoulder,elbow,13,arm);line(elbow,hand,11,arm)
   if(!squat&&!seated)line(hand,hand,20,'#f3f5f7')
   for(const joint of [hip,knee,shoulder,elbow]){
    ctx.beginPath();ctx.fillStyle='#192025';ctx.arc(...joint,4,0,Math.PI*2);ctx.fill()
   }
   if(squat||seated||kind==='Dumbbell_Bicep_Curl')break
  }
 }
 let frame,start
 const pause=()=>{cancelAnimationFrame(frame);frame=null;toggle.textContent='Lejátszás'}
 function play(time){
  if(!dialog.open)return pause()
  if(start==null)start=time
  const t=(1-Math.cos((time-start)*Math.PI/1800))/2
  paint(t);slider.value=Math.round(t*100);frame=requestAnimationFrame(play)
 }
 toggle.onclick=()=>{if(frame)return pause();start=null;frame=requestAnimationFrame(play);toggle.textContent='Szünet'}
 slider.oninput=()=>{pause();paint(+slider.value/100)}
 dialog.addEventListener('close',pause,{once:true});paint(0)
}