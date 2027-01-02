// ---- Squadra con uomini in meno: cartellino rosso col numero degli espulsi (scelto dall'utente), accanto al nome ----
// Contano solo gli espulsi che erano in campo: panchina e già sostituiti si riconoscono quando le formazioni sono state caricate.
// Cartellino senza nome = allenatore o panchina: la squadra resta in undici (Torino-Venezia 2/1/2027: espulso il tecnico e l'app scriveva "In 10"). In tre mesi e mezzo di 10 campionati, 192 casi:
// nei 110 confrontati il riepilogo di ESPN non li conta mai tra i giocatori. Nei primi minuti il nome potrebbe ancora arrivare.
const bancoNome=(m,e)=>m.state==='in'&&!/HALFTIME/.test(m.code)&&minuti(m.clock)-minuti(e.min)<=3?'Nome in arrivo':'Allenatore o panchina';
// Il nome dell'allenatore espulso (chiesto dall'utente): ESPN non lo manda. Si scrive solo se un titolo di quelle ore dice proprio che l'allenatore di quella squadra è stato espulso
// e se il rosso senza nome è uno solo; altrimenti resta "Allenatore o panchina". Le notizie si chiedono solo quando la partita aperta ha un rosso così (chiedi).
const misterRosso=new Map();
function bancoMister(m,w,e,chiedi){
  const t=m[w],k=m.id+w;if(e.kind!=='red'||t.events.filter(x=>x.banco&&x.kind==='red').length!==1)return'';
  if(misterRosso.has(k))return misterRosso.get(k);
  const nome=facts.get('alle')?.val?.[t.id]||'',da=+m.date/1000,p=nome.split(' ');
  if(nome&&p.length>1&&nz.n){
    const re=x=>senza(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),N=`(?:${re(p[0])} )?${re(p.slice(1).join(' '))}`,ok=nzCerca(t.name),suo=plain(p.slice(1).join(' '));
    const r=new RegExp(`\\b${N},? (?:(?:e|viene|stato) ){0,2}espulso\\b|\\b(?:espulso|rosso (?:a|per)) (?:il tecnico |l'allenatore |mister )?${N}\\b`,'i');
    const omonimo=lineups.get(m.id)?.teams?.[w]?.ps?.some(x=>plain(x.nome||'').split(' ').slice(1).join(' ')===suo);
    if(!omonimo&&nz.n.some(n=>n.d>da&&n.d<da+86400&&r.test(senza(n.t))&&!/\b(?:non|quasi|rischia|graziato)\b/i.test(n.t)&&(ok(n.t)||ok(n.s)))){const s=p[0][0]+'. '+p.slice(1).join(' ');misterRosso.set(k,s);return s}
  }
  if(chiedi&&Date.now()/1000-da<6048e2){raAlle();nzCarica(true)}
  return'';
}
function espulsi(m,w){
  const t=m[w],ps=lineups.get(m.id)?.teams?.[w]?.ps,visti=new Set();
  return t.events.filter(e=>{
    if(e.kind!=='red'||e.banco||e.pid&&visti.has(e.pid))return false;
    if(e.pid)visti.add(e.pid);
    const p=e.pid&&ps?.find(p=>p.id===e.pid);
    return!p||(p.start||p.in!=null)&&(p.out==null||minuti(p.out)>=minuti(e.min));
  });
}
const inMeno=(m,w)=>played(m)?Math.min(4,Math.max(espulsi(m,w).length,+m[w].rossi||0)):0;
const dieciHTML=(m,w)=>{const n=inMeno(m,w);return n?`<b class="dieci" role="img" aria-label="${n===1?'1 espulso':n+' espulsi'}">${n}</b>`:''};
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
