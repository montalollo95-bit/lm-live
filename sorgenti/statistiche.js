// Statistiche: voce ESPN, nome, e se lo zero a zero va nascosto perché vuol dire "dato non raccolto".
const STATS=[['possessionPct','Possesso palla',1,'%'],['totalShots','Tiri'],['shotsOnTarget','Tiri in porta'],['blockedShots','Tiri respinti',1],['wonCorners','Calci d\'angolo'],['foulsCommitted','Falli'],['offsides','Fuorigioco'],['yellowCards','Ammoniti'],['redCards','Espulsi'],['saves','Parate',1],['totalPasses','Passaggi',1],['accuratePasses','Passaggi riusciti',1],['totalCrosses','Cross',1],['effectiveTackles','Contrasti vinti',1],['interceptions','Intercetti',1],['effectiveClearance','Respinte',1]];
function readStats(j){
  const o={};for(const t of j.boxscore?.teams||[]){const x={};for(const s of t.statistics||[]){const n=parseFloat(s.displayValue);if(Number.isFinite(n))x[s.name]=n}o[t.homeAway]=x}
  const sum=['totalShots','foulsCommitted','wonCorners','possessionPct'].reduce((n,k)=>n+(o.home?.[k]||0)+(o.away?.[k]||0),0);
  return sum?o:null;
}
function statsHTML(m){
  const l=lineups.get(m.id),none=t=>`<p class="none">${t}</p>`;
  if(m.state==='pre')return none('Le statistiche arrivano a partita iniziata.');
  if(!l||(l.busy&&!l.teams))return none('Carico le statistiche…');
  if(!l.teams)return none('Statistiche non arrivate. Riprovo da solo tra poco.');
  if(!l.stats)return none(m.state==='in'?'Statistiche non ancora arrivate da ESPN. Controllo da solo ogni 10 secondi.':'ESPN non fornisce le statistiche di questa partita.');
  const {home:h,away:a}=l.stats;
  const rows=STATS.filter(([k,,hide])=>h?.[k]!=null&&a?.[k]!=null&&!(hide&&!h[k]&&!a[k])).map(([k,n,,u=''])=>{
    const x=h[k],y=a[k],t=x+y,f=v=>(u?Math.round(v):v)+u;
    return`<li><b${x>y?' class="piu"':''}>${f(x)}</b><span>${n}</span><b${y>x?' class="piu"':''}>${f(y)}</b><i aria-hidden="true"><s style="width:${t?x/t*100:50}%"></s></i></li>`});
  return`<div class="lab2">${crest(m.home)}<span>${esc(m.home.name)}</span><span>${esc(m.away.name)}</span>${crest(m.away)}</div><ul class="stat">${rows.join('')}</ul>`;
}
