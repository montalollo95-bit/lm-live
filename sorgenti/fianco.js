// ---- Ultime partite, testa a testa e classifica: si chiedono solo quando si apre la loro scheda ----
const TABS={partita:'Partita',ultime:'Ultime partite',testa:'Testa a testa',classifica:'Classifica'};
let tab='partita',fil={ultime:'tutte',testa:'tutte'};
const badge=t=>({name:t.shortDisplayName||t.displayName||'?',abbr:t.abbreviation||'',color:t.color,logo:[t.logo,t.logos?.[0]?.href].find(u=>/^https:\/\/a\.espncdn\.com\//.test(u))||(SAVED.has(String(t.id))?`stemmi/${t.id}.png`:'')});
const facts=new Map(); // chiave -> {at, val, busy, err}
async function fact(k,ttl,get){
  const o=facts.get(k);
  if(o&&(o.busy||Date.now()-o.at<(o.err?5000:ttl)))return;
  facts.set(k,{...o,busy:true});
  let n;try{n={at:Date.now(),val:await get()}}catch{n={at:Date.now(),val:o?.val,err:true}}
  facts.set(k,n);if(open)showCard(open);
}
const ask=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
// Porta allo stesso formato le partite del calendario di una squadra e quelle dei precedenti.
function oldGame(e){
  const c=e.competitions?.[0]||e,s=c.status?.type||e.statusType||{};
  if(s.state!=='post'||/POSTPONED|CANCEL|ABANDON|SUSPEND/.test(s.name))return null;
  const side=w=>{const x=(c.competitors||[]).find(t=>t.homeAway===w);if(!x?.team)return null;const v=x.score?.displayValue??x.score;return{...badge(x.team),id:String(x.team.id),score:v===''||v==null?NaN:Number(v),pens:x.shootoutScore}};
  const home=side('home'),away=side('away');
  if(!home||!away||isNaN(home.score)||isNaN(away.score))return null;
  const l=e.league?.slug||IDS[e.uid?.match(/l:(\d+)/)?.[1]];
  return{id:String(e.id),date:new Date(e.date),comp:NAMES[l]||e.league?.shortName||'',slug:l||'',code:s.name||'STATUS_FULL_TIME',home,away};
}
const joinGames=(...ls)=>[...new Map(ls.flat().filter(Boolean).map(g=>[g.id,g])).values()].sort((a,b)=>b.date-a.date);
// Le partite di una squadra prima di una data: stagione in corso e, se non bastano, quelle precedenti.
async function pastGames(id,before){
  const y=before.getFullYear();let all=[],ok=0;
  const enough=()=>[true,false].every(h=>all.filter(g=>g.date<before&&(g.home.id===id)===h).length>=5);
  for(const q of['','?season='+y,'?season='+(y-1)]){
    try{const j=await ask(`${API}all/teams/${id}/schedule${q}`);ok++;all=joinGames(all,(j.events||[]).map(oldGame))}catch{}
    if(enough())break;
  }
  if(!ok)throw Error('nessun dato');
  return all.filter(g=>g.date<before);
}
// "Mostra altre": fino a 15 partite, chiedendo insieme anche le stagioni precedenti.
const FEW=5,MANY=15,more=new Set(); // more: partita|squadra già allargate
async function olderGames(id,before,have){
  const y=before.getFullYear(),rs=await Promise.allSettled([y,y-1,y-2].map(s=>ask(`${API}all/teams/${id}/schedule?season=${s}`)));
  if(rs.every(r=>r.status==='rejected'))throw Error('nessun dato');
  return joinGames(have,...rs.map(r=>r.status==='fulfilled'?(r.value.events||[]).map(oldGame):[])).filter(g=>g.date<before);
}
const pastKey=(m,w)=>`g|${m[w].id}|${key(m.date)}`;
const loadPast=m=>{for(const w of['home','away'])if(m[w].id)fact(pastKey(m,w),6e5,()=>pastGames(m[w].id,m.date))};
const wait=t=>`<p class="none">${t}</p>`,LATE='Dati non arrivati. Premi di nuovo la scheda per riprovare.';
const result=(g,id)=>{const a=g.home.id===id?g.home:g.away,b=a===g.home?g.away:g.home;return a.score>b.score?'V':a.score<b.score?'P':'N'};
const WORD={V:'Vinta',N:'Pareggiata',P:'Persa'};
const pill=x=>`<i class="esito ${x}" role="img" aria-label="${WORD[x]}">${x}</i>`;
const filters=(k,names)=>`<div class="fil" role="group" aria-label="Filtra le partite">${Object.entries(names).map(([v,n])=>`<button data-set="${k}" data-fil="${v}" aria-pressed="${fil[k]===v}"><span>${esc(n)}</span></button>`).join('')}</div>`;
const past=new Map(); // partite vecchie mostrate negli elenchi
function gameRow(g,id){
  const t=(x,w)=>`<span class="g ${w}${id&&x.id===id?' noi':''}">${crest(x)}<span>${esc(x.name)}</span></span>`,p=g.home.pens!=null&&g.away.pens!=null?`<small>rig. ${esc(g.home.pens)}-${esc(g.away.pens)}</small>`:'';
  past.set(g.id,g);
  return`<li><button class="apri" data-gara="${esc(g.id)}" aria-label="Apri ${esc(g.home.name)} - ${esc(g.away.name)}"></button>${id?pill(result(g,id)):''}<span class="d">${g.date.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit',year:'2-digit'})}<small>${esc(g.comp)}</small></span>${t(g.home,'h')}<b>${g.home.score} - ${g.away.score}${p}</b>${t(g.away,'a')}</li>`;
}
function lastHTML(m){
  loadPast(m);
  return filters('ultime',{tutte:'Tutte',casa:'In casa',fuori:'Fuori casa'})+['home','away'].map(w=>{
    const f=facts.get(pastKey(m,w)),id=m[w].id,head=x=>`<h4 class="sq">${crest(m[w])}<span>${esc(m[w].name)}</span>${x||''}</h4>`;
    if(!f?.val)return head()+wait(!id?'Partite non disponibili.':f?.err?LATE:'Carico le partite…');
    const wide15=more.has(m.id+'|'+w),deepKey=pastKey(m,w)+'|altre',pick=l=>l.filter(g=>g.id!==m.id&&(fil.ultime==='tutte'||(g.home.id===id)===(fil.ultime==='casa')));
    let all=pick(facts.get(deepKey)?.val||f.val);
    if(wide15&&all.length<MANY)fact(deepKey,6e5,()=>olderGames(id,m.date,f.val));
    const deep=facts.get(deepKey),busy=wide15&&deep?.busy,gs=all.slice(0,wide15?MANY:FEW);
    const btn=wide15||all.length>FEW||!deep?.val?`<button class="altre" data-piu="${w}" aria-expanded="${wide15}">${wide15?'Mostra meno':'Mostra altre'}</button>`:'';
    const note=busy?'Carico le altre…':wide15&&deep?.err?LATE:wide15&&all.length<MANY?'Non ci sono altre partite.':'';
    return head(gs.length?`<span class="forma">${gs.slice(0,FEW).map(g=>pill(result(g,id))).join('')}</span>`:'')+(gs.length?`<ul class="gare">${gs.map(g=>gameRow(g,id)).join('')}</ul>`:wait('Nessuna partita trovata.'))+(note?`<p class="nota">${note}</p>`:'')+btn;
  }).join('');
}
// Testa a testa: ultime 10 sfide (chieste dall'utente). ESPN ne dà 5, le altre si cercano nei calendari delle stagioni passate.
const SFIDE=10;
async function sfide(h,a,before){
  const y=before.getFullYear();let l=[],ok=0,no=0;
  for(const da of[0,6]){
    const rs=await Promise.allSettled([0,1,2,3,4,5].map(i=>ask(`${API}all/teams/${h}/schedule?season=${y-da-i}`)));
    for(const x of rs)if(x.status==='fulfilled'){ok++;l=joinGames(l,(x.value.events||[]).map(oldGame))}else no++;
    l=l.filter(g=>g.date<before&&[g.home.id,g.away.id].includes(a));if(l.length>=SFIDE)break;
  }
  if(!ok)throw Error('nessun dato');
  return{l,tutte:!no};
}
function h2hHTML(m){
  loadPast(m);const sk='sf|'+m.id,espn=!isFl(m.id)&&m.home.id&&m.away.id;if(espn)fact(sk,36e5,()=>sfide(m.home.id,m.away.id,m.date));const sf=espn?facts.get(sk):null;
  if(espn&&!sf?.val&&!sf?.err)return wait('Carico i precedenti…'); // compaiono tutte insieme, senza scatti
  const l=lineups.get(m.id),h=m.home.id,a=m.away.id,got=['home','away'].map(w=>facts.get(pastKey(m,w)));
  const all=joinGames(sf?.val?.l||[],l?.series||[],...got.map(f=>f?.val||[])).filter(g=>g.id!==m.id&&g.date<m.date&&[g.home.id,g.away.id].includes(h)&&[g.home.id,g.away.id].includes(a)).slice(0,SFIDE);
  // Nei precedenti ESPN scrive i nomi per esteso: qui valgono quelli della partita.
  for(const g of all)for(const w of['home','away'])g[w].name=g[w].id===h?m.home.name:m.away.name;
  if(!all.length){const busy=!l||l.busy||got.some(f=>!f||f.busy);return wait(busy?'Carico i precedenti…':!l.series?LATE:'Nessun precedente trovato tra queste due squadre.')}
  const gs=all.filter(g=>fil.testa==='tutte'||g.home.id===(fil.testa==='casa'?h:a)),n=x=>gs.filter(g=>result(g,h)===x).length;
  return filters('testa',{tutte:'Tutte',casa:'In casa '+m.home.name,fuori:'In casa '+m.away.name})+
    `<div class="bilancio"><div><b>${n('V')}</b>${esc(m.home.name)}</div><div><b>${n('N')}</b>Pareggi</div><div><b>${n('P')}</b>${esc(m.away.name)}</div></div>`+
    (gs.length?`<ul class="gare">${gs.map(g=>gameRow(g)).join('')}</ul>`:wait('Nessun precedente su questo campo.'))+(sf?.val?.tutte&&all.length<SFIDE?'<p class="nota">ESPN non ha altre sfide tra queste due squadre.</p>':'');
}
// Zone della classifica: nome italiano e colore nostro (ESPN usa anche tinte che qui non vogliamo).
function zone(d){
  if(!d)return null;
  const po=/play-?off/i.test(d),q=/qualif/i.test(d);
  if(/relegat/i.test(d))return po?['Spareggi salvezza','#ff9aa3']:['Retrocessione','#d8193c'];
  if(/promot/i.test(d))return po?['Spareggi promozione','#7fa2ff']:['Promozione','#1747ff'];
  if(/champions league/i.test(d))return q?['Preliminari Champions League','#7fa2ff']:['Champions League','#1747ff'];
  if(/europa league/i.test(d))return q?['Preliminari Europa League','#7fd3c6']:['Europa League','#12a594'];
  if(/conference/i.test(d))return['Preliminari Conference League','#a58bdb'];
  if(/championship/i.test(d))return['Fase scudetto','#7fa2ff'];
  if(/european/i.test(d))return['Spareggi Europa','#7fd3c6'];
  if(/round of|knockout|next (round|stage|phase)|advance|quarter/i.test(d))return po?['Spareggi','#7fa2ff']:['Turno successivo','#1747ff'];
  return[d,'#8a98c4'];
}
async function getTable(slug){
  const j=await ask(`${API.replace('/apis/site/v2/','/apis/v2/')}${slug}/standings`),gs=j.children?.length?j.children:j.standings?[j]:[];
  return gs.map(g=>({name:g.name||'',rows:(g.standings?.entries||[]).map(e=>{
    const v=Object.fromEntries((e.stats||[]).map(x=>[x.name,x.displayValue??x.value]));
    return{...badge(e.team),id:String(e.team.id),zone:zone(e.note?.description),pos:Number(v.rank)||0,g:v.gamesPlayed,v:v.wins,n:v.ties,p:v.losses,f:v.pointsFor,s:v.pointsAgainst,dr:v.pointDifferential,pt:v.points};
  }).sort((a,b)=>a.pos-b.pos)})).filter(g=>g.rows.length);
}
function tableHTML(m){
  if(!/^[a-z]/.test(m.comp))return wait('Questa competizione non ha una classifica.');
  const k='c|'+m.comp;fact(k,3e5,()=>getTable(m.comp));
  const f=facts.get(k);if(!f?.val)return wait(f?.err?LATE:'Carico la classifica…');
  if(!f.val.length)return wait('Questa competizione non ha una classifica.');
  const ours=[m.home.id,m.away.id],mine=f.val.filter(g=>g.rows.some(r=>ours.includes(r.id)));
  if(!mine.length)return wait('Queste squadre non sono nella classifica attuale.');
  return(m.old?'<p class="nota oggi">Classifica di oggi, non di quel giorno.</p>':'')+mine.map(g=>{
    const zs=new Map(g.rows.filter(r=>r.zone).map(r=>r.zone));
    return`${f.val.length>1?`<h4 class="sq"><span>${esc(g.name.replace(/^Group /,'Girone '))}</span></h4>`:''}<table class="tab"><thead><tr><th scope="col"><abbr title="Posizione">#</abbr></th><th scope="col">Squadra</th>${[['G','Giocate'],['V','Vinte'],['N','Pareggiate'],['P','Perse'],['Gol','Gol fatti e subiti'],['DR','Differenza reti'],['Pt','Punti']].map(([a,t])=>`<th scope="col"${a==='Gol'?' class="gol"':''}><abbr title="${t}">${a}</abbr></th>`).join('')}</tr></thead><tbody>${
      g.rows.map((r,i)=>`<tr${ours.includes(r.id)?' class="noi"':''}><td${r.zone?` style="box-shadow:inset 4px 0 ${r.zone[1]}"`:''}>${r.pos||i+1}</td><th scope="row"><span class="nm">${crest(r)}<span>${esc(r.name)}</span></span></th><td>${esc(r.g)}</td><td>${esc(r.v)}</td><td>${esc(r.n)}</td><td>${esc(r.p)}</td><td class="gol">${esc(r.f)}:${esc(r.s)}</td><td>${esc(r.dr)}</td><td><b>${esc(r.pt)}</b></td></tr>`).join('')}</tbody></table>${zs.size?`<p class="zone">${[...zs].map(([n,c])=>`<span><i style="background:${c}"></i>${esc(n)}</span>`).join('')}</p>`:''}`}).join('')+(key(m.date)<today()?'<p class="note oggi">È la classifica di oggi, non quella del giorno della partita.</p>':'');
}
const tabsHTML=()=>`<nav class="tabs" aria-label="Sezioni della partita">${Object.entries(TABS).map(([k,n])=>`<button data-tab="${k}"${tab===k?' aria-current="true"':''}>${n}</button>`).join('')}</nav>`;

// ---- Sul computer la partita sta di fianco all'elenco, su schermi stretti resta un banner sopra la pagina ----
const wide=matchMedia('(min-width:980px)');
const tile=id=>[...document.querySelectorAll('.match')].find(a=>a.dataset.id===id);
// L'elenco cambia colonne quando si apre o chiude il pannello: la partita premuta resta dov'era sullo schermo.
function keepPlace(el,change){const y=el?.getBoundingClientRect().top;change();fitCard();if(el)scrollBy({top:el.getBoundingClientRect().top-y,behavior:'instant'});fitCard()}
function fitCard(){$('card').style.maxHeight=document.body.classList.contains('side')?innerHeight-Math.max(12,$('split').getBoundingClientRect().top+10)-12+'px':''}
// Chiude subito, senza aspettare l'avviso del browser: così si può premere al volo un'altra partita.
function closeCard(){
  if(!open)return;
  const a=tile(root()),c=$('card');open=null;trail=[];a?.classList.remove('sel');
  keepPlace(a,()=>{if(c.open)c.close();document.body.classList.remove('side')});a?.focus({preventScroll:true});
}
addEventListener('scroll',fitCard,{passive:true});addEventListener('resize',fitCard);
wide.addEventListener('change',()=>{if(!open)return;$('card').close();document.body.classList.remove('side');fitCard();showCard(open)});
const inList=id=>[...data.values()].flat().find(m=>m.id===id);
// Partite vecchie aperte da "Ultime partite" e "Testa a testa": trail ricorda da dove si è partiti.
const older=new Map();let trail=[],moving=false;
const root=()=>trail[0]?.id||open;
const find=id=>moving||(trail.length&&id===open&&inList(root()))?older.get(id)||inList(id):trail.length&&id===open?undefined:inList(id);
function openOld(id){
  const g=past.get(id);if(!g||id===open)return;
  if(!older.has(id)&&!inList(id)){
    const s=t=>({...t,events:[],win:false}),k=g.slug||'?';NAMES[k]??=g.comp||'Altra competizione';lineups.delete(id);
    older.set(id,{id,old:true,comp:k,date:g.date,state:'post',code:g.code,clock:'',home:s(g.home),away:s(g.away)});
  }
  trail.push({id:open,tab,fil:{...fil},top:$('card').scrollTop});
  tab='partita';moving=true;showCard(id);moving=false;$('indietro')?.focus({preventScroll:true});
}
function goBack(){
  const p=trail.pop();if(!p)return;
  tab=p.tab;fil=p.fil;moving=true;showCard(p.id);moving=false;$('card').scrollTop=p.top;$('shut').focus({preventScroll:true});
}
const backButton=()=>{const p=trail.at(-1),b=p&&(older.get(p.id)||inList(p.id));return b?`<button id="indietro">‹ <span>${esc(b.home.name)} - ${esc(b.away.name)}</span></button>`:''};
// Completa una partita vecchia con marcatori, cartellini e dati certi del suo tabellino.
function fillOld(m,j){
  const c=j.header?.competitions?.[0];if(!c)return;
  const l=j.header.league?.slug,names=new Map((j.rosters||[]).flatMap(t=>t.roster||[]).map(p=>[String(p.athlete?.id),p.athlete?.shortName||p.athlete?.displayName]));
  if(l){m.comp=l;NAMES[l]??=j.header.league.name||'Altra competizione'}
  if(c.date)m.date=new Date(c.date);if(c.status?.type?.name)m.code=c.status.type.name;
  for(const w of['home','away']){
    const t=m[w],x=(c.competitors||[]).find(x=>x.homeAway===w),mine=d=>!d.shootout&&String(d.team?.id)===t.id;
    if(x?.score!=null&&x.score!=='')t.score=Number(x.score);if(x?.shootoutScore!=null)t.pens=x.shootoutScore;
    const ev=(d,kind,end)=>{const a=d.participants?.[0]?.athlete,pid=String(a?.id||'');return{kind,at:d.clock?.value||0,min:d.clock?.displayValue||'',pid:d.ownGoal?null:pid,who:(names.get(pid)||a?.shortName||a?.displayName||'Giocatore non indicato')+end}};
    t.events=[...(c.details||[]).filter(d=>d.scoringPlay&&mine(d)).map(d=>ev(d,'goal',d.ownGoal?' (aut.)':d.penaltyKick?' (rig.)':'')),
      ...(j.keyEvents||[]).filter(d=>/card/.test(d.type?.type||'')&&mine(d)).map(d=>ev(d,/red/.test(d.type.type)?'red':'yellow',''))].sort((a,b)=>a.at-b.at);
  }
}
function noEvents(m){
  if(m.state==='pre')return'La partita non è ancora iniziata.';
  if(m.old){const l=lineups.get(m.id);if(!l||l.busy)return'Carico marcatori e cartellini…';if(!l.teams)return'Dati non arrivati. Torna indietro e riapri la partita per riprovare.';if(m.home.score+m.away.score)return'ESPN non ha i marcatori di questa partita.'}
  return'Nessun gol o cartellino segnalato.';
}
function showCard(id,byKey){
  if(id!==open&&!moving)trail=[];
  const m=find(id);if(!m)return;
  const c=$('card'),y=open===id?c.scrollTop:0,had=document.activeElement,d=had?.dataset||{};
  const back=!c.contains(had)?'':had.id==='shut'?'#shut':d.tab?`[data-tab="${d.tab}"]`:d.fil?`[data-set="${d.set}"][data-fil="${d.fil}"]`:d.piu?`[data-piu="${d.piu}"]`:'';
  if(!open)tab='partita';
  open=id;morph(c,'<div class="barra" aria-hidden="true"><i></i></div>'+cardHTML(m));requestAnimationFrame(fitNames);
  for(const a of document.querySelectorAll('.match.sel'))a.classList.remove('sel');
  tile(root())?.classList.add('sel');
  if(!c.open){
    requestAnimationFrame(()=>showBar(1500));
    if(wide.matches){keepPlace(tile(root()),()=>{document.body.classList.add('side');c.show()});if(!byKey&&$('main').contains(had))had.focus({preventScroll:true})}
    else c.showModal();
  }
  if(back)c.querySelector(back)?.focus({preventScroll:true});
  if(c.scrollTop!==y)c.scrollTop=y;loadLineup(m);
}

// Aggiorna la pagina cambiando solo ciò che è diverso: niente sfarfallii, scorrimento fermo, tutto resta aperto.
function morph(el,html){const t=document.createElement('template');t.innerHTML=html;patch(el,t.content)}
function patch(a,b){
  const old=[...a.childNodes],now=[...b.childNodes];
  now.forEach((n,i)=>{
    const o=old[i];
    if(!o)return a.append(n);
    if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName)return o.replaceWith(n);
    if(n.nodeType!==1){if(o.data!==n.data)o.data=n.data;return}
    for(const x of [...o.attributes])if(!n.hasAttribute(x.name))o.removeAttribute(x.name);
    for(const x of n.attributes)if(o.getAttribute(x.name)!==x.value)o.setAttribute(x.name,x.value);
    patch(o,n);
  });
  for(const o of old.slice(now.length))o.remove();
}
// Il contorno di selezione serve solo a chi usa la tastiera.
addEventListener('keydown',()=>document.body.classList.add('tasti'),true);
addEventListener('pointerdown',()=>document.body.classList.remove('tasti'),true);
document.addEventListener('error',e=>{const p=e.target.closest?.('.logo');if(p){NOLOGO.add(e.target.getAttribute('src'));p.remove()}},true);

// Nomi in campo: se uno tocca il nome o la pedina accanto, si stringe quel tanto che basta.
function fitNames(){
  const p=$('card').querySelector('.pitch');if(!p)return;
  const box=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()};
  const names=[...p.querySelectorAll('.pl .w')].map(e=>({e,pl:e.closest('.pl'),k:1})),pins=[...p.querySelectorAll('.pl .n')].map(e=>({pl:e.closest('.pl'),r:e.getBoundingClientRect()}));
  for(const n of names)n.e.style.fontSize='';
  const size=names.length?parseFloat(getComputedStyle(names[0].e).fontSize):0;
  for(let turn=0;turn<8;turn++){
    for(const n of names)n.r=box(n.e);
    const tight=new Set(),hit=(a,b,gap)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>-gap&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1.5;
    names.forEach((a,i)=>{
      for(const b of names.slice(i+1))if(hit(a.r,b.r,2)){const d=a.r.width-b.r.width;if(d>-6)tight.add(a);if(d<6)tight.add(b)}
      for(const q of pins)if(q.pl!==a.pl&&hit(a.r,q.r,0))tight.add(a);
    });
    if(!tight.size)break;
    for(const n of tight)if(n.k>.76){n.k-=.05;n.e.style.fontSize=size*n.k+'px'}
  }
}
document.fonts?.ready.then(()=>{if(open)fitNames()});addEventListener('resize',()=>{if(open)fitNames()});

// Barra di scorrimento dentro il banner: compare mentre si scorre (o col mouse sul bordo destro) e poi sparisce.
let barOff=0,grab=null;
function showBar(ms=900){
  const c=$('card'),H=c.clientHeight,T=c.scrollHeight,room=H-16,h=Math.max(36,room*H/T);
  c.style.setProperty('--barra-h',h+'px');c.style.setProperty('--barra-y',8+(T>H?c.scrollTop/(T-H)*(room-h):0)+'px');
  c.classList.toggle('scorre',T>H+1);clearTimeout(barOff);
  if(!grab)barOff=setTimeout(()=>c.classList.remove('scorre'),ms);
}
{
  const c=$('card'),edge=e=>c.getBoundingClientRect().right-e.clientX<22;
  c.addEventListener('scroll',()=>showBar(),{passive:true});
  c.addEventListener('pointermove',e=>{
    if(grab){const H=c.clientHeight,T=c.scrollHeight,room=H-16;c.scrollTop=grab.top+(e.clientY-grab.y)*(T-H)/(room-Math.max(36,room*H/T))}
    else if(e.pointerType==='mouse'&&edge(e))showBar();
  });
  c.addEventListener('pointerdown',e=>{if(e.button||!e.target.closest('.barra i'))return;e.preventDefault();grab={y:e.clientY,top:c.scrollTop};e.target.setPointerCapture(e.pointerId);showBar()});
  const drop=()=>{if(grab){grab=null;showBar()}};
  c.addEventListener('pointerup',drop);c.addEventListener('pointercancel',drop);c.addEventListener('lostpointercapture',drop);
}

// Allarga o richiude l'elenco; quando si richiude il pulsante resta sotto il dito.
function toggleMore(b){
  const c=$('card'),w=b.dataset.piu,k=open+'|'+w,y=b.getBoundingClientRect().top,less=more.delete(k);
  if(!less)more.add(k);
  showCard(open);
  const n=c.querySelector('[data-piu="'+w+'"]');if(less&&n)c.scrollTop+=n.getBoundingClientRect().top-y;
}
