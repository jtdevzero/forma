const cache='obsidian-lab-18';
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','lab.css','lab.js','photos.js','hub.js','coach.js','strength.webp','motion.js','cardio.webp','measure.js','welcome.js','icon-192.png','icon-512.png','vault.js','identity.js','anatomy.js','ASSETS.md','live.js','studio.js','program.js','catalog.js','backup.js','body.js','analytics.js','mark.svg','sprint.webp','inspector.js','atlas.webp','app.webmanifest'])));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^obsidian-lab-\d+$/.test(k)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(async c=>{
 const hit=await c.match(e.request)
 if(hit)return hit
 const r=await fetch(e.request)
 if(r.ok&&e.request.url.startsWith(self.registration.scope+'vendor/'))try{await c.put(e.request,r.clone())}catch{}
 return r
}))}