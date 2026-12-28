// ---- Rotella dei Preferiti: squadre e campionati insieme, con una sola ricerca ----
const CERCA='https://site.web.api.espn.com/apis/common/v3/search?type=team&sport=soccer&limit=12&query=';
const ROTELLA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4L9.6 5A7.6 7.6 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.4Z"/></svg>';
const mia=m=>!!(m.mia||mine.games[m.id]||mine.teams[m.home.id]||mine.teams[m.away.id]);
const prCache=new Map(),prNomi=new Map();let prQ='',prTrovate=null,prGiro=0,prTimer=0;
const prStemma=(id,nome)=>id.startsWith('fl-')?crest({name:nome}):crest({logo:`https://a.espncdn.com/i/teamlogos/soccer/500/${encodeURIComponent(id)}.png`});
const prRiga=(tipo,id,nome,sotto,img,on)=>`<li data-pr="${tipo}" data-id="${esc(id)}">${img}<span class="n">${esc(nome)}${sotto?`<small>${esc(sotto)}</small>`:''}</span><button type="button" class="stella" aria-pressed="${on}" aria-label="${on?'Togli':'Aggiungi'} ${esc(nome)}">${STAR}</button></li>`;
const prLega=s=>prRiga('l',s,NAMES[s],land(s),logo(s,true),mine.leagues.includes(s));
const prSquadra=(id,nome,sotto)=>prRiga('s',id,flNomeSq(nome)?.name||nome,sotto,prStemma(id,nome),!!mine.teams[id]);
const prGruppo=(t,righe,vuoto)=>righe.length||vuoto?`<h3>${t}</h3>${righe.length?`<ul>${righe.join('')}</ul>`:`<p>${vuoto}</p>`}`:'';
function prLista(){
  const q=plain(prQ);let h;
  if(q.length<2){
    const sq=Object.entries(mine.teams).sort((a,b)=>a[1].localeCompare(b[1])),le=[...mine.leagues].filter(s=>NAMES[s]).sort(byPri);
    h=prGruppo('Le mie partite',Object.entries(mine.games).sort((a,b)=>a[1]<b[1]?-1:1).map(([id,v])=>prRiga('g',id,v.slice(11),short(v.slice(0,10)),'',true)))+prGruppo('Le mie squadre',sq.map(([id,n])=>prSquadra(id,n,flNomeSq(n)?.terra)),'Nessuna. Scrivi un nome qui sopra per aggiungerla.')
      +prGruppo('I miei campionati',le.map(prLega),'Nessuno.')+(le.length>1?'<div class="barraSel"><button type="button" data-prordina>Ordina i campionati</button></div>':'')
      +prGruppo('Campionati principali da aggiungere',MAIN.filter(s=>!mine.leagues.includes(s)).map(prLega));
  }else{
    const w=q.split(' '),le=Object.keys(PLACE).filter(s=>{const x=' '+plain(NAMES[s]+' '+land(s));return w.every(t=>x.includes(' '+t))}).sort(byPri).slice(0,12).concat(q.length>2?flLegheDi(q):[]);le.forEach(flLega);
    const sq=prTrovate?.q===q?[...prTrovate.l,...q.length>2?flSquadreDi(q,prTrovate.l):[]]:null;for(const t of sq||[])prNomi.set(t.id,t.name);
    h=(sq?.length?prGruppo('Squadre',sq.map(t=>prSquadra(t.id,t.name,t.dove))):`<h3>Squadre</h3><p>${!sq?'Cerco…':prTrovate.err?'Ricerca non riuscita. Riprova tra poco.':'Nessuna squadra trovata.'}</p>`)+prGruppo('Campionati',le.map(prLega));
  }
  morph($('preferiti').querySelector('.elenco'),h);
}
function prApri(){
  prQ='';prTrovate=null;
  $('preferiti').innerHTML=`<div class="testa"><h2>I miei preferiti</h2><button type="button" data-chiudi aria-label="Chiudi">×</button></div>
    <input type="search" placeholder="Cerca squadra o campionato" aria-label="Cerca squadra o campionato" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><div class="elenco"></div>`;
  prLista();$('preferiti').showModal();$('preferiti').scrollTop=0;
}
// Nella ricerca ESPN il campionato può essere quello di anni fa: si controlla che la squadra sia davvero nell'elenco di quest'anno, altrimenti si guarda la prossima partita.
// Attenzione: ESPN non permette dal sito (CORS) gli indirizzi "…/teams" e "…/teams/<id>" di site.api; questi di sports.core e il calendario sì.
const CORE='https://sports.core.api.espn.com/v2/sports/soccer/',prProssima=async id=>((await ask(`${API}all/teams/${id}/schedule?fixture=true`)).events||[]).map(e=>e.league?.slug||'').find(s=>NAZ.test(s));
const prElenchi=new Map(),prCamp=new Map(),NAZ=/^[a-z]{3}\.\d+$/,dovE=s=>NAMES[s]?[NAMES[s],land(s)].filter(Boolean).join(' · '):'';
function prElenco(s){if(!prElenchi.has(s)){const p=ask(`${CORE}leagues/${s}/teams?limit=200`).then(j=>new Set((j.items||[]).map(t=>t.$ref?.match(/teams\/(\d+)/)?.[1]).filter(Boolean)));prElenchi.set(s,p);p.catch(()=>prElenchi.delete(s))}return prElenchi.get(s)}
async function prCampionato(id,s){
  if(!NAZ.test(s))return dovE(s);
  const l=await prElenco(s);if(!l.size||l.has(id)){flFuoriNota(id,'');return dovE(s)}
  const v=await prProssima(id);
  const su=NAZ.test(v||'')&&NAMES[v];flFuoriNota(id,su?'':land(s));
  return su?dovE(v):(land(s)||'')+(fl.key?' · partite da FlashScore':' · campionato non presente su ESPN');
}
// I nomi italiani (Bayern Monaco, Siviglia) si cercano anche come li scrive ESPN.
async function prCerca(q){
  if(q.length>2)flCatalogo().then(()=>{if($('preferiti').open)prLista()});
  const giro=++prGiro,una=async x=>{if(!prCache.has(x)){const j=await ask(CERCA+encodeURIComponent(x));prCache.set(x,(j.items||[]).filter(t=>/^\d+$/.test(t.id)&&t.type==='team'))}return prCache.get(x)};
  const en=q.split(' ').map(t=>ALIAS[t]||t).join(' '),got=await Promise.allSettled([...new Set([en,q])].map(una));
  if(giro!==prGiro)return;
  const l=[...new Map(got.flatMap(g=>g.value||[]).map(t=>[t.id,{id:t.id,name:t.displayName,s:t.defaultLeagueSlug,dove:prCamp.get(t.id)??(NAZ.test(t.defaultLeagueSlug)?PLACE[t.defaultLeagueSlug]&&land(t.defaultLeagueSlug)||'':dovE(t.defaultLeagueSlug))}])).values()].slice(0,15);
  for(const t of l)prNomi.set(t.id,t.name);
  prTrovate={q,l,err:got.every(g=>g.status==='rejected')};if($('preferiti').open)prLista();
  await Promise.allSettled(l.filter(t=>!prCamp.has(t.id)&&NAZ.test(t.s)).map(async t=>{t.dove=await prCampionato(t.id,t.s);prCamp.set(t.id,t.dove)}));
  if(giro===prGiro&&$('preferiti').open)prLista();
}
{
  const d=$('preferiti');
  d.addEventListener('input',e=>{if(e.target.type!=='search')return;prQ=e.target.value;prGiro++;clearTimeout(prTimer);const q=plain(prQ);if(q.length>1)prTimer=setTimeout(()=>prCerca(q),300);prLista()});
  d.addEventListener('click',e=>{
    if(e.target===d||e.target.closest('[data-chiudi]'))return d.close();
    if(e.target.closest('[data-prordina]')){d.close();drawOrder();return $('ordina').showModal()}
    const r=e.target.closest('[data-pr]');if(!r)return;const id=r.dataset.id;
    if(r.dataset.pr==='l')mine.leagues=mine.leagues.includes(id)?mine.leagues.filter(x=>x!==id):[...mine.leagues,id];
    else if(r.dataset.pr==='g')delete mine.games[id];
    else if(mine.teams[id])delete mine.teams[id];else mine.teams[id]=prNomi.get(id)||r.querySelector('.n').firstChild.textContent;
    save();prLista();render();if(view==='fav'){askedAt.delete('flfav@'+current());load()}
  });
}
document.addEventListener('click',e=>{if(e.target.closest('[data-rotella]'))prApri()});
document.addEventListener('error',e=>{if(e.target.matches?.('#preferiti .crest img,.notizie .crest img'))e.target.style.visibility='hidden'},true); // squadre senza stemma
