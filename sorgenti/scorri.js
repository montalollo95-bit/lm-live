// ---- Scorri tra le partite (chiesto dall'utente): con una partita aperta, il dito di lato passa alla successiva o alla precedente dell'elenco ----
function scorri(c,{aperta,apri,vicina,blocca=()=>false}){
  let da=null,via=null,x=0,w=0,chi=null,fermo=false;
  const scorrevole=t=>{for(let e=t;e&&e!==c;e=e.parentElement)if(e.scrollWidth>e.clientWidth+2&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false};
  const sposta=(v,ms)=>{for(const[e,k]of[[c,chi?.d*w||0],[chi?.foto,0]])if(e){e.style.transition=ms?`transform ${ms}ms cubic-bezier(.25,.8,.35,1)`:'none';e.style.transform=`translateX(${v+k}px)`}};
  const pulisci=()=>{chi?.foto?.parentElement.remove();chi=null;c.style.transition=c.style.transform='';fermo=false};
  // La partita di adesso diventa una copia ferma che esce, quella vera mostra già la vicina e le sta accanto.
  function prepara(d){
    const id=vicina(d);if(!id)return;
    const r=c.getBoundingClientRect(),su=c.scrollTop,o=document.createElement('div'),f=c.cloneNode(true),prima=aperta();
    o.popover='manual';o.className='foto';const q=f.querySelector('.meteo canvas'),v=c.querySelector('.meteo canvas');if(q&&v)q.getContext('2d').drawImage(v,0,0);
    f.setAttribute('open','');f.inert=true;f.style.cssText=`position:absolute;inset:auto;margin:0;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;max-height:none`;
    o.append(f);c.after(o);o.showPopover();f.scrollTop=su;chi={d,foto:f,prima,su};apri(id);c.scrollTop=0;
  }
  // Cambiando partita l'elemento sotto il dito può sparire: i movimenti si ascoltano su di lui, che li riceve comunque.
  c.addEventListener('touchstart',e=>{
    if(e.touches[0].clientX<22||!c.showPopover||fermo||blocca()||e.touches.length>1||scorrevole(e.target)||e.target.closest('.barra i')){da=null;return}
    da=[e.touches[0].clientX,e.touches[0].clientY,Date.now()];via=null;x=0;w=innerWidth;
    const t=e.target,via2=()=>{t.removeEventListener('touchmove',muovi);for(const n of['touchend','touchcancel'])t.removeEventListener(n,basta)},basta=e=>{via2();fine(e)};
    t.addEventListener('touchmove',muovi,{passive:false});for(const n of['touchend','touchcancel'])t.addEventListener(n,basta);
  },{passive:true});
  c.addEventListener('touchmove',()=>{},{passive:false});
  const muovi=e=>{
    if(!da)return;if(e.touches.length>1&&!via){da=null;return}
    const dx=e.touches[0].clientX-da[0],dy=e.touches[0].clientY-da[1];
    if(via===null){if(Math.hypot(dx,dy)<9)return;if(Math.abs(dx)<Math.abs(dy)*1.4){da=null;return}via=dx<0?1:-1;prepara(via)}
    e.preventDefault();x=via>0?Math.min(0,dx):Math.max(0,dx);sposta(chi?x:x*.22);
  };
  const fine=e=>{
    if(!da||via===null){da=null;return}
    const veloce=Math.abs(x)/(Date.now()-da[2])>.45&&Math.abs(x)>30,passa=chi&&e.type==='touchend'&&(Math.abs(x)>w*.28||veloce);da=null;fermo=true;
    sposta(passa?-chi.d*w:0,240);
    setTimeout(()=>{if(chi&&!passa){const{prima,su}=chi;if(aperta())apri(prima);c.scrollTop=su}pulisci()},250);
  };
  c.addEventListener('close',()=>{da=null;pulisci()});
}
// Calcio: solo partite dello stesso campionato (richiesta dell'utente): alla prima e all'ultima ci si ferma.
scorri($('card'),{aperta:()=>open,apri:id=>showCard(id),blocca:()=>document.body.classList.contains('side')||trail.length>0,vicina(d){const k=find(open)?.comp,l=[...new Set([...$('main').querySelectorAll('.match:not(.seguite *)')].map(a=>a.dataset.id))].filter(id=>inList(id)?.comp===k),i=l.indexOf(open);return i<0?null:l[i+d]||null}});
