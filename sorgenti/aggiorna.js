// L'app aperta dall'icona non si ricarica mai da sola: controlla se online c'è una versione più nuova e la prende solo quando l'app va in secondo piano, mai davanti agli occhi (chiesto dall'utente).
const VERS=__VERS__;
{
  let nuova=0,avvio=Date.now(),tocco=avvio,foto=0,visto=0;
  // Un giorno scelto a mano vale finché si usa l'app: dopo mezz'ora fuori, o se intanto è cambiata la data, si riparte da oggi (chiesto dall'utente).
  const vecchio=t=>!t||Date.now()-t>18e5||key(new Date(t))!==today();let via=document.hidden?Date.now():0;
  const torna=()=>{
    if(document.hidden){via=Date.now();return}
    const t=via;if(!t||day===null&&spDay===null||!vecchio(t))return via=0;
    if(!$('menu').hidden||document.querySelector('dialog[open]:not(#card,#nba)'))return; // sta scrivendo o scegliendo qualcosa: si aspetta il prossimo ritorno
    via=0;day=null;spDay=null;closeCard();if($('nba')?.open)$('nba').close();scrollTo({top:0,behavior:'instant'});load(true);
  };
  addEventListener('visibilitychange',torna,true); // prima degli altri, così non si richiede il giorno vecchio
  // Dopo la ricarica si torna allo stesso giorno e allo stesso punto della pagina.
  const ricarica=()=>{try{sessionStorage.setItem('ripresa',JSON.stringify({d:day,o:only,y:paginaChi().scrollTop,t:Date.now()}))}catch{}location.reload()};
  try{
    const p=JSON.parse(sessionStorage.getItem('ripresa'));sessionStorage.removeItem('ripresa');
    if(p&&!vecchio(p.t)){if(/^\d{4}-\d\d-\d\d$/.test(p.d)&&p.d!==today())day=p.d;only=!!p.o;let n=0;const i=setInterval(()=>{if(++n>40||tocco>avvio)return clearInterval(i);if(document.querySelector('.match')&&paginaChi().scrollHeight>=p.y+innerHeight){scrollTo(0,p.y);clearInterval(i)}},150)}
  }catch{}
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  const libera=()=>document.hidden&&Date.now()>foto&&$('menu').hidden&&!document.querySelector('dialog[open],:popover-open')&&!document.activeElement?.matches('input,textarea,select');
  const prendi=()=>{if(nuova<=VERS||!libera())return;try{const[v,q]=(sessionStorage.getItem('presa')||'0 0').split(' ');if(+v>=nuova&&Date.now()-(+q||0)<120000)return;sessionStorage.setItem('presa',nuova+' '+Date.now())}catch{return}ricarica()}; // se è tornata la pagina vecchia riprova, ma non più di una volta ogni 2 minuti
  const cerca=async subito=>{
    if(document.hidden||location.protocol==='file:')return;
    if(Date.now()-visto>30000||subito&&Date.now()-visto>5000){visto=Date.now();try{const r=await fetch(location.pathname,{cache:'no-cache'});if(r.ok)nuova=Math.max(nuova,+(await r.text()).match(/const VERS=(\d+)/)?.[1]||0)}catch{}}
  };
  document.querySelector('footer').insertAdjacentHTML('beforeend',`<div class="vers">Versione ${new Date(VERS*1000).toLocaleString('it-IT',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}<button id="aggiorna">Aggiorna</button></div>`);
  $('aggiorna').onclick=async()=>{$('aggiorna').textContent='Aggiorno…';try{await fetch(location.pathname,{cache:'reload'})}catch{}ricarica()};
  for(const t of['pointerdown','keydown','wheel','touchmove'])addEventListener(t,()=>{tocco=Date.now()},{capture:true,passive:true});
  document.addEventListener('click',e=>{if(e.target.closest?.('[data-carica],input[type=file]'))foto=Date.now()+300000},true);
  document.addEventListener('visibilitychange',()=>document.hidden?prendi():cerca(true));addEventListener('pageshow',e=>{if(e.persisted)cerca(true)});
  setTimeout(()=>cerca(false),4000);setInterval(()=>cerca(false),60000); // appena aperta c'è la copia salvata: si guarda subito se online ce n'è una più nuova
}
