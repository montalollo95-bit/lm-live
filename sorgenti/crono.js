// ---- Cronologia della partita: gol con punteggio e assist, cartellini, cambi, intervallo. In alto l'ultimo evento ----
const CAMBIO='<svg class="cambio" viewBox="0 0 24 24" role="img" aria-label="Cambio"><path class="e" d="M3 8h17M15.5 3.5 20 8l-4.5 4.5"/><path class="u" d="M21 16H4m4.5 4.5L4 16l4.5-4.5"/></svg>',NOGOL='<svg class="nogol" viewBox="0 0 24 24" role="img" aria-label="Rigore sbagliato"><circle cx="12" cy="12" r="9.5"/><path d="m8 8 8 8m0-8-8 8"/></svg>';
const MOTIVI=[[/bad foul|foul/,'fallo'],[/hand ?ball/,'fallo di mano'],[/dissent|arguing/,'proteste'],[/time wast/,'perdita di tempo'],[/celebrat/,'esultanza'],[/div(e|ing)|simulat/,'simulazione'],[/violent/,'condotta violenta'],[/dangerous/,'gioco pericoloso'],[/unsporting/,'comportamento antisportivo']];
// ESPN scrive 45', 90' e 105' per ciò che accade appena si riparte: è già il minuto dopo.
const minuto=k=>{const t=k.clock?.displayValue||'',r={2:"45'",3:"90'",4:"105'"}[k.period?.number];return r&&t===r?parseInt(t)+1+"'":t};
const conta=t=>{const [a,b]=String(t).match(/\d+/g)||[0];return+a+(+b||0)/100};
function readFlow(j){
  const nomi=new Map((j.rosters||[]).flatMap(t=>t.roster||[]).map(p=>[String(p.athlete?.id),p.athlete?.shortName||p.athlete?.displayName]));
  const nome=p=>p?.athlete?nomi.get(String(p.athlete.id))||p.athlete.shortName||p.athlete.displayName||'':'';
  return(j.keyEvents||[]).map((k,i)=>{
    const t=k.type?.type||'',ps=k.participants||[],testo=(k.text||'').toLowerCase(),e={i,per:k.period?.number||1,min:minuto(k),raw:k.clock?.displayValue||'',team:String(k.team?.id||''),pid:String(ps[0]?.athlete?.id||''),who:nome(ps[0])||'Giocatore non indicato',di:''};
    if(k.shootout||e.per>4&&!/^(start-shootout|end-match)$/.test(t))return null;
    if(/^(halftime|end-regular-time|halftime-extra-time|end-extra-time)$/.test(t))return{...e,kind:'fine',t};
    if(t==='substitution')return{...e,kind:'sub',di:nome(ps[1])};
    if(/red-card/.test(t))return{...e,kind:'red',di:/second yellow/.test(testo)?'doppia ammonizione':MOTIVI.find(([r])=>r.test(testo.split(' for ')[1]||''))?.[1]||''};
    if(/yellow-card/.test(t))return{...e,kind:'yellow',di:MOTIVI.find(([r])=>r.test(testo.split(' for ')[1]||''))?.[1]||''};
    if(k.scoringPlay)return{...e,kind:'goal',di:/own-goal/.test(t)?'autogol':/penalty/.test(t)?'rigore':ps[1]?'assist '+nome(ps[1]):/free-kick/.test(t)?'punizione':''};
    if(/^penalty---/.test(t))return{...e,kind:'miss',di:/saved/.test(t)?'rigore parato':'rigore sbagliato'};
    return null;
  }).filter(Boolean);
}
function cronoHTML(m){
  const f=(lineups.get(m.id)?.flow||[]).map(e=>({...e,w:e.team===m.home.id?'home':e.team===m.away.id?'away':''})).filter(e=>e.w||e.kind==='fine');
  // I risultati arrivano ogni 10 secondi, la cronologia un po' dopo: quello che manca si prende dai risultati.
  for(const w of['home','away'])for(const kind of['goal','yellow','red']){
    const a=f.filter(e=>e.w===w&&e.kind===kind),b=m[w].events.filter(e=>e.kind===kind);let n=b.length-a.length;if(n<=0)continue;
    for(const e of b){const i=a.findIndex(x=>x.raw===e.min&&(!e.banco||!x.pid)&&(!e.pid||!x.pid||x.pid===e.pid));if(i>=0){a.splice(i,1);continue}
      if(n-->0){const q=conta(e.min),mister=e.banco&&bancoMister(m,w,e,1);f.push({kind,w,min:e.min,who:e.banco?mister||bancoNome(m,e):e.who.replace(/ \((aut|rig)\.\)$/,''),di:mister?'allenatore':/\(aut\.\)$/.test(e.who)?'autogol':/\(rig\.\)$/.test(e.who)?'rigore':'',i:1e3,per:q<46?1:q<91?2:q<106?3:4})}}
  }
  const senza=['home','away'].map(w=>golSenza(m,w,f.filter(e=>e.w===w&&e.kind==='goal').length)),dubbio=senza.every(l=>l.length);f.push(...senza.flat());
  if(!f.some(e=>e.kind!=='fine'))return'';
  f.sort((a,b)=>a.per-b.per||(a.kind==='fine')-(b.kind==='fine')||(a.senza||0)-(b.senza||0)||conta(a.min)-conta(b.min)||a.i-b.i);
  const r={home:0,away:0};for(const e of f){if(e.kind==='goal')r[e.w]++;e.ris=r.home+' - '+r.away}
  const ok=!dubbio&&r.home===m.home.score&&r.away===m.away.score,oltre=f.some(e=>e.per>2)||/AET|EXTRA|PEN|SHOOT/.test(m.code); // se manca qualche gol, niente punteggi parziali
  const NOMI={halftime:'HT','end-regular-time':oltre?"Fine 90'":'FT','halftime-extra-time':'Intervallo supplementari','end-extra-time':'Fine supplementari'};
  const riga=e=>e.kind==='fine'?`<li class="tempo"><span>${NOMI[e.t]}${ok?` <b>${e.ris}</b>`:''}</span></li>`
    :`<li class="${e.w}"><b class="min">${esc(e.min)}</b><i class="ic">${e.kind==='sub'?CAMBIO:e.kind==='miss'?NOGOL:ICON[e.kind]}</i>${e.kind==='goal'&&ok?`<b class="ris">${e.ris}</b>`:''}<span class="chi"><strong>${esc(e.who)}</strong>${e.di?` <small>${esc(e.di)}</small>`:''}</span></li>`;
  return`<ul class="crono" aria-label="Cronologia">${m.home.pens!=null?`<li class="tempo"><span>Rigori <b>${esc(m.home.pens)} - ${esc(m.away.pens)}</b></span></li>`:''}${f.reverse().map(riga).join('')}</ul>`;
}
