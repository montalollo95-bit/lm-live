// ---- "Mentre non c'eri" (chiesto dall'utente): in Preferiti, riaprendo l'app dopo almeno 5 minuti, le partite preferite con un gol o un rosso nuovo. Una riga per partita, solo il risultato più recente, niente marcatore. ----
const PE_MIN=5*60000,PE_MAX=6*36e5,PE_RIGHE=6;
let peFoto=null,pePrima=null,peOra=null,peUlt='';
try{const o=JSON.parse(localStorage.getItem('visto')||'null');if(o?.t&&o.s)pePrima=o}catch{}
const peStato=m=>[m.home.score,m.away.score,inMeno(m,'home'),inMeno(m,'away')].map(Number);
function peSalva(esce){ // cosa si è visto finora: solo su questo dispositivo; in sottofondo non si salva, l'utente non sta guardando
  if(document.hidden&&!esce||pePrima||!data.size||!lastOk||current()!==today())return;
  const s={...(peFoto?.k===today()?peFoto.s:{})};for(const m of[...data.values()].flat())if(isFav(m)&&m.state!=='pre')s[m.id]=peStato(m);
  peFoto={k:today(),t:Date.now(),s};try{localStorage.setItem('visto',JSON.stringify(peFoto))}catch{}
}
function peConfronta(){ // con i dati appena arrivati
  if(document.hidden)return;if(!pePrima){peSalva();return}
  if(view!=='fav'||current()!==today()||!lastOk||lastOk<peRientro||failed.length)return;
  const v=pePrima,via=peRientro-v.t;pePrima=null;
  if(via>=PE_MIN&&via<=PE_MAX){
    const ids=[];
    for(const m of[...data.values()].flat()){
      if(!isFav(m)||!played(m))continue;
      const old=v.s[m.id]||(+m.date>v.t-6e5?[0,0,0,0]:null),n=peStato(m);if(old&&n.some((x,i)=>x>old[i]))ids.push(m.id);
    }
    if(ids.length)peOra={ids,min:Math.round(via/60000)};
  }
  peSalva();
}
let peRientro=Date.now();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){peSalva(true);if(peFoto)peFoto.t=Date.now();try{if(peFoto)localStorage.setItem('visto',JSON.stringify(peFoto))}catch{}}
  else{peRientro=Date.now();if(peFoto&&peRientro-peFoto.t>=PE_MIN){pePrima=peFoto;peOra=null}}
});
const peQuanto=n=>n<60?`Negli ultimi ${n} minuti`:n<90?'Nell\'ultima ora':`Nelle ultime ${Math.round(n/60)} ore`;
function persoHTML(){
  const l=peOra&&view==='fav'&&current()===today()?[...data.values()].flat().filter((m,i,a)=>peOra.ids.includes(m.id)&&a.findIndex(x=>x.id===m.id)===i).sort((a,b)=>(b.state==='in')-(a.state==='in')||b.date-a.date):[];
  if(l.length)peUlt=`<section class="perso"><h2>Mentre non c'eri<button data-perso aria-label="Chiudi">×</button></h2><small>${peQuanto(peOra.min)}</small>${l.slice(0,PE_RIGHE).map(m=>`<button class="v" data-apri="${esc(m.id)}">${crest(m.home)}<span>${esc(m.home.name)}</span>${dieciHTML(m,'home')}<b>${m.home.score} - ${m.away.score}</b>${dieciHTML(m,'away')}<span>${esc(m.away.name)}</span>${crest(m.away)}</button>`).join('')}${l.length>PE_RIGHE?`<small>e altre ${l.length-PE_RIGHE}</small>`:''}</section>`;
  return`<div class="apre${l.length?' su':''}"${l.length?'':' aria-hidden="true"'}><div>${peUlt}</div></div>`;
}
document.addEventListener('click',e=>{if(e.target.closest('[data-perso]')){peOra=null;render()}const b=e.target.closest('[data-apri]');if(b)showCard(b.dataset.apri)});
