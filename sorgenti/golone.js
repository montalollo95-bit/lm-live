// ---- Gol nella partita aperta: la testata si accende con stemma, GOAL e marcatore. Parte solo quando il nome del marcatore è arrivato (richiesta dell'utente) ----
const GOLONE_MS=7000,golAttesa=new Map(),SENZA='Giocatore non indicato';let golone=null; // golAttesa: partita|squadra -> da quando si aspetta il nome
// Il risultato arriva prima del marcatore (anche mezzo minuto): il gol si scrive subito nei dettagli, poi il nome prende il suo posto (chiesto dall'utente).
const golVisto=new Map(); // partita|squadra -> minuto e ora in cui il risultato è cambiato
function golSenza(m,w,quanti){
  const n=m.state==='in'?m[w].score-quanti:0;if(!(n>0))return[];
  const v=golVisto.get(m.id+'|'+w),di=v&&Date.now()-v.at<3e5?'marcatore in arrivo':'marcatore non indicato';
  return Array.from({length:n},(_,i)=>({kind:'goal',w,min:v&&i===n-1?v.min:'',who:'Gol',di,i:2e3+i,per:Math.min(4,m.per||1),at:1/0,senza:1}));
}
function golAspetta(m,h,a){for(const[w,si]of[['home',h],['away',a]])if(si)golVisto.set(m.id+'|'+w,{min:/\d/.test(m.clock)?m.clock:'',at:Date.now()});if(m.id===open)for(const[w,si]of[['home',h],['away',a]])if(si)golAttesa.set(m.id+'|'+w,Date.now())}
const golVia=id=>{for(const w of['home','away']){golAttesa.delete(id+'|'+w);golVisto.delete(id+'|'+w)}if(golone?.id===id)golone=null};
// L'ultimo gol di una squadra, solo se ci sono tutti e quello ha un nome: dai risultati o dalla cronologia, vale chi arriva prima.
function golUltimo(m,w){
  const t=m[w],crono=(lineups.get(m.id)?.flow||[]).filter(e=>e.kind==='goal'&&(e.team===t.id&&t.id||e.team===w)).map(e=>({min:e.min,who:e.who,di:/^(autogol|rigore)$/.test(e.di)?e.di:''}));
  const dati=t.events.filter(e=>e.kind==='goal').map(e=>({min:e.min,who:e.who.replace(/ \((aut|rig)\.\)$/,''),di:/\(aut\.\)$/.test(e.who)?'autogol':/\(rig\.\)$/.test(e.who)?'rigore':''}));
  for(const l of[dati,crono])if(l.length>=t.score){const e=l.reduce((a,b)=>conta(b.min)>=conta(a.min)?b:a,l[0]);if(e&&e.who&&e.who!==SENZA)return e}
  return null;
}
function goloneHTML(m){
  for(const w of['home','away']){
    const k=m.id+'|'+w,da=golAttesa.get(k);if(!da)continue;
    if(Date.now()-da>3e5||m.state==='pre'){golAttesa.delete(k);continue}
    const e=golUltimo(m,w);if(!e)continue;
    golAttesa.delete(k);golone={id:m.id,w,e,fino:Date.now()+GOLONE_MS};setTimeout(()=>{if(open===m.id)showCard(m.id)},GOLONE_MS+50);
  }
  if(golone?.id!==m.id||Date.now()>=golone.fino)return'';
  const{w,e}=golone,n=x=>`${esc(m[x].name)}`,s=x=>x===w?`<b>${m[x].score}</b>`:m[x].score;
  return`<div class="golone ${w}"><span class="stemma">${crestOrlo(m[w])}</span><div><b class="gol1">GOAL!</b><b class="gol2">${esc(e.who)} ${esc(e.min)}</b><span>${e.di?`<i>${e.di}</i> `:''}${n('home')} ${s('home')} - ${s('away')} ${n('away')}</span></div></div>`;
}
