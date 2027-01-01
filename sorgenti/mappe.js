// ---- Mappe: i tiri (si aprono toccando la riga "Tiri" nelle statistiche) e il campo live in fondo a "Partita" ----
// ESPN segna le posizioni come se ogni squadra attaccasse verso x=100. Qui casa verso destra e ospiti verso sinistra, campo 105x68 m.
const mLim=(v,b)=>Math.max(1,Math.min(b,v)),mX=(w,x)=>+mLim((w==='away'?100-x:x)*1.05,104).toFixed(1),mY=(w,y)=>+mLim((w==='away'?y:100-y)*.68,67).toFixed(1);
const mCampo=(dentro,nome)=>`<svg class="campo" viewBox="-3 -1 111 70" role="group" aria-label="${nome}"><g class="linea"><rect width="105" height="68" rx=".6"></rect><path d="M52.5 0v68M0 13.84h16.5v40.32H0M105 13.84H88.5v40.32H105M0 24.84h5.5v18.32H0M105 24.84h-5.5v18.32h5.5M0 30.34h-2v7.32h2M105 30.34h2v7.32h-2M16.5 26.7a9.15 9.15 0 0 1 0 14.6M88.5 26.7a9.15 9.15 0 0 0 0 14.6"></path><circle cx="52.5" cy="34" r="9.15"></circle></g>${dentro}</svg>`;
const mTesta=m=>`<p class="lati"><span class="home"><i></i>${esc(m.home.name)} →</span><span class="away">← ${esc(m.away.name)}<i></i></span></p>`;
const mChi=t=>String(t||'').match(/(?:\. |^)([^.()]+?) \(/)?.[1]||'';
// Tiri: arrivano già col tabellino, nessuna richiesta in più.
const ESITI={gol:'Gol',parato:'Parato',fuori:'Fuori',respinto:'Respinto',palo:'Palo'};
function readTiri(j){
  const lato={};for(const c of j.header?.competitions?.[0]?.competitors||[])lato[c.team?.displayName]=c.homeAway;
  return(j.commentary||[]).map(x=>x.play).filter(p=>p&&p.fieldPositionX!=null&&(p.period?.number||1)<5).map(p=>{
    const t=p.type?.type||'',es=/own-goal/.test(t)?'':/^goal|penalty---scored/.test(t)?'gol':/woodwork/.test(t)?'palo':/on-target|---saved/.test(t)?'parato':/off-target|---missed/.test(t)?'fuori':/blocked/.test(t)?'respinto':'',w=lato[p.team?.displayName];
    if(!es||!w)return null;
    const s=(p.text||'').toLowerCase(),rig=/penalty/.test(t),m=Math.round(Math.hypot((100-p.fieldPositionX)*1.05,(50-p.fieldPositionY)*.68));
    const come=[rig?'rigore':'',/header/.test(s)?'di testa':/left foot/.test(s)?'di sinistro':/right foot/.test(s)?'di destro':'',rig?'':/very close/.test(s)?'da due passi':/outside the box|long range|more than/.test(s)?'da fuori area':/difficult angle/.test(s)?'da posizione defilata':/centre of the box/.test(s)?'dal centro dell\'area':/left side of the/.test(s)?'dal lato sinistro dell\'area':/right side of the/.test(s)?'dal lato destro dell\'area':'',rig?'':`circa ${m} m dalla porta`].filter(Boolean).join(', ');
    return{id:String(p.id),w,es,per:p.period?.number||1,min:p.clock?.displayValue||'',who:mChi(p.text)||p.participants?.[0]?.athlete?.displayName||'Giocatore non indicato',come,x:mX(w,p.fieldPositionX),y:mY(w,p.fieldPositionY),x2:p.fieldPosition2X==null?null:mX(w,p.fieldPosition2X),y2:mY(w,p.fieldPosition2Y??50)};
  }).filter(Boolean);
}
const mSegno=(es,x,y)=>es==='gol'?`<circle class="pieno" cx="${x}" cy="${y}" r="2.7"></circle><path class="stella" transform="translate(${x} ${y}) scale(1.75)" d="M0-1 .24-.31.95-.31.38.12.59.81 0 .4-.59.81-.38.12-.95-.31-.24-.31Z"></path>`:es==='parato'?`<circle class="pieno" cx="${x}" cy="${y}" r="1.7"></circle>`:es==='respinto'?`<path class="croce" d="M${x-1.3} ${y-1.3}l2.6 2.6m0-2.6l-2.6 2.6"></path>`:es==='palo'?`<path class="palo" d="M${x-1.4} ${y-1.4}h2.8v2.8h-2.8Z"></path>`:`<circle class="vuoto" cx="${x}" cy="${y}" r="1.45"></circle>`;
let tiriDi=null,tiroSu=null,toccato=null; // partita con la mappa aperta e tiro scelto
const mTiri=m=>{const l=lineups.get(m.id)?.tiri||[],n=teN();return n?l.filter(e=>e.per===n):l}; // con 1° o 2° tempo scelto, solo i tiri di quel tempo
function toccaTiro(m,id){
  const l=mTiri(m),t=l.find(e=>e.id===id);if(!t)return;
  // Tiri quasi nello stesso punto: toccando ancora lo stesso segno si passa a quello coperto.
  const qui=l.filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<4),i=qui.findIndex(e=>e.id===tiroSu);
  tiroSu=i>=0&&(id===tiroSu||id===toccato)?qui[(i+1)%qui.length].id:id;toccato=id;showCard(m.id);
}
function tiriHTML(m){
  const l=mTiri(m),s=l.find(e=>e.id===tiroSu)||l.findLast(e=>e.es==='gol')||l.at(-1);if(!s)return'';
  if(tiroSu!==s.id)tiroSu=s.id;
  const ord=[...l].sort((a,b)=>(a.es==='gol')-(b.es==='gol')),sq=e=>esc(m[e.w].name);
  const dentro=ord.map(e=>`<g class="tiro ${e.w}" data-tiro="${esc(e.id)}" tabindex="0" role="button" aria-label="${esc(`${e.min} ${e.who}, ${ESITI[e.es]}`)}"><circle class="tocco" cx="${e.x}" cy="${e.y}" r="4.2"></circle>${mSegno(e.es,e.x,e.y)}</g>`).join('')
    +`<g class="scelto ${s.w}">${s.x2==null?'':`<path class="corsa" d="M${s.x} ${s.y}L${s.x2} ${s.y2}"></path>`}${mSegno(s.es,s.x,s.y)}<circle class="alone" cx="${s.x}" cy="${s.y}" r="3.7"></circle></g>`;
  return`<li class="rigaMappa"><section class="mappa" id="mappaTiri">${mTesta(m)}${mCampo(dentro,'Mappa dei tiri')}<p class="leg">${Object.keys(ESITI).filter(k=>l.some(e=>e.es===k)).map(k=>`<span><svg viewBox="-3 -3 6 6" aria-hidden="true">${mSegno(k,0,0)}</svg>${ESITI[k]}</span>`).join('')}</p><p class="dett" aria-live="polite"><strong>${esc(s.min)} ${esc(s.who)}</strong> · ${sq(s)} · <strong>${ESITI[s.es]}</strong><small>${esc(s.come)}</small></p></section></li>`;
}
// Campo live: solo a partita in corso e con la scheda "Partita" aperta. Ogni 10 secondi si chiede l'ultima pagina di azioni (circa 1 KB).
const AZIONI={pass:'Passaggio',cross:'Cross','throw-in':'Rimessa laterale',clear:'Rinvio','ball-touch':'Tocco',aerial:'Duello aereo',tackle:'Contrasto','attempted-tackle':'Contrasto','take-on':'Dribbling','free-kick':'Punizione',foul:'Fallo',save:'Parata','blocked-pass':'Passaggio bloccato','goal-kick':'Rinvio dal fondo',interception:'Palla recuperata',dispossessed:'Palla persa','corner-awarded':'Calcio d\'angolo',offside:'Fuorigioco','keeper-sweeper':'Uscita del portiere',claim:'Presa del portiere',goal:'GOL!','goal---header':'GOL!','goal---free-kick':'GOL!','goal---volley':'GOL!','penalty---scored':'GOL!','penalty---saved':'Rigore parato','penalty---missed':'Rigore sbagliato','shot-on-target':'Tiro parato','shot-off-target':'Tiro fuori','shot-blocked':'Tiro respinto','shot-hit-woodwork':'Palo',out:'Palla fuori',kickoff:'Calcio d\'inizio'};
const PAG=40;let cl={};
async function clPrendi(m){
  const c=cl,pag=p=>ask(`https://sports.core.api.espn.com/v2/sports/soccer/leagues/all/events/${m.id}/competitions/${m.id}/plays?limit=${PAG}&page=${p}&_=${Date.now()}`);
  const giro=c.da=Date.now();c.busy=true;
  try{
    let p=c.p||1,j=await pag(p),tutte=[...(j.items||[])];const ultima=Math.max(1,j.pageCount||1);
    if(ultima>p){
      if(!c.p||ultima-p>2){p=ultima;tutte=ultima>1&&!c.p?(await pag(ultima-1)).items||[]:[]}else p++;
      for(;p<=ultima;p++)tutte.push(...((await pag(p)).items||[]));
    }
    if(c.da!==giro)return;
    c.p=ultima;
    for(const x of tutte){
      const t=x.type?.type||'',w=String(x.team?.$ref||'').match(/teams\/(\d+)/)?.[1];if(c.visti.has(x.id))continue;c.visti.add(x.id);
      if(!AZIONI[t]||x.fieldPositionX==null||w!==m.home.id&&w!==m.away.id)continue;
      const s=w===m.home.id?'home':'away',a=mX(s,x.fieldPositionX),b=mY(s,x.fieldPositionY);
      c.l.push({w:s,t:AZIONI[t],min:x.clock?.displayValue||'',who:mChi(x.text),x:a,y:b,x2:x.fieldPosition2X==null?a:mX(s,x.fieldPosition2X),y2:x.fieldPosition2Y==null?b:mY(s,x.fieldPosition2Y)});
    }
    if(c.k<0&&c.l.length)c.k=Math.max(0,c.l.length-8); // all'apertura si parte dalle ultime azioni
    if(c.l.length-c.k>40)c.k=c.l.length-15;
    if(c.k>60){c.l.splice(0,c.k-10);c.k=10}
  }catch{if(c.da!==giro)return}
  c.at=Date.now();c.busy=false;if(cl===c&&open===m.id)showCard(m.id);
}
function clHTML(m){
  if(m.state!=='in'||isFl(m.id)||m.old)return'';
  if(cl.id!==m.id)cl={id:m.id,l:[],k:-1,at:0,passo:0,visti:new Set()};
  const e=cl.l[cl.k];if(!e)return'';
  const u=cl.l.slice(Math.max(0,cl.k-5),cl.k+1);
  const traccia=u.map((a,i)=>`<g class="${a.w}" opacity="${(.2+.8*(i+1)/u.length).toFixed(2)}"><path class="via" d="M${a.x} ${a.y}L${a.x2} ${a.y2}"></path><circle class="pieno" cx="${a.x}" cy="${a.y}" r="1.15"></circle></g>`).join('');
  return`<section class="mappa" id="campoLive">${mTesta(m)}${mCampo(traccia+`<g class="palla" style="transform:translate(${e.x2}px,${e.y2}px)"><circle r="1.9"></circle><circle class="punto" r=".65"></circle></g>`,'Ultime azioni sul campo')}<p class="adesso ${e.t==='GOL!'?'segna':e.w}"><i></i><span><strong>${e.t}</strong> ${esc(e.who)}</span><small>${esc(e.min)}</small></p><p class="nota">Ultime azioni da ESPN, con un po' di ritardo.</p></section>`;
}
setInterval(()=>{
  if(!open||tab!=='partita'||nascosta()||!cl.id||cl.id!==open)return;
  const m=find(open);if(!m||m.state!=='in')return;
  if(!spAppesa(cl)&&Date.now()-cl.at>(cl.l.length||!cl.at?10000:60000))clPrendi(m); // dove le azioni non ci sono si riprova ogni minuto
  const resto=cl.l.length-1-cl.k,ora=Date.now();
  if(resto>0&&ora-cl.passo>(cl.l[cl.k].t==='GOL!'?3000:Math.max(300,Math.min(1200,9000/resto)))){cl.k++;cl.passo=ora;const s=$('campoLive');if(s){const t=document.createElement('template');t.innerHTML=clHTML(m);patch(s,t.content.firstChild);s.querySelector('.adesso').className=t.content.querySelector('.adesso').className}}
},150);
