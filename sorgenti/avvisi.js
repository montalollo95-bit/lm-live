// ---- Avvisi gol: notifiche anche ad app chiusa, dal servizio su Cloudflare (cartella avvisi/) ----
// Finché l'indirizzo è vuoto non compare niente nell'app. Al servizio vanno solo i codici ESPN di squadre, campionati e partite: mai le giocate.
const AVVISI=''; // esempio: https://lm-live-avvisi.nome.workers.dev
let avStato='',avUltimo='',avBusy=false;
const avAcceso=()=>!!AVVISI&&localStorage.getItem('avvisi')==='1';
const avPuo=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const avNumero=x=>/^\d+$/.test(x);
function avSegue(){
  const dopo=plus(today(),-1);
  return{squadre:Object.keys(mine.teams).filter(avNumero).sort(),leghe:Object.entries(IDS).filter(([,s])=>mine.leagues.includes(s)).map(([n])=>n),
    partite:[...new Set([...Object.keys(mine.games).filter(id=>mine.games[id].slice(0,10)>=dopo),...picks().filter(p=>(p.k||'')>=dopo).map(p=>p.id)])].filter(id=>avNumero(id||'')).sort()};
}
async function avChiedi(via,corpo){
  const r=await fetch(AVVISI+via,{method:corpo?'POST':'GET',headers:corpo?{'content-type':'application/json'}:{},body:corpo&&JSON.stringify(corpo),signal:AbortSignal.timeout(12000)}),j=await r.json();
  if(!r.ok||j.err)throw Error(j.err||r.status);return j;
}
async function avIscrizione(){
  const sw=await navigator.serviceWorker.ready,{chiave}=await avChiedi('/chiave'),k=Uint8Array.from(atob(chiave.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  let s=await sw.pushManager.getSubscription();const v=s?.options?.applicationServerKey;
  if(s&&v&&String(new Uint8Array(v))!==String(k)){await s.unsubscribe();s=null} // il servizio è stato rifatto: serve una nuova iscrizione
  return s||sw.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
}
async function avManda(){
  const segue=avSegue(),t=JSON.stringify(segue);if(t===avUltimo)return;
  await avChiedi('/iscrivi',{sub:(await avIscrizione()).toJSON(),segue});avUltimo=t;
}
async function avTocca(){
  if(avBusy)return;avBusy=true;
  try{
    if(avAcceso()){
      localStorage.removeItem('avvisi');avUltimo='';avStato='';avDisegna();
      const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s){await avChiedi('/togli',{endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe()}
      return;
    }
    if(!avPuo()){avStato=/iPhone|iPad/.test(navigator.userAgent)?'Su iPhone funziona solo aprendo LM LIVE dall\'icona sulla schermata Home: in Safari tocca Condividi, poi "Aggiungi alla schermata Home".':'Questo browser non permette le notifiche.';return}
    if(await Notification.requestPermission()!=='granted'){avStato='Le notifiche sono bloccate: accendile per LM LIVE nelle impostazioni del telefono.';return}
    avStato='Attivo…';avDisegna();avUltimo='';await avManda();localStorage.setItem('avvisi','1');avStato='';
    await avChiedi('/prova',{endpoint:(await avIscrizione()).endpoint});
  }catch(e){console.warn(e);avStato='Non riuscito. Riprova tra poco.'}
  finally{avBusy=false;avDisegna()}
}
const avDentro=()=>`<button type="button" role="switch" aria-checked="${avAcceso()}" data-avvisi><span><b>Avvisi gol</b><small>Gol, espulsioni e risultato finale dei tuoi preferiti e delle schedine, anche ad app chiusa</small></span><i></i></button>${avStato?`<p>${esc(avStato)}</p>`:''}`;
const avHTML=()=>AVVISI?`<div class="avvisi">${avDentro()}</div>`:'';
function avDisegna(){const d=document.querySelector('#preferiti .avvisi');if(d)d.innerHTML=avDentro()}
if(AVVISI){
  document.addEventListener('click',e=>{if(e.target.closest('[data-avvisi]'))avTocca()});
  const tieni=()=>{if(avAcceso()&&!avBusy&&avPuo()&&Notification.permission==='granted')avManda().catch(()=>{})}; // se cambiano preferiti o schedine, lo dice al servizio
  setInterval(tieni,15000);setTimeout(tieni,3000);document.addEventListener('visibilitychange',tieni);
}
