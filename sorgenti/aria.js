// ---- Frecce "grande occasione" (chieste dall'utente: spente sempre, accese solo quando una squadra sta per fare gol) ----
// Conto ricavato da 943 partite vere (agosto-dicembre 2026) e verificato su 331 tenute da parte: accese in 1 partita in corso su 25; quella squadra segna poi 26 volte su 100 entro 10 minuti e 64 su 100 prima della fine.
// Usa le stesse azioni di "Chi spinge di più": Serie B, C e minori non le hanno, quindi niente frecce.
const AR={w:[-.20872,-.0038357,.03785,-.015473,.047259,.0048829,.0078581,-.007841,.0090484,-.049053,.036722,.030027,-.0062687,.025166,.010211,.4171,.24629],b:-1.6623508,so:.27971,ora:5.7144,OGNI:25000,MAX:12};
const accese=new Map(); // id partita -> 'home' o 'away'
function ariaConta(m){
  const c=spinte.get(m.id);if(!c||m.state!=='in'||/HALFTIME/.test(m.code)||Date.now()-c.at>120000)return'';
  const az=c.pagine.flat();if(az.length<30)return'';
  const p=Math.max(...az.map(a=>a[0])),T=Math.max(...az.filter(a=>a[0]===p).map(a=>a[3]));
  if(p>1||T-45*p<8||T-45*p>45||minuti(m.clock)-T>4)return''; // solo tempi regolamentari senza recupero (lì il conto non è verificato), e solo se le azioni sono fresche
  if(['home','away'].some(w=>m[w].events.some(e=>e.kind==='goal'&&T-minuti(e.min)<2&&T>=minuti(e.min)-1))||goals.get(m.id)?.until>Date.now())return''; // appena segnato: spente
  const som=(s,n)=>{const r=[0,0,0,0];for(const[q,,v,t,ti,po,ar]of az)if(Math.sign(s)===Math.sign(v||ar)&&(n?q===p&&t>T-n:true)){r[0]+=Math.abs(v);r[1]+=ti;r[2]+=po;r[3]+=+ar!==0?1:0}return r};
  const t=Math.min(T,45*p+44),esito=[['home',1],['away',-1]].map(([w,s])=>{
    const a=som(s,12),b=som(-s,12),A=som(s),B=som(-s),o=w==='home'?'away':'home',x=[w==='home'?0:1,t,Math.max(-2,Math.min(2,m[w].score-m[o].score)),a[0],a[1],a[3],A[0],A[1],A[2],b[0],b[1],b[3],B[0],B[1],B[2],A[0]/t,B[0]/t];
    return{w,q:1/(1+Math.exp(-x.reduce((n,v,i)=>n+v*AR.w[i],AR.b))),ora:som(s,3)[0]};
  }).filter(e=>e.q>=AR.so&&e.ora>=AR.ora).sort((a,b)=>b.q-a.q);
  return esito[0]?.w||'';
}
function ariaGuarda(){
  if(document.hidden)return;
  const vive=[...data.values()].flat().filter(m=>m.state==='in'&&!isFl(m.id)&&/^\d+$/.test(m.id)),ora=Date.now();
  vive.sort((a,b)=>(b.id===open)-(a.id===open)||isFav(b)-isFav(a)||mainAt(a.comp)-mainAt(b.comp));
  for(const m of vive.slice(0,AR.MAX)){
    let c=spinte.get(m.id);if(!c)spinte.set(m.id,c={pagine:[],at:0});
    if(!c.busy&&ora-c.at>(c.err?60000:c.at&&c.pagine.flat().length<30?300000:AR.OGNI))spPrendi(m,c);
  }
  let nuovo=false;
  for(const m of vive){const w=ariaConta(m);if((accese.get(m.id)||'')!==w){w?accese.set(m.id,w):accese.delete(m.id);nuovo=true}}
  for(const id of accese.keys())if(!vive.some(m=>m.id===id)){accese.delete(id);nuovo=true}
  if(nuovo)render();
}
setInterval(ariaGuarda,3000);
const FRECCE=(w,n)=>`<i class="frecce ${w}" role="img" aria-label="Grande occasione">${'<svg viewBox="0 0 9 15" aria-hidden="true"><path d="M2 2l5 5.500-5 5.500"></path></svg>'.repeat(n)}</i>`;
const ariaRiga=(m,w)=>m.state==='in'&&accese.get(m.id)===w?FRECCE(w,inMeno(m,w)||m[w].name.length>13?1:m[w].name.length>10?2:3):'';
// Nella partita aperta: la scheda si apre e si chiude scorrendo, senza salti.
let ariaUlt={};
function ariaScheda(m){
  const w=m.state==='in'&&accese.get(m.id);if(w)ariaUlt={id:m.id,w};
  const t=ariaUlt.id===m.id&&m[ariaUlt.w];
  return`<div class="apre${w?' su':''}"${w?'':' aria-hidden="true"'}><div>${t?`<p class="aria">${crest(t)}<b>Aria di gol per ${esc(t.name)}</b></p>`:''}</div></div>`;
}
