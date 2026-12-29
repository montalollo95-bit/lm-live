// ---- Partite di FlashScore: marcatori, Ultime, Testa a testa e Classifica. Una richiesta sola quando si tocca la scheda, poi si tiene un'ora ----
const FLTABS=['partita','ultime','testa','classifica'];
function flVecchia(x){
  const s=x.scores||{},rig=x.status==='AFTER_PENALTIES'&&s.home_penalties!=null,terra=PAESI[x.country_name]||x.country_name||'Mondo',nome=String(x.tournament_name||'Altra competizione').replace(/[|<>]/g,' '),slug=`fl:${terra}|${nome}`;
  if(!/^(FINISHED|AFTER_)/.test(x.status)||s.home==null||s.away==null)return null;flLega(slug);
  const side=w=>{const t=x[w+'_team']||{};return{id:String(t.team_id||''),name:t.name||'?',abbr:'',color:'',logo:flLogo(t.image_path),score:flPunti(s,w,rig),pens:rig?s[w+'_penalties']:undefined}};
  return{id:'fs-'+x.match_id,date:new Date(x.timestamp*1000),comp:flIt(nome),slug,code:rig?'STATUS_FINAL_PEN':x.status==='FINISHED'?'STATUS_FULL_TIME':'STATUS_FINAL_AET',home:side('home'),away:side('away')};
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
// Marcatori, cartellini e cambi: solo per la partita aperta, ogni minuto se si gioca (subito se cambia il risultato).
const flSegno=m=>[m.state,m.home.score,m.away.score].join();
async function flEventi(m){
  const segno=flSegno(m),j=await flGet('match/summary?match_id='+m.id.slice(3)),f=[];
  (Array.isArray(j)?j:[]).forEach((e,i)=>{
    const n=String(e.period||''),t=String(e.minutes??'').match(/^(\d+)(?:\+(\d+))?/);if(/penal/i.test(n)||!t||!/^(home|away)$/.test(e.team))return;
    const ps=e.players||[],chi=r=>ps.find(p=>r.test(p.type||'')),v={i,per:/1st/i.test(n)?1:/2nd/i.test(n)?2:+t[1]>105?4:3,min:t[1]+"'"+(t[2]?`+${t[2]}'`:''),raw:'',team:e.team,pid:''},metti=(kind,p,di='')=>f.push({...v,kind,who:p.name||'Giocatore non indicato',di});
    const rig=chi(/^penalty( goal)?$/i),gol=chi(/^goal$/i),auto=chi(/^own ?goal$/i),no=chi(/^penalty missed$/i),rosso=chi(/red card/i),giallo=chi(/^yellow card$/i),su=chi(/substitution - in/i),ass=chi(/^assist/i)?.name;
    if(auto)metti('goal',auto,'autogol');else if(rig)metti('goal',rig,'rigore');else if(gol)metti('goal',gol,ass?'assist '+ass:'');
    if(no)metti('miss',no,'rigore sbagliato');if(rosso)metti('red',rosso,giallo?'doppia ammonizione':'');else if(giallo)metti('yellow',giallo);
    if(su)metti('sub',su,chi(/substitution - out/i)?.name||'');
  });
  // L'autogol può essere scritto dalla parte di chi l'ha fatto: vale il lato che torna col risultato.
  const conti=()=>['home','away'].every(w=>f.filter(e=>e.kind==='goal'&&e.team===w).length===m[w].score),gira=()=>f.forEach(e=>{if(e.di==='autogol')e.team=e.team==='home'?'away':'home'});
  if(!conti()){gira();if(!conti())gira()}
  const fine=(per,t)=>f.push({i:999,per,min:'',raw:'',team:'',pid:'',who:'',di:'',kind:'fine',t});
  if(f.length){if(m.state==='post'||m.code==='STATUS_HALFTIME'||m.per>1||f.some(e=>e.per>1))fine(1,'halftime');if(m.state==='post'||f.some(e=>e.per>2))fine(2,'end-regular-time')}
  return{segno,f};
}
function flCrono(m){
  if(m.state==='pre'||!fl.key)return'';
  const k='ev|'+m.id,o=facts.get(k)?.val;fact(k,o?.segno===flSegno(m)?(m.state==='post'?36e5:6e4):8000,()=>flEventi(m));
  const v=facts.get(k)?.val;if(!v)return'';
  lineups.set(m.id,{at:Date.now(),series:[],...lineups.get(m.id),flow:v.f});
  return cronoHTML({...m,home:{...m.home,id:'home'},away:{...m.away,id:'away'}});
}
function flNiente(m){
  const f=facts.get('ev|'+m.id);if(fl.key&&f?.busy&&!f.val)return'Carico marcatori e cartellini…';if(fl.key&&f?.err&&!f.val)return'Marcatori non arrivati. Riprovo da solo tra poco.';
  return f?.val&&!(m.home.score+m.away.score)?'Nessun gol o cartellino segnalato.':'Per questa partita FlashScore ha solo il risultato.';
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
