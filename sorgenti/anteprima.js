// ---- Anteprima della partita (chiesta dall'utente): testo scritto qui dai dati ESPN, mai copiato da altri siti. Nessuna chiamata FlashScore ----
// Niente articoli davanti alle squadre (il/la/l' non si possono indovinare) e una frase c'è solo se i dati la reggono.
const anVi=n=>n?anPl(n,'vittoria','vittorie'):'nessuna vittoria',anPl=(n,a,b)=>`${n} ${n===1?a:b}`,anOrd=['','prima','seconda','terza','quarta','quinta','sesta','settima','ottava','nona','decima'],anSerie=(l,f)=>{const i=l.findIndex(x=>!f(x));return i<0?l.length:i};
const anZona={'Retrocessione':'in zona retrocessione','Spareggi salvezza':'in zona spareggi salvezza','Champions League':'in zona Champions League','Europa League':'in zona Europa League','Promozione':'in zona promozione','Spareggi promozione':'in zona spareggi promozione'};
function anDati(m,w,righe){
  const id=m[w].id,tutte=(facts.get(pastKey(m,w))?.val||[]).filter(g=>g.id!==m.id&&g.date<m.date&&!/friendly/.test(g.slug)).sort((a,b)=>b.date-a.date);
  const r=righe.find(x=>x.id===id),n=Number(r?.g)||0,camp=tutte.filter(g=>g.slug===m.comp).slice(0,n),e=l=>l.map(g=>result(g,id));
  // rendimento in casa o fuori solo se ci sono davvero tutte le partite di questo campionato
  const qui=n&&camp.length===n?camp.filter(g=>(g.home.id===id)===(w==='home')):[];
  return{t:m[w],id,r,ult:tutte[0],es:e(tutte),qui:e(qui),camp};
}
function anGancio(d,casa){
  const f=casa?'in casa':'in trasferta',v=anSerie(d.qui,x=>x==='V'),V=anSerie(d.es,x=>x==='V'),P=anSerie(d.es,x=>x==='P'),nv=anSerie(d.es,x=>x!=='V'),np=anSerie(d.es,x=>x!=='P');
  if(V>=3)return`cerca la ${anOrd[V+1]||V+1+'ª'} vittoria di fila`;
  if(v>=2)return`cerca la ${anOrd[v+1]||v+1+'ª'} vittoria di fila ${f} in campionato`;
  if(P>=2)return`vuole fermare una serie di ${P} sconfitte`;
  if(nv>=3)return`non vince da ${nv} partite`;
  if(np>=4)return`non perde da ${np} partite`;
  return{V:'arriva da una vittoria',N:'arriva da un pareggio',P:'vuole rifarsi dopo una sconfitta'}[d.es[0]]||'';
}
function anSquadra(d,casa,capo){
  const o=[],r=d.r,q=d.qui,n=x=>q.filter(y=>y===x).length,f=casa?'In casa':'In trasferta';
  if(r?.pos&&Number(r.g))o.push(`${r.pos}° posto con ${anPl(Number(r.pt),'punto','punti')}${anZona[r.zone?.[0]]?', '+anZona[r.zone[0]]:''}.`);
  const u=d.ult;if(u){const c=u.home.id===d.id,a=c?u.home:u.away,b=c?u.away:u.home;o.push(`Ultima partita: ${{V:'vittoria',N:'pareggio',P:'sconfitta'}[d.es[0]]} ${a.score}-${b.score} ${c?'in casa':'in trasferta'} contro ${esc(b.name)}.`)}
  if(q.length>=3){
    const V=n('V'),N=n('N'),P=n('P'),el=[V&&anPl(V,'vittoria','vittorie'),N&&anPl(N,'pareggio','pareggi'),P&&anPl(P,'sconfitta','sconfitte')].filter(Boolean),li=el.length>1?el.slice(0,-1).join(', ')+' e '+el.at(-1):el[0];
    o.push(!P?`${f} non ha ancora perso in campionato: ${li}.`:!V?`${f} non ha ancora vinto in campionato: ${li}.`:`${f} in campionato: ${li}.`);
  }
  if(r&&Number(r.g)>=3&&!isNaN(r.f)&&!isNaN(r.s)){const x=v=>(v/r.g).toFixed(1).replace('.',',');o.push(`Segna in media ${x(r.f)} gol a partita e ne subisce ${x(r.s)}.`)}
  if(capo)o.push(`Miglior marcatore: <b>${esc(capo.n)}</b>, ${capo.g} gol.`);
  return`<h5>${crest(d.t)}<span>${esc(d.t.name)}</span></h5><p>${o.join(' ')}</p>`;
}
function readCapi(j){const o={};for(const t of j.leaders||[]){const a=t.leaders?.find(x=>x.name==='goalsLeaders')?.leaders?.[0],g=Number(String(a?.shortDisplayValue||a?.displayValue||'').match(/(?:G|Goals): (\d+)/)?.[1]);if(g>0&&a.athlete?.displayName)o[t.team.id]={n:a.athlete.displayName,g}}return o}
function anteprimaHTML(m){
  if(m.state!=='pre'||isFl(m.id)||!m.home.id||!m.away.id)return'';
  loadPast(m);const kc='c|'+m.comp;fact(kc,3e5,()=>getTable(m.comp));
  const l=lineups.get(m.id),att=k=>{const f=facts.get(k);return!f||!f.val&&!f.err};
  if(att(kc)||att(pastKey(m,'home'))||att(pastKey(m,'away'))||!l||l.busy&&!l.teams)return wait('Preparo l\'anteprima…');
  const righe=(facts.get(kc)?.val||[]).flatMap(g=>g.rows),H=anDati(m,'home',righe),A=anDati(m,'away',righe);if(!H.es.length||!A.es.length)return'';
  const g=[anGancio(H,true),anGancio(A,false)],b=t=>`<b>${esc(t.name)}</b>`;
  const x=joinGames(l.series||[],facts.get(pastKey(m,'home'))?.val||[]).filter(e=>e.id!==m.id&&e.date<m.date&&[e.home.id,e.away.id].includes(H.id)&&[e.home.id,e.away.id].includes(A.id)).slice(0,5),c=k=>x.filter(e=>result(e,H.id)===k).length,u=x[0],no=t=>esc(t.id===H.id?m.home.name:m.away.name);
  return`<section class="ante"><h4>Anteprima</h4><p class="capo">${b(m.home)} ${g[0]}, ${g[0]===g[1]?`e anche ${b(m.away)}`:`${b(m.away)} ${g[1]}`}.</p>${anSquadra(H,true,l.capi?.[H.id])}${anSquadra(A,false,l.capi?.[A.id])}${u?`<h5><span>Precedenti</span></h5><p>${x.length>1?`Ultime ${x.length} sfide: ${esc(m.home.name)} ${anVi(c('V'))}, ${c('N')?anPl(c('N'),'pareggio','pareggi'):'nessun pareggio'}, ${esc(m.away.name)} ${anVi(c('P'))}. `:''}L'ultima il ${u.date.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})}: ${no(u.home)} - ${no(u.away)} ${u.home.score}-${u.away.score}.</p>`:''}</section>`;
}
