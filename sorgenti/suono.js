// ---- Suono al gol: solo ad app aperta, per preferiti, schedine e partita aperta ----
// I telefoni lasciano suonare una pagina solo dopo un tocco: ogni tocco, se serve, riattiva l'audio.
const SUONI={stadio:'Stadio',note:'Note'},suDati={};let suCtx=null,suUltimo=0;
const suScelto=()=>{const s=localStorage.getItem('suono');return Object.hasOwn(SUONI,s||'')?s:''};
function suPronto(){
  try{
    if(!suCtx){if(navigator.audioSession)navigator.audioSession.type='ambient';suCtx=new(window.AudioContext||window.webkitAudioContext)()}
    if(suCtx.state!=='running')suCtx.resume().catch(()=>{});
    const s=suScelto();if(s)suDati[s]??=fetch(`suoni/${s}.mp3`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((si,no)=>suCtx.decodeAudioData(b,si,no))).catch(e=>{console.warn(e);delete suDati[s]});
  }catch(e){console.warn(e)}
}
async function suona(){
  const s=suScelto();if(!s||!suCtx)return;const b=await suDati[s];if(!b)return;
  const n=suCtx.createBufferSource();n.buffer=b;n.connect(suCtx.destination);n.start();
}
function suonaGol(m){
  if(!suScelto()||document.hidden||Date.now()-suUltimo<2500||!(mia(m)||m.id===open||mine.leagues.includes(m.comp)||picks().some(p=>p.id===m.id)))return;
  suUltimo=Date.now();suona();
}
const suDentro=()=>{const s=suScelto();return`<button type="button" role="switch" aria-checked="${!!s}" data-suono><span><b>Suono al gol</b><small>Per i tuoi preferiti, le schedine e la partita aperta. Solo con l'app aperta</small></span><i></i></button>${s?`<div class="qualeSuono" role="group" aria-label="Scegli il suono">${Object.entries(SUONI).map(([k,n])=>`<button type="button" data-suono="${k}" aria-pressed="${s===k}">${n}</button>`).join('')}</div>`:''}`};
const suHTML=()=>`<div class="avvisi" id="suono">${suDentro()}</div>`;
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-suono]');
  if(b){const k=b.dataset.suono||(suScelto()?'':'stadio');try{k?localStorage.setItem('suono',k):localStorage.removeItem('suono')}catch{}$('suono').innerHTML=suDentro()}
  if(suScelto()&&(b||suCtx?.state!=='running')){suPronto();if(b)suona()}
});
