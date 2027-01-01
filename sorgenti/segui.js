// ---- Seguite (scelto dall'utente): trascinando una riga verso destra la partita va nella sezione "Seguite", sotto i menù, solo in Partite. Stessi colori delle altre righe ----
let seguite=[],seVia='',seViaTimer=0,seGiro=false;
const seVale=m=>m.date-Date.now()>-6*3600000; // spariscono da sole 6 ore dopo il fischio d'inizio
try{seguite=(JSON.parse(localStorage.getItem('seguite'))||[]).map(m=>({...m,date:new Date(m.date)})).filter(seVale)}catch{}
const seSalva=()=>{try{localStorage.setItem('seguite',JSON.stringify(seguite))}catch{}};
const seTrova=id=>seguite.find(m=>m.id===id);
const seLista=()=>sport==='calcio'?seguite:spSeg[sport],seCe=id=>seLista().find(m=>m.id===id); // ogni sport ha le sue
const sePuo=m=>!!m&&!isFl(m.id)&&!m.old&&(!!seCe(m.id)||m.state!=='post'); // niente FlashScore: costerebbe chiamate
const PUNTINA='<svg class="puntina" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 4 4v2H6v-2l4-4z"></path><path d="M12 15v6"></path></svg>';
function seHTML(){ // il contenitore c'è sempre: aggiungere o togliere una partita non sposta gli altri campionati sotto
  const vive=new Map([...data.values()].flat().map(m=>[m.id,m])),o={in:0,pre:1,post:2};
  seguite=seguite.filter(seVale).map(m=>vive.get(m.id)||m);
  const l=[...seguite].sort((a,b)=>o[a.state]-o[b.state]||a.date-b.date);
  if(l.length)seVia=`<section class="seguite"><h2>${PUNTINA}Seguite</h2><div class="grid">${l.map(matchHTML).join('')}</div></section>`;
  return`<div class="apre seg${l.length?' su':''}"><div>${seVia}</div></div>`;
}
// Nessuno scatto: se la sezione è fuori vista la pagina resta ferma dov'è, se è in vista si allarga e si stringe piano.
function seCambia(m){
  const c=!!seCe(m.id),box=()=>document.querySelector('.apre.seg'),righe=()=>[...document.querySelectorAll('.seguite :is(.match,.tn)')],b0=box(),h0=b0?.offsetHeight||0;
  const fuori=!!b0&&b0.getBoundingClientRect().bottom<=0,prima=new Map(righe().map(a=>[a.dataset.id||a.dataset.sp,a.getBoundingClientRect().top]));
  clearTimeout(seViaTimer);const nuove=c?seLista().filter(x=>x.id!==m.id):[...seLista(),m];if(sport==='calcio'){seguite=nuove;seSalva()}else{spSeg[sport]=nuove;spSegSalva()}
  const R=paginaChi();R.style.overflowAnchor='none'; // alcuni browser correggono già da soli: qui si fa una volta sola
  if(b0)b0.style.transition='none';render();
  const b=box();if(b){
    b.style.transition='none';const h1=b.offsetHeight,t={duration:420,easing:'cubic-bezier(.3,.1,.2,1)'};
    if(fuori)scrollBy({top:h1-h0,behavior:'instant'});
    else if(h1!==h0){
      b.animate([{height:h0+'px',overflow:'hidden',opacity:h0?1:0},{height:h1+'px',overflow:'hidden',opacity:h1?1:0}],t);
      for(const a of righe()){const y=prima.get(a.dataset.id||a.dataset.sp),d=y==null?0:y-a.getBoundingClientRect().top;if(y==null)a.animate([{opacity:0},{opacity:1}],t);else if(d)a.animate([{transform:`translateY(${d}px)`},{transform:'none'}],t)}
    }
    requestAnimationFrame(()=>{b.style.transition=''});
  }
  setTimeout(()=>{R.style.overflowAnchor=''},500);
  if(!seLista().length)seViaTimer=setTimeout(()=>{if(!seLista().length){seVia='';render()}},500);
  toast(c?`${m.home.name} - ${m.away.name}: tolta dalle seguite`:`${m.home.name} - ${m.away.name}: aggiunta alle Seguite`);clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').textContent=''},2600);
}
// Le seguite che non sono nel giorno o nel campionato mostrato si chiedono a parte, solo mentre si guarda Partite.
async function seAggiorna(){
  if(sport!=='calcio'||!seguite.length||document.hidden||seGiro||view!=='tutte')return;
  const c=new Set([...data.values()].flat().map(m=>m.id)),q=seguite.filter(m=>!c.has(m.id)&&m.state!=='post'&&m.date-Date.now()<600000);
  if(!q.length)return seSalva();
  seGiro=true;
  const res=await Promise.allSettled([...Map.groupBy(q,m=>m.comp+'|'+key(m.date)).values()].map(([m])=>fetchLeague(m.comp,key(m.date))));
  const nuove=new Map(res.flatMap(r=>r.value||[]).map(m=>[m.id,m]));
  seguite=seguite.map(m=>nuove.has(m.id)&&!c.has(m.id)?daTabellone(nuove.get(m.id)):m);seGiro=false;seSalva();render();
}
setInterval(seAggiorna,LIVE);document.addEventListener('visibilitychange',()=>{if(!document.hidden)seAggiorna()});
// Il gesto: la riga si sposta con un'animazione guidata dal dito, così gli aggiornamenti dei dati non la fanno saltare.
{
  const SOGLIA=88,MAX=130,LARGO=106,taglio=v=>`inset(0 ${Math.max(0,LARGO+8-v)}px 0 0 round 12px)`;let g=null,dito=0; // dito: ultimo tocco, per ignorare il finto mouse che il telefono manda dopo
  const mostra=()=>{const v=Math.max(0,g.x);g.an.currentTime=v;let e=$('trascina');if(!e){e=document.createElement('div');e.id='trascina';document.body.append(e)}
    if(!g.pronta){e.innerHTML=PUNTINA+`<span>${seCe(g.m.id)?'Togli':'Segui'}</span>`;g.pronta=true}
    e.style.cssText=`left:${g.r.left}px;top:${g.r.top}px;height:${g.r.height}px;width:${LARGO}px;clip-path:${taglio(v)}`;e.className=v>=SOGLIA?'si':''};
  const parte=(a,x,y)=>{const m=a&&!a.closest('#sbircia')&&(sport==='calcio'?(view==='tutte'||view==='fav')&&inList(a.dataset.id):spDi(a.dataset.sp));g=sePuo(m)&&x>=22&&!sbId?{a,m,da:[x,y],t:Date.now(),via:null}:null};
  const muove=(x,y)=>{
    if(!g)return false;const dx=x-g.da[0],dy=y-g.da[1];
    if(g.via===null){
      if(Math.hypot(dx,dy)<14)return false;if(dx<Math.abs(dy)*2.2||sbId){g=null;return false}
      clearTimeout(sbAtt);g.via=true;g.da=[x,y];g.r=g.a.getBoundingClientRect();g.an=g.a.animate([{transform:'none'},{transform:`translateX(${MAX}px)`}],{duration:MAX,fill:'both'});g.an.pause();
    }
    const v=x-g.da[0];g.x=v<=SOGLIA?v:Math.min(MAX,SOGLIA+(v-SOGLIA)*.35);mostra();return true;
  };
  const lascia=ok=>{
    const k=g;g=null;if(!k?.via)return false;
    const si=ok&&k.x>=SOGLIA,e=$('trascina'),v=Math.max(0,k.x),t={duration:320,easing:'cubic-bezier(.25,.8,.35,1)'};
    k.an.cancel();k.a.animate([{transform:`translateX(${v}px)`},{transform:'none'}],t);e.animate([{clipPath:taglio(v)},{clipPath:taglio(0)}],t).onfinish=()=>{if(!g?.via)e.style.width='0'};
    if(si)setTimeout(()=>seCambia((sport==='calcio'?inList(k.m.id):spDi(k.m.id))||k.m),330);sbFine=Date.now();return true;
  };
  $('main').addEventListener('touchstart',e=>{
    dito=Date.now();
    if(e.touches.length>1){lascia(false);return}
    const t=e.target;parte(t.closest('.match,.tn'),e.touches[0].clientX,e.touches[0].clientY);if(!g)return;
    const mv=e=>{if(muove(e.touches[0].clientX,e.touches[0].clientY))e.preventDefault()},fi=e=>{dito=Date.now();t.removeEventListener('touchmove',mv);for(const n of['touchend','touchcancel'])t.removeEventListener(n,fi);lascia(e.type==='touchend')};
    t.addEventListener('touchmove',mv,{passive:false});for(const n of['touchend','touchcancel'])t.addEventListener(n,fi);
  },{passive:true});
  $('main').addEventListener('mousedown',e=>{if(e.button||Date.now()-dito<1000)return;parte(e.target.closest('.match,.tn'),e.clientX,e.clientY)});
  addEventListener('mousemove',e=>{if(g&&!e.buttons)return void lascia(false);if(muove(e.clientX,e.clientY))e.preventDefault()});
  addEventListener('mouseup',()=>lascia(true));
  $('main').addEventListener('dragstart',e=>{if(e.target.closest?.('.match,.tn'))e.preventDefault()}); // col mouse, partendo dallo stemma, il browser trascinava l'immagine
}
