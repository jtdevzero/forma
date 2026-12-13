const cache='obsidian-lab-03';
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','lab.css','lab.js','studio.js','catalog.js','backup.js','mark.svg','app.webmanifest'])));
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(async c=>await c.match(e.request)||fetch(e.request)))}