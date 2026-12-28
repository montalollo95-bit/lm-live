// All'apertura si prende sempre la pagina più nuova dal sito, non la copia tenuta in memoria dal telefono.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request.url,{cache:'no-cache'}).catch(()=>fetch(e.request)))});
