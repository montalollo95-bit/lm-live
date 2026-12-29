// All'apertura si prende la pagina più nuova dal sito; se la rete ci mette più di 0,8 secondi (o manca) si apre subito l'ultima copia, e l'app si aggiorna poi da sola.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const PAGINA=new URL('./',self.location).href;
async function apri(e){
  const rete=fetch(e.request.url,{cache:e.request.mode==='navigate'?'no-cache':e.request.cache}).then(async r=>{if(r.ok){const c=await caches.open('pagina');await c.put(PAGINA,r.clone())}return r});
  e.waitUntil(rete.catch(()=>{}));
  if(e.request.mode!=='navigate')return rete;
  const lenta=new Promise(r=>setTimeout(r,800)).then(()=>caches.match(PAGINA)).then(c=>c||rete);
  return Promise.race([rete,lenta]).catch(async()=>await caches.match(PAGINA)||fetch(e.request));
}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='GET'&&u.origin+u.pathname===PAGINA)e.respondWith(apri(e))});
// Avvisi gol: arrivano anche ad app chiusa.
self.addEventListener('push',e=>{let a={};try{a=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(a.t||'LM LIVE',{body:a.b||'',tag:(a.id||'')+(a.g||''),icon:'stemmi/icona192.png',lang:'it'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
