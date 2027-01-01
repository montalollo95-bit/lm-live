// ---- Statistiche Totali / 1° tempo / 2° tempo (chiesto dall'utente) ----
// ESPN dà solo i totali: il 1° tempo si conta azione per azione (le stesse di spinta.js, nessuna chiamata in più), il 2° è totale meno 1°, così la somma torna sempre.
// Verificato su 18 partite: tiri, angoli, falli, fuorigioco, cartellini uguali ai totali; possesso stimato dai passaggi (scarto medio 0,8 punti). Passaggi riusciti e contrasti non si possono dividere: la riga manca.
const TEVOCI={totalShots:t=>/^goal(---|$)|^shot-|^penalty---(scored|saved|missed)|^free-kick---/.test(t),shotsOnTarget:t=>/^goal(---|$)|^shot-on-target|^penalty---(scored|saved)/.test(t),blockedShots:t=>t==='shot-blocked',wonCorners:t=>t==='corner-awarded',foulsCommitted:t=>t==='foul'||t==='handball',offsides:t=>t==='offside',yellowCards:t=>t==='yellow-card',redCards:t=>t==='red-card',interceptions:t=>t==='interception',totalPasses:t=>/^(pass|cross|assists-shot|assist)$/.test(t),totalCrosses:t=>t==='cross',effectiveClearance:t=>t==='clear',reti:t=>/^goal(---|$)|^penalty---scored/.test(t)};
const TEPARTI=['totalPasses','totalCrosses','effectiveClearance'],TEMPI={tot:'Totali',t1:'1° tempo',t2:'2° tempo'},teN=()=>+String(fil.tempo||'').slice(1)||0;
function teConta(m,items){
  const o={};
  for(const x of items||[]){
    const id=String(x.team?.$ref||'').match(/teams\/(\d+)/)?.[1],w=id===m.home.id?'home':id===m.away.id?'away':'',p=x.period?.number||0,t=x.type?.type||'';
    if(!p||x.shootout)continue;const q=o[p]??={home:{},away:{}};if(!w)continue;
    for(const k in TEVOCI)if(TEVOCI[k](t))q[w][k]=(q[w][k]||0)+1;
    if(TEVOCI.totalShots(t)&&daDentro(t,(x.text||'').toLowerCase().split('assisted by')[0],x))q[w].tiriArea=(q[w].tiriArea||0)+1;
  }
  return o;
}
// null: questa partita non si può dividere (Serie B, C e minori); false: tempo non ancora giocato
function teStat(m,tot,n){
  if(isFl(m.id)||!/^\d+$/.test(m.id))return null;
  const c=spChiedi(m);if(c.pagine.flat().length<30)return null;
  const q={},per=new Set;for(const g of c.pagine)for(const p in g.mezzi){per.add(+p);for(const w of['home','away'])for(const k in g.mezzi[p][w]){const y=(q[p]??={home:{},away:{}})[w];y[k]=(y[k]||0)+g.mezzi[p][w][k]}}
  if(!per.has(1))return null;if(!n)return tot;
  if(!per.has(2))returnn===1?tot:false;
  const v=(p,w,k)=>q[p]?.[w]?.[k]||0,sup=per.has(3),altro=w=>w==='home'?'away':'home',o={home:{},away:{}};
  for(const w of['home','away'])for(const[k]of STATS){
    const T=tot[w]?.[k];if(T==null)continue;let uno,due;
    if(k==='possessionPct'){
      const f=p=>{const a=v(p,w,'totalPasses'),b=v(p,altro(w),'totalPasses');return[a,a+b]},[a,A]=f(1),[b,B]=f(2);if(A<20)continue;
      const d=sup?0:T-100*(a+b)/(A+B);uno=100*a/A+d;due=B<20?null:100*b/B+d;
    }else if(k==='saves'){const f=p=>Math.max(0,v(p,altro(w),'shotsOnTarget')-v(p,altro(w),'reti'));uno=Math.min(T,f(1));due=sup?f(2):T-uno}
    else if(TEPARTI.includes(k)){const s=[...per].reduce((s,p)=>s+v(p,w,k),0),f=p=>s?Math.round(T*v(p,w,k)/s):0;uno=f(1);due=sup?f(2):T-uno}
    else if(TEVOCI[k]||k==='tiriArea'){uno=Math.min(T,v(1,w,k));due=sup?Math.min(T,v(2,w,k)):T-uno}
    else continue;
    const r=n===1?uno:due;if(r!=null)o[w][k]=r;
  }
  const H=o.home,A=o.away;if(H.possessionPct!=null&&A.possessionPct!=null){H.possessionPct=Math.max(0,Math.min(100,Math.round(H.possessionPct)));A.possessionPct=100-H.possessionPct}
  return o;
}
