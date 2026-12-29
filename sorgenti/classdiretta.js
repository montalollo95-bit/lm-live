// ---- Classifica in diretta: aggiunge alla classifica ESPN i risultati del momento ----
// ESPN potrebbe contare già da sola le partite in corso: si confrontano le giocate in classifica con le partite finite nel calendario della squadra. Se i conti non tornano, resta la classifica normale.
const cdBase=new Map(); // partita|squadra -> giocate viste mentre era in corso
function cdPartite(m){
  if(isFl(m.id)||m.old||m.state!=='in'&&key(m.date)!==today())return[];
  const k='dl|'+m.comp;fact(k,20000,()=>fetchLeague(m.comp,today()));
  const note=new Map([...data.values()].flat().map(x=>[x.id,x])),l=new Map((facts.get(k)?.val||[]).map(x=>[x.id,note.get(x.id)||x]));l.set(m.id,m);
  return[...l.values()].filter(x=>x.comp===m.comp);
}
function cdGiocate(m,x){
  const k='dc|'+x.id;fact(k,36e5,async()=>{
    // La partita in corso ESPN la mette solo nell'elenco delle prossime (fixture=true), non in quello delle giocate.
    const u=`${API}${m.comp}/teams/${x.home.id}/schedule`,[ev,dopo]=(await Promise.all([ask(u),ask(u+'?fixture=true')])).map(j=>j.events||[]);
    const fase=e=>e.seasonType?.type??e.seasonType?.id,q=[...dopo,...ev].find(e=>e.id===x.id);if(!q)return-1;
    return ev.filter(e=>e.id!==x.id&&fase(e)===fase(q)&&e.competitions?.[0]?.status?.type?.completed).length;
  });
  return facts.get(k)?.val;
}
function inDiretta(m,gs){
  const l=cdPartite(m),vive=l.filter(x=>x.state==='in');if(!vive.length&&!l.some(x=>cdBase.has(x.id+'|'+x.home.id)))return gs;
  const riga=id=>gs.flatMap(g=>g.rows).find(r=>r.id===id),prova=vive.find(x=>x.id===m.id)||vive[0];
  if(prova){const r=riga(prova.home.id),n=cdGiocate(m,prova);if(!r||n==null||+r.g!==n)return gs}
  return gs.map(g=>{
    const righe=new Map(g.rows.map((r,i)=>[r.id,{...r,era:i}]));let toccate=0;
    for(const x of l){
      const a=righe.get(x.home.id),b=righe.get(x.away.id);if(!a||!b||x.state==='pre')continue;
      if(x.state==='in'){cdBase.set(x.id+'|'+a.id,+a.g);cdBase.set(x.id+'|'+b.id,+b.g)}
      for(const[r,f,s]of[[a,x.home.score,x.away.score],[b,x.away.score,x.home.score]]){
        if(x.state!=='in'&&cdBase.get(x.id+'|'+r.id)!==+r.g)continue; // finita e già contata da ESPN
        const piu=(k,n)=>{r[k]=(+r[k]||0)+n};
        piu('g',1);piu(f>s?'v':f<s?'p':'n',1);piu('f',f);piu('s',s);piu('dr',f-s);piu('pt',f>s?3:f===s?1:0);r.ris=f+'-'+s;r.vivo=x.state==='in';toccate++;
      }
    }
    if(!toccate)return g;
    const rows=[...righe.values()].sort((a,b)=>b.pt-a.pt||(a.ris||b.ris?b.dr-a.dr||b.f-a.f:0)||a.era-b.era);
    return{...g,diretta:true,rows:rows.map((r,i)=>({...r,dr:+r.dr>0?'+'+ +r.dr:r.dr,pos:i+1,mossa:r.era-i,zone:g.rows[i].zone}))};
  });
}
const cdSegni=r=>(r.ris?`<b class="gioca${r.vivo?'':' fine'}">${r.ris}</b>`:'')+(r.mossa?`<b class="mossa ${r.mossa>0?'su':'giu'}" aria-label="${r.mossa>0?'sale':'scende'} di ${Math.abs(r.mossa)}">${r.mossa>0?'▲':'▼'}${Math.abs(r.mossa)}</b>`:'');
