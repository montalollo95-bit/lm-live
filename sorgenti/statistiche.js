// Statistiche: voce ESPN, nome, e se lo zero a zero va nascosto perché vuol dire "dato non raccolto".
const STATS=[['possessionPct','Possesso palla',1,'%'],['totalShots','Tiri'],['tiriArea','Tiri da dentro l\'area'],['shotsOnTarget','Tiri in porta'],['blockedShots','Tiri respinti',1],['wonCorners','Calci d\'angolo'],['foulsCommitted','Falli'],['offsides','Fuorigioco'],['yellowCards','Ammoniti'],['redCards','Espulsi'],['saves','Parate',1],['totalPasses','Passaggi',1],['accuratePasses','Passaggi riusciti',1],['totalCrosses','Cross',1],['effectiveTackles','Contrasti vinti',1],['interceptions','Intercetti',1],['effectiveClearance','Respinte',1]];
// Tiri da dentro l'area: ESPN non dà il totale, ma lo scrive tiro per tiro nella cronaca. Rigori dentro, punizioni dirette fuori; "posizione defilata" si decide dalle coordinate.
const daDentro=(t,s,p)=>/penalty/.test(t)?1:/outside the box|long range|more than|direct free kick|from a free kick/.test(s)?0:/of the box|six yard|very close/.test(s)?1:p.fieldPositionX==null?null:+(p.fieldPositionX>=84.3&&Math.abs(p.fieldPositionY-50)<=29.7);
function contaArea(j,o){
  const lato={},n={home:0,away:0},letti={home:0,away:0};for(const c of j.header?.competitions?.[0]?.competitors||[])lato[c.team?.displayName]=c.homeAway;
  for(const c of j.commentary||[]){
    const p=c.play,t=p?.type?.type||'',w=lato[p?.team?.displayName];
    if(!w||(p.period?.number||1)>4||!/^goal|^penalty---(scored|saved|missed)|woodwork|^shot-(on|off)-target|^shot-blocked/.test(t))continue;
    const d=daDentro(t,(p.text||c.text||'').toLowerCase().split('assisted by')[0],p);if(d==null)continue;letti[w]++;n[w]+=d;
  }
  // Si mostra solo se la cronaca racconta (quasi) tutti i tiri: in diretta può essere indietro di un paio.
  const tot=w=>o[w]?.totalShots,ok=w=>tot(w)!=null&&letti[w]>=tot(w)-Math.max(2,tot(w)*.15);
  if(letti.home+letti.away&&ok('home')&&ok('away'))for(const w of['home','away'])o[w].tiriArea=Math.min(n[w],tot(w));
}
function readStats(j,prima){
  const o={};for(const t of j.boxscore?.teams||[]){const x={};for(const s of t.statistics||[]){const n=parseFloat(s.displayValue);if(Number.isFinite(n))x[s.name]=n}o[t.homeAway]=x}
  const sum=['totalShots','foulsCommitted','wonCorners','possessionPct'].reduce((n,k)=>n+(o.home?.[k]||0)+(o.away?.[k]||0),0);
  contaArea(j,o);
  if(o.home&&o.away&&o.home.tiriArea==null&&prima?.home?.tiriArea!=null)for(const w of['home','away'])o[w].tiriArea=prima[w].tiriArea; // risposta senza cronaca: resta l'ultimo conto buono
  return sum?o:null;
}
function statsHTML(m){
  const l=lineups.get(m.id),none=t=>`<p class="none">${t}</p>`;
  if(m.state==='pre')return none('Le statistiche arrivano a partita iniziata.');
  if(!l||(l.busy&&!l.teams))return none('Carico le statistiche…');
  if(!l.teams)return none('Statistiche non arrivate. Riprovo da solo tra poco.');
  if(!l.stats)return none(m.state==='in'?'Statistiche non ancora arrivate da ESPN. Controllo da solo ogni 10 secondi.':'ESPN non fornisce le statistiche di questa partita.');
  const parte=teStat(m,l.stats,teN()),{home:h,away:a}=parte||l.stats,tasti=parte==null?'':filters('tempo',TEMPI);
  if(parte===false)return tasti+none('Il secondo tempo non è ancora iniziato.');
  const rows=STATS.filter(([k,,hide])=>h?.[k]!=null&&a?.[k]!=null&&!(hide&&!l.stats.home[k]&&!l.stats.away[k])).map(([k,n,,u=''])=>{
    const x=h[k],y=u?100-Math.round(x):a[k],t=x+y,f=v=>(u?Math.round(v):v)+u;
    return`<li><b${x>y?' class="piu"':''}>${f(x)}</b><span>${n}</span><b${y>x?' class="piu"':''}>${f(y)}</b><i aria-hidden="true"><s style="width:${t?x/t*100:50}%"></s></i></li>`});
  return`${tasti}<div class="lab2">${crest(m.home)}<span>${esc(m.home.name)}</span><span>${esc(m.away.name)}</span>${crest(m.away)}</div><ul class="stat">${rows.join('')}</ul>`;
}
