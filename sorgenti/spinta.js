// ---- "Chi spinge di più": spinta minuto per minuto, calcolata dalle azioni ESPN (quanto arrivano vicino alla porta, più i tiri) ----
// Le azioni arrivano a pagine: quelle piene non cambiano più, in diretta si richiede solo l'ultima. Serie B, C e minori non le hanno: niente riquadro.
const SPPAG=300,SPBASE=[45,45,15,15],SPDA=[0,45,90,105],spinte=new Map();
const spTiro=/^(goal|own-goal|shot-(on-target|off-target|blocked|hit-woodwork)|penalty---.*)$|^goal---/,spPalla=/^(pass|cross|take-on|ball-touch|corner-awarded|free-kick|dispossessed)$/;
function spLeggi(m,items){
  const out=[];out.mezzi=teConta(m,items); // per le statistiche divise per tempo (tempi.js)
  // tutti i minuti delle azioni, con inizio (1) e fine (2) delle interruzioni: servono al recupero previsto (recupero.js)
  out.tempi=(items||[]).map(x=>[(x.period?.number||0)-1,((x.clock?.value||0)+(x.addedClock?.value||0))/60,x.type?.type==='start-delay'?1:x.type?.type==='end-delay'?2:0]);
  for(const x of items||[]){
    const id=String(x.team?.$ref||'').match(/teams\/(\d+)/)?.[1],s=id===m.home.id?1:id===m.away.id?-1:0,p=(x.period?.number||0)-1,t=x.type?.type||'';
    if(!s||!SPBASE[p]||x.shootout)continue;
    const X=x.fieldPosition2X??x.fieldPositionX,Y=x.fieldPosition2Y??x.fieldPositionY;let v=0;
    if(X!=null&&spPalla.test(t))v=Math.max(0,(X-50)/50)**2*(1-Math.abs((Y??50)-50)/100);
    const tiro=spTiro.test(t),T=((x.clock?.value||0)+(x.addedClock?.value||0))/60;if(tiro)v+=1.6;
    // dopo il terzo valore: minuto esatto, tiro, tiro in porta e palla in area (con il segno della squadra), gol, per le frecce di aria.js
    out.push([p,Math.max(0,Math.floor(T)-SPDA[p]),s*v,T,+tiro,+(tiro&&!/own-goal|off-target|blocked/.test(t)),X>83&&spPalla.test(t)&&Math.abs((Y??50)-50)<30?s:0,+/^(goal|own-goal|penalty---scored)$|^goal---/.test(t)]);
  }
  return out;
}
// Su iPhone una richiesta può restare appesa quando l'app va in pausa (chiamata, altra app): dopo 15 secondi non conta più e si richiede, e se poi risponde si ignora.
// Il telefono a volte dice "pagina nascosta" anche dopo il ritorno: se l'utente l'ha toccata da poco, è visibile.
const spAppesa=(c,s=15)=>c.busy&&Date.now()-c.da<s*1000;
let toccata=0;addEventListener('touchstart',()=>{toccata=Date.now()},{passive:true,capture:true});
const nascosta=()=>document.hidden&&Date.now()-toccata>60000;
async function spPrendi(m,c){
  const giro=c.da=Date.now();c.busy=true;const fine=m.state==='post',pagine=fine?[]:[...c.pagine];
  try{
    const pag=n=>ask(`https://sports.core.api.espn.com/v2/sports/soccer/leagues/all/events/${m.id}/competitions/${m.id}/plays?limit=${SPPAG}&page=${n}${fine?'':'&_='+Date.now()}`);
    const da=Math.max(1,pagine.length),j=await pag(da),tot=Math.max(1,j.pageCount||1);pagine[da-1]=spLeggi(m,j.items);
    const altre=await Promise.all(Array.from({length:Math.max(0,tot-da)},(_,i)=>pag(da+1+i)));if(c.da!==giro)return;altre.forEach((a,i)=>{pagine[da+i]=spLeggi(m,a.items)});
    c.pagine=pagine;c.fine=fine;c.err=false;
  }catch{if(c.da!==giro)return;c.err=true}
  c.at=Date.now();c.busy=false;ariaGuarda();if(open===m.id&&(tab==='partita'||tab==='stat'))showCard(m.id);
}
function spChiedi(m){
  let c=spinte.get(m.id);if(!c)spinte.set(m.id,c={pagine:[],at:0});
  if(!spAppesa(c)&&!(c.fine&&m.state==='post')&&Date.now()-c.at>(c.err?20000:c.pagine.flat().length<30&&c.at?180000:45000))spPrendi(m,c);
  return c;
}
function spintaHTML(m){
  if(isFl(m.id)||m.state==='pre'||!/^\d+$/.test(m.id))return'';
  const az=spChiedi(m).pagine.flat(),poche=az.length<30;
  if(poche)return'';
  const ult=Math.max(...az.map(a=>a[0])),n=Math.max(2,ult+1),val=Array.from({length:n},()=>[]);
  for(const[p,i,v]of az)val[p][i]=(val[p][i]||0)+v;
  const d=val.map(q=>{const w=Array.from(q,x=>x||0);return w.map((x,i)=>.2*(w[i-1]??x)+.6*x+.2*(w[i+1]??x))});
  // Curva morbida tra un minuto e l'altro (4 punti per minuto): due minuti forti di fila fanno una punta tonda, non piatta. Il 12% di spazio la tiene staccata dal bordo: sembrava tagliata (segnalato due volte dall'utente)
  const SP=4,morbida=q=>{const r=[];q.forEach((b,i)=>{const a=q[i-1]??b,c=q[i+1],e=q[i+2]??c;r.push(b);if(c!=null)for(let k=1;k<SP;k++){const t=k/SP;r.push(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t))}});return r},dd=d.map(morbida);
  const max=Math.max(1.2,...dd.flat().map(Math.abs))*1.12;
  const W=340,A=34,Y=18+A,H=2*Y,gap=3,viva=m.state==='in',lung=d.map((q,p)=>Math.max(q.length,p<ult||!viva&&p===ult&&q.length>SPBASE[p]?q.length:SPBASE[p])),u=(W-gap*(n-1))/lung.reduce((a,b)=>a+b),off=[];
  lung.reduce((x,l)=>{off.push(x);return x+l*u+gap},0);
  const f=x=>+x.toFixed(1),area=(q,o,s)=>{
    let P=`M${f(o)} ${Y}`;
    q.forEach((v,i)=>{const w=q[i-1];if(i&&w*v<0)P+=`L${f(o+((i-1+w/(w-v))/SP+.5)*u)} ${Y}`;P+=`L${f(o+(i/SP+.5)*u)} ${f(Y-(s*v>0?v/max:0)*A)}`});
    return P+`L${f(o+((q.length-1)/SP+1)*u)} ${Y}Z`;
  };
  const segni=[['home',2,3],['away',H-16,H-14]].flatMap(([w,yg,yr])=>m[w].events.filter(e=>e.kind!=='yellow'&&!e.banco).map(e=>{
    const[a,b]=(String(e.min).match(/\d+/g)||[]).map(Number);if(!a)return'';
    const p=Math.min(n-1,a<=45?0:a<=90?1:a<=105?2:3),x=f(Math.min(W-7,Math.max(7,off[p]+Math.min(lung[p]-.5,a-SPDA[p]-.5+(b||0))*u)));
    return e.kind==='goal'?`<image href="stemmi/pallone.png" x="${f(x-7)}" y="${yg}" width="14" height="14"></image>`:`<rect class="rosso" x="${f(x-3.5)}" y="${yr}" width="7" height="11" rx="1.5"></rect>`;
  })).join('');
  const casa=d.flat().filter(v=>v>0).length/d.flat().length;
  return`<section class="spinta"><h4>Chi spinge di più</h4><div class="gr"><div class="squa">${crest(m.home)}${crest(m.away)}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${m.home.name} ha spinto di più nel ${Math.round(casa*100)}% dei minuti, ${m.away.name} nel ${Math.round(100-casa*100)}%`)}">${off.map((x,p)=>`<rect class="home chiaro" x="${f(x)}" y="18" width="${f(lung[p]*u)}" height="${A}"></rect><rect class="away chiaro" x="${f(x)}" y="${Y}" width="${f(lung[p]*u)}" height="${A}"></rect>`).join('')}${d.map((q,p)=>q.length?`<path class="home" d="${area(dd[p],off[p],1)}"></path><path class="away" d="${area(dd[p],off[p],-1)}"></path>`:'').join('')}${viva?`<path class="ora" d="M${f(off[ult]+d[ult].length*u)} 16V${H-16}"></path>`:''}${segni}</svg></div></section>`;
}
