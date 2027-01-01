// ---- Anteprima della partita (chiesta dall'utente): testo scritto qui dai dati ESPN, mai copiato da altri siti. Nessuna chiamata FlashScore ----
// Niente articoli davanti alle squadre (il/la/l' non si possono indovinare) e una frase c'è solo se i dati la reggono.
const anVi=n=>n?anPl(n,'vittoria','vittorie'):'nessuna vittoria',anPl=(n,a,b)=>`${n} ${n===1?a:b}`,anOrd=['','prima','seconda','terza','quarta','quinta','sesta','settima','ottava','nona','decima'],anSerie=(l,f)=>{const i=l.findIndex(x=>!f(x));return i<0?l.length:i};
const anZona={'Retrocessione':'in zona retrocessione','Spareggi salvezza':'in zona spareggi salvezza','Champions League':'in zona Champions League','Europa League':'in zona Europa League','Promozione':'in zona promozione','Spareggi promozione':'in zona spareggi promozione'};
function anDati(m,w,righe){
  const id=m[w].id,tutte=(facts.get(pastKey(m,w))?.val||[]).filter(g=>g.id!==m.id&&g.date<m.date&&!/friendly/.test(g.slug)).sort((a,b)=>b.date-a.date);
  const r=righe.find(x=>x.id===id),n=Number(r?.g)||0,camp=tutte.filter(g=>g.slug===m.comp).slice(0,n),e=l=>l.map(g=>result(g,id));
  // rendimento in casa o fuori solo se ci sono davvero tutte le partite di questo campionato
  const qui=n&&camp.length===n?camp.filter(g=>(g.home.id===id)===(w==='home')):[];
  return{t:m[w],id,r,ult:tutte[0],es:e(tutte),qui:e(qui),quiG:qui,tutte};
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
  const u=d.ult;if(u){const c=u.home.id===d.id,a=c?u.home:u.away,b=c?u.away:u.home;o.push(`Ultima partita, ${u.date.toLocaleDateString('it-IT',{day:'numeric',month:'long'})}: ${{V:'vittoria',N:'pareggio',P:'sconfitta'}[d.es[0]]} ${a.score}-${b.score} ${c?'in casa':'in trasferta'} contro ${esc(b.name)}.`)}
  if(q.length>=3){
    const V=n('V'),N=n('N'),P=n('P'),el=[V&&anPl(V,'vittoria','vittorie'),N&&anPl(N,'pareggio','pareggi'),P&&anPl(P,'sconfitta','sconfitte')].filter(Boolean),li=el.length>1?el.slice(0,-1).join(', ')+' e '+el.at(-1):el[0];
    o.push(!P?`${f} non ha ancora perso in campionato: ${li}.`:!V?`${f} non ha ancora vinto in campionato: ${li}.`:`${f} in campionato: ${li}.`);
  }
  // gol fatti e subiti: una serie o un dato forte, solo se vale la pena dirlo
  const gol=g=>{const c=g.home.id===d.id;return[c?g.home.score:g.away.score,c?g.away.score:g.home.score]},z=anSerie(d.tutte,g=>!gol(g)[1]),sg=anSerie(d.tutte,g=>gol(g)[0]>0),ns=anSerie(d.tutte,g=>!gol(g)[0]);
  if(q.length>=4){const s=d.quiG.reduce((t,g)=>t+gol(g)[1],0);if(s/q.length<=.75)o.push(`${f} ha subito appena ${s} gol in ${q.length} partite.`);else if(s/q.length>=2)o.push(`${f} ha subito ${s} gol in ${q.length} partite.`)}
  if(z>=2)o.push(`Non subisce gol da ${z} partite.`);
  if(ns>=2)o.push(`Non segna da ${ns} partite.`);else if(sg>=6)o.push(`Va a segno da ${sg} partite di fila.`);
  if(r&&Number(r.g)>=3&&!isNaN(r.f)&&!isNaN(r.s)){const x=v=>(v/r.g).toFixed(1).replace('.',',');o.push(`Segna in media ${x(r.f)} gol a partita e ne subisce ${x(r.s)}.`)}
  if(capo)o.push(`Miglior marcatore: <b>${esc(capo.n)}</b>, ${capo.g} gol.`);
  return`<h5>${crest(d.t)}<span>${esc(d.t.name)}</span></h5><p>${o.join(' ')}</p>`;
}
function readCapi(j){const o={};for(const t of j.leaders||[]){const a=t.leaders?.find(x=>x.name==='goalsLeaders')?.leaders?.[0],g=Number(String(a?.shortDisplayValue||a?.displayValue||'').match(/(?:G|Goals): (\d+)/)?.[1]);if(g>0&&a.athlete?.displayName)o[t.team.id]={n:a.athlete.displayName,g}}o.prob=readProb(j);return o}
// Notizie SOLO su questa partita (l'utente: "sono notizie di partite precedenti, non mi servono"): titoli di TuttoMercatoWeb già raccolti, si leggono dentro l'app.
// Servono tutte e tre: uscita dopo l'ultima partita di entrambe; niente mercato; tutte e due le squadre (anche nel sommario), oppure una sola ma con convocati, formazione, assenti o vigilia. Se non ce n'è, la parte non compare.
const anSi=/convocat|formazion|infortun|squalific|rientr|recuper|indisponibil|conferenza|le scelte|scelte anti|vigilia|\bout\b|ballottagg|assent|in dubbio|lesione|arbitr|si ferma|\bsalta|problema (al|muscol|fisic)|designa|dove vederla/i,anGara=/contro|sfida|\bmatch\b|\bgara\b|domani|stasera|[\p{L}]-[\p{Lu}]/u,anNo=/primavera|under ?\d|women|femminile|fantacalcio|mercato|milion|riscatto|prestito|in chiusura|tratta|cifra|clausola|offerta|concorrenza|cessione|acquisto|visite mediche|arrivo|formula|contatti|accelerata|accordo|rinnov|cifre|\bliga\b|giugno|\bpista\b|sblocca|rientra dal|rientro alla base|avremmo|sulle tracce|verso il rientro dall|^\d{1,2} \w+ (19|20)\d\d|pagelle|ex /i;
let anNzDa=0; // quando l'anteprima ha chiesto le notizie (attesa massima in anteprimaHTML)
function anNotizie(m,H,A){
  if(!nz.n)return[];
  const qh=nzCerca(m.home.name),qa=nzCerca(m.away.name),fine=d=>d.ult?+d.ult.date+2.5*36e5:0,da=Math.max(fine(H),fine(A),+m.date-6*864e5)/1000,visti=new Set,l=[];
  for(const n of nz.n){
    if(n.d<da||visti.has(n.t)||anNo.test(n.t))continue;const h=qh(n.t),a=qa(n.t);if(!h&&!a)continue;
    if(!(h&&a)&&!(h?qh:qa)(n.t.split(':')[0]))continue; // una sola squadra: dev'essere nella prima parte del titolo
    const due=h&&a,si=anSi.test(n.t),tutte=due||(h?qa:qh)(n.s||'');
    if(due?!si&&!anGara.test(n.t):!si||/arbitr|designa/i.test(n.t))continue; // l'arbitro conta solo se il titolo nomina tutte e due
    visti.add(n.t);l.push({n,h:due||h,a:due||a,p:(due?4:tutte?2:0)+(si?1:0)});
  }
  return l.sort((x,y)=>y.p-x.p||y.n.d-x.n.d).slice(0,4);
}
function anNotizieHTML(m,H,A){
  const l=anNotizie(m,H,A);if(!l.length)return'';
  return`<h5><span>Notizie sulla partita</span></h5><div class="anNz">${l.map(({n,h,a})=>`<a href="${esc(n.u)}"${n.i?` data-nz="${esc(n.i)}"`:''} target="_blank" rel="noopener noreferrer"><span class="chi">${h?crest(m.home):''}${a?crest(m.away):''}</span><span>${esc(n.t)}<small>${esc(nzQuando(n.d*1000))}</small></span></a>`).join('')}</div><p class="fonte">Notizie di TuttoMercatoWeb</p>`;
}
// "Dalle formazioni ufficiali" (escono circa un'ora prima): notizie scritte qui dai dati ESPN, confrontando i convocati con l'ultima partita. I titoli di BBC e Guardian non si possono raccogliere né tradurre (regole lette l'1/1/2027).
const anElenco=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l.at(-1):l[0];
async function anUndici(id){
  const r=await fetch(`${API}all/summary?event=${id}`,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);
  return((await r.json()).rosters||[]).map(t=>({id:t.team?.id,ps:(t.roster||[]).map(p=>({id:String(p.athlete?.id||''),start:!!p.starter,nome:p.athlete?.displayName||''}))}));
}
function anFormazioni(m,l,H,A){
  const o=[],undici=p=>p?.filter(x=>x.start&&x.id).length===11;if(!undici(l?.teams?.home?.ps)||!undici(l?.teams?.away?.ps))return'';
  for(const[w,d]of[['home',H],['away',A]]){
    const ps=l.teams[w].ps,n=esc(d.t.name),q=new Map(ps.map(p=>[p.id,p])),c=l.capi?.[d.id],nomi=x=>esc(anElenco(x.map(p=>p.nome)));
    const capo=c&&c.g>=3&&ps.find(p=>p.nome===c.n);
    if(c&&c.g>=3&&(capo?!capo.start:ps.length>=18))o.push([d,`<b>${esc(c.n)}</b>, miglior marcatore di ${n} con ${c.g} gol, ${capo?'parte in panchina':'non è tra i convocati'}.`]);
    const k=d.ult&&'an11|'+d.ult.id;if(k)fact(k,864e5,()=>anUndici(d.ult.id));
    const pr=k&&facts.get(k)?.val?.find(t=>t.id===d.id)?.ps;if(!undici(pr))continue;
    const prima=pr.filter(p=>p.start),ids=new Set(prima.map(p=>p.id)),nuovi=ps.filter(p=>p.start&&!ids.has(p.id)),fuori=prima.filter(p=>!ps.some(x=>x.start&&x.id===p.id)),via=ps.length>=18?prima.filter(p=>!q.has(p.id)&&p.nome!==c?.n):[];
    o.push([d,nuovi.length?nuovi.length>5?`${n} cambia ${nuovi.length} titolari su 11 rispetto all'ultima partita.`:`${n} cambia ${anPl(nuovi.length,'titolare','titolari')} rispetto all'ultima partita: dentro ${nomi(nuovi)}, fuori ${nomi(fuori)}.`:`${n} conferma gli stessi 11 titolari dell'ultima partita.`]);
    if(via.length)o.push([d,`${n}: ${nomi(via)} ${via.length>1?'erano titolari':'era titolare'} nell'ultima partita, oggi non ${via.length>1?'sono':'è'} nemmeno in panchina.`]);
  }
  return o.length?`<h5><span>Dalle formazioni ufficiali</span></h5><div class="anNz">${o.map(([d,t])=>`<div><span class="chi">${crest(d.t)}</span><span>${t}</span></div>`).join('')}</div>`:'';
}
// "Da sapere": quando su questa partita non c'è nessuna notizia, al suo posto fatti calcolati dai dati, mai già scritti in "Forma attuale".
function anSapere(m,H,A,righe,x){
  const o=[],n=t=>esc(t.name),P=r=>Number(r?.pt),G=r=>Number(r?.g);
  // classifica: cosa cambia con una vittoria (solo sorpassi sicuri, con i punti) e quanto manca alla zona retrocessione
  const unica=H.r&&A.r&&righe.includes(H.r)&&righe.includes(A.r)&&new Set(righe.map(r=>r.pos)).size===righe.length;
  if(unica&&G(H.r)>=3)for(const d of[H,A]){
    const pt=P(d.r)+3,pos=1+righe.filter(r=>r!==d.r&&P(r)>=pt).length;
    if(pos<d.r.pos)o.push([4+(d.r.pos-pos)/10,[d],`Con una vittoria ${n(d.t)} sale a ${pt} punti e ${pos===1?'va in testa alla classifica':`passa almeno dal ${d.r.pos}° al ${pos}° posto`}.`]);
    const giu=righe.filter(r=>r.zone?.[0]==='Retrocessione').sort((p,q)=>p.pos-q.pos)[0];
    if(giu&&giu!==d.r&&d.r.pos<giu.pos){const v=P(d.r)-P(giu);if(v<=5)o.push([5,[d],v?`${n(d.t)} ha solo ${anPl(v,'punto','punti')} di vantaggio sulla zona retrocessione.`:`${n(d.t)} ha gli stessi punti della zona retrocessione.`])}
  }
  // tanti o pochi gol nelle ultime 10
  for(const d of[H,A]){
    const l=d.tutte.slice(0,10);if(l.length<10)continue;const t=l.filter(g=>g.home.score+g.away.score>2).length,e=l.filter(g=>g.home.score&&g.away.score).length;
    if(t>=7)o.push([3+t/10,[d],`Tanti gol con ${n(d.t)}: almeno 3 in ${t===10?'tutte le':t+' delle'} ultime 10 partite.`]);else if(t<=3)o.push([3+(10-t)/10,[d],`Pochi gol con ${n(d.t)}: al massimo 2 in ${t?10-t+' delle':'tutte le'} ultime 10 partite.`]);
    else if(e>=7)o.push([3+e/20,[d],`Con ${n(d.t)} hanno segnato tutte e due le squadre in ${e===10?'tutte le':e+' delle'} ultime 10 partite.`]);
  }
  if(x.length>=4){
    const t=x.reduce((s,g)=>s+g.home.score+g.away.score,0),k=anSerie(x,g=>result(g,H.id)==='N');
    const v=anSerie(x,g=>result(g,H.id)!=='P'),w=anSerie(x,g=>result(g,H.id)!=='V');
    if(v>=4)o.push([4.5,[H,A],`${n(H.t)} non perde contro ${n(A.t)} da ${v===5?'almeno ':''}${v} sfide.`]);else if(w>=4)o.push([4.5,[H,A],`${n(A.t)} non perde contro ${n(H.t)} da ${w===5?'almeno ':''}${w} sfide.`]);
    else if(k>=2)o.push([4.2,[H,A],`Le ultime ${k} sfide tra queste due squadre sono finite in pareggio.`]);
    o.push([2.5,[H,A],`Nelle ultime ${x.length} sfide ${anPl(t,'gol','gol')} in tutto: ${(t/x.length).toFixed(1).replace('.',',')} a partita.`]);
  }
  // riposo diverso
  const gg=d=>Math.round((new Date(m.date).setHours(12,0,0,0)-new Date(d.ult.date).setHours(12,0,0,0))/864e5),h=gg(H),a=gg(A);
  if(h<=10&&a<=10&&Math.abs(h-a)>=2){const[s,t,i,j]=h>a?[H,A,h,a]:[A,H,a,h];o.push([3.9,[s],`${n(s.t)} arriva con più riposo: ${i} giorni dall'ultima partita, contro ${j} di ${n(t.t)}.`])}
  return o.sort((p,q)=>q[0]-p[0]).slice(0,4);
}
const anSapereHTML=l=>l.length?`<h5><span>Da sapere</span></h5><div class="anNz">${l.map(([,d,t])=>`<div><span class="chi">${d.map(y=>crest(y.t)).join('')}</span><span>${t}</span></div>`).join('')}</div>`:'';
function anteprimaHTML(m){
  if(m.state!=='pre'||isFl(m.id)||!m.home.id||!m.away.id)return'';
  loadPast(m);const kc='c|'+m.comp;fact(kc,3e5,()=>getTable(m.comp));
  const l=lineups.get(m.id),att=k=>{const f=facts.get(k);return!f||!f.val&&!f.err};
  if(att(kc)||att(pastKey(m,'home'))||att(pastKey(m,'away'))||!l||l.busy&&!l.teams)return wait('Preparo l\'anteprima…');
  const righe=(facts.get(kc)?.val||[]).flatMap(g=>g.rows),H=anDati(m,'home',righe),A=anDati(m,'away',righe);if(!H.es.length||!A.es.length)return'';
  // racconto in prosa, se c'è tutta la stagione del campionato; altrimenti il testo semplice qui sotto
  const R=raTutto(m,H,A,righe,l),P=raProb(m,l.capi?.prob);if(R===null)return wait('Preparo l\'anteprima…');
  // le notizie (il file più pesante) si chiedono solo a racconto pronto, per non togliergli la linea, e arrivano insieme al testo; se tardano più di 3 secondi si mostra il resto
  if(!nz.n||Date.now()-nz.at>18e5)nzCarica(true);
  if(!nz.n&&!nz.err){if(!anNzDa){anNzDa=Date.now();setTimeout(()=>{if(open)showCard(open)},3100)}if(Date.now()-anNzDa<3000)return wait('Preparo l\'anteprima…')}
  if(R)return`<section class="ante"><h4>Anteprima</h4><p class="capo">${R.inizio}</p>${anFormazioni(m,l,H,A)}<h5 class="parte"><span>Forma attuale</span></h5>${R.forma}${R.scontri}${P}${anNotizieHTML(m,H,A)}</section>`;
  const g=[anGancio(H,true),anGancio(A,false)],b=t=>`<b>${esc(t.name)}</b>`;
  const x=joinGames(l.series||[],facts.get(pastKey(m,'home'))?.val||[]).filter(e=>e.id!==m.id&&e.date<m.date&&[e.home.id,e.away.id].includes(H.id)&&[e.home.id,e.away.id].includes(A.id)).slice(0,5),c=k=>x.filter(e=>result(e,H.id)===k).length,u=x[0],no=t=>esc(t.id===H.id?m.home.name:m.away.name);
  return`<section class="ante"><h4>Anteprima</h4><p class="capo">${b(m.home)} ${g[0]}, ${g[0]===g[1]?`e anche ${b(m.away)}`:`${b(m.away)} ${g[1]}`}.</p>${anFormazioni(m,l,H,A)}${anNotizieHTML(m,H,A)||anSapereHTML(anSapere(m,H,A,righe,x))}<h5 class="parte"><span>Forma attuale</span></h5>${anSquadra(H,true,l.capi?.[H.id])}${anSquadra(A,false,l.capi?.[A.id])}${u?`<h5><span>Precedenti</span></h5><p>${x.length>1?`Ultime ${x.length} sfide: ${esc(m.home.name)} ${anVi(c('V'))}, ${c('N')?anPl(c('N'),'pareggio','pareggi'):'nessun pareggio'}, ${esc(m.away.name)} ${anVi(c('P'))}. `:''}L'ultima il ${u.date.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})}: ${no(u.home)} - ${no(u.away)} ${u.home.score}-${u.away.score}.</p>`:''}${P}</section>`;
}
