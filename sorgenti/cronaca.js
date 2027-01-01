// ---- Cronaca scritta: le frasi di ESPN (in inglese, già scaricate col tabellino) riscritte in italiano. Una frase che non si riconosce non si mostra mai in inglese ----
const crAng=s=>({'bottom left corner':'nell\'angolino basso a sinistra','bottom right corner':'nell\'angolino basso a destra','top left corner':'nell\'angolo alto a sinistra','top right corner':'nell\'angolo alto a destra','centre of the goal':'al centro della porta','top centre of the goal':'in alto al centro della porta','bottom centre of the goal':'in basso al centro della porta','high centre of the goal':'in alto al centro della porta'}[s]||'');
function crCome(s){
  const r=[],p=/header/.test(s)?'di testa':/left footed/.test(s)?'di sinistro':/right footed/.test(s)?'di destro':'';if(p)r.push(p);
  const lato=(/ on the left|left side/.test(s)?'sinistro':/ on the right|right side/.test(s)?'destro':'');
  r.push(/very close range/.test(s)?'da due passi':/six yard box/.test(s)?(lato?`dal lato ${lato} dell'area piccola`:'dall\'area piccola'):/difficult angle/.test(s)?'da posizione defilata'+(lato?lato==='destro'?' a destra':' a sinistra':''):/more than \d+ yards/.test(s)?`da oltre ${Math.round(+s.match(/more than (\d+) yards/)[1]*.9144)} metri`:/long range/.test(s)?'da molto lontano':/outside the box/.test(s)?'da fuori area':/(centre|side) of the box/.test(s)?(lato?`dal lato ${lato} dell'area`:'dal centro dell\'area'):'');
  return r.filter(Boolean).join(' ');
}
const crDopo=s=>/following a corner/.test(s)?'dopo un calcio d\'angolo':/following a fast break/.test(s)?'in contropiede':/following a set piece/.test(s)?'su calcio piazzato':'';
function crAssist(s){
  const a=s.match(/Assisted by (.+?)(?= with an? | following |\.?$|\.(?:Goal|\s))(?: with an? (cross|through ball|headed pass))?/);
  return a?` Assist di ${a[1]}${a[2]?{cross:' con un cross','through ball':' con un filtrante','headed pass':' di testa'}[a[2]]:''}.`:'';
}
const CRM=[[/bad foul|foul/,''],[/hand ?ball/,'per un fallo di mano'],[/dissent|arguing/,'per proteste'],[/time wast/,'per perdita di tempo'],[/celebrat/,'per esultanza eccessiva'],[/div(e|ing)|simulat/,'per simulazione'],[/fighting/,'per una lite'],[/violent/,'per condotta violenta'],[/dangerous/,'per gioco pericoloso']];
const crMot=s=>{const k=(s||'').toLowerCase();return k?CRM.find(([r])=>r.test(k))?.[1]||'':''};
// Restituisce {k: tipo, t: titolo, x: testo, sq: nome inglese della squadra} oppure null
function crFrase(s){
  s=String(s||'').trim();let a;const f=(k,t,x,sq='',ris='')=>({k,t,x,sq,ris});
  const tiro=(rest)=>{const c=crCome(rest.replace(/Assisted by.*/,'')),d=crDopo(rest);return(c?', '+c:'')+(d?', '+d:'')};
  const ris=n=>n.replace(/^(.*?) (\d+), (.*?) (\d+)$/,'$1 - $3 $2-$4').replace(/ (\d+)-(\d+)$/,' $1 - $2');
  if(/^Lineups are announced/.test(s))return f('info','','Formazioni ufficiali, le squadre si riscaldano.');
  if(/^First Half begins/.test(s))return f('tempo','Si parte!','Comincia il primo tempo.');
  if(/^Second Half begins/.test(s))return f('tempo','','Comincia il secondo tempo.');
  if(/^First Half Extra Time begins/.test(s))return f('tempo','','Cominciano i tempi supplementari.');
  if(/^Second Half Extra Time begins/.test(s))return f('tempo','','Comincia il secondo tempo supplementare.');
  if(a=s.match(/^First Half ends, (.+?)\.?$/))return f('tempo','Fine primo tempo',ris(a[1])+'.');
  if(a=s.match(/^Second Half ends, (.+?)\.?$/))return f('tempo','Fine secondo tempo',ris(a[1])+'.');
  if(a=s.match(/^First Half Extra Time ends, (.+?)\.?$/))return f('tempo','Fine primo supplementare',ris(a[1])+'.');
  if(a=s.match(/^Second Half Extra Time ends, (.+?)\.?$/))return f('tempo','Fine supplementari',ris(a[1])+'.');
  if(a=s.match(/^Match ends, (.+?)\.?$/))return f('tempo','Partita finita',ris(a[1].replace(/(\d+)\((\d+)\)/g,'$1'))+'.');
  if(/^Penalty Shootout begins/.test(s))return f('tempo','Calci di rigore','Si decide ai rigori.');
  if(a=s.match(/^Penalty Shootout ends, (.+?)\.?$/))return f('tempo','Rigori finiti',ris(a[1].replace(/(\d+)\((\d+)\)/g,'$1'))+'.');
  if(a=s.match(/^Fourth official has announced (\d+) minutes? of added time/))return f('info','Recupero',a[1]==='1'?'1 minuto.':a[1]+' minuti.');
  if(a=s.match(/^Corner, (.+?)\. Conceded by (.+?)\.?$/))return f('angolo','Calcio d\'angolo',`Per ${a[1]}, concesso da ${a[2]}.`,a[1]);
  if(a=s.match(/^Corner, (.+?)\.?$/))return f('angolo','Calcio d\'angolo',`Per ${a[1]}.`,a[1]);
  if(a=s.match(/^Offside, (.+?)\. (?:.*(?:, but|with a through ball, but) )?(.+?) (?:is|was) caught offside/))return f('fuori','Fuorigioco',`${a[2]} (${a[1]}).`,a[1]);
  if(a=s.match(/^Substitution, (.+?)\. (.+?) replaces (.+?)( because of an injury)?\.?$/))return f('cambio','Cambio',`${a[1]}: entra ${a[2]}, esce ${a[3]}${a[4]?' per infortunio':''}.`,a[1]);
  if(a=s.match(/^(.+?) went off injured after (.+?) had used all subs/))return f('info','Infortunio',`${a[1]} esce. ${a[2]} ha finito i cambi e resta con un uomo in meno.`,a[2]);
  if(/^Delay over/.test(s))return f('info','','Si riprende a giocare.');
  if(a=s.match(/^Delay in match because of an injury (.+?) \((.+)\)\.?$/))return f('info','Gioco fermo',`${a[1]} (${a[2]}) è a terra.`,a[2]);
  if(/^Delay in match for a drinks break/.test(s))return f('info','Gioco fermo','Pausa per bere.');
  if(/^Delay in match/.test(s))return f('info','Gioco fermo',/VAR/.test(s)?'Controllo al VAR.':'Partita interrotta per qualche istante.');
  if(a=s.match(/^GOAL OVERTURNED BY VAR: (.+?) \((.+?)\) scores/))return f('var','Gol annullato dal VAR',`Aveva segnato ${a[1]} (${a[2]}).`,a[2]);
  if(a=s.match(/^VAR Decision: (.+?)\.?$/)){
    const v=a[1];let b;
    if(b=v.match(/^No Goal (.+?)(?: \(([^()]+)\))?$/))return f('var','VAR: gol annullato',`${b[1].replace(/ (\d+)-(\d+) /,' $1 - $2 ')}${b[2]?` (${b[2]})`:''}.`);
    if(b=v.match(/^Goal (.+?)(?: \(([^()]+)\))?$/))return f('var','VAR: gol valido',`${b[1].replace(/ (\d+)-(\d+) /,' $1 - $2 ')}${b[2]?` (${b[2]})`:''}.`);
    if(b=v.match(/^No Penalty (.+)$/))return f('var','VAR: niente rigore',b[1]+'.',b[1]);
    if(b=v.match(/^Penalty (.+)$/))return f('var','VAR: è rigore',`Per ${b[1]}.`,b[1]);
    if(b=v.match(/^Card (upgraded|changed|downgraded) (.+?) \((.+)\)$/))return f('var','VAR: cartellino cambiato',`${b[2]} (${b[3]}).`,b[3]);
    if(b=v.match(/^(?:No )?(?:Red )?Card.*?([A-ZÀ-Ý].*?) \((.+)\)$/))return f('var','VAR: controllo sul cartellino',`${b[1]} (${b[2]}).`,b[2]);
    return f('var','Controllo al VAR','');
  }
  // Da qui in poi le frasi hanno "Giocatore (Squadra)"; le squadre possono avere a loro volta parentesi
  if(a=s.match(/^(?:Own Goal by (.+?), (.+?)\. )(.*)$/))return f('gol','Autogol',`${a[1]} (${a[2]}) nella propria porta.`,a[2],(a[3].match(/ (\d+), .*? (\d+)\.?/)||[]).slice(1).join(' - '));
  if(a=s.match(/^Goal!\s+(.+?)\. (.+?) \((.+?)\) (converts the penalty with a |from a free kick with a |)(.*)$/)){
    const n=a[1].match(/^.*? (\d+), .*? (\d+)$/),r=a[5].split(/Assisted by/)[0],an=crAng(r.match(/to the (.+? (?:corner|of the goal))/)?.[1]||''),come=crCome(r);
    return f('gol',/penalty/.test(a[4])?'Gol su rigore':/free kick/.test(a[4])?'Gol su punizione':'GOL!',`${a[2]} (${a[3]})${come?', '+come:''}${an?' '+an:''}${crDopo(a[5])?', '+crDopo(a[5]):''}.${crAssist(a[5])}${/confirmed following VAR/i.test(a[5])?' Gol confermato dal VAR.':''}`,a[3],n&&n[1]+' - '+n[2]);
  }
  if(a=s.match(/^Penalty (saved|missed)!?\.? (?:Bad penalty by )?(.+?) \((.+?)\) (.*)$/)){
    const by=a[4].match(/ by (.+?) \(/)?.[1];
    return f('rig',a[1]==='saved'?'Rigore parato!':'Rigore sbagliato!',`${a[2]} (${a[3]})${crCome(a[4])?', '+crCome(a[4]):''}${by?`: para ${by}`:/post|bar/.test(a[4])?': colpisce il palo':/high/.test(a[4])?': alto':/misses|wide/.test(a[4])?': fuori':''}.`,a[3]);
  }
  if(a=s.match(/^Attempt blocked\. (.+?) \((.+?)\) (.*)$/))return f('tiro','Tiro respinto',`${a[1]} (${a[2]})${tiro(a[3])}.${crAssist(a[3])}`,a[2]);
  if(a=s.match(/^Attempt saved\. (.+?) \((.+?)\) (.*)$/)){
    const by=a[3].split('Assisted by')[0].match(/ is saved.*? by (.+?) \(/)?.[1],an=crAng(a[3].match(/saved in the (.+? (?:corner|of the goal))/)?.[1]||'');
    return f('parata','Parata',`${a[1]} (${a[2]}) tira${tiro(a[3]).replace(/^,/,'')}${an?' '+an:''}${by?`: para ${by}`:''}.${crAssist(a[3])}`,a[2]);
  }
  if(a=s.match(/^Attempt missed\. (.+?) \((.+?)\) (.*)$/)){
    const r=a[3].split('Assisted by')[0],q=/ is close/.test(r)||/just a bit/.test(r);
    const dove=/just a bit too high/.test(r)?'di poco alto':/high and wide to the (left|right)/.test(r)?'alto e largo a '+(/to the left/.test(r)?'sinistra':'destra'):/too high/.test(r)?'alto':/top left corner/.test(r)?'di poco fuori, vicino all\'angolo alto a sinistra':/top right corner/.test(r)?'di poco fuori, vicino all\'angolo alto a destra':/to the left/.test(r)?(q?'di poco fuori a sinistra':'fuori a sinistra'):/to the right/.test(r)?(q?'di poco fuori a destra':'fuori a destra'):q?'di poco fuori':'fuori';
    return f(q?'quasi':'tiro',q?'Fuori di poco':'Tiro fuori',`${a[1]} (${a[2]})${crCome(r)?', '+crCome(r):''}${/direct free kick/.test(r)?', su punizione':''}: ${dove}${crDopo(a[3])?', '+crDopo(a[3]):''}.${crAssist(a[3])}`,a[2]);
  }
  if(a=s.match(/^(.+?) \((.+?)\) hits the (left post|right post|post|bar|crossbar|woodwork)(.*)$/))return f('palo',/bar/.test(a[3])?'Traversa!':'Palo!',`${a[1]} (${a[2]})${tiro(a[4])}.${crAssist(a[4])}`,a[2]);
  if(a=s.match(/^(.+?) \((.+)\) wins a free kick (?:in|on) the (defensive half|attacking half|left wing|right wing)/))return f('pun','Punizione',`${a[1]} (${a[2]}) la conquista ${{'defensive half':'nella sua metà campo','attacking half':'nella metà campo avversaria','left wing':'sulla fascia sinistra','right wing':'sulla fascia destra'}[a[3]]}.`,a[2]);
  if(a=s.match(/^Foul by (.+?) \((.+)\)\.?$/))return f('fallo','Fallo',`${a[1]} (${a[2]}).`,a[2]);
  if(a=s.match(/^Hand ?ball by (.+?) \((.+)\)\.?$/))return f('fallo','Fallo di mano',`${a[1]} (${a[2]}).`,a[2]);
  if(a=s.match(/^Dangerous play by (.+?) \((.+)\)\.?$/))return f('fallo','Gioco pericoloso',`${a[1]} (${a[2]}).`,a[2]);
  if(a=s.match(/^Penalty conceded by (.+?) \((.+?)\) (after a foul|with a hand ?ball)/))return f('rig','Rigore!',`Causato da ${a[1]} (${a[2]}) con un fallo${/hand/.test(a[3])?' di mano':''} in area.`,a[2]);
  if(a=s.match(/^Penalty (.+?)\. (.+?) (?:draws a foul|wins)/))return f('rig','Rigore!',`Per ${a[1]}, conquistato da ${a[2]}.`,a[1]);
  if(a=s.match(/^Second yellow card to (.+?) \((.+?)\)(.*)$/))return f('rosso','Espulso, secondo giallo',`${a[1]} (${a[2]})${crMot(a[3])?' '+crMot(a[3]):''}.`,a[2]);
  if(a=s.match(/^(.+?) \((.+?)\) is shown the (yellow|red) card(.*)$/))return f(a[3]==='red'?'rosso':'giallo',a[3]==='red'?'Espulso':'Ammonito',`${a[1]} (${a[2]})${crMot(a[4])?' '+crMot(a[4]):''}.`,a[2]);
  if(a=s.match(/^(.+?) \((.+?)\) has gone down, but the referee deems it simulation/))return f('fallo','Simulazione',`${a[1]} (${a[2]}) cade, ma per l'arbitro non c'è niente.`,a[2]);
  return null;
}
// Le frasi complete hanno un numero d'ordine; dove manca (Serie B, C e altri) ci sono solo gol, cartellini e cambi, già in "Partita".
function readCronaca(j){
  const l=(j.commentary||[]).filter(c=>c.sequence!=null&&c.text);if(!l.length)return null;
  const lato={};for(const c of j.header?.competitions?.[0]?.competitors||[])lato[c.team?.displayName]=c.homeAway;
  const r=[];
  for(const c of [...l].sort((a,b)=>a.sequence-b.sequence)){
    const e=crFrase(c.text);if(!e)continue;
    e.min=c.time?.displayValue||'';e.v=c.time?.value;e.w=lato[e.sq]||'';if(e.sq)e.x=e.x.replace(` (${e.sq})`,'');
    // Fallo e punizione dello stesso momento diventano una riga sola: chi l'ha fatto, su chi, e da dove si batte
    const u=r.at(-1);
    if(u&&u.v===e.v&&u.w!==e.w&&(u.k==='pun'&&e.t==='Fallo'||e.k==='pun'&&u.t==='Fallo')){
      const f=u.k==='pun'?e:u,q=u.k==='pun'?u:e,a=q.x.match(/^(.+) la conquista (.+)\.$/);
      if(a){r[r.length-1]={...f,x:f.x.replace(/\.$/,'')+' su '+a[1]+(/fascia (\S+)/.test(a[2])?', punizione dalla fascia '+RegExp.$1:/avversaria/.test(a[2])?', punizione in attacco':'')+'.'};continue}
    }
    r.push(e);
  }
  return{r,nomi:Object.keys(lato),lato};
}
const CRKEY=new Set(['gol','rig','rosso','giallo','var','palo','quasi','cambio','tempo']);
function cronacaHTML(m){
  const l=lineups.get(m.id),c=l?.cron;
  if(!l||l.busy&&!c)return wait('Carico la cronaca…');
  if(!c?.r.length)return wait(m.state==='pre'?'La cronaca comincia con la partita.':l.teams?'Per questa partita la cronaca scritta non c\'è. Gol, cartellini e cambi sono in "Partita".':'Cronaca non arrivata. Chiudi e riapri la partita per riprovare.');
  const capo=c.nomi.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length).join('|'),re=new RegExp(`(?<![\\p{L}])(?:${capo})(?![\\p{L}])`,'gu');
  const it=t=>esc(t.replace(re,n=>m[c.lato[n]]?.name||n)),ic={gol:ICON.goal,giallo:ICON.yellow,rosso:ICON.red,cambio:CAMBIO};
  const righe=c.r.filter(e=>fil.cronaca!=='chiave'||CRKEY.has(e.k)).reverse().map(e=>{
    let x=e.x,ris='';
    if(e.k==='gol'&&e.ris)ris=`<b class="crRis">${e.ris}</b>`;
    return`<li class="cr-${e.k}"><b class="min">${esc(e.min)}</b>${e.w?crest(m[e.w]):'<span class="crest"></span>'}<span class="fr">${e.t?`<strong>${ic[e.k]||''}${esc(e.t)}${ris}</strong>`:''}<span>${it(x)}</span></span></li>`}).join('');
  return filters('cronaca',{tutto:'Tutta la cronaca',chiave:'Momenti chiave'})+`<ul class="cronaca" aria-label="Cronaca">${righe}</ul>`;
}
// Le righe nuove entrano in cima: quelle già lette non si muovono sotto il dito.
const crFermo=nba=>{const c=nba||$('card'),l=(nba||tab==='cronaca')&&c.querySelector('.cronaca');if(!l)return null;const t=c.getBoundingClientRect().top+45;if(l.getBoundingClientRect().top>=t)return null;const e=[...l.children].find(x=>x.getBoundingClientRect().top>=t);return e?{e,y:e.offsetTop}:null};
const crSpazio=(a,b)=>{const n=b.children.length-a.children.length;if(n>0&&n<12)for(let i=0;i<n;i++){const e=document.createElement('li');a.prepend(e);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)e.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out'})}};
