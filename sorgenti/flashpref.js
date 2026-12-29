// ---- FlashScore nei Preferiti: solo per squadre e campionati scelti dall'utente che ESPN non ha, e solo mentre si guardano i Preferiti ----
// Campionato: "fl:Paese|Nome". Squadra: codice "fl-…" e nome "Squadra (Paese)". Così si riconoscono anche su un altro dispositivo.
function flLega(s){const x=String(s).match(/^fl:([^|<>]{1,40})\|([^|<>]{1,80})$/);if(x){NAMES[s]??=flIt(x[2]);TERRA[s]??=x[1]}return!!x};
const flSq=(terra,nome)=>({id:('fl-'+plain(nome+' '+terra).replace(/ /g,'-')).slice(0,40),name:`${nome} (${terra})`});
const flNomeSq=n=>{const x=String(n).match(/^(.*) \(([^()]+)\)$/);return x?{name:x[1],terra:x[2]}:null};
// Campionati che ESPN ha già: lì FlashScore non serve.
const FLUGUALI={'spagna laliga':1,'spagna laliga2':1,'portogallo liga portugal':1,'portogallo liga portugal 2':1,'germania 2 bundesliga':1,'belgio jupiler pro league':1,'turchia super lig':1,'brasile serie a betano':1,'brasile serie b superbet':1};
const flEspn=(terra,nome)=>{const x=plain(terra+' '+nome);return!!FLUGUALI[x]||Object.keys(PLACE).some(s=>plain(land(s)+' '+NAMES[s])===x)};
// Squadre ESPN il cui campionato ESPN non ha (per esempio la Serie C): si ricontrolla ogni tre giorni.
let flFuoriMemo={};try{flFuoriMemo=JSON.parse(localStorage.getItem('fuori')||'{}')||{}}catch{}
const flFuoriNota=(id,p)=>{flFuoriMemo[id]={at:Date.now(),p};try{localStorage.setItem('fuori',JSON.stringify(flFuoriMemo))}catch{}};
async function flFuori(id){
  const o=flFuoriMemo[id];if(o&&Date.now()-o.at<3*864e5)return o.p;
  try{
    const s=(await ask(`${CORE}teams/${id}`)).defaultLeague?.$ref?.match(/leagues\/([\w.]+)/)?.[1]||'';let p='';
    if(NAZ.test(s)&&PLACE[s]){const l=await prElenco(s);if(l.size&&!l.has(id)&&!await prProssima(id))p=land(s)}
    flFuoriNota(id,p);return p;
  }catch{if(!o)flDubbio=true;return o?.p||''}
}
// Le squadre da cercare su FlashScore: [{name, terra}]
const flSquadre=async()=>(await Promise.all(Object.entries(mine.teams).map(async([id,n])=>id.startsWith('fl-')?flNomeSq(n):/^\d+$/.test(id)?{name:n,terra:await flFuori(id)}:null))).filter(x=>x?.terra);
const flMia=(m,sq)=>sq.some(q=>q.terra===m.terra&&(flSimile(q.name,m.home)>.8||flSimile(q.name,m.away)>.8));
const flUlt=new Map(); // giornata -> ultimo elenco dato; flTenute: giornata e scelte -> {at, l}
const flTenute=new Map(),FLPASSO=300000;let flDubbio=false;
// Le partite trovate restano salvate: riaprendo si vedono subito, senza riscaricare tutta la giornata.
try{for(const [f,o] of JSON.parse(localStorage.getItem('flTrovate')||'[]')){for(const m of o.l){m.date=new Date(m.date);flLega(m.comp);flNome(m)}flTenute.set(f,o)}}catch{}
const flSalva=()=>{try{localStorage.setItem('flTrovate',JSON.stringify([...flTenute].filter(([f])=>f.slice(2,12)>=plus(today(),-2)).slice(-15)))}catch{}};
// Una sola chiamata ogni 5 minuti per tutte le partite; se non si gioca niente si aspetta di più. Quelle anche in schedina seguono la regola delle schedine (20 secondi).
async function flPreferiteOra(k){
  if(fl.key&&Object.keys(mine.teams).some(id=>id.startsWith('fl-')||flFuoriMemo[id]?.p))flGiorno(k).catch(()=>{}); // intanto parte lo scaricamento
  flDubbio=false;const leghe=mine.leagues.filter(flLega),sq=await flSquadre(),una=Object.keys(mine.games).filter(id=>isFl(id)&&mine.games[id].startsWith(k));if(!fl.key||!leghe.length&&!sq.length&&!una.length)return[];
  const firma=JSON.stringify([k,leghe,sq,una]),ora=Date.now(),o=flTenute.get(firma);let l=o?.l;
  if(o)flUlt.set(k,o.l);
  const gioca=o&&o.l.some(m=>m.state==='in'||m.state==='pre'&&m.date-ora<60000&&ora-m.date<4*36e5);
  if(!o||ora-o.at>=(gioca?FLPASSO:36e5)){
    try{
      const tutte=await flGiorno(k,gioca?FLPASSO-2000:6e5),espn=data.get('all')||await dayMatches(k).catch(()=>[]);
      l=tutte.filter(m=>key(m.date)===k).map(m=>({m,s:flMia(m,sq),c:leghe.find(s=>s===`fl:${m.terra}|${m.lega}`)})).filter(x=>x.c||x.s||una.includes(x.m.id))
        .filter(({m})=>!espn.some(e=>Math.abs(e.date-m.date)<9e5&&flSimile(m.home.name,e.home)>.6&&flSimile(m.away.name,e.away)>.6))
        .map(({m,s,c})=>({...m,comp:c||m.comp,mia:s}));
      flTenute.set(firma,{at:flGiorni.get(k)?.at||ora,l});flSalva();
    }catch(e){console.warn('FlashScore',e.message);l??=[];setTimeout(()=>{if(view==='fav'&&!document.hidden&&current()===k){askedAt.delete('flfav@'+k);load()}},Math.min(Math.max(fl.fino-Date.now(),5000)+500,60000))}
  }
  const inSchedina=new Set(picks().map(p=>p.id)),ids=l.map(m=>m.id).filter(id=>inSchedina.has(id)),vive=new Map((ids.length?await flPartite(ids):[]).map(m=>[m.id,m]));
  return l.map(m=>{const x=vive.get(m.id);return x?{...x,comp:m.comp,lega:m.lega,terra:m.terra,mia:m.mia}:m});
}
// Non fa aspettare le partite di ESPN: se FlashScore ci mette di più, le sue si aggiungono appena arrivano.
const flInCorso=new Map();
async function flPreferite(k){
  let p=flInCorso.get(k);if(!p){p=flPreferiteOra(k).then(l=>{flUlt.set(k,l);return l}).finally(()=>flInCorso.delete(k));flInCorso.set(k,p)}
  let tardi=false;const r=await Promise.race([p.catch(()=>flUlt.get(k)||[]),new Promise(r=>setTimeout(()=>{tardi=true;r(flUlt.get(k)||[])},1200))]);
  if(tardi)p.catch(()=>[]).then(l=>{if(view==='fav'&&current()===k){data.set('flfav@'+k,l);compare(l);render();schedule()}}).catch(()=>{});
  return structuredClone(r);
}
const flServe=()=>(Object.keys(mine.games).some(isFl)||mine.leagues.some(flLega)||Object.keys(mine.teams).length>0);
// Avviso quando servirebbe FlashScore ma manca la chiave, o la chiave ha un problema.
function flAvviso(){
  const f=Object.entries(mine.teams).filter(([id])=>id.startsWith('fl-')||flFuoriMemo[id]?.p).map(([,n])=>n).concat(mine.leagues.filter(flLega).map(s=>NAMES[s]));
  if(fl.key&&flInCorso.has(current())&&!flUlt.has(current())&&(f.length||flDubbio))return`<p class="cerco" role="status">Cerco su FlashScore le altre partite…</p>`;
  if(fl.key&&!fl.err&&flDubbio)return'<p class="warn">ESPN non risponde: non riesco a controllare tutte le tue squadre. Riprovo da solo tra poco.</p>';
  return!f.length||fl.key&&!fl.err?'':`<p class="warn">${esc(fl.key?'FlashScore: '+fl.err:`Per le partite di ${f.slice(0,3).join(', ')} serve la chiave FlashScore: si mette in "${!sy.key?'Passa a un altro dispositivo':'Sincronizzato'}".`)}</p>`;
}
// Elenco per la ricerca: squadre e campionati visti nelle giornate vicine. Si rifà al massimo una volta a settimana, e solo se si cerca.
let flCat={at:0,l:[],t:[]};try{const c=JSON.parse(localStorage.getItem('flElenco')||'null');if(Array.isArray(c?.l)&&Array.isArray(c.t))flCat=c}catch{}
let flCatP=null;
function flCatalogo(){
  if(!fl.key||Date.now()-flCat.at<7*864e5)return Promise.resolve();
  return flCatP??=(async()=>{
    const t=today(),g=parse(t).getDay(),sab=(6-g+7)%7,giorni=[...new Set([0,sab,sab+1,sab+8,sab-7,sab-6,sab-14,sab-13].map(n=>plus(t,n)))],L=new Map(flCat.l.map(x=>[x.join('|'),x])),T=new Map(flCat.t.map(x=>[x.join('|'),x]));let ok=0;
    for(const r of await Promise.allSettled(giorni.map(flGiorno))){if(r.status!=='fulfilled')continue;ok++;for(const m of r.value){if(flEspn(m.terra,m.lega))continue;L.set(m.terra+'|'+m.lega,[m.terra,m.lega]);for(const w of['home','away'])T.set(m.terra+'|'+m[w].name,[m.terra,m[w].name])}}
    if(ok){flCat={at:Date.now(),l:[...L.values()].slice(-3000),t:[...T.values()].slice(-9000)};try{localStorage.setItem('flElenco',JSON.stringify(flCat))}catch{}}
  })().finally(()=>{flCatP=null});
}
const flDentro=(q,x)=>{const s=' '+plain(x);return q.split(' ').every(t=>s.includes(' '+t))};
const flLegheDi=q=>fl.key?flCat.l.filter(([t,n])=>flDentro(q,n+' '+flIt(n)+' '+t)).slice(0,12).map(([t,n])=>`fl:${t}|${n}`):[];
const flSquadreDi=(q,espn)=>fl.key?flCat.t.filter(([,n])=>flDentro(q,n)&&!espn.some(e=>flSimile(n,{name:e.name})>.8)).slice(0,10).map(([t,n])=>({...flSq(t,n),dove:t+' · partite da FlashScore'})):[];
