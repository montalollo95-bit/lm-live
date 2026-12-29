// ---- "Come arrivano": le ultime 5 partite delle due squadre, solo prima dell'inizio. Usa gli stessi dati della scheda Ultime ----
// La più recente è a sinistra, come in Ultime (richiesta dell'utente); il risultato è scritto dalla parte della squadra (prima i suoi gol).
function arSerie(t,gs){
  const e=gs.map(g=>result(g,t.id)),fila=ok=>{const i=e.findIndex(x=>!ok(x));return i<0?e.length:i},v=fila(x=>x==='V'),p=fila(x=>x==='P'),imb=fila(x=>x!=='P'),mai=fila(x=>x!=='V');
  const n=k=>(k===e.length?'almeno ':'')+k;
  return v>2?[v+1,`${t.name} ha vinto le ultime ${v}`]:p>2?[p+1,`${t.name} ha perso le ultime ${p}`]:imb>3?[imb,`${t.name} non perde da ${n(imb)} partite`]:mai>3?[mai,`${t.name} non vince da ${n(mai)} partite`]:null;
}
function arrivanoHTML(m){
  if(m.state!=='pre')return'';
  let x=m;
  if(isFl(m.id)){ // FlashScore: nessuna richiesta in più, si mostra solo se Ultime è già stata aperta
    const v=facts.get('fl|'+m.id)?.val;if(!v)return'';
    x={...m,home:{...m.home,id:v.home||'casa'},away:{...m.away,id:v.away||'fuori'},vecchie:v.l};
  }else loadPast(m);
  const S=['home','away'].map(w=>{const t=x[w];return{t,gs:(x.vecchie?x.vecchie.filter(g=>[g.home.id,g.away.id].includes(t.id)):facts.get(pastKey(x,w))?.val||[]).filter(g=>g.id!==m.id)}});
  if(!S.some(s=>s.gs.length))return'';
  const riga=({t,gs})=>`<div class="fila">${crest(t)}<span class="chi">${esc(t.name)}</span><div class="cinque">${gs.length?gs.slice(0,5).map(g=>{const r=result(g,t.id),[a,b]=g.home.id===t.id?[g.home,g.away]:[g.away,g.home];return`<span class="${r}" role="img" aria-label="${esc(`${WORD[r]} ${a.score}-${b.score} con ${b.name}`)}"><b>${r}</b>${a.score}-${b.score}</span>`}).join(''):'<small>Nessuna partita trovata</small>'}</div></div>`;
  const f=S.map(s=>arSerie(s.t,s.gs)).filter(Boolean).sort((a,b)=>b[0]-a[0])[0];
  return`<section class="arrivano"><h4>Come arrivano</h4>${S.map(riga).join('')}<p>La più recente è a sinistra${f?'. '+esc(f[1]):''}</p></section>`;
}
