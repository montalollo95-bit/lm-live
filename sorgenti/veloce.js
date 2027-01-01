// ---- Ingresso ESPN più rapido: segna minuto (e, quando può, punteggio) prima del tabellone. Le due fonti si usano insieme e vince la più avanti ----
const RAPIDO='https://sports.core.api.espn.com/v2/sports/soccer/leagues/all/events/',RAPIDE=8; // partite seguite: prima quella aperta, poi preferite e campionati principali
const rapidi=new Map(); // id -> ultimo dato rapido {at,per,clock,code,h,a} e protezioni {base,stop,avanti}
// Quanto è avanti la partita: tempo, minuto, recupero; l'intervallo viene dopo tutto il tempo giocato.
const passo=x=>{const [a,b]=String(x.clock||'').match(/\d+/g)||[0];return(x.per||0)*1000+(/HALFTIME/.test(x.code)?900:+a+(+b||0)/100)};
// Da chiamare con i dati appena arrivati dal tabellone.
function daTabellone(m){
  const f=rapidi.get(m.id)||{},b=f.base;
  m.base={h:m.home.score,a:m.away.score,clock:m.clock,per:m.per,code:m.code,state:m.state};
  if(b&&(m.base.h<b.h||m.base.a<b.a))f.stop=Date.now()+120000; // gol annullato: per due minuti fa fede il tabellone
  f.base=m.base;rapidi.set(m.id,f);return affretta(m);
}
function affretta(m){
  const f=rapidi.get(m.id),b=m.base,ora=Date.now();if(!b||!f)return m;
  Object.assign(m,{clock:b.clock,per:b.per,code:b.code,state:b.state});m.home.score=b.h;m.away.score=b.a;
  if(b.state==='post'||!f.at||ora-f.at>25000||f.state!=='in'||/POSTPONED|CANCEL|ABANDON|SUSPEND|DELAY/.test(b.code))return m;
  if(b.state==='pre'||passo(f)>passo(b))Object.assign(m,{clock:f.clock,per:f.per,code:f.code,state:'in'});
  const piu=f.h>=b.h&&f.a>=b.a&&f.h+f.a>b.h+b.a;
  if(!piu)f.avanti=0;else{f.avanti||=ora;if(ora>(f.stop||0)&&ora-f.avanti<300000){m.home.score=f.h;m.away.score=f.a}} // se il tabellone non conferma entro 5 minuti, si torna al suo
  return m;
}
async function chiediRapido(m){
  const g=async p=>{const r=await fetch(`${RAPIDO}${m.id}/competitions/${m.id}/${p}`,{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error(r.status);return r.json()};
  const [s,h,a]=await Promise.all([g('status'),g(`competitors/${m.home.id}/score`),g(`competitors/${m.away.id}/score`)]);
  if(!Number.isFinite(h.value)||!Number.isFinite(a.value)||!s.type)throw Error('dati');
  rapidi.set(m.id,{...rapidi.get(m.id),at:Date.now(),state:s.type.state,code:s.type.name,per:s.period,clock:s.displayClock,h:h.value,a:a.value,ko:0});
}
let giro=false,giroDa=0;
async function corri(){
  if(giro&&Date.now()-giroDa<15000||nascosta())return;giro=true;const da=giroDa=Date.now();
  try{
    const peso=m=>m.id===open?0:isFav(m)?1:MAIN.includes(m.comp)?2:3,ora=Date.now();
    // Finché il tabellone non è arrivato si seguono anche le copie delle schedine.
    const copie=()=>{if(view!=='sel')return[];const c=new Set([...data.values()].flat().map(m=>m.id));return picks().filter(p=>p.m&&!c.has(p.id)).map(p=>p.m)};
    const vive=()=>[...[...data.values()].flat(),...copie()].filter(m=>m.base&&(m.base.state==='in'||m.base.state==='pre'&&soon(m)&&m.date<=ora)&&m.home.id&&m.away.id);
    const chi=[...new Map(vive().filter(m=>(rapidi.get(m.id)?.riposo||0)<ora).map(m=>[m.id,m])).values()].sort((x,y)=>peso(x)-peso(y)).slice(0,RAPIDE);
    if(!chi.length)return;
    const res=await Promise.allSettled(chi.map(chiediRapido));
    // Partite che questo ingresso non copre: dopo tre errori si lasciano stare per dieci minuti.
    res.forEach((r,i)=>{if(r.status==='rejected'){const f=rapidi.get(chi[i].id)||{};f.ko=(f.ko||0)+1;if(f.ko>2){f.ko=0;f.riposo=Date.now()+600000}rapidi.set(chi[i].id,f)}});
    const ids=new Set(chi.map(m=>m.id)),news=[];let nuovo=false;
    for(const m of vive())if(ids.has(m.id)){const v=()=>[m.state,m.code,m.clock,m.home.score,m.away.score].join(),p=v();affretta(m);if(rapidi.get(m.id)?.at>ora)visti.set(m.id,Date.now());if(v()!==p||m.state==='in'&&!data.size){nuovo=true;news.push(...compare([m]))}}
    if(nuovo)render();if(news.length)toast(news.join(' · '));
  }finally{if(da===giroDa)giro=false}
}
setInterval(corri,LIVE);
