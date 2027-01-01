// ---- Scheda del giocatore (si tocca in Formazioni) e della squadra (si tocca lo stemma nella partita aperta): finestre al centro dello schermo ----
const CASA='<svg class="dove casa" viewBox="0 0 24 24" role="img" aria-label="In casa"><path d="M12 2.8 1.8 11.6l1.5 1.7L5 11.9V20a1.2 1.2 0 0 0 1.2 1.2h3.9v-6h3.8v6h3.9A1.2 1.2 0 0 0 19 20v-8.1l1.7 1.4 1.5-1.7-3.4-2.9V4.4h-2.6v2Z"/></svg>';
const AEREO='<svg class="dove aereo" viewBox="0 0 24 24" role="img" aria-label="Fuori casa"><path d="M21.6 15.9v-2.1L13.6 8.7V3.9a1.6 1.6 0 0 0-3.2 0v4.8l-8 5.1v2.1l8-2.5v4.4l-2.2 1.6v1.6l3.8-1.1 3.8 1.1v-1.6l-2.2-1.6v-4.4Z"/></svg>';
const scFinestra=(id,nome)=>{let d=$(id);if(!d){d=document.createElement('dialog');d.id=id;d.className='finestra schedina2';d.setAttribute('aria-label',nome);d.onclick=e=>{if(e.target===d||e.target.closest('[data-chiudi]'))d.close()};document.body.append(d)}return d};
const scTesta=(c,h)=>`<div class="fascia" style="--c:${c}">${h}<button data-chiudi aria-label="Chiudi">×</button></div>`;
// Giocatore
const RUOLO=t=>/goalkeeper/i.test(t)?'Portiere':/back|defender|sweeper/i.test(t)?'Difensore':/midfield/i.test(t)?'Centrocampista':/forward|striker|winger|attack/i.test(t)?'Attaccante':'';
let gioca=null; // {id, w, pid}: giocatore aperto
function gcDisegna(){
  const d=$('giocatore');if(!d||!gioca)return;const m=find(gioca.id),p=lineups.get(gioca.id)?.teams?.[gioca.w]?.ps.find(p=>p.id===gioca.pid);if(!m||!p)return;
  const ev=m[gioca.w].events.filter(e=>e.pid&&e.pid===p.id&&e.kind!=='goal').map(e=>ICON[e.kind]).join(''),s=p.st,dentro=p.start||p.in!=null,v=k=>esc(s[k]??'0');
  const quando=p.start?p.out!=null?`Titolare, uscito ${p.out}`:'Titolare':p.in!=null?`Entrato ${p.in}${p.out!=null?`, uscito ${p.out}`:''}`:'In panchina';
  const voci=p.ruolo==='Portiere'?[['Parate','saves'],['Gol subiti','goalsConceded'],['Falli','foulsCommitted']]:[['Gol','totalGoals'],['Tiri','totalShots'],['In porta','shotsOnTarget'],['Assist','goalAssists'],['Falli','foulsCommitted'],['Fuorigioco','offsides']];
  if(+s?.ownGoals)voci.push(['Autogol','ownGoals']);
  const no=m.state==='pre'?'La partita non è ancora iniziata.':!dentro?m.state==='post'?'Non è entrato in campo.':'Per ora è in panchina.':!s?'ESPN non ha i numeri dei giocatori di questa partita.':'';
  d.innerHTML=scTesta(tinta(m[gioca.w]),`<b class="maglia ${gioca.w}">${esc(p.n)}</b><div><h2>${esc(p.nome)}${ev}</h2><p>${[m[gioca.w].name,p.ruolo,quando].filter(Boolean).map(esc).join(' · ')}</p></div>`)+(no?`<p class="none">${no}</p>`:`<div class="numeri">${voci.map(([n,k])=>`<div><b>${v(k)}</b>${n}</div>`).join('')}</div>`);
}
function gcApri(k){const[w,pid]=k.split('|'),d=scFinestra('giocatore','Giocatore');gioca={id:open,w,pid};gcDisegna();if(d.innerHTML)d.showModal();d.onclose=()=>{gioca=null}}
// Squadra: prossime 5 e ultime 5, tutte le competizioni
let squad=null; // {id, name, …}: squadra aperta
async function sqProssime(id){
  const j=await ask(`${API}all/teams/${id}/schedule?fixture=true`),l=(j.events||[]).filter(e=>{const s=e.competitions?.[0]?.status?.type||{};return s.state==='pre'&&!/POSTPONED|CANCEL/.test(s.name)}).map(e=>{
    const c=e.competitions[0],x=w=>{const t=c.competitors.find(t=>t.homeAway===w)?.team;return t&&{...badge(t),id:String(t.id)}},s=e.league?.slug||IDS[e.uid?.match(/l:(\d+)/)?.[1]];
    return{date:new Date(e.date),ora:e.timeValid!==false,neutro:!!c.neutralSite,slug:s||'',comp:NAMES[s]||e.league?.shortName||'',home:x('home'),away:x('away')};
  }).filter(g=>g.home&&g.away).sort((a,b)=>a.date-b.date);
  return{l,pos:+String(j.team?.standingSummary||'').match(/^(\d+)(st|nd|rd|th) in /)?.[1]||0};
}
function sqRiga(g,id){
  const casa=g.home.id===id,[noi,loro]=casa?[g.home,g.away]:[g.away,g.home],fatta=noi.score!=null,r=fatta&&result(g,id);
  const rig=fatta&&noi.pens!=null&&loro.pens!=null?`<small>rig. ${esc(noi.pens)}-${esc(loro.pens)}</small>`:'';
  return`<li><span class="d">${g.date.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'})}</span>${g.neutro?'<span class="neutro">Neutro</span>':casa?CASA:AEREO}${crest(loro)}<span class="chi"><b>${esc(loro.name)}</b><small>${esc(g.comp)}</small></span>${fatta?`<span class="ris">${noi.score}-${loro.score}${rig}</span>${pill(r)}`:`<span class="ora">${g.ora?hm(g.date):'Da fissare'}</span>`}</li>`;
}
function sqDisegna(){
  const d=$('squadra');if(!d||!squad)return;const t=squad,p=facts.get('sp|'+t.id),u=facts.get('su|'+t.id),v=p?.val;
  const cinque=(f,l,no)=>l?.length?`<ul>${l.slice(0,5).map(g=>sqRiga(g,t.id)).join('')}</ul>`:`<p class="none">${l?no:f?.err?'Dati non arrivati. Chiudi e riprova.':'Carico le partite…'}</p>`;
  // Il campionato è quello che torna più spesso nel calendario, coppe escluse.
  const n={};for(const g of[...(v?.l||[]),...(u?.val||[])])if(/^[a-z]+\.\d$/.test(g.slug))n[g.slug]=(n[g.slug]||0)+1;const camp=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];
  const y=d.scrollTop;d.innerHTML=scTesta(tinta(t),`<span class="grande">${crestOrlo(t)}</span><div><h2>${esc(t.name)}</h2><p class="oro">${camp&&NAMES[camp]?esc(NAMES[camp])+(v?.pos?` · ${v.pos}ª in classifica`:''):''}</p></div>`)+`<div class="partite"><h3>Prossime 5</h3>${cinque(p,v?.l,'Nessuna partita in programma.')}<h3>Ultime 5</h3>${cinque(u,u?.val,'Nessuna partita trovata.')}</div>`;d.scrollTop=y;
}
function sqApri(w){
  const m=find(open),t=m?.[w];if(!t?.id||isFl(m.id))return;squad=t;
  const d=scFinestra('squadra','Squadra');d.onclose=()=>{squad=null};
  fact('sp|'+t.id,6e5,()=>sqProssime(t.id)).then(sqDisegna);fact('su|'+t.id,3e5,()=>pastGames(t.id,new Date())).then(sqDisegna);
  sqDisegna();d.showModal();d.scrollTop=0;
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-pl]'),s=e.target.closest('[data-squadra]');if(g)gcApri(g.dataset.pl);else if(s)sqApri(s.dataset.squadra)});
