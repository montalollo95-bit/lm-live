// ---- Cronaca NBA (sezione a parte, chiesta dall'utente): ogni azione in italiano dal tabellino già scaricato. Il campo in diretta coi tiri è stato provato e rifiutato ----
function caAzioni(j,lato){
  const chi={};for(const t of j.boxscore?.players||[])for(const a of t.statistics?.[0]?.athletes||[])chi[a.athlete.id]={n:a.athlete.shortName||a.athlete.displayName};
  const az=[];
  for(const p of j.plays||[]){
    const tipo=String(p.type?.text||'').replace(/\s+/g,' '),x=String(p.text||'').replace(/\s+/g,' ').trim(),ps=(p.participants||[]).map(q=>chi[q.athlete?.id]),w=lato[p.team?.id]||'',n=i=>(ps[i]?.n||'').replace(/ /g,'\u00a0'),q=p.period?.number||1;
    const nome=n(0)||x.split(/ (?:technical|shooting|personal|offensive|ejected|defensive|flagrant)/)[0],sq='§',lib=/free throw/i.test(tipo),ok=!!p.scoringPlay,f=r=>r.test(tipo),altra={home:'away',away:'home'}[w]||'';let t='',chiW=w; // §: nome della squadra, messo quando si disegna
    if(p.shootingPlay&&lib){const k=tipo.match(/(\d) of (\d)/);t=`${n(0)} ${ok?'segna':'sbaglia'} il tiro libero${k&&k[2]>1?` ${k[1]} di ${k[2]}`:''}`}
    else if(p.shootingPlay){
      const stop=/ blocks /.test(x),tre=p.pointsAttempted===3||/three point/i.test(x),m=x.match(/(\d+)-foot/),mt=m&&+m[1]>7?` (${Math.round(m[1]*.3048)} metri)`:'',sc=/dunk/i.test(tipo),so=/layup|finger roll|tip shot/i.test(tipo);
      if(stop){t=n(1)?`${n(1)} stoppa ${n(0)}`:`${n(0)} stoppato`;if(n(1))chiW=altra}
      else t=`${n(0)} ${sc?ok?'schiaccia e segna':'sbaglia la schiacciata':`${ok?'segna':'sbaglia'} ${tre?'da 3'+mt:so?'da sotto canestro':'da 2'+mt}`}${ok&&n(1)?`, assist di ${n(1)}`:''}`;
    }
    else if(f(/Offensive Foul Turnover|No Turnover/))continue; // il primo ripete il fallo in attacco appena detto
    else if(f(/^Substitution/))t=n(1)?`Entra ${n(0)}, esce ${n(1)}`:`Entra ${n(0)}`;
    else if(f(/Rebound/)){const d=f(/Defensive/)?'in difesa':'in attacco';t=`Rimbalzo ${d}: ${n(0)||sq}`}
    else if(f(/Timeout/))t='Timeout '+sq;
    else if(f(/^Jumpball/))t=n(2)?`Palla a due, la prende ${n(2)}`:'Palla a due';
    else if(f(/^End Game/))t='Fine partita';else if(f(/^End Period/))t='Fine '+(q>4?'supplementare':q+'° quarto');
    else if(f(/Challenge|Review/)){if(f(/^Challenge|replaycenter/))t='Gli arbitri rivedono l\'azione';else t='Azione rivista: decisione '+(f(/Overturned/)?'cambiata':'confermata')}
    else if(f(/Ejection/))t=`Espulso ${nome}`;
    else if(f(/3-Seconds Technical/))t=`3 secondi in difesa: ${nome}`;
    else if(f(/Double Technical/))t='Doppio fallo tecnico';else if(f(/Delay/))t='Perdita di tempo';else if(f(/Technical/))t=`Fallo tecnico a ${nome}`;
    else if(f(/Flagrant/))t=`Fallo antisportivo di ${nome}`;else if(f(/Offensive (Foul|Charge)/))t=`Fallo in attacco di ${nome}`;else if(f(/Shooting Foul/))t=`Fallo di ${nome} sul tiro`;else if(f(/Foul/))t=`Fallo di ${nome}`;
    else if(f(/Goaltending/))t=`Interferenza a canestro di ${nome}`;else if(f(/^Kicked Ball/))t=`Palla toccata col piede da ${nome}`;else if(f(/^Lane/))t=`Invasione di ${nome}`;
    else if(f(/Shot Clock/))t=`24 secondi scaduti, palla persa: ${sq}`;else if(f(/^Traveling/))t=`Passi di ${nome}`;
    else if(f(/Turnover/)){t=n(1)?`${n(1)} ruba palla a ${n(0)}`:`Palla persa: ${n(0)||sq}`;if(n(1))chiW=altra}
    if(!t)continue;
    az.push({id:p.id,q,c:String(p.clock?.displayValue||'').replace(/^(\d+)\.\d$/,(_,x)=>'0:'+x.padStart(2,'0')),w,v:chiW,t,ris:ok&&p.homeScore!=null?`${p.homeScore} - ${p.awayScore}`:'',fine:f(/^End/)});
  }
  return az;
}
let caQ=null; // quarto scelto; vuoto: l'ultimo giocato
function caHTML(m,o){
  if(m.state==='pre')return'<p class="none">La cronaca comincia con la partita.</p>';if(!o)return'<p class="none">Carico la cronaca…</p>';
  if(!o.az?.length)return'<p class="none">Cronaca non ancora arrivata.</p>';
  const ul=o.az.at(-1).q,q=caQ&&caQ<=ul?caQ:ul,nome=i=>i<5?i+'° Q':ul===5?'OT':i-4+'° OT';
  return`<div class="spFil" role="group" aria-label="Scegli il quarto">${Array.from({length:ul},(_,i)=>`<button data-caq="${i+1}" aria-pressed="${i+1===q}">${nome(i+1)}</button>`).join('')}</div><ul class="cronaca" aria-label="Cronaca">${o.az.filter(a=>a.q===q).reverse().map(a=>`<li class="${a.ris?'caSi':a.fine?'cr-tempo':''}"><b class="min">${esc(a.c)}</b>${a.v?crest(m[a.v]):'<span class="crest"></span>'}<span class="fr">${esc(a.t.replace('§',m[a.w]?.name||'').replace(/: $/,''))}</span>${a.ris?`<b class="caR">${a.ris}</b>`:''}</li>`).join('')}</ul>`;
}
