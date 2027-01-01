// ---- Basket (NBA) e tennis: si cambia sport con le tre palline in alto a destra (chiesto dall'utente). Dati e disegno separati dal calcio, che resta com'è ----
const SPB='https://site.api.espn.com/apis/site/v2/sports/',NBA=SPB+'basketball/nba/';
let spSeg={nba:[],tennis:[]},spPr={nba:{},tennis:{},g:{}},spDay=null,spVista='part',sp={k:'',l:[],ok:false,err:false},spRun=0; // spDay nullo: oggi
// Giorno italiano anche per la NBA, come nel calcio (chiesto dall'utente): ESPN usa la data americana, perciò si chiedono due giornate e si tiene quella giusta.
const spOggi=()=>today();
const spMostra={nba:'NBA',tennis:'Tennis'};
function spScegli(s){
  if(s===sport){if(s==='calcio')return;spDay=null;spVista='part';return load(true)}
  closeCard();showMenu(false);seVia='';sport=s;try{localStorage.setItem('sport',s)}catch{}
  spDay=null;spVista='part';sp={k:'',l:[],ok:false,err:false};only=false;scrollTo({top:0,behavior:'instant'});load(true);
}
const spNum=x=>x==null||x===''?null:+x;
// ---- NBA: elenco ----
const nbCol=c=>/^[0-9a-f]{6}$/i.test(c||'')?'#'+c:'#1747ff';
function nbLeggi(e){
  const c=e.competitions[0],s=e.status||c.status,w=x=>{const q=c.competitors.find(y=>y.homeAway===x),t=q.team;return{id:t.id,name:t.shortDisplayName||t.displayName,tutto:t.displayName,logo:`https://a.espncdn.com/i/teamlogos/nba/500/${String(t.abbreviation||'').toLowerCase()}.png`,nero:`https://a.espncdn.com/i/teamlogos/nba/500-dark/${String(t.abbreviation||'').toLowerCase()}.png`,col:nbCol(t.color),score:spNum(q.score),win:!!q.winner,q:(q.linescores||[]).map(l=>l.displayValue??String(l.value)),rec:q.records?.find(r=>/overall|total/i.test(r.name+r.type))?.summary||''}};
  return{id:e.id,sp:'nba',date:new Date(e.date),state:s.type.state,nome:s.type.name,per:s.period||0,clock:s.displayClock||'',home:w('home'),away:w('away')};
}
const nbQuarto=p=>p>4?(p>5?p-4:'')+'OT':p+'° Q';
const nbFerma=m=>/POSTPONED/.test(m.nome)?'Rinviata':/CANCEL/.test(m.nome)?'Annullata':/SUSPEND|DELAY/.test(m.nome)?'Sospesa':'';
const nbFine=m=>m.per>4?nbQuarto(m.per):'FT';
const nbTempo=m=>/HALFTIME/.test(m.nome)?'HT':/END_PERIOD/.test(m.nome)||/^0?:?0?0(\.0)?$/.test(m.clock)?'Fine '+nbQuarto(m.per):nbQuarto(m.per)+' '+m.clock;
function nbRiga(m){
  const f=nbFerma(m),pre=m.state==='pre'||f,t=(x,w)=>`<div class="team${x.win?' win':''}">${crest(x)}<span${x.name.length>10?' class="lungo"':''}>${esc(x.name)}</span></div><div class="score">${pre?(w==='home'?esc(f||hm(m.date)):''):x.score}</div>`;
  const q=pre?'<span aria-hidden="true">-</span>':m.state==='post'?nbFine(m):/HALFTIME/.test(m.nome)?'HT':`<span class="nbq">${esc(nbQuarto(m.per))}</span><small>${/END_PERIOD/.test(m.nome)?'fine':esc(m.clock)}</small>`;
  return`<article class="match nb${m.state==='in'?' live':pre?' pre'+(f?' parola':''):''}" data-sp="${esc(m.id)}" role="button" tabindex="0" aria-haspopup="dialog"><div class="when sigla">${q}</div>${t(m.home,'home')}${t(m.away,'away')}</article>`;
}
// ---- Tennis: elenco, una riga per partita con i set ----
const TNG={'mens-singles':'Singolare maschile','womens-singles':'Singolare femminile','mens-doubles':'Doppio maschile','womens-doubles':'Doppio femminile','mixed-doubles':'Doppio misto'};
const tnTurno=r=>{r=String(r||'');const q=/Qualifying/.test(r)?'Qualificazioni, ':'',n=r.match(/(\d+)/)?.[1];return/Quarter/.test(r)?'Quarti di finale':/Semi/.test(r)?'Semifinale':/Final/.test(r)?q?q+'ultimo turno':'Finale':n?q+n+'° turno':''};
function tnLeggi(j){
  const o=[];
  for(const e of j.events||[])for(const g of e.groupings||[])for(const c of g.competitions||[]){
    const s=c.status.type,gi=['home','away'].map(w=>{const x=c.competitors.find(y=>y.homeAway===w)||{},a=x.athlete?[x.athlete]:x.roster?.athletes||[];return{ids:String(x.id||'').split('-'),name:(a.length>1?a.map(y=>y.shortName||y.displayName).join(' / '):a[0]?.displayName)||x.roster?.displayName||'',flag:a.map(y=>y.flag?.href).filter(Boolean),win:!!x.winner,set:(x.linescores||[]).map(l=>({v:l.value,t:l.tiebreak,w:!!l.winner}))}});
    if(!gi.some(x=>x.name&&!/^TBD$/i.test(x.name)))continue;
    o.push({id:c.id,sp:'tennis',home:gi[0],away:gi[1],date:new Date(c.date),ora:c.timeValid!==false,state:s.state,nome:s.name,per:c.status.period||1,tor:String(e.name).replace(/ (presented|powered) by .*/i,''),tipo:g.grouping.slug,turno:tnTurno(c.round?.displayName),campo:c.venue?.court||'',g:gi});
  }
  return o;
}
function tnRiga(m){
  const fin=m.state==='post',viva=m.state==='in',n=Math.max(...m.g.map(x=>x.set.length)),st=/RETIRED/.test(m.nome)?'Ritiro':/WALKOVER/.test(m.nome)?'W.O.':/POSTPONED/.test(m.nome)?'Rinviata':/CANCEL/.test(m.nome)?'Annullata':/SUSPEND|DELAY/.test(m.nome)?'Sospesa':fin?'FT':viva?m.per+'° set':m.ora?hm(m.date):'-';
  const r=x=>`<div class="tnG${fin&&x.win?' vince':''}"><span class="fl">${x.flag.map(f=>`<img src="${esc(f)}" alt="">`).join('')}</span><b>${esc(x.name&&!/^TBD$/i.test(x.name)?x.name:'Da decidere')}</b>${Array.from({length:n},(_,i)=>{const s=x.set[i];return`<i class="${s?.w?'suo':''}${viva&&i===n-1?' ora':''}">${s?s.v:''}${s?.t!=null?`<sup>${s.t}</sup>`:''}</i>`}).join('')}</div>`;
  const sotto=[m.turno,String(m.campo).replace(/^Court (\d+)/,'Campo $1').replace(/^Show Court (\d+)/,'Campo $1')].filter(Boolean).join(' · ');
  return`<article class="tn${viva?' live':fin?' fin':''}" data-sp="${esc(m.id)}" role="button" tabindex="0" aria-haspopup="dialog"><div class="when sigla">${esc(st)}</div><div class="tnD">${m.g.map(r).join('')}${sotto?`<small>${esc(sotto)}</small>`:''}</div></article>`;
}
// ---- Caricamento e disegno della sezione ----
async function spGiorno(s,k){
  const d=k.replaceAll('-','');
  if(s==='nba'){const r=await Promise.all([plus(k,-1),k].map(x=>ask(`${NBA}scoreboard?dates=${x.replaceAll('-','')}&_=${Date.now()}`))),v=new Map();for(const j of r)for(const e of j.events||[]){const m=nbLeggi(e);v.set(m.id,{...m,k:key(m.date)})}return[...v.values()]}
  const r=await Promise.allSettled(['atp','wta'].map(t=>ask(`${SPB}tennis/${t}/scoreboard?dates=${d}&_=${Date.now()}`)));if(r.every(x=>x.status==='rejected'))throw r[0].reason;
  const v=new Map();for(const x of r)if(x.value)for(const m of tnLeggi(x.value))v.set(m.id,{...m,k:key(m.date)});return[...v.values()];
}
async function spCarica(fresh){
  due=Date.now()+SLOW;const id=++spRun,k=current(),s=sport;
  if(fresh||sp.k!==s+k){sp={k:s+k,l:[],ok:false,err:false};data=new Map();failed=[];lastOk=null;loadedDay='';render()}
  if(spVista==='clas')spClas();
  try{
    let l=await spGiorno(s,k);
    if(id!==spRun||s!==sport)return;
    sp.torneo=l;l=l.filter(m=>key(m.date)===k||m.state==='in'&&k===today());
    // Le seguite di un altro giorno si chiedono a parte, solo quando stanno per iniziare o sono in corso
    const ci=new Set(l.map(m=>m.id)),q=[...new Set(spSeg[s].filter(m=>!ci.has(m.id)&&m.state!=='post'&&m.date-Date.now()<600000).map(m=>m.k))];
    const altre=q.length?(await Promise.allSettled(q.map(x=>spGiorno(s,x)))).flatMap(r=>r.value||[]):[];if(id!==spRun||s!==sport)return;
    const nuove=new Map([...altre,...sp.torneo||[],...l].map(m=>[m.id,m]));spSeg[s]=spSeg[s].filter(seVale).map(m=>nuove.get(m.id)||m);spSegSalva();
    sp.l=l.sort((a,b)=>a.date-b.date);sp.ok=true;sp.err=false;lastOk=new Date();
  }catch(e){if(id!==spRun||s!==sport)return;sp.err=true}
  const mie=[...sp.l,...spSeg[s]],viva=mie.some(m=>m.state==='in'),quasi=mie.some(m=>m.state==='pre'&&Math.abs(m.date-Date.now())<15*60000);
  due=Date.now()+(document.hidden?IDLE:sp.err?FAST:viva?(s==='nba'?LIVE:15000):quasi?FAST:SLOW);
  render();window.avvioPronto?.();nbFinestra();
}
function spRender(){
  const k=current(),b=document.body,pref=spVista==='pref',now=sp.l.filter(m=>m.state==='in').length,nba=sport==='nba',cl=spVista==='clas';
  for(const c of['v-sel','v-news','v-fav'])b.classList.remove(c);b.classList.add('v-sport');b.classList.toggle('v-clas',cl);
  $('day').textContent=cl?long(today()):long(k);strip(k);if($('pick').value!==k){$('pick').value=k;$('pick').innerHTML=CAL+'<span>'+esc(short(k))+'</span>';$('pick').setAttribute('aria-label','Scegli una data: '+short(k))}
  $('today').setAttribute('aria-pressed',spDay===null);$('only').setAttribute('aria-pressed',only);
  for(const x of document.querySelectorAll('#viste [data-sv]'))x.setAttribute('aria-current',x.dataset.sv===spVista);
  let h='<div class="wrap rest">';
  if(sp.err)h+='<p class="warn">Aggiornamento non riuscito. Riprovo da solo tra poco.</p>';
  if(cl)h+=spClasHTML();
  else{
    const l=sp.l.filter(m=>(!only||m.state==='in')&&(!pref||spMia(m)));
    h+=pref?`<div class="barraSel"><button data-sprot>${ROTELLA}${nba?'Scegli le squadre':'Scegli i giocatori'}</button></div>`:spSegHTML();
    if(!sp.ok)h+=sp.err?'':'<div class="msg"><p>Carico le partite…</p></div>';
    else if(!l.length)h+=`<div class="msg"><p>${pref&&!Object.keys(spPr[sport]).length?nba?'Tocca la rotella e scegli le tue squadre: qui trovi le loro partite.':'Tocca la rotella e scegli i tuoi giocatori: qui trovi le loro partite.':pref?`Nessuna partita ${nba?'delle tue squadre':'dei tuoi giocatori'} ${only?'in corso in questo momento':'in questa data'}.`:only?'Nessuna partita in corso in questo momento.':'Nessuna partita in questa data.'}</p></div>`;
    else if(nba)h+=`<section><h2><span class="crest"><img src="https://a.espncdn.com/i/teamlogos/leagues/500/nba.png" alt=""></span>NBA<small>${esc(long(k))}</small></h2><div class="grid">${l.map(nbRiga).join('')}</div></section>`;
    else for(const [t,ms] of Map.groupBy(l,m=>m.tor+'|'+m.tipo)){const [n,g]=t.split('|');h+=`<section><h2>${palSport('tennis')}${esc(n)}<small>${esc(TNG[g]||'')}</small></h2><div class="grid">${ms.map(tnRiga).join('')}</div></section>`}
  }
  morph($('main'),h+'</div>');
  $('status').textContent=cl?'Classifica '+(nba?'NBA':'ATP e WTA'):lastOk?(now===1?'1 partita in corso':now+' partite in corso'):sp.err?'Dati non disponibili':'Caricamento…';
  document.title=now?`(${now}) LM LIVE`:'LM LIVE';
}
// ---- Classifiche ----
const spCl={nba:null,tennis:null,at:{}};let spGruppo={nba:'',tennis:'ATP'};
async function spClas(){
  const s=sport;if(spCl[s]&&Date.now()-spCl.at[s]<600000)return;
  try{
    if(s==='nba'){
      const j=await ask(NBA.replace('/apis/site/v2/','/apis/v2/')+'standings');
      spCl.nba=j.children.map(c=>({n:/East/.test(c.name)?'Est':'Ovest',r:c.standings.entries.map(e=>{const v=n=>e.stats.find(x=>x.name===n||x.type===n)?.displayValue??'';return{id:e.team.id,t:{name:e.team.shortDisplayName||e.team.displayName,logo:`https://a.espncdn.com/i/teamlogos/nba/500/${String(e.team.abbreviation).toLowerCase()}.png`},p:+v('playoffSeed')||99,v:v('wins'),s:v('losses'),d:v('gamesBehind'),u:v('Last Ten Games'),f:v('streak')}}).sort((a,b)=>a.p-b.p)}));
    }else{
      const r=await Promise.all(['atp','wta'].map(t=>ask(`${SPB}tennis/${t}/rankings`)));
      spCl.tennis=r.map((j,i)=>({n:['ATP','WTA'][i],r:(j.rankings?.[0]?.ranks||[]).map(x=>({id:String(x.athlete?.id||''),eta:x.athlete?.age,p:x.current,prima:x.previous,pt:x.points,n:x.athlete?.displayName||'',f:x.athlete?.flag?.href||x.athlete?.flag||''}))}));
    }
    spCl.at[s]=Date.now();
  }catch{setTimeout(()=>{if(sport===s&&(spVista==='clas'||nbId||$('prefSport')?.open))spClas()},15000)}
  if(sport===s&&spVista==='clas')render();nbFinestra();spSceltaDisegna();
}
const spFiltri=(l,ora)=>`<div class="spFil" role="group">${l.map(n=>`<button data-spg="${n}" aria-pressed="${n===ora}">${n}</button>`).join('')}</div>`;
const nbStriscia=f=>{const n=String(f).match(/\d+/)?.[0];return n?`<b class="${/^W/.test(f)?'v':'p'}">${/^W/.test(f)?'V':'P'}${n}</b>`:''};
const nbTab=(r,due=[])=>`<table class="nbT"><thead><tr><th>#</th><th class="nbSq">Squadra</th><th>V</th><th>P</th><th>Dist.</th><th>Ult. 10</th><th>Serie</th></tr></thead><tbody>${r.map(x=>`<tr class="${x.p===6||x.p===10?'riga ':''}${due.includes(x.id)?'noi':''}"><td>${x.p}</td><td class="nbSq"><div>${crest(x.t)}<span>${esc(x.t.name)}</span></div></td><td>${esc(x.v)}</td><td>${esc(x.s)}</td><td>${esc(String(x.d).replace('.',','))}</td><td>${esc(x.u)}</td><td>${nbStriscia(x.f)}</td></tr>`).join('')}</tbody></table><p class="nbN">Le prime 6 vanno ai playoff, dalla 7ª alla 10ª agli spareggi.</p>`;
function spClasHTML(){
  const c=spCl[sport];if(!c)return'<div class="msg"><p>Carico la classifica…</p></div>';
  const g=c.find(x=>x.n===spGruppo[sport])||c[0];
  return`<section class="spClas">${spFiltri(c.map(x=>x.n),g.n)}<div class="spBox">${sport==='nba'?nbTab(g.r):`<table class="nbT tnT"><thead><tr><th>#</th><th class="nbSq">Giocatore</th><th>Punti</th></tr></thead><tbody>${g.r.slice(0,100).map(x=>{const d=x.prima&&x.prima-x.p;return`<tr><td>${x.p}</td><td class="nbSq"><div>${x.f?`<img src="${esc(x.f)}" alt="">`:''}<span>${esc(x.n)}</span>${d?`<em class="${d>0?'su':'giu'}">${d>0?'▲':'▼'}${Math.abs(d)}</em>`:''}</div></td><td>${Math.round(x.pt).toLocaleString('it-IT',{useGrouping:'always'})}</td></tr>`}).join('')}</tbody></table>`}</div></section>`;
}
// ---- Preferiti e Seguite di basket e tennis: restano solo su questo dispositivo ----
try{const o=JSON.parse(localStorage.getItem('prefSport')||'{}');for(const k in spPr)if(o[k]&&typeof o[k]==='object')spPr[k]=o[k];for(const k in spPr.g)if(Date.now()-spPr.g[k]>7*864e5)delete spPr.g[k]}catch{}
try{const o=JSON.parse(localStorage.getItem('seguiteSport')||'{}');for(const k in spSeg)spSeg[k]=(o[k]||[]).map(m=>({...m,date:new Date(m.date)}))}catch{} // quelle scadute le toglie l'elenco
const spPrSalva=()=>{try{localStorage.setItem('prefSport',JSON.stringify(spPr))}catch{}},spSegSalva=()=>{try{localStorage.setItem('seguiteSport',JSON.stringify(spSeg))}catch{}};
const spDi=id=>sp.l.find(m=>m.id===id)||spSeg[sport]?.find(m=>m.id===id);
const spMia=m=>!!spPr.g[m.id]||(m.sp==='nba'?[m.home.id,m.away.id]:m.g.flatMap(x=>x.ids)).some(i=>spPr[m.sp][i]);
const spStella=(s,id,n,l)=>`<button class="star" data-spstar="${esc([s,id,n,l].join('|'))}" aria-pressed="${!!spPr[s][id]}" aria-label="Preferito: ${esc(n)}">${STAR}</button>`;
const spStellaG=m=>`<button class="star nbStar" data-spstar="g|${esc(m.id)}" aria-pressed="${!!spPr.g[m.id]}" aria-label="Partita preferita">${STAR}</button>`;
function spSegHTML(){
  const o={in:0,pre:1,post:2},vive=new Map(sp.l.map(m=>[m.id,m])),l=spSeg[sport].filter(seVale).map(m=>vive.get(m.id)||m).sort((a,b)=>o[a.state]-o[b.state]||a.date-b.date);
  if(l.length)seVia=`<section class="seguite"><h2>${PUNTINA}Seguite</h2><div class="grid">${l.map(sport==='nba'?nbRiga:tnRiga).join('')}</div></section>`;
  return`<div class="apre seg${l.length?' su':''}"><div>${seVia}</div></div>`;
}
let spQ='';
function spSceltaHTML(){
  const c=spCl[sport],riga=(id,n,l,sotto='')=>`<li data-spstar="${esc([sport,id,n,l].join('|'))}"><span class="crest">${l?`<img src="${esc(l)}" alt="">`:''}</span><span class="n">${esc(n)}${sotto?`<small>${esc(sotto)}</small>`:''}</span><button type="button" class="stella" aria-pressed="${!!spPr[sport][id]}" aria-label="Preferito: ${esc(n)}">${STAR}</button></li>`,gr=(t,l)=>l.length?`<h3>${t}</h3><ul>${l.join('')}</ul>`:'';
  const mie=Object.entries(spPr[sport]).sort((a,b)=>a[1].n.localeCompare(b[1].n)).map(([id,x])=>riga(id,x.n,x.l));
  if(!c)return gr('I miei preferiti',mie)+'<p>Carico l\'elenco…</p>';
  if(sport==='nba')return gr('Le mie squadre',mie)+c.map(g=>gr(g.n,[...g.r].filter(x=>!spPr.nba[x.id]).sort((a,b)=>a.t.name.localeCompare(b.t.name)).map(x=>riga(x.id,x.t.name,x.t.logo)))).join('');
  const q=plain(spQ);
  if(q.length>1){
    const v=new Map();c.forEach(g=>g.r.forEach(x=>v.set(x.id,[x.n,x.f,g.n+' n. '+x.p])));for(const m of sp.torneo||[])for(const g of m.g)if(g.ids.length===1&&g.name&&!v.has(g.ids[0]))v.set(g.ids[0],[g.name,g.flag[0],m.tor]);
    const l=[...v].filter(([,x])=>q.split(' ').every(t=>(' '+plain(x[0])).includes(' '+t))).slice(0,30).map(([id,x])=>riga(id,...x));return gr('Giocatori',l)||'<p>Nessun giocatore trovato tra i primi 150 e quelli del torneo di oggi.</p>';
  }
  return gr('I miei giocatori',mie)+c.map(g=>gr('Primi 20 '+g.n,g.r.slice(0,20).filter(x=>!spPr.tennis[x.id]).map(x=>riga(x.id,x.n,x.f,'n. '+x.p)))).join('');
}
function spSceltaDisegna(){const d=$('prefSport');if(d?.open)morph(d.querySelector('.elenco'),spSceltaHTML())}
function spScelta(){
  let d=$('prefSport');if(!d){d=document.createElement('dialog');d.id='prefSport';d.className='finestra';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-chiudi]'))d.close()});d.addEventListener('input',e=>{spQ=e.target.value;spSceltaDisegna();d.scrollTop=0});d.onclose=()=>{spQ=''}}
  d.setAttribute('aria-label','Scegli i preferiti');d.innerHTML=`<div class="testa"><h2>${sport==='nba'?'Le mie squadre NBA':'I miei giocatori'}</h2><button type="button" class="chiudi" data-chiudi aria-label="Chiudi">×</button></div>${sport==='tennis'?'<input type="search" placeholder="Cerca un giocatore" autocomplete="off" aria-label="Cerca un giocatore">':''}<div class="elenco"></div>`;
  d.showModal();spSceltaDisegna();d.scrollTop=0;spClas();
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-sprot]'))return spScelta();
  const b=e.target.closest('[data-spstar]');
  if(b){const [s,id,n,l]=b.dataset.spstar.split('|'),o=spPr[s];if(o[id])delete o[id];else o[id]=s==='g'?Date.now():{n,l:l||''};spPrSalva();render();nbFinestra();spSceltaDisegna();return}
  const a=e.target.closest('#main [data-sp]');if(a&&Date.now()-sbFine>400)nbApri(a.dataset.sp);
});
// ---- Partita di tennis aperta: set, classifica dei due e le loro altre partite nel torneo. Nessuna richiesta in più ----
function tnDisegna(m,d){
  const f=x=>x.name&&!/^TBD$/i.test(x.name)?x.name:'Da decidere',pre=m.state==='pre',ferma=/POSTPONED/.test(m.nome)?'Rinviata':/CANCEL/.test(m.nome)?'Annullata':/SUSPEND|DELAY/.test(m.nome)?'Sospesa':'',vinti=x=>x.set.filter(s=>s.w).length,n=Math.max(...m.g.map(x=>x.set.length));
  const sotto=ferma||(/RETIRED/.test(m.nome)?'Ritiro':/WALKOVER/.test(m.nome)?'W.O.':pre?'':m.state==='in'?m.per+'° set':'FT');
  const sq=x=>`<div class="nbSq"><span class="tnFl">${x.flag.map(y=>`<img src="${esc(y)}" alt="">`).join('')}</span>${x.ids.length===1&&f(x)===x.name?spStella('tennis',x.ids[0],x.name,x.flag[0]||''):''}<b>${f(x).split(' / ').map(esc).join('<br>')}</b></div>`;
  let h='';
  if(n>0)h+=`<section class="nbR"><table class="nbQ tnQ"><thead><tr><th></th>${Array.from({length:n},(_,i)=>`<th>${i+1}° set</th>`).join('')}</tr></thead><tbody>${m.g.map(x=>`<tr><td><div><span>${f(x).split(' / ').map(esc).join('<br>')}</span></div></td>${Array.from({length:n},(_,i)=>{const s=x.set[i];return`<td class="${s?.w?'piu':''}${m.state==='in'&&i===n-1?' tnOra':''}">${s?s.v:''}${s?.t!=null?`<sup>${s.t}</sup>`:''}</td>`}).join('')}</tr>`).join('')}</tbody></table></section>`;
  const r=m.g.map(x=>x.ids.length===1?spCl.tennis?.flatMap(c=>c.r.map(y=>({...y,c:c.n}))).find(y=>y.id===x.ids[0]):null);
  if(m.g.every(x=>x.ids.length===1)&&spCl.tennis)h+=`<section class="nbR"><h4>Confronto</h4>${[['Classifica',x=>x?'n. '+x.p:'oltre 150'],['Punti',x=>x?Math.round(x.pt).toLocaleString('it-IT',{useGrouping:'always'}):'-'],['Età',x=>x?.eta||'-']].map(([t,g])=>`<div class="tnC"><b>${g(r[0])}</b><em>${t}</em><b>${g(r[1])}</b></div>`).join('')}</section>`;
  const altre=x=>(sp.torneo||[]).filter(y=>y.id!==m.id&&y.tor===m.tor&&y.tipo===m.tipo&&y.g.some(z=>z.ids.join()===x.ids.join()&&x.ids[0]&&f(x)!=='Da decidere')).sort((a,b)=>a.date-b.date);
  const righe=m.g.map(x=>[x,altre(x)]).filter(([,l])=>l.length);
  if(righe.length)h+=`<section class="nbR"><h4>Nel torneo</h4>${righe.map(([x,l])=>`<p class="tnN">${esc(f(x))}</p>${l.map(y=>{const io=y.g.find(z=>z.ids.join()===x.ids.join()),al=y.g.find(z=>z!==io),fin=y.state==='post';return`<div class="tnA"><em class="${fin?io.win?'su':'giu':''}">${fin?io.win?'V':'P':y.state==='in'?'Live':esc(y.date.toLocaleDateString('it-IT',{day:'numeric',month:'short'}))}</em><span>${esc(f(al))}<small>${esc(y.turno)}</small></span><b>${io.set.map((s,i)=>s.v+'-'+(al.set[i]?.v??'')).join(' ')}</b></div>`}).join('')}`).join('')}</section>`;
  morph(d,`<div class="nbH tnH" style="--a:#1a7f5a;--b:#1a5fb4"><button id="nbX" aria-label="Chiudi">×</button>${spStellaG(m)}<p class="lega"><b>${esc(m.tor)}</b><span>${esc(m.date.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'}))}${m.ora?', '+hm(m.date):''}</span></p><div class="duello">${sq(m.g[0])}<div class="mid"><strong>${pre||ferma&&!n?m.ora&&!ferma?hm(m.date):'-':vinti(m.g[0])+' - '+vinti(m.g[1])}</strong><small class="${m.state==='in'?'on':''}">${esc(sotto)}</small></div>${sq(m.g[1])}</div></div>
  <p class="tnDove">${[TNG[m.tipo],m.turno,String(m.campo).replace(/^(?:Show )?Court (\d+)/,'Campo $1')].filter(Boolean).map(esc).join(' · ')}</p><div class="nbCorpo">${h||'<p class="none">La partita non è ancora iniziata.</p>'}</div>`);
}
// ---- Partita NBA aperta ----
let nbId=null,nbSch='partita',nbLato='home',nbD=new Map(),nbBusy=false;
const nbM=()=>spDi(nbId)||nbD.get(nbId)?.m;
async function nbDett(){
  const id=nbId;if(!id||nbBusy||nbM()?.sp==='tennis')return;nbBusy=true;
  try{
    const j=await ask(`${NBA}summary?event=${id}&_=${Date.now()}`),lato={};for(const c of j.header.competitions[0].competitors)lato[c.team?.id||c.id]=c.homeAway;
    const o={at:Date.now(),m:nbM(),stat:{},gioc:{},fuori:{},lead:{},punti:[],tiri:{},quarti:{}};
    for(const t of j.boxscore?.teams||[])o.stat[lato[t.team.id]]=Object.fromEntries((t.statistics||[]).map(s=>[s.name,s.displayValue]));
    for(const t of j.boxscore?.players||[]){const s=t.statistics?.[0];if(s)o.gioc[lato[t.team.id]]=s.athletes.filter(a=>a.stats?.length).map(a=>({id:String(a.athlete.id),nome:a.athlete.displayName,num:a.athlete.jersey||'',ruolo:a.athlete.position?.abbreviation||'',foto:a.athlete.headshot?.href||'',n:a.athlete.shortName||a.athlete.displayName,tit:a.starter,in:a.active,...Object.fromEntries(s.names.map((n,i)=>[n,a.stats[i]]))}))}
    for(const t of j.injuries||[])o.fuori[lato[t.team.id]]=(t.injuries||[]).map(x=>({n:x.athlete?.shortName||x.athlete?.displayName,no:/^out/i.test(x.status)}));
    for(const t of j.leaders||[])o.lead[lato[t.team.id]]=Object.fromEntries((t.leaders||[]).map(x=>[x.name,x.leaders?.[0]&&[x.leaders[0].athlete.shortName,x.leaders[0].displayValue]]));
    // Tiri e punti per quarto di ogni giocatore: x in piedi da 0 a 50, y dal ferro; i valori impossibili di ESPN si scartano
    for(const p of j.plays||[]){const a=p.participants?.[0]?.athlete?.id;if(!a||!p.shootingPlay)continue;const q=p.period?.number||1;
      if(p.scoringPlay){const u=o.quarti[a]??={};u[q]=(u[q]||0)+p.scoreValue}
      const c=p.coordinate;if(!/free throw/i.test(p.type?.text||'')&&c&&c.x>=0&&c.x<=50&&c.y>-6&&c.y<95)(o.tiri[a]??=[]).push([c.x,c.y,p.scoringPlay?1:0])}
    for(const p of j.plays||[]){if(p.homeScore==null)continue;const q=p.period?.number||1,[a,b]=String(p.clock?.displayValue||'0').split(':'),r=b==null?+a:+a*60+ +b,lung=q>4?300:720,t=(q>4?2880+(q-5)*300:(q-1)*720)+lung-r,u=o.punti.at(-1),d=p.homeScore-p.awayScore;if(!Number.isFinite(t))continue;if(!u||u[1]!==d)o.punti.push([t,d]);o.fin=t}
    o.az=caAzioni(j,lato);nbD.set(id,o);
  }catch{const o=nbD.get(id);if(!o)nbD.set(id,{err:true,at:Date.now()})}
  nbBusy=false;nbGDisegna();if(nbId===id)nbDisegna();else if(nbId)nbDett();
}
function nbApri(id){if(!spDi(id))return;nbSch='partita';nbPassa(id);const d=$('nba');if(!d.open)d.showModal();d.scrollTop=0}
function nbPassa(id){nbId=id;nbLato='home';caQ=null;nbDisegna();nbDett();if(sport==='tennis')spClas()}
function nbFinestra(){if(nbId)nbDisegna()}
// Chi è avanti minuto per minuto: sopra la squadra di casa, sotto gli ospiti
function nbCurva(m,o){
  const p=o.punti;if(p.length<4)return'';
  const fine=Math.max(2880,o.fin||0,m.per>4?2880+(m.per-4)*300:0),W=340,H=104,Y=H/2,mx=Math.max(8,...p.map(x=>Math.abs(x[1])))*1.12,x=t=>(t/fine*W).toFixed(1),y=d=>(Y-d/mx*(Y-2)).toFixed(1);
  let c=`M0 ${Y}`,d0=0;for(const [t,d] of p){c+=`L${x(t)} ${y(d0)}L${x(t)} ${y(d)}`;d0=d}c+=`L${x(o.fin)} ${y(d0)}`;const a=c+`L${x(o.fin)} ${Y}Z`;
  const ma=Math.max(0,...p.map(q=>q[1])),mi=Math.max(0,...p.map(q=>-q[1])),tacche=[720,1440,2160,...Array.from({length:Math.max(0,Math.round((fine-2880)/300))},(_,i)=>2880+i*300)];
  return`<section class="nbR"><h4>Chi è stato avanti</h4><div class="nbC"><div>${crest(m.home)}${crest(m.away)}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vantaggio massimo: ${esc(m.home.name)} ${ma}, ${esc(m.away.name)} ${mi}"><defs><clipPath id="nbSu"><rect width="${W}" height="${Y}"/></clipPath><clipPath id="nbGiu"><rect y="${Y}" width="${W}" height="${Y}"/></clipPath></defs>${tacche.map(t=>`<path class="t" d="M${x(t)} 0V${H}"/>`).join('')}<path class="h" clip-path="url(#nbSu)" d="${a}"/><path class="a" clip-path="url(#nbGiu)" d="${a}"/><path class="z" d="M0 ${Y}H${W}"/></svg></div><p>Vantaggio massimo: ${esc(m.home.name)} ${ma?'+'+ma:'mai avanti'}, ${esc(m.away.name)} ${mi?'+'+mi:'mai avanti'}</p></section>`;
}
function nbPartita(m,o){
  let h='';const n=Math.max(4,m.home.q.length,m.away.q.length);
  if(m.state!=='pre')h+=`<section class="nbR"><table class="nbQ"><thead><tr><th></th>${Array.from({length:n},(_,i)=>`<th>${i>3?nbQuarto(i+1):i+1+'°'}</th>`).join('')}<th>Tot</th></tr></thead><tbody>${[m.home,m.away].map((t,z)=>{const al=[m.away,m.home][z];return`<tr><td><div>${crest(t)}<span>${esc(t.name)}</span></div></td>${Array.from({length:n},(_,i)=>`<td class="${+t.q[i]>+al.q[i]?'piu':''}">${esc(t.q[i]??'')}</td>`).join('')}<td class="tot">${t.score}</td></tr>`}).join('')}</tbody></table></section>`;
  if(!o)return h+'<p class="none">Carico la partita…</p>';if(o.err)return h+'<p class="none">Dati non arrivati. Riprovo da solo tra poco.</p>';
  h+=nbCurva(m,o);
  const top=(w,k)=>{const g=o.gioc[w];if(g?.length){const b=[...g].sort((a,c)=>(+c[k]||0)-(+a[k]||0))[0];return+b[k]?[b.n,b[k]]:null}return o.lead[w]?.[{PTS:'pointsPerGame',REB:'reboundsPerGame',AST:'assistsPerGame'}[k]]};
  const mig=[['PTS','Punti'],['REB','Rimbalzi'],['AST','Assist']].map(([k,t])=>[t,top('home',k),top('away',k)]).filter(x=>x[1]&&x[2]);
  if(mig.length)h+=`<section class="nbR"><h4>${o.gioc.home?.length?'I migliori':'I migliori della stagione <small>media a partita</small>'}</h4>${mig.map(([t,a,b])=>{const c=x=>String(x).replace('.',',');return`<div class="nbB"><b>${esc(c(a[1]))}</b><span>${esc(a[0])}</span><em>${t}</em><span>${esc(b[0])}</span><b>${esc(c(b[1]))}</b></div>`}).join('')}</section>`;
  if(m.state!=='post'&&(o.fuori.home?.length||o.fuori.away?.length))h+=`<section class="nbR"><h4>Assenti e in dubbio</h4><div class="nbF">${['home','away'].map(w=>`<div><p>${crest(m[w])}<b>${esc(m[w].name)}</b></p>${o.fuori[w]?.length?[...o.fuori[w]].sort((a,b)=>b.no-a.no).map(x=>`<p><span>${esc(x.n)}</span><em class="${x.no?'no':''}">${x.no?'Fuori':'In dubbio'}</em></p>`).join(''):'<p><span>Nessuno</span></p>'}</div>`).join('')}</div></section>`;
  return h;
}
const NBS=[['fieldGoalsMade-fieldGoalsAttempted','Tiri dal campo','fieldGoalPct'],['threePointFieldGoalsMade-threePointFieldGoalsAttempted','Tiri da 3','threePointFieldGoalPct'],['freeThrowsMade-freeThrowsAttempted','Tiri liberi','freeThrowPct'],['totalRebounds','Rimbalzi'],['offensiveRebounds','Rimbalzi in attacco'],['defensiveRebounds','Rimbalzi in difesa'],['assists','Assist'],['steals','Palle rubate'],['blocks','Stoppate'],['totalTurnovers','Palle perse'],['fouls','Falli'],['pointsInPaint','Punti in area'],['fastBreakPoints','Punti in contropiede'],['largestLead','Vantaggio massimo']];
function nbStat(m,o){
  const h=o?.stat?.home,a=o?.stat?.away;if(!o)return'<p class="none">Carico le statistiche…</p>';
  const r=NBS.filter(([k])=>h?.[k]!=null&&a?.[k]!=null).map(([k,n,pc])=>{const f=s=>pc?s[k].replace('-','/')+` <small>${s[pc]}%</small>`:s[k],x=parseFloat(pc?h[pc]:h[k])||0,y=parseFloat(pc?a[pc]:a[k])||0;return`<li><b class="${x>y?'piu':''}">${f(h)}</b><span>${n}</span><b class="${y>x?'piu':''}">${f(a)}</b><i aria-hidden="true"><s style="width:${x+y?x/(x+y)*100:50}%"></s></i></li>`});
  return r.length?`<div class="nbL">${crest(m.home)}<b>${esc(m.home.name)}</b><b>${esc(m.away.name)}</b>${crest(m.away)}</div><ul class="nbS">${r.join('')}</ul>`:'<p class="none">Le statistiche arrivano a partita iniziata.</p>';
}
function nbGioc(m,o){
  if(!o)return'<p class="none">Carico i giocatori…</p>';const g=o.gioc?.[nbLato];
  const f=`<div class="spFil" role="group">${['home','away'].map(w=>`<button data-nbl="${w}" aria-pressed="${w===nbLato}">${esc(m[w].name)}</button>`).join('')}</div>`;
  if(!g?.length)return m.state==='pre'?'<p class="none">I giocatori arrivano a partita iniziata.</p>':f+'<p class="none">Dati non ancora arrivati.</p>';
  const r=x=>`<tr data-nbp="${esc(x.id)}" role="button" tabindex="0" aria-haspopup="dialog"${x.in&&m.state==='in'?' class="nbIn"':''}><td class="nbSq">${esc(x.n)}</td><td>${esc(x.MIN)}</td><td class="pt">${esc(x.PTS)}</td><td>${esc(x.REB)}</td><td>${esc(x.AST)}</td><td>${esc(x['3PT'].replace('-','/'))}</td><td>${esc(x['+/-'])}</td></tr>`;
  const gr=(t,l)=>l.length?`<tr class="nbTit"><th class="nbSq">${t}</th><th>Min</th><th>Pt</th><th>Rim</th><th>Ast</th><th>Da 3</th><th>+/-</th></tr>${l.map(r).join('')}`:'';
  return f+`<p class="nbN nbDito">Tocca un giocatore per vedere tutti i suoi numeri.</p><table class="nbT nbG">${gr('Titolari',g.filter(x=>x.tit))}${gr('Panchina',g.filter(x=>!x.tit))}</table><p class="nbN">+/-: punti fatti meno subiti con lui in campo.${m.state==='in'?' In blu chi è in campo.':''}</p>`;
}
// ---- Giocatore NBA (chiesto dall'utente): tutti i numeri della partita accanto alla media della stagione, tiri sul campo, punti per quarto, ultime 5 partite ----
let nbG=null; // {id partita, w, pid}
const NBR={PG:'Playmaker',SG:'Guardia',G:'Guardia',SF:'Ala piccola',PF:'Ala grande',F:'Ala',C:'Centro'};
async function nbStagione(pid){
  const j=await ask(`https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/${pid}/overview`),s=j.statistics||{},r=s.splits?.find(x=>/^regular season$/i.test(x.displayName)),g=j.gameLog?.statistics?.[0];
  return{media:r?Object.fromEntries(s.labels.map((n,i)=>[n,r.stats[i]])):null,ultime:(g?.events||[]).map(x=>({id:x.eventId,e:j.gameLog.events?.[x.eventId],...Object.fromEntries(g.labels.map((n,i)=>[n,x.stats[i]]))})).filter(x=>x.e)};
}
const NBCAMPO='<path d="M1 -5.2H49V31H1ZM17 -5.2V13.800H33V-5.2M19 13.800a6 6 0 0 0 12 0M3 -5.2V8.700A23.750 23.750 0 0 0 47 8.700V-5.2M21 0a4 4 0 0 0 8 0M22 -1.250h6"/><circle cx="25" cy="0" r=".75"/>';
function nbGDisegna(){
  const d=$('nbGio');if(!d||!nbG)return;const m=spDi(nbG.id)||nbD.get(nbG.id)?.m,o=nbD.get(nbG.id),p=o?.gioc?.[nbG.w]?.find(x=>x.id===nbG.pid);if(!m||!p)return;
  const f=facts.get('ng|'+p.id),v=f?.val,t=m[nbG.w],due=s=>String(s||'0-0').split('-').map(Number),[c,ct]=due(p.FG),[t3,t3t]=due(p['3PT']),[l,lt]=due(p.FT),pc=(a,b)=>b?Math.round(a/b*100):null,it=x=>x==null?'-':String(x).replace('.',',');
  const barra=(n,a,b,md)=>{const q=pc(a,b);return`<div class="ngB"><span>${n}</span><b>${a}/${b}</b><i><u style="width:${q||0}%"></u></i><em>${q==null?'-':q+'%'}</em><small>${md==null?'':it(md)+'%'}</small></div>`};
  const mv=v?.media,riga=(n,a,k)=>`<tr><td>${n}</td><td>${esc(a)}</td><td>${k&&mv?it(mv[k]):''}</td></tr>`;
  const q=o.quarti?.[p.id]||{},nq=Math.max(4,...Object.keys(q).map(Number)),vis=Math.max(1,m.per||4),tiri=o.tiri?.[p.id]||[];
  const ult=(v?.ultime||[]).filter(x=>x.id!==nbG.id).filter(x=>new Date(x.e.gameDate)<m.date).slice(0,5);
  morph(d,scTesta(t.col,`${p.foto?`<img class="ngF" src="https://a.espncdn.com/combiner/i?img=${esc(encodeURIComponent(p.foto.replace('https://a.espncdn.com','')))}&w=200&h=146" alt="">`:`<b class="maglia">${esc(p.num)}</b>`}<div><h2>${esc(p.nome)}</h2><p>${[p.num&&'N. '+p.num,NBR[p.ruolo],t.name].filter(Boolean).map(esc).join(' · ')}</p><p class="oro">${p.tit?'Titolare':'Dalla panchina'}${m.state==='in'?p.in?' · in campo':' · ora in panchina':''}</p></div>`)+`<div class="ngC">
    <div class="numeri">${[['Punti','PTS'],['Rimbalzi','REB'],['Assist','AST'],['Minuti','MIN']].map(([n,k])=>`<div><b>${esc(p[k])}</b>${n}</div>`).join('')}</div>
    <section class="nbR"><h4>Tiri</h4><div class="ngB ngT"><span></span><b></b><i></i><em>partita</em><small>media</small></div>${barra('Dal campo',c,ct,mv?.['FG%'])}${barra('Da 2',c-t3,ct-t3t)}${barra('Da 3',t3,t3t,mv?.['3P%'])}${barra('Liberi',l,lt,mv?.['FT%'])}</section>
    ${tiri.length?`<section class="nbR"><h4>Da dove ha tirato</h4><svg class="ngM" viewBox="0 -6.200 50 38.200" role="img" aria-label="${c} tiri segnati su ${ct}">${NBCAMPO}${[...tiri].sort((a,b)=>a[2]-b[2]).map(([x,y,s])=>{const Y=Math.min(30,y);return s?`<circle class="si" cx="${x}" cy="${Y}" r="1.050"/>`:`<path class="no" d="M${x-.8} ${Y-.8}l1.600 1.600m0 -1.600l-1.600 1.600"/>`}).join('')}</svg><p class="ngL"><span class="si">●</span> Segnato <span class="no">✕</span> Sbagliato</p>${m.state==='post'&&tiri.length!==ct?`<p>ESPN qui segna ${tiri.length} tiri, nel conto ufficiale sono ${ct}.</p>`:''}</section>`:''}
    <section class="nbR"><h4>Punti per quarto</h4><div class="ngQ">${Array.from({length:nq},(_,i)=>`<div><b>${i<vis||m.state==='post'?q[i+1]||0:'-'}</b>${i<4?i+1+'° Q':nq===5?'OT':i-3+'° OT'}</div>`).join('')}</div></section>
    <section class="nbR"><h4>Tutti i numeri</h4><table class="ngN"><thead><tr><th></th><th>Partita</th><th>Media</th></tr></thead><tbody>${[['Minuti',p.MIN,'MIN'],['Punti',p.PTS,'PTS'],['Rimbalzi',p.REB,'REB'],['· in attacco',p.OREB],['· in difesa',p.DREB],['Assist',p.AST,'AST'],['Palle rubate',p.STL,'STL'],['Stoppate',p.BLK,'BLK'],['Palle perse',p.TO,'TO'],['Falli',p.PF,'PF'],['+/- con lui in campo',p['+/-']]].map(x=>riga(...x)).join('')}</tbody></table>${mv?`<p class="nbN">Media a partita in questa stagione, ${esc(mv.GP)} partite.</p>`:`<p class="nbN">${f?.err?'Media della stagione non arrivata.':v?'Media della stagione non disponibile.':'Carico la media della stagione…'}</p>`}</section>
    ${ult.length?`<section class="nbR"><h4>Le partite prima</h4><table class="nbT ngU"><tr><th></th><th>Min</th><th>Pt</th><th>Rim</th><th>Ast</th></tr>${ult.map(x=>`<tr><td><em>${esc(new Date(x.e.gameDate).toLocaleDateString('it-IT',{day:'numeric',month:'short'}))}</em><img src="${esc(x.e.opponent?.logo||'')}" alt="">${esc(x.e.opponent?.abbreviation||'')}</td><td>${esc(x.MIN)}</td><td class="pt">${esc(x.PTS)}</td><td>${esc(x.REB)}</td><td>${esc(x.AST)}</td></tr>`).join('')}</table></section>`:''}</div>`);
}
function nbGApri(pid){const d=scFinestra('nbGio','Giocatore');nbG={id:nbId,w:nbLato,pid};d.innerHTML='';fact('ng|'+pid,6e5,()=>nbStagione(pid)).then(nbGDisegna);nbGDisegna();if(!d.innerHTML)return;d.onclose=()=>{nbG=null};d.showModal();d.scrollTop=0}
function nbClas(m){
  const c=spCl.nba;if(!c){spClas();return'<p class="none">Carico la classifica…</p>'}
  const g=c.find(x=>x.n===spGruppo.nba)||c.find(x=>x.r.some(y=>y.id===m.home.id))||c[0];return spFiltri(c.map(x=>x.n),g.n)+nbTab(g.r,[m.home.id,m.away.id]);
}
function nbDisegna(){
  const m=nbM(),d=$('nba');if(!m)return;if(m.sp==='tennis')return tnDisegna(m,d);const o=nbD.get(m.id),f=nbFerma(m),pre=m.state==='pre'||f;
  const sq=(t)=>`<div class="nbSq"><img src="${esc(pic(t.nero,324))}" alt="">${spStella('nba',t.id,t.name,t.logo)}<b>${esc(t.name)}</b>${t.rec?`<small>${esc(t.rec)}</small>`:''}</div>`;
  const fermo=nbSch==='crono'&&crFermo(d);
  morph(d,`<div class="nbH" style="--a:${m.home.col};--b:${m.away.col}"><button id="nbX" aria-label="Chiudi">×</button>${spStellaG(m)}<p class="lega"><b>NBA</b><span>${esc(m.date.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'}))}, ${hm(m.date)}</span></p><div class="duello">${sq(m.home)}<div class="mid"><strong>${pre?(f?'-':hm(m.date)):`${m.home.score} - ${m.away.score}`}</strong><small class="${m.state==='in'?'on':''}">${esc(f||(pre?'':m.state==='in'?nbTempo(m):nbFine(m)))}</small></div>${sq(m.away)}</div></div>
  <nav class="tabs" aria-label="Sezioni della partita">${Object.entries({partita:'Partita',crono:'Cronaca',stat:'Statistiche',gioc:'Giocatori',clas:'Classifica'}).map(([k,n])=>`<button data-nbs="${k}"${nbSch===k?' aria-current="true"':''}>${n}</button>`).join('')}</nav><div class="nbCorpo">${nbSch==='crono'?caHTML(m,o):nbSch==='stat'?nbStat(m,o):nbSch==='gioc'?nbGioc(m,o):nbSch==='clas'?nbClas(m):nbPartita(m,o)}</div>`);
  if(fermo&&fermo.e.isConnected)d.scrollTop+=fermo.e.offsetTop-fermo.y;
}
// Dettagli a partita in corso: ogni 20 secondi, 10 se si guarda la cronaca (circa 21 KB l'uno)
setInterval(()=>{if(!nbId||document.hidden||sport!=='nba')return;const o=nbD.get(nbId),m=nbM();if(!o||Date.now()-o.at>(o.err?8000:m?.state==='in'?nbSch==='crono'?10000:20000:300000))nbDett()},2000);
// ---- Le tre palline ----
const palSport=s=>s==='calcio'?'<img src="stemmi/pallone.png" alt="">':s==='nba'?'<svg class="pSp" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" style="fill:#e8741e"/><path d="M4 30A19 19 0 0 0 38.800 22 19 19 0 0 1 4 30Z" style="fill:#b9520d"/><ellipse cx="14" cy="10" rx="7" ry="4.500" transform="rotate(-32 14 10)" style="fill:#ffb878;opacity:.75"/><path d="M1 20h38M20 1v38M6.800 6.400c7.600 7.400 7.600 19.800 0 27.200M33.200 6.400c-7.600 7.400-7.600 19.800 0 27.200" style="fill:none;stroke:#3a1706;stroke-width:1.800"/></svg>':'<svg class="pSp" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" style="fill:#c9e22f"/><path d="M4 30A19 19 0 0 0 38.800 22 19 19 0 0 1 4 30Z" style="fill:#9dba17"/><ellipse cx="17" cy="8" rx="6" ry="3.500" transform="rotate(-20 17 8)" style="fill:#f4ffab;opacity:.8"/><path d="M7 6.200c8.200 7.800 8.200 19.800 0 27.600M33 6.200c-8.200 7.800-8.200 19.800 0 27.600" style="fill:none;stroke:#fff;stroke-width:2.800;stroke-linecap:round"/></svg>';
function spPalline(){for(const b of document.querySelectorAll('#sport button'))b.setAttribute('aria-pressed',b.dataset.sport===sport)}
{
  const d=document.createElement('div');d.id='sport';d.setAttribute('role','group');d.setAttribute('aria-label','Scegli lo sport');
  d.innerHTML=[['calcio','Calcio'],['nba','Basket'],['tennis','Tennis']].map(([k,n])=>`<button data-sport="${k}" aria-label="${n}">${palSport(k)}</button>`).join('');document.querySelector('.top').append(d);spPalline();
  d.onclick=e=>{const b=e.target.closest('[data-sport]');if(b)spScegli(b.dataset.sport)};
  const c=document.createElement('dialog');c.id='nba';c.setAttribute('aria-label','Partita NBA');$('card').after(c);
  c.onclick=e=>{const b=e.target.closest('button');if(e.target===c||b?.id==='nbX')return c.close();const gp=e.target.closest('[data-nbp]');if(gp)return nbGApri(gp.dataset.nbp);if(!b||b.dataset.spstar)return;if(b.dataset.nbs){if(nbSch!==b.dataset.nbs)c.querySelector('.nbCorpo').innerHTML='';nbSch=b.dataset.nbs;c.scrollTop=0}else if(b.dataset.caq){caQ=+b.dataset.caq;if(caQ===nbD.get(nbId)?.az?.at(-1)?.q)caQ=null;c.querySelector('.nbCorpo').innerHTML='';c.scrollTop=0}else if(b.dataset.nbl)nbLato=b.dataset.nbl;else if(b.dataset.spg)spGruppo.nba=b.dataset.spg;nbDisegna()};
  c.onclose=()=>{nbId=null};
  for(const b of document.querySelectorAll('#viste [data-sv]'))b.addEventListener('click',()=>{spVista=b.dataset.sv;scrollTo({top:0,behavior:'instant'});render();if(spVista==='clas')spClas();else load()});
  document.addEventListener('click',e=>{const a=e.target.closest('#main [data-spg]');if(a){spGruppo[sport]=a.dataset.spg;render()}});
}
scorri($('nba'),{aperta:()=>nbId,apri:nbPassa,vicina(d){ // basket: tutte le partite mostrate; tennis: solo lo stesso torneo e tabellone, come nel calcio lo stesso campionato
  const g=m=>m&&(m.sp==='nba'?'nba':m.tor+'|'+m.tipo),k=g(nbM()),l=[...new Set([...$('main').querySelectorAll('[data-sp]:not(.seguite *)')].map(a=>a.dataset.sp))].filter(id=>g(spDi(id))===k),i=l.indexOf(nbId);return i<0?null:l[i+d]||null}});
$('main').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-sp]')){e.preventDefault();nbApri(e.target.dataset.sp)}});
