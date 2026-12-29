// All'apertura si prende sempre la pagina più nuova dal sito, non la copia tenuta in memoria dal telefono.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request.url,{cache:'no-cache'}).catch(()=>fetch(e.request)))});
// Avvisi gol: arrivano anche ad app chiusa.
self.addEventListener('push',e=>{let a={};try{a=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(a.t||'LM LIVE',{body:a.b||'',tag:(a.id||'')+(a.g||''),icon:'stemmi/icona192.png',lang:'it'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
