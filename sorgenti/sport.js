// ---- Basket (NBA) e tennis: si cambia sport con le tre palline in alto a destra (chiesto dall'utente). Dati e disegno separati dal calcio, che resta com'è ----
const SPB='https://site.api.espn.com/apis/site/v2/sports/',NBA=SPB+'basketball/nba/';
let spDay=null,spVista='part',sp={k:'',l:[],ok:false,err:false},spRun=0; // spDay nullo: la notte NBA o il giorno di tennis di adesso
// La notte NBA porta la data americana: di notte e al mattino in Italia è ancora quella del giorno prima, da mezzogiorno si passa alla prossima.
const nbNotte=()=>new Date(Date.now()-6*3600000).toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
const spOggi=()=>sport==='nba'?nbNotte():today();
const spMostra={nba:'NBA',tennis:'Tennis'};
function spScegli(s){
  if(s===sport){if(s==='calcio')return;spDay=null;spVista='part';return load(true)}
  closeCard();showMenu(false);sport=s;try{localStorage.setItem('sport',s)}catch{}
  spDay=null;spVista='part';sp={k:'',l:[],ok:false,err:false};only=false;scrollTo({top:0,behavior:'instant'});load(true);
}
const spNum=x=>x==null||x===''?null:+x;
// ---- NBA: elenco ----
const nbCol=c=>/^[0-9a-f]{6}$/i.test(c||'')?'#'+c:'#1747ff';
function nbLeggi(e){
  const c=e.competitions[0],s=e.status||c.status,w=x=>{const q=c.competitors.find(y=>y.homeAway===x),t=q.team;return{id:t.id,name:t.shortDisplayName||t.displayName,tutto:t.displayName,logo:`https://a.espncdn.com/i/teamlogos/nba/500/${String(t.abbreviation||'').toLowerCase()}.png`,nero:`https://a.espncdn.com/i/teamlogos/nba/500-dark/${String(t.abbreviation||'').toLowerCase()}.png`,col:nbCol(t.color),score:spNum(q.score),win:!!q.winner,q:(q.linescores||[]).map(l=>l.displayValue??String(l.value)),rec:q.records?.find(r=>/overall|total/i.test(r.name+r.type))?.summary||''}};
  return{id:e.id,date:new Date(e.date),state:s.type.state,nome:s.type.name,per:s.period||0,clock:s.displayClock||'',home:w('home'),away:w('away')};
}
const nbQuarto=p=>p>4?(p>5?p-4:'')+'OT':p+'° Q';
const nbFerma=m=>/POSTPONED/.test(m.nome)?'Rinviata':/CANCEL/.test(m.nome)?'Annullata':/SUSPEND|DELAY/.test(m.nome)?'Sospesa':'';
const nbFine=m=>m.per>4?nbQuarto(m.per):'FT';
const nbTempo=m=>/HALFTIME/.test(m.nome)?'HT':/END_PERIOD/.test(m.nome)||/^0?:?0?0(\.0)?$/.test(m.clock)?'Fine '+nbQuarto(m.per):nbQuarto(m.per)+' '+m.clock;
function nbRiga(m){
  const f=nbFerma(m),pre=m.state==='pre'||f,t=(x,w)=>`<div class="team${x.win?' win':''}">${crest(x)}<span${x.name.length>10?' class="lungo"':''}>${esc(x.name)}</span></div><div class="score">${pre?(w==='home'?esc(f||hm(m.date)):''):x.score}</div>`;
  const q=pre?'<span aria-hidden="true">-</span>':m.state==='post'?nbFine(m):/HALFTIME/.test(m.nome)?'HT':`${esc(nbQuarto(m.per))}<small>${/END_PERIOD/.test(m.nome)?'fine':esc(m.clock)}</small>`;
  return`<article class="match nb${m.state==='in'?' live':pre?' pre'+(f?' parola':''):''}" data-nb="${esc(m.id)}" role="button" tabindex="0" aria-haspopup="dialog"><div class="when sigla">${q}</div>${t(m.home,'home')}${t(m.away,'away')}</article>`;
}
// ---- Tennis: elenco, una riga per partita con i set ----
const TNG={'mens-singles':'Singolare maschile','womens-singles':'Singolare femminile','mens-doubles':'Doppio maschile','womens-doubles':'Doppio femminile','mixed-doubles':'Doppio misto'};
const tnTurno=r=>{r=String(r||'');const q=/Qualifying/.test(r)?'Qualificazioni, ':'',n=r.match(/(\d+)/)?.[1];return/Quarter/.test(r)?'Quarti di finale':/Semi/.test(r)?'Semifinale':/Final/.test(r)?q?q+'ultimo turno':'Finale':n?q+n+'° turno':''};
function tnLeggi(j){
  const o=[];
  for(const e of j.events||[])for(const g of e.groupings||[])for(const c of g.competitions||[]){
    const s=c.status.type,gi=['home','away'].map(w=>{const x=c.competitors.find(y=>y.homeAway===w)||{},a=x.athlete?[x.athlete]:x.roster?.athletes||[];return{name:(a.length>1?a.map(y=>y.shortName||y.displayName).join(' / '):a[0]?.displayName)||x.roster?.displayName||'',flag:a.map(y=>y.flag?.href).filter(Boolean),win:!!x.winner,set:(x.linescores||[]).map(l=>({v:l.value,t:l.tiebreak,w:!!l.winner}))}});
    if(!gi.some(x=>x.name&&!/^TBD$/i.test(x.name)))continue;
    o.push({id:c.id,date:new Date(c.date),ora:c.timeValid!==false,state:s.state,nome:s.name,per:c.status.period||1,tor:String(e.name).replace(/ (presented|powered) by .*/i,''),tipo:g.grouping.slug,turno:tnTurno(c.round?.displayName),campo:c.venue?.court||'',g:gi});
  }
  return o;
}
function tnRiga(m){
  const fin=m.state==='post',viva=m.state==='in',n=Math.max(...m.g.map(x=>x.set.length)),st=/RETIRED/.test(m.nome)?'Ritiro':/WALKOVER/.test(m.nome)?'W.O.':/POSTPONED/.test(m.nome)?'Rinviata':/CANCEL/.test(m.nome)?'Annullata':/SUSPEND|DELAY/.test(m.nome)?'Sospesa':fin?'FT':viva?m.per+'° set':m.ora?hm(m.date):'-';
  const r=x=>`<div class="tnG${fin&&x.win?' vince':''}"><span class="fl">${x.flag.map(f=>`<img src="${esc(f)}" alt="">`).join('')}</span><b>${esc(x.name&&!/^TBD$/i.test(x.name)?x.name:'Da decidere')}</b>${Array.from({length:n},(_,i)=>{const s=x.set[i];return`<i class="${s?.w?'suo':''}${viva&&i===n-1?' ora':''}">${s?s.v:''}${s?.t!=null?`<sup>${s.t}</sup>`:''}</i>`}).join('')}</div>`;
  const sotto=[m.turno,String(m.campo).replace(/^Court (\d+)/,'Campo $1').replace(/^Show Court (\d+)/,'Campo $1')].filter(Boolean).join(' · ');
  return`<article class="tn${viva?' live':fin?' fin':''}"><div class="when sigla">${esc(st)}</div><div class="tnD">${m.g.map(r).join('')}${sotto?`<small>${esc(sotto)}</small>`:''}</div></article>`;
}
// ---- Caricamento e disegno della sezione ----
async function spCarica(fresh){
  due=Date.now()+SLOW;const id=++spRun,k=current(),s=sport;
  if(fresh||sp.k!==s+k){sp={k:s+k,l:[],ok:false,err:false};data=new Map();failed=[];lastOk=null;loadedDay='';render()}
  if(spVista==='clas')spClas();
  try{
    let l;const d=k.replaceAll('-','');
    if(s==='nba')l=((await ask(`${NBA}scoreboard?dates=${d}&_=${Date.now()}`)).events||[]).map(nbLeggi);
    else{
      const r=await Promise.allSettled(['atp','wta'].map(t=>ask(`${SPB}tennis/${t}/scoreboard?dates=${d}&_=${Date.now()}`)));if(r.every(x=>x.status==='rejected'))throw r[0].reason;
      const v=new Map();for(const x of r)if(x.value)for(const m of tnLeggi(x.value))v.set(m.id,m);
      l=[...v.values()].filter(m=>key(m.date)===k||m.state==='in'&&k===today());
    }
    if(id!==spRun||s!==sport)return;
    sp.l=l.sort((a,b)=>a.date-b.date);sp.ok=true;sp.err=false;lastOk=new Date();
  }catch(e){if(id!==spRun||s!==sport)return;sp.err=true}
  const viva=sp.l.some(m=>m.state==='in'),quasi=sp.l.some(m=>m.state==='pre'&&Math.abs(m.date-Date.now())<15*60000);
  due=Date.now()+(document.hidden?IDLE:sp.err?FAST:viva?(s==='nba'?LIVE:15000):quasi?FAST:SLOW);
  render();window.avvioPronto?.();nbFinestra();
}
function spRender(){
  const k=current(),b=document.body,now=sp.l.filter(m=>m.state==='in').length,nba=sport==='nba',cl=spVista==='clas';
  for(const c of['v-sel','v-news','v-fav'])b.classList.remove(c);b.classList.add('v-sport');b.classList.toggle('v-clas',cl);
  $('day').textContent=cl?long(today()):long(k);strip(k);if($('pick').value!==k){$('pick').value=k;$('pick').innerHTML=CAL+'<span>'+esc(short(k))+'</span>';$('pick').setAttribute('aria-label','Scegli una data: '+short(k))}
  $('today').setAttribute('aria-pressed',spDay===null);$('only').setAttribute('aria-pressed',only);
  for(const x of document.querySelectorAll('#viste [data-sv]'))x.setAttribute('aria-current',x.dataset.sv===spVista);
  let h='<div class="wrap rest">';
  if(sp.err)h+='<p class="warn">Aggiornamento non riuscito. Riprovo da solo tra poco.</p>';
  if(cl)h+=spClasHTML();
  else{
    const l=only?sp.l.filter(m=>m.state==='in'):sp.l;
    if(!sp.ok)h+=sp.err?'':'<div class="msg"><p>Carico le partite…</p></div>';
    else if(!l.length)h+=`<div class="msg"><p>${only?'Nessuna partita in corso in questo momento.':'Nessuna partita in questa data.'}</p></div>`;
    else if(nba)for(const [g,ms] of Map.groupBy(l,m=>key(m.date)))h+=`<section><h2><span class="crest"><img src="https://a.espncdn.com/i/teamlogos/leagues/500/nba.png" alt=""></span>NBA<small>${esc((g===k?'':'nella notte, ')+long(g))}</small></h2><div class="grid">${ms.map(nbRiga).join('')}</div></section>`;
    else for(const [t,ms] of Map.groupBy(l,m=>m.tor+'|'+m.tipo)){const [n,g]=t.split('|');h+=`<section><h2>${palSport('tennis')}${esc(n)}<small>${esc(TNG[g]||'')}</small></h2><div class="grid">${ms.map(tnRiga).join('')}</div></section>`}
  }
  morph($('main'),h+'</div>');
  $('status').textContent=cl?'Classifica '+(nba?'NBA':'ATP e WTA'):lastOk?(now===1?'1 partita in corso':now+' partite in corso'):sp.err?'Dati non disponibili':'Caricamento…';
  document.title=now?`(${now}) LM LIVE`:'LM LIVE';spPalline();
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
      spCl.tennis=r.map((j,i)=>({n:['ATP','WTA'][i],r:(j.rankings?.[0]?.ranks||[]).slice(0,100).map(x=>({p:x.current,prima:x.previous,pt:x.points,n:x.athlete?.displayName||'',f:x.athlete?.flag?.href||x.athlete?.flag||''}))}));
    }
    spCl.at[s]=Date.now();
  }catch{setTimeout(()=>{if(sport===s&&spVista==='clas')spClas()},15000)}
  if(sport===s&&spVista==='clas')render();nbFinestra();
}
const spFiltri=(l,ora)=>`<div class="spFil" role="group">${l.map(n=>`<button data-spg="${n}" aria-pressed="${n===ora}">${n}</button>`).join('')}</div>`;
const nbStriscia=f=>{const n=String(f).match(/\d+/)?.[0];return n?`<b class="${/^W/.test(f)?'v':'p'}">${/^W/.test(f)?'V':'P'}${n}</b>`:''};
const nbTab=(r,due=[])=>`<table class="nbT"><thead><tr><th>#</th><th class="nbSq">Squadra</th><th>V</th><th>P</th><th>Dist.</th><th>Ult. 10</th><th>Serie</th></tr></thead><tbody>${r.map(x=>`<tr class="${x.p===6||x.p===10?'riga ':''}${due.includes(x.id)?'noi':''}"><td>${x.p}</td><td class="nbSq"><div>${crest(x.t)}<span>${esc(x.t.name)}</span></div></td><td>${esc(x.v)}</td><td>${esc(x.s)}</td><td>${esc(String(x.d).replace('.',','))}</td><td>${esc(x.u)}</td><td>${nbStriscia(x.f)}</td></tr>`).join('')}</tbody></table><p class="nbN">Le prime 6 vanno ai playoff, dalla 7ª alla 10ª agli spareggi.</p>`;
function spClasHTML(){
  const c=spCl[sport];if(!c)return'<div class="msg"><p>Carico la classifica…</p></div>';
  const g=c.find(x=>x.n===spGruppo[sport])||c[0];
  return`<section class="spClas">${spFiltri(c.map(x=>x.n),g.n)}<div class="spBox">${sport==='nba'?nbTab(g.r):`<table class="nbT tnT"><thead><tr><th>#</th><th class="nbSq">Giocatore</th><th>Punti</th></tr></thead><tbody>${g.r.map(x=>{const d=x.prima&&x.prima-x.p;return`<tr><td>${x.p}</td><td class="nbSq"><div>${x.f?`<img src="${esc(x.f)}" alt="">`:''}<span>${esc(x.n)}</span>${d?`<em class="${d>0?'su':'giu'}">${d>0?'▲':'▼'}${Math.abs(d)}</em>`:''}</div></td><td>${Math.round(x.pt).toLocaleString('it-IT',{useGrouping:'always'})}</td></tr>`}).join('')}</tbody></table>`}</div></section>`;
}
// ---- Partita NBA aperta ----
let nbId=null,nbSch='partita',nbLato='home',nbD=new Map(),nbBusy=false;
const nbM=()=>sp.l.find(m=>m.id===nbId)||nbD.get(nbId)?.m;
async function nbDett(){
  const id=nbId;if(!id||nbBusy)return;nbBusy=true;
  try{
    const j=await ask(`${NBA}summary?event=${id}&_=${Date.now()}`),lato={};for(const c of j.header.competitions[0].competitors)lato[c.team?.id||c.id]=c.homeAway;
    const o={at:Date.now(),m:nbM(),stat:{},gioc:{},fuori:{},lead:{},punti:[]};
    for(const t of j.boxscore?.teams||[])o.stat[lato[t.team.id]]=Object.fromEntries((t.statistics||[]).map(s=>[s.name,s.displayValue]));
    for(const t of j.boxscore?.players||[]){const s=t.statistics?.[0];if(s)o.gioc[lato[t.team.id]]=s.athletes.filter(a=>a.stats?.length).map(a=>({n:a.athlete.shortName||a.athlete.displayName,tit:a.starter,in:a.active,...Object.fromEntries(s.names.map((n,i)=>[n,a.stats[i]]))}))}
    for(const t of j.injuries||[])o.fuori[lato[t.team.id]]=(t.injuries||[]).map(x=>({n:x.athlete?.shortName||x.athlete?.displayName,no:/^out/i.test(x.status)}));
    for(const t of j.leaders||[])o.lead[lato[t.team.id]]=Object.fromEntries((t.leaders||[]).map(x=>[x.name,x.leaders?.[0]&&[x.leaders[0].athlete.shortName,x.leaders[0].displayValue]]));
    for(const p of j.plays||[]){if(p.homeScore==null)continue;const q=p.period?.number||1,[a,b]=String(p.clock?.displayValue||'0').split(':'),r=b==null?+a:+a*60+ +b,lung=q>4?300:720,t=(q>4?2880+(q-5)*300:(q-1)*720)+lung-r,u=o.punti.at(-1),d=p.homeScore-p.awayScore;if(!Number.isFinite(t))continue;if(!u||u[1]!==d)o.punti.push([t,d]);o.fin=t}
    nbD.set(id,o);
  }catch{const o=nbD.get(id);if(!o)nbD.set(id,{err:true,at:Date.now()})}
  nbBusy=false;if(nbId===id)nbDisegna();else if(nbId)nbDett();
}
function nbApri(id){nbId=id;nbSch='partita';nbLato='home';const d=$('nba');nbDisegna();if(!d.open)d.showModal();d.scrollTop=0;nbDett()}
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
  const r=x=>`<tr${x.in&&m.state==='in'?' class="nbIn"':''}><td class="nbSq">${esc(x.n)}</td><td>${esc(x.MIN)}</td><td class="pt">${esc(x.PTS)}</td><td>${esc(x.REB)}</td><td>${esc(x.AST)}</td><td>${esc(x['3PT'].replace('-','/'))}</td><td>${esc(x['+/-'])}</td></tr>`;
  const gr=(t,l)=>l.length?`<tr class="nbTit"><th class="nbSq">${t}</th><th>Min</th><th>Pt</th><th>Rim</th><th>Ast</th><th>Da 3</th><th>+/-</th></tr>${l.map(r).join('')}`:'';
  return f+`<table class="nbT nbG">${gr('Titolari',g.filter(x=>x.tit))}${gr('Panchina',g.filter(x=>!x.tit))}</table><p class="nbN">+/-: punti fatti meno subiti con lui in campo.${m.state==='in'?' In blu chi è in campo.':''}</p>`;
}
function nbClas(m){
  const c=spCl.nba;if(!c){spClas();return'<p class="none">Carico la classifica…</p>'}
  const g=c.find(x=>x.n===spGruppo.nba)||c.find(x=>x.r.some(y=>y.id===m.home.id))||c[0];return spFiltri(c.map(x=>x.n),g.n)+nbTab(g.r,[m.home.id,m.away.id]);
}
function nbDisegna(){
  const m=nbM(),d=$('nba');if(!m)return;const o=nbD.get(m.id),f=nbFerma(m),pre=m.state==='pre'||f;
  const sq=(t)=>`<div class="nbSq"><img src="${esc(t.nero)}" alt=""><b>${esc(t.name)}</b>${t.rec?`<small>${esc(t.rec)}</small>`:''}</div>`;
  morph(d,`<div class="nbH" style="--a:${m.home.col};--b:${m.away.col}"><button id="nbX" aria-label="Chiudi">×</button><p class="lega"><b>NBA</b><span>${esc(m.date.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'}))}, ${hm(m.date)}</span></p><div class="duello">${sq(m.home)}<div class="mid"><strong>${pre?(f?'-':hm(m.date)):`${m.home.score} - ${m.away.score}`}</strong><small class="${m.state==='in'?'on':''}">${esc(f||(pre?'':m.state==='in'?nbTempo(m):nbFine(m)))}</small></div>${sq(m.away)}</div></div>
  <nav class="tabs" aria-label="Sezioni della partita">${Object.entries({partita:'Partita',stat:'Statistiche',gioc:'Giocatori',clas:'Classifica'}).map(([k,n])=>`<button data-nbs="${k}"${nbSch===k?' aria-current="true"':''}>${n}</button>`).join('')}</nav><div class="nbCorpo">${nbSch==='stat'?nbStat(m,o):nbSch==='gioc'?nbGioc(m,o):nbSch==='clas'?nbClas(m):nbPartita(m,o)}</div>`);
}
// Dettagli a partita in corso: ogni 20 secondi (circa 21 KB l'uno)
setInterval(()=>{if(!nbId||document.hidden)return;const o=nbD.get(nbId),m=nbM();if(!o||Date.now()-o.at>(o.err?8000:m?.state==='in'?20000:300000))nbDett()},2000);
// ---- Le tre palline ----
const palSport=s=>s==='calcio'?'<img src="stemmi/pallone.png" alt="">':s==='nba'?'<svg class="pSp" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" style="fill:#e8741e"/><path d="M4 30A19 19 0 0 0 38.800 22 19 19 0 0 1 4 30Z" style="fill:#b9520d"/><ellipse cx="14" cy="10" rx="7" ry="4.500" transform="rotate(-32 14 10)" style="fill:#ffb878;opacity:.75"/><path d="M1 20h38M20 1v38M6.800 6.400c7.600 7.400 7.600 19.800 0 27.200M33.200 6.400c-7.600 7.400-7.600 19.800 0 27.200" style="fill:none;stroke:#3a1706;stroke-width:1.800"/></svg>':'<svg class="pSp" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" style="fill:#c9e22f"/><path d="M4 30A19 19 0 0 0 38.800 22 19 19 0 0 1 4 30Z" style="fill:#9dba17"/><ellipse cx="17" cy="8" rx="6" ry="3.500" transform="rotate(-20 17 8)" style="fill:#f4ffab;opacity:.8"/><path d="M7 6.200c8.200 7.800 8.200 19.800 0 27.600M33 6.200c-8.200 7.800-8.200 19.800 0 27.600" style="fill:none;stroke:#fff;stroke-width:2.800;stroke-linecap:round"/></svg>';
function spPalline(){for(const b of document.querySelectorAll('#sport button'))b.setAttribute('aria-pressed',b.dataset.sport===sport)}
{
  const d=document.createElement('div');d.id='sport';d.setAttribute('role','group');d.setAttribute('aria-label','Scegli lo sport');
  d.innerHTML=[['calcio','Calcio'],['nba','Basket'],['tennis','Tennis']].map(([k,n])=>`<button data-sport="${k}" aria-label="${n}">${palSport(k)}</button>`).join('');document.querySelector('.top').append(d);spPalline();
  d.onclick=e=>{const b=e.target.closest('[data-sport]');if(b)spScegli(b.dataset.sport)};
  const c=document.createElement('dialog');c.id='nba';c.setAttribute('aria-label','Partita NBA');$('card').after(c);
  c.onclick=e=>{const b=e.target.closest('button');if(e.target===c||b?.id==='nbX')return c.close();if(!b)return;if(b.dataset.nbs){nbSch=b.dataset.nbs;c.scrollTop=0}else if(b.dataset.nbl)nbLato=b.dataset.nbl;else if(b.dataset.spg)spGruppo.nba=b.dataset.spg;nbDisegna()};
  c.onclose=()=>{nbId=null};
  for(const b of document.querySelectorAll('#viste [data-sv]'))b.addEventListener('click',()=>{spVista=b.dataset.sv;scrollTo({top:0,behavior:'instant'});render();if(spVista==='clas')spClas();else load()});
  document.addEventListener('click',e=>{const a=e.target.closest('#main [data-spg]');if(a){spGruppo[sport]=a.dataset.spg;render()}});
}
