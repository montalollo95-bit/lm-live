// ---- Squadra con uomini in meno: cartellino rosso col numero di giocatori rimasti, accanto al nome (come il cartellino di Diretta) ----
// Contano solo gli espulsi che erano in campo: panchina e già sostituiti si riconoscono quando le formazioni sono state caricate.
function espulsi(m,w){
  const t=m[w],ps=lineups.get(m.id)?.teams?.[w]?.ps,visti=new Set();
  return t.events.filter(e=>{
    if(e.kind!=='red'||e.pid&&visti.has(e.pid))return false;
    if(e.pid)visti.add(e.pid);
    const p=e.pid&&ps?.find(p=>p.id===e.pid);
    return!p||(p.start||p.in!=null)&&(p.out==null||minuti(p.out)>=minuti(e.min));
  });
}
const inMeno=(m,w)=>played(m)?Math.min(4,Math.max(espulsi(m,w).length,+m[w].rossi||0)):0;
const dieciHTML=(m,w)=>{const n=inMeno(m,w);return n?`<b class="dieci" role="img" aria-label="${m.state==='in'?'Gioca':'Ha giocato'} in ${11-n}">${11-n}</b>`:''};
const dieciRiga=(m,w)=>{const n=inMeno(m,w),q=n&&espulsi(m,w).at(-1)?.min;return n?`<span class="inDieci">In ${11-n}${q?` dal ${esc(q)}`:''}</span>`:''};
// Avviso quando arriva un rosso (solo se la partita si stava guardando, come per i gol).
const rossiVisti=new Map();
function nuoviRossi(m,visto){
  const out=[];
  for(const w of['home','away']){
    const n=inMeno(m,w),k=m.id+w,old=rossiVisti.get(k);rossiVisti.set(k,n);
    if(visto&&m.state==='in'&&old!=null&&n>old)out.push(`Rosso: ${m[w].name} in ${11-n}`);
  }
  return out;
}
