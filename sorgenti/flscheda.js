// ---- Partite di FlashScore: Ultime, Testa a testa e Classifica. Una richiesta sola quando si tocca la scheda, poi si tiene un'ora ----
const FLTABS=['partita','ultime','testa','classifica'];
function flVecchia(x){
  const s=x.scores||{},rig=x.status==='AFTER_PENALTIES'&&s.home_penalties!=null,terra=PAESI[x.country_name]||x.country_name||'Mondo',nome=String(x.tournament_name||'Altra competizione').replace(/[|<>]/g,' '),slug=`fl:${terra}|${nome}`;
  if(!/^(FINISHED|AFTER_)/.test(x.status)||s.home==null||s.away==null)return null;flLega(slug);
  const side=w=>{const t=x[w+'_team']||{};return{id:String(t.team_id||''),name:t.name||'?',abbr:'',color:'',logo:flLogo(t.image_path),score:Number((rig?s[w+'_full_time']:null)??s[w]),pens:rig?s[w+'_penalties']:undefined}};
  return{id:'fs-'+x.match_id,date:new Date(x.timestamp*1000),comp:nome,slug,code:rig?'STATUS_FINAL_PEN':x.status==='FINISHED'?'STATUS_FULL_TIME':'STATUS_FINAL_AET',home:side('home'),away:side('away')};
}
// Codice della squadra tra quelle ricevute: prima il nome identico, poi il più simile.
function flChi(t,squadre){
  const v=squadre.map(x=>[x.name===t.name?2:flSimile(t.name,x),x.id]).sort((a,b)=>b[0]-a[0])[0];return v&&v[0]>.7?v[1]:'';
}
async function flPrecedenti(m){
  const j=await flGet('h2h?match_id='+m.id.slice(3)),l=joinGames((Array.isArray(j)?j:[]).map(flVecchia)).filter(g=>g.date<m.date),sq=l.flatMap(g=>[g.home,g.away]);
  return{l,home:flChi(m.home,sq),away:flChi(m.away,sq)};
}
async function flTabella(m){
  const j=await flGet(`standings?match_id=${m.id.slice(3)}&type=overall`);
  const rows=(Array.isArray(j)?j:[]).map(r=>{const [f,s]=String(r.goals||'').split(':');return{gr:r.group||'',id:String(r.team_id),name:r.name||'?',abbr:'',color:'',logo:flLogo(r.small_image_path||r.image_path),zone:flZona(r.promotion),pos:r.rank,g:r.matches_played,v:r.wins,n:r.draws,p:r.losses,f:f||'',s:s||'',dr:r.goal_difference>0?'+'+r.goal_difference:r.goal_difference,pt:r.points}});
  return[...Map.groupBy(rows,r=>r.gr)].map(([name,rows])=>({name,rows}));
}
function flZona(d){
  if(!d)return null;
  if(/play ?-?out|relegation.*play ?-?offs?/i.test(d))return['Spareggi salvezza','#ff9aa3'];
  if(/play ?-?offs?/i.test(d))return['Spareggi promozione','#7fa2ff'];
  return zone(d.replace(/^Promotion - (?=.*(champions league|europa league|conference league))/i,''));
}
function flScheda(m){
  if(!fl.key)return wait('Serve la chiave FlashScore: si mette in "Passa a un altro dispositivo".');
  const con=(home,away)=>({...m,home:{...m.home,id:home},away:{...m.away,id:away}});
  if(tab==='classifica'){
    const f=facts.get('c|'+m.comp),r=f?.val?.flatMap(g=>g.rows)||[];return tableHTML(con(flChi(m.home,r)||'-',flChi(m.away,r)||'-'));
  }
  const k='fl|'+m.id;fact(k,36e5,()=>flPrecedenti(m));
  const f=facts.get(k),v=f?.val;if(!v)return wait(f?.err?LATE:'Carico le partite…');
  const x=con(v.home||'casa',v.away||'fuori');
  // Le schede sono le stesse di ESPN: trovano già pronte le partite di FlashScore e non chiedono altro.
  for(const w of['home','away']){const p={at:Infinity,val:v.l.filter(g=>[g.home.id,g.away.id].includes(x[w].id))};facts.set(pastKey(x,w),p);facts.set(pastKey(x,w)+'|altre',p)}
  if(!lineups.has(m.id))lineups.set(m.id,{at:Date.now(),series:[]});
  return tab==='testa'?h2hHTML(x):lastHTML(x);
}
