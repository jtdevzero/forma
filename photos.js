const magic=new TextEncoder().encode('FORMA01')
async function keyFor(password,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
export async function seal(bytes,password){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(password,salt),bytes)
 return new Blob([magic,salt,iv,data])
}
export async function open(bytes,password){
 const a=new Uint8Array(bytes)
 if(a.length<51||magic.some((x,i)=>a[i]!==x))throw Error()
 return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(23,35)},await keyFor(password,a.slice(7,23)),a.slice(35))
}
export function photos(today,say){
 const host=document.createElement('article')
 host.innerHTML='<h2>Fejlődési fotók</h2><p>A kép csak ezen az eszközön nyílik meg. Mentéskor külön titkosított fájlt kapsz. Az eredeti fotó változatlanul megmarad. A fájl jelszó nélkül nem állítható vissza, a naplómentés nem tartalmazza.</p><form><label>Kép vagy .forma fájl<input type="file" name="photo" required accept="image/jpeg,image/png,image/webp,.forma"></label><label>Jelszó · legalább 12 karakter<input type="password" name="pass" required minlength="12" autocomplete="off"></label><button>Kép titkosítása és letöltése</button><button value="show">Titkosított kép megnyitása</button></form><div class="compare"></div><button hidden>Képek bezárása</button>'
 document.querySelector('main').append(host)
 const form=host.querySelector('form'),area=host.querySelector('.compare'),clear=host.lastChild
 clear.onclick=()=>{area.replaceChildren();clear.hidden=true;form.reset()}
 form.onsubmit=async e=>{
  e.preventDefault()
  const file=form.elements.photo.files[0],pass=form.elements.pass.value,show=e.submitter?.value==='show'
  if(file.size>16*1024*1024)return say('Legfeljebb 16 MB-os fájl választható.')
  try{
   const bytes=await file.arrayBuffer()
   const bitmap=await createImageBitmap(new Blob([show?await open(bytes,pass):bytes]))
   const c=document.createElement('canvas'),s=Math.min(1,1800/Math.max(bitmap.width,bitmap.height))
   c.width=Math.max(1,bitmap.width*s);c.height=Math.max(1,bitmap.height*s)
   c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
   if(!host.isConnected)return
   if(show){
    if(area.children.length>=2)area.firstChild.remove()
    area.append(c);clear.hidden=false
   }else{
    const img=await new Promise(r=>c.toBlob(r,'image/jpeg',.9))
    const a=document.createElement('a')
    a.href=URL.createObjectURL(await seal(await img.arrayBuffer(),pass))
    a.download='forma-'+today+'.forma';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   }
   form.reset()
  }catch{say('Ellenőrizd a fájlt és a jelszót.')}
 }
}
