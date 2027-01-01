// ---- Racconto dell'anteprima (chiesto dall'utente sul modello di Diretta: prosa, non elenchi). Testo composto qui dai dati ESPN, mai copiato ----
// Serve tutta la stagione del campionato (tabellone mese per mese): se i conti non tornano con la classifica, niente racconto e resta il testo semplice di anteprima.js.
// Articoli e nomi italiani: solo per le squadre elencate qui (codice ESPN). '' = nome dell'app, f = femminile. Le altre restano senza articolo.
const RA={103:'',104:'f Roma',105:'f',107:'',2925:'',2572:'',109:'f',4057:'',3263:'',110:'f Inter',111:'f',112:'f',113:'',4007:'',114:'',115:'',3997:'',239:'',118:'f',17530:'',
  3345:'',3346:'',4059:'',3988:'f',3257:'',3337:'',4050:'f',2574:'',119:'',3975:'f',3991:'',2573:'',3952:'',2923:'',3956:'',2734:'f',11139:'Südtirol',4055:'',120:'',11137:'f',
  349:'',359:'',362:'',337:'',331:'',363:'',388:'',384:'Crystal Palace',368:'',370:'',306:'',373:'',357:'',364:'',382:'Manchester City',360:'Manchester United',361:'',393:'Nottingham Forest',366:'',367:'Tottenham',
  96:'',93:'Athletic Bilbao',1068:'Atlético Madrid',83:'Barcellona',85:'',90:'',3751:'',88:'',2922:'',1538:'',99:'Malaga',97:'',87:'Racing Santander',101:'Rayo Vallecano',244:'',86:'',89:'f',243:'Siviglia',94:'',102:'',
  598:'Union Berlino',131:'Bayer Leverkusen',132:'Bayern Monaco',124:'Borussia Dortmund',268:'Borussia Mönchengladbach',125:'Eintracht Francoforte',3841:'Augusta',122:'Colonia',127:'Amburgo',2950:'',11420:'Lipsia',126:'Friburgo',3307:'',10388:'',133:'',7911:'',134:'Stoccarda',137:'Werder Brema',
  172:'',174:'',7868:'',6997:'',3236:'Le Havre',2697:'',175:'',166:'',273:'',167:'Lione',176:'Marsiglia',2502:'Nizza',6851:'',160:'',169:'',180:'Strasburgo',179:'Tolosa',170:''};
const raGrande=s=>s.replace(/^(<b>)?(.)/,(x,b,c)=>(b||'')+c.toUpperCase());
// raNome(squadra).il -> "il Cagliari", "l'Udinese", "la Roma"; .di .a .da .su allo stesso modo
function raNome(t){
  const v=RA[t.id],f=/^f\b/.test(v||''),n=(v||'').replace(/^f ?/,'')||t.name,e=esc(n);
  if(v==null)return{n:e,il:e,di:'di '+e,a:'a '+e,da:'da '+e,su:'su '+e};
  const k=/^[aeiouàèéìòùh]/i.test(n)?'l':f?'la':/^(s[^aeiouü]|z|gn|ps)/i.test(n)?'lo':'il',p={l:["l'","dell'","all'","dall'","sull'"],la:['la ','della ','alla ','dalla ','sulla '],lo:['lo ','dello ','allo ','dallo ','sullo '],il:['il ','del ','al ','dal ','sul ']}[k];
  return{n:e,f,il:p[0]+e,di:p[1]+e,a:p[2]+e,da:p[3]+e,su:p[4]+e};
}
const RN=['zero','una','due','tre','quattro','cinque','sei','sette','otto','nove','dieci'],raN=(n,m)=>n===1&&m?'un':RN[n]??String(n),raOrd=n=>['','primo','secondo','terzo','quarto','quinto','sesto','settimo','ottavo','nono','decimo','undicesimo','dodicesimo','tredicesimo','quattordicesimo','quindicesimo','sedicesimo','diciassettesimo','diciottesimo','diciannovesimo','ventesimo'][n]||n+'°';
const raAl=n=>(/^(ottavo|undic)/.test(raOrd(n))?"all'":'al ')+raOrd(n),raDei=n=>/^(8|11$|8\d$)/.test(String(n))?'degli '+n:'dei '+n;
const raLega=c=>({'ita.1':'in Serie A','ita.2':'in Serie B','eng.1':'in Premier League','esp.1':'nella Liga','ger.1':'in Bundesliga','fra.1':'in Ligue 1'}[c]||'in campionato');
const raVNP=(v,n,p)=>{const l=[v&&(v===1?'una vittoria':raN(v)+' vittorie'),n&&(n===1?'un pareggio':raN(n)+' pareggi'),p&&(p===1?'una sconfitta':raN(p)+' sconfitte')].filter(Boolean);return anElenco(l)};
const raPrima=()=>key(new Date(Date.now()-6048e5)).replaceAll('-','').slice(0,6); // un mese si salva solo una settimana dopo la fine: i rinvii e le correzioni sono già dentro
try{const v=Object.keys(localStorage).filter(k=>/^mese\|/.test(k));for(const k of v)if(k.slice(-6)<String(new Date().getFullYear()-(new Date().getMonth()<6))+'07')localStorage.removeItem(k)}catch{}
const raPulito=new Set(),raScorda=c=>{for(const k of[...raMesi.keys()])if(k.startsWith(c+'|'))raMesi.delete(k);try{for(const k of Object.keys(localStorage))if(k.startsWith('mese|'+c+'|'))localStorage.removeItem(k)}catch{}};
const raMesi=new Map(); // campionato|mese già finito -> partite
async function raStagione(slug,quando){
  const y=quando.getFullYear(),q=quando.getMonth()+1,mm=(a,da,al)=>Array.from({length:al-da+1},(_,i)=>String(a)+String(da+i).padStart(2,'0')),mesi=q>=7?mm(y,7,q):[...mm(y-1,7,12),...mm(y,1,q)],ora=key(new Date()).replaceAll('-','').slice(0,6);
  const uno=async k=>{
    const c=slug+'|'+k;if(raMesi.has(c))return raMesi.get(c);if(k>ora)return[];const vecchio=k<raPrima();if(vecchio)try{const l=JSON.parse(localStorage.getItem('mese|'+c));if(l){raMesi.set(c,l);return l}}catch{}
    const u=`${API}${slug}/scoreboard?dates=${k}&limit=400`,l=(await ask(u).catch(()=>ask(u))).events.filter(e=>e.status?.type?.completed&&e.status.type.state==='post').map(e=>{const s=w=>e.competitions[0].competitors.find(x=>x.homeAway===w),h=s('home'),a=s('away');return{id:e.id,d:+new Date(e.date),y:e.season?.year,h:h.team.id,a:a.team.id,hn:h.team.shortDisplayName,an:a.team.shortDisplayName,g:+h.score,s:+a.score}});
    if(k<ora)raMesi.set(c,l);if(vecchio&&l.length)try{localStorage.setItem('mese|'+c,JSON.stringify(l))}catch{}return l;
  };
  const l=[...new Map((await Promise.all(mesi.map(uno))).flat().map(g=>[g.id,g])).values()].filter(g=>g.d<quando).sort((a,b)=>a.d-b.d);
  return l.filter(g=>g.y===l.at(-1).y);
}
// Partite di una squadra, dalla più recente: r = risultato, f/s = gol fatti e subiti, c = in casa
const raDi=(l,id)=>l.filter(g=>g.h===id||g.a===id).map(g=>{const c=g.h===id,f=c?g.g:g.s,s=c?g.s:g.g;return{d:g.d,c,f,s,r:f>s?'V':f<s?'P':'N',vs:{id:c?g.a:g.h,name:c?g.an:g.hn}}}).reverse();
const raSom=l=>{const q=r=>l.filter(g=>g.r===r).length,v=q('V'),n=q('N'),p=q('P');return{v,n,p,pt:3*v+n,f:l.reduce((t,g)=>t+g.f,0),s:l.reduce((t,g)=>t+g.s,0)}};
function raPosti(l,ids){ // posto di ogni squadra dopo ogni giorno di gare: punti, differenza reti, gol
  const t=new Map(ids.map(i=>[i,{p:0,d:0,f:0,g:0}])),out=[];let i=0;
  while(i<l.length){const k=key(new Date(l[i].d));
    for(;i<l.length&&key(new Date(l[i].d))===k;i++){const g=l[i],h=t.get(g.h),a=t.get(g.a);if(!h||!a)return[];h.g++;a.g++;h.f+=g.g;a.f+=g.s;h.d+=g.g-g.s;a.d+=g.s-g.g;if(g.g>g.s)h.p+=3;else if(g.g<g.s)a.p+=3;else{h.p++;a.p++}}
    const v=[...t.values()];if(new Set(v.map(x=>x.g)).size===1)out.push({k,g:v[0].g,pos:new Map(ids.map(id=>{const x=t.get(id);return[id,1+v.filter(y=>y.p>x.p||y.p===x.p&&(y.d>x.d||y.d===x.d&&y.f>x.f)).length]}))}); // solo quando tutte hanno giocato lo stesso numero di partite
  }
  return out;
}
// Archivio dal 2004 (storia/<codice>.json, fai-storia.js) per i "non succede da…", e allenatori confermati (raccogli-allenatori.js). Con il 4G debole 4 secondi non bastavano e il racconto restava senza per ore (1/1/2027): ora si chiedono per primi, hanno 12 secondi e dopo un minuto si riprova.
const raNo=Symbol(),raVal=k=>{const v=facts.get(k)?.val;return v===raNo?undefined:v},raTenta=(k,ttl,get)=>fact(k,facts.get(k)?.val===raNo?6e4:ttl,()=>raEntro(get()).catch(()=>raVal(k)??raNo));
// Ultima copia salvata: vale subito, se è di meno di 3 giorni fa. Si legge qui dentro e non all'avvio: "facts" nasce più sotto nella pagina.
const raAlle=()=>{if(!facts.has('alle'))try{const v=JSON.parse(localStorage.getItem('allenatori')||'null');if(v?.n&&Date.now()-v.at<2592e5)facts.set('alle',{at:0,val:v.n})}catch{}return raTenta('alle',36e5,async()=>{const n=await nzFile('allenatori.json',j=>j&&!Array.isArray(j)&&typeof j==='object',6000);try{localStorage.setItem('allenatori',JSON.stringify({at:Date.now(),n}))}catch{}return n})};
setTimeout(raAlle,3000);
const raEntro=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('lento')),12000))]);
async function raStoria(id){
  if(!(id in RA))return[];
  const r=await fetch(`storia/${id}.json`);if(!r.ok)throw Error(r.status);const j=await r.json(),o=[];
  for(let i=0;i<j.g.length;i+=7){const[d,l,c,f,s,v,y]=j.g.slice(i,i+7);o.push({d:Date.UTC(2000,0,1+d,12),l:j.s[l],c:!!c,f,s,v:String(v),y,r:f>s?'V':f<s?'P':'N'})}
  return o;
}
const raMese=t=>{const s=new Date(t).toLocaleDateString('it-IT',{month:'long',year:'numeric'});return(/^[ao]/.test(s)?"dall'":'dal ')+s};
const raOrdF=n=>raOrd(n).replace(/o$/,'a'),raV=n=>/^(1|8|11)$/.test(String(n))?"l'":'il ';
// L'ultima volta che una serie è arrivata a n partite: vecchie = stagioni passate della squadra in quel campionato (dalla più lontana). null = non si può dire, perché manca qualche partita.
function raUltima(vecchie,ok,n,dove){
  const st=new Map();for(const g of vecchie){if(!st.has(g.y))st.set(g.y,[]);st.get(g.y).push(g)}
  let da=null;const anni=[...st.keys()].sort((a,b)=>b-a);
  for(const y of anni){
    const l=st.get(y),in_=l.filter(g=>g.c),fu=l.filter(g=>!g.c),sq=new Set(l.map(g=>g.v)).size,pieno=in_.length===sq&&fu.length===sq;
    // la serie può essere cominciata nella stagione prima, se era nello stesso campionato
    const tutte=[...(st.get(y-1)||[]),...l].filter(g=>dove==null||g.c===dove);let c=0,t=null;for(const g of tutte){c=ok(g)?c+1:0;if(c>=n&&g.y===y)t=g.d}
    if(t){da=t;return pieno?{t:da}:null}
    if(!pieno)return null;
  }
  return Math.min(...anni)<=2006?{mai:Math.min(...anni)}:null; // promosse da poco: "mai" non direbbe niente
}
// I fatti più forti di una squadra: le serie aperte, in casa o fuori e in generale, con l'ultima volta che ne è capitata una più lunga
const RS={pe:g=>g.r==='P',sg:g=>!g.f,nv:g=>g.r!=='V',vi:g=>g.r==='V',im:g=>!g.s,np:g=>g.r!=='P'},raMin={casa:{pe:2,sg:2,nv:3,vi:3,im:2,np:5},tutte:{pe:2,sg:2,nv:4,vi:2,im:2,np:5}};
function raSerie(q,storia,slug,dove){ // q: partite di questo campionato, dalla più recente
  const l=q.filter(g=>dove==null||g.c===dove),v=storia.filter(g=>g.l===slug),m=dove==null?raMin.tutte:raMin.casa,o=[],ini=new Date(q.at(-1).d),S0=ini.getFullYear()-(ini.getMonth()<6)-1;
  for(const k in RS){
    const n=anSerie(l,RS[k]);if(n<m[k])continue;
    // la serie può venire dalla stagione scorsa: allora è più lunga di così e non si fanno confronti con il passato
    const pr=v.filter(g=>g.y===S0&&(dove==null||g.c===dove)),cont=n===l.length&&pr.length&&RS[k](pr.at(-1));
    let gia=0,c=0,conta=false;for(const g of[...pr,...l.slice(n).reverse()]){if(RS[k](g)){c++;if(g.y!==S0&&!conta&&c>=n+1){gia++;conta=true}}else{c=0;conta=false}}
    const u=gia||!v.length||cont?null:raUltima(v,RS[k],n+1,dove),anni=u?.t?(l[0].d-u.t)/31557e6:u?.mai?25:0;
    o.push({k,n,gia,u,anni,tutta:n===l.length,peso:n/m[k]+Math.min(anni,12)/4});
  }
  return o.sort((a,b)=>b.peso-a.peso);
}
const raVolta=(x,slug)=>x.gia?`${x.gia===1?"com'è già successo una volta":`com'è già successo ${raN(x.gia)} volte`} in questo campionato`:x.u?.mai&&x.anni?`e sarebbe la prima volta ${raLega(slug)} almeno dal ${x.u.mai}`:x.anni>=1.2?`e sarebbe la prima volta ${raLega(slug)} ${raMese(x.u.t)}`:'';
const raSigla=(s,meno)=>{const l=[meno!=='V'&&s.v&&s.v+'V',meno!=='N'&&s.n&&s.n+'N',meno!=='P'&&s.p&&s.p+'P'].filter(Boolean);return l.length?` <span class="nb">(${l.join(', ')})</span>`:''};
const raPt=n=>n===1?'un punto':n?raN(n)+' punti':'zero punti';
function raSquadra(m,d,casa,S,X){
  const N=raNome(d.t),q=raDi(S.l,d.id),o=[],u=q[0],lega=raLega(m.comp),f=N.f?'a':'o',ult=d.r.pos===S.ids.length,posto=ult?'ultim'+f:raOrd(d.r.pos).replace(/o$/,f),V=raNome(u.vs),st=S.storia[d.id]||[],mister=S.alle?.[d.id]&&`<b>${esc(S.alle[d.id])}</b>`;
  const alto=Math.max(u.f,u.s),basso=Math.min(u.f,u.s),ris=`<span class="nb">${alto}-${basso}</span>`,anno=new Date(u.d).getFullYear()<m.date.getFullYear();
  // il tratto recente più marcato, da 5 a 10 partite
  let w=null;for(let n=5;n<=Math.min(10,q.length);n++){const s=raSom(q.slice(0,n)),z=Math.abs(s.pt/n-1.35)*Math.sqrt(n);if(!w||z>w.z+.01)w={n,s,z}}
  if(w&&w.z<=1.3)w=null;const bene=w&&w.s.pt/w.n>1.35,W=w?.s,gior=w&&`nelle ultime ${raN(w.n)} giornate`;
  // 1. l'ultima partita e il momento, in una frase sola
  const fila=w&&(W.p===w.n||W.v===w.n),dove=u.c?'in casa':`sul campo ${V.di}`,cap=`${raGrande(N.il)}, ${posto} in classifica,`,con=u.r==='P'?(u.c?`contro ${V.il}`:''):u.c?`contro ${V.il}`:'';
  const stessa=w&&(bene?u.r==='V':u.r==='P')&&!fila,num=w&&raOrdF(bene?W.v:W.p),cosa=bene?'vittoria':'sconfitta',uscito=u.r==='V'?'ha vinto':u.r==='P'?'ha perso':'ha pareggiato',k0=`${uscito} ${ris} ${dove}${con?' '+con:''}`;
  if(stessa)o.push(casa?`${cap} ${anno?`ha chiuso il ${m.date.getFullYear()-1} ${bene?'vincendo':'perdendo'}`:uscito} ${ris} ${dove}${con?' '+con:''}: è ${/^(ott|und)/.test(num)?"l'":'la '}${num} ${cosa} ${gior}${raSigla(W,bene?'V':'P')}.`
    :`${X.pari?'Anche ':''}${X.pari?N.il:raGrande(N.il)}, ${d.r.pos===1?'capolista':posto}, arriva da una ${cosa}: ${ris} ${dove}${con?' '+con:''}, ${/^(ott|und)/.test(num)?"l'":'la '}${num} ${gior}${raSigla(W,bene?'V':'P')}.`);
  else if(fila)o.push(`${cap} ${bene?'vola':'è in caduta libera'}: ${k0} e ha ${bene?'vinto':'perso'} tutte le ultime ${raN(anSerie(q,g=>g.r===(bene?'V':'P')))} partite di campionato.`);
  else if(w)o.push(u.r==='V'?`${cap} ha ripreso fiato ${anno?'prima della fine dell\'anno':'nell\'ultimo turno'}, vincendo ${ris} ${dove}${con?' '+con:''}, ma il bilancio resta pesante: ${raPt(W.pt)} ${gior}${raSigla(W)}.`
    :u.r==='P'?`${cap} è inciampat${f} nell'ultimo turno, ${ris} ${dove}${con?' '+con:''}, ma viene da un buon periodo: ${raPt(W.pt)} ${gior}${raSigla(W)}.`
    :`${cap} ha pareggiato ${ris} ${dove}${con?' '+con:''} e ${bene?'continua a muovere la classifica':'non riesce a ripartire'}: ${raPt(W.pt)} ${gior}${raSigla(W)}.`);
  else{const s=raSom(q.slice(0,5));o.push(`${cap} ${anno?`ha chiuso l'anno ${u.r==='V'?'vincendo':u.r==='P'?'perdendo':'pareggiando'} ${ris} ${dove}${con?' '+con:''}`:k0}, ${s.n===5?'il quinto pareggio nelle ultime cinque giornate':`${s.pt>=8?(u.r==='P'?'ma ':'')+'in un periodo positivo':s.pt<=4?'in un momento complicato':'in un periodo di alti e bassi'}: ${raPt(s.pt)} nelle ultime cinque giornate${raSigla(s)}`}.`)}
  // 2. il confronto con tutte le altre nello stesso tratto
  let cf=false;
  if(w&&S.tutte){
    const altre=S.ids.map(id=>raDi(S.l,id).slice(0,w.n)).filter(x=>x.length===w.n).map(raSom),solo=(k,su)=>altre.filter(x=>su?x[k]>=W[k]:x[k]<=W[k]).length===1,a=[];
    if(bene){if(solo('pt',1))a.push('ha fatto più punti');if(solo('f',1))a.push(`ha segnato di più (${W.f} gol)`);if(solo('s',0))a.push(`ha subito meno gol (${W.s})`)}
    else{if(solo('pt',0))a.push('ha fatto meno punti');if(solo('f',0))a.push(`ha segnato di meno (${W.f} gol)`);if(solo('p',1))a.push('ha perso più partite');if(solo('s',1))a.push(`ha subito più gol (${W.s})`)}
    if(a.length){cf=true;o.push(a.length===1?(casa?`In questo tratto di campionato nessun'altra squadra ${a[0]}.`:`Nello stesso periodo nessun'altra ${a[0]}.`):`Nessuno, nello stesso periodo, ${a.slice(0,-1).join(', ')} o ${a.at(-1)}.`)}
  }
  // 3. com'era prima, se è cambiato davvero
  if(w&&q.length-w.n>=4){
    const k=q.length-w.n,a=raSom(q.slice(w.n)),dopo=W.pt/w.n,prima=a.pt/k;
    if(Math.abs(prima-dopo)>=.8){
      const best=S.posti.filter(x=>x.g>=4).reduce((b,x)=>{const p=x.pos.get(d.id);return!b||(bene?p>b.p:p<b.p)?{p,k:x.k}:b},null),salto=best&&(bene?best.p-d.r.pos:d.r.pos-best.p)>=5,pz=best&&(best.p===S.ids.length?'ultima':best.p===1?'in testa':raOrdF(best.p));
      const come=bene?(a.v?`appena ${a.v===1?'una vittoria':raN(a.v)+' vittorie'}`:'nessuna vittoria'):(a.p?`${a.p===1?'una sola sconfitta':`solo ${raN(a.p)} sconfitte`}`:'nessuna sconfitta');
      const buono=bene?a.v/k<=.34:a.p/k<=.34,par=buono?`${come} nelle prime ${raN(k)} partite${raSigla(a,bene?'V':'P')}`:`${raPt(a.pt)} nelle prime ${raN(k)} partite${raSigla(a)}`;
      o.push(bene?`${casa?"All'inizio era tutta un'altra storia":"Un cambio di passo netto rispetto all'avvio"}: ${par}${salto?`, con la squadra ${pz} il ${raData(best.k)}`:''}.`:`${casa?"Eppure la partenza era stata di tutt'altro livello":'E dire che la stagione era cominciata bene'}: ${par}${salto?` e ${best.p===1?'primo posto':raOrd(best.p)+' posto'} il ${raData(best.k)}`:''}.`.replace('primo posto posto','primo posto'));
    }
  }
  // 4. in casa o fuori: la serie aperta più forte, con l'allenatore e con l'ultima volta che è successo
  const h=q.filter(g=>g.c===casa),T=raSom(h),sc=raSerie(q,st,m.comp,casa),x=sc[0],luogo=casa?'in casa':'in trasferta',gare=casa?'partite interne':'trasferte',uf=(S.uff[d.id]||[]).filter(g=>g.c===casa),U=raSom(uf),coppe=uf.length>h.length,Uf=coppe?uf:h,UT=coppe?U:T,cop=coppe?' ufficiali, coppe comprese':'';
  let usata=false;
  if(h.length>=3){
    const male=/^(pe|sg|nv)$/.test(x?.k),n=x&&raN(x.n),tot=UT.v===Uf.length?`ha vinto tutte le ${raN(Uf.length)} ${gare}${cop||' di campionato'}`:UT.p===Uf.length?`ha perso tutte le ${raN(Uf.length)} ${gare}${cop||' di campionato'}`:'';
    if(x&&x.peso>=1.5){
      usata=true;
      const fatto=tot&&(x.k==='vi'||x.k==='pe')?tot:{pe:`ha perso le ultime ${n} ${gare} di campionato`,sg:`non segna ${luogo} da ${n} partite di campionato`,nv:x.tutta?`${luogo} non ha ancora vinto in campionato, dopo ${n} partite`:`non vince ${luogo} da ${n} partite di campionato`,vi:`ha vinto le ultime ${n} ${gare} di campionato`,im:`non subisce gol ${luogo} da ${n} partite di campionato`,np:x.tutta?`${luogo} non ha ancora perso in campionato, dopo ${n} partite`:`non perde ${luogo} da ${n} partite di campionato`}[x.k];
      const testa=mister?(male?`A preoccupare ${mister} è soprattutto ${{sg:'l\'attacco',pe:casa?'il rendimento interno':'il rendimento esterno',nv:casa?'il rendimento interno':'il rendimento esterno'}[x.k]}`:`La certezza di ${mister} ${{im:'è la difesa',vi:casa?'è il proprio campo':'è il rendimento esterno',np:casa?'è il proprio campo':'è il rendimento esterno'}[x.k]}`):(male?{sg:'Il problema è soprattutto il gol',pe:casa?'Il problema è soprattutto il proprio campo':'Il problema sono soprattutto le trasferte',nv:casa?'Il problema è soprattutto il proprio campo':'Il problema sono soprattutto le trasferte'}[x.k]:{im:'La certezza è la difesa',vi:casa?'La certezza è il proprio campo':'Il punto di forza sono le trasferte',np:casa?'La certezza è il proprio campo':'Il punto di forza sono le trasferte'}[x.k]);
      const vo=raVolta(x,m.comp),pross={pe:`un'altra sconfitta sarebbe la ${raOrdF(x.n+1)} di fila`,sg:`un'altra gara a secco sarebbe la ${raOrdF(x.n+1)} consecutiva`,nv:`un altro passo falso allungherebbe la serie a ${raN(x.n+1)}`,vi:`un altro successo sarebbe ${/^(ott|und)/.test(raOrd(x.n+1))?"l'":'il '}${raOrd(x.n+1)} di fila`,im:`un'altra porta inviolata sarebbe la ${raOrdF(x.n+1)} consecutiva`,np:`un altro risultato utile porterebbe la serie a ${raN(x.n+1)}`}[x.k].replace(/la (ott|und)/,"l'$1");
      o.push(`${testa}: la squadra ${fatto}${vo?`. ${raGrande(pross)}, ${vo}`:''}.`);
    }else{
      const c=raVNP(UT.v,UT.n,UT.p),sg=UT.pt/Uf.length,a=UT.p/Uf.length>=.6?`${casa?'Il proprio campo non aiuta':'Fuori casa fa molta fatica'}: ${raN(UT.p)} ${UT.p===1?'sconfitta':'sconfitte'} in ${raN(Uf.length)} ${gare}${cop||' di campionato'}${raSigla(UT,'P')}`:UT.v/Uf.length>=.6?`${casa?'Il proprio campo è una garanzia':'In trasferta si trova a suo agio'}: ${raN(UT.v)} vittorie in ${raN(Uf.length)} ${gare}${cop||' di campionato'}${raSigla(UT,'V')}`:`${raGrande(luogo)} ${mister?`la squadra di ${mister} `:''}${casa?'ha alternato':'ha messo insieme'} ${c}${coppe?', coppe comprese':''}`;
      if(!mister||!/^(Il proprio|Fuori|In tras.*agio)/.test(a))o.push(a+'.');else o.push(`${a}. È il dato su cui ${sg<1.35?'deve lavorare':'può contare'} ${mister}.`);
    }
  }
  // 5. la prossima partita: che cosa succede se la serie generale continua
  const g=raSerie(q,st,m.comp,null).find(y=>/^(pe|vi|np|nv)$/.test(y.k)&&!(usata&&x.k===y.k&&x.n===y.n)&&!(fila&&/^(pe|vi)$/.test(y.k)&&!raVolta(y,m.comp)));
  if(g){
    const vo=raVolta(g,m.comp),n1=g.n+1,doppia=usata&&x.k===g.k&&raVolta(x,m.comp);
    if(vo&&doppia){if(g.anni>=3)o.push(`Contando anche le gare ${casa?'in trasferta':'in casa'} la serie è ancora più lunga: ${raN(g.n)} partite, e arrivare a ${raN(n1)} sarebbe la prima volta ${raLega(m.comp)} ${g.u.mai?'almeno dal '+g.u.mai:raMese(g.u.t)}.`)}else if(vo)o.push({pe:`Con un altro ko le sconfitte di fila in campionato diventerebbero ${raN(n1)}, ${vo}.`,vi:`Con un altro successo le vittorie di fila in campionato diventerebbero ${raN(n1)}, ${vo}.`,nv:`Senza i tre punti le partite di campionato senza vittorie diventerebbero ${raN(n1)}, ${vo}.`,np:`Evitando la sconfitta porterebbe a ${raN(n1)} le partite di campionato senza ko, ${vo}.`}[g.k]);
  }
  // 6. classifica: quanto è lontano il pericolo o l'obiettivo
  const giu=S.righe.filter(r=>r.zone?.[0]==='Retrocessione').sort((a,b)=>a.pos-b.pos)[0],van=giu&&d.r.pos<giu.pos?d.r.pt-giu.pt:null,pt=Number(d.r.pt)+3,pos=1+S.righe.filter(r=>r!==d.r&&Number(r.pt)>=pt).length,capo=S.capi?.[d.id];
  const su=pos===1&&d.r.pos>1?'con una vittoria andrebbe in testa':pos<d.r.pos&&d.r.pos-pos>=2?`con una vittoria salirebbe almeno ${raAl(pos)} posto`:'',primo=S.righe.find(r=>r.pos===1);
  if(casa)S.van=van;if(van&&van<=7&&!casa&&S.van===van)o.push(`Il margine sulla zona retrocessione è lo stesso dei padroni di casa, ${raPt(van)}.`);
  else if(van!=null&&van<=7)o.push(van?`I ${van===1?'margini sono minimi, un punto':raN(van)+' punti di vantaggio'} sulla zona retrocessione ${van>=4?(bene===false?(casa?'evitano per ora l\'allarme':'danno ancora un po\' di tranquillità'):'lasciano un po\' di respiro'):'non permettono distrazioni'}${su?`, e ${su}`:''}.`.replace('I margini sono minimi, un punto sulla zona retrocessione non permettono distrazioni','Ha un solo punto di vantaggio sulla zona retrocessione'):`Ha gli stessi punti della zona retrocessione${su?`, ma ${su}`:''}.`);
  else if(d.r.zone?.[0]==='Retrocessione'){const sal=S.righe.filter(r=>r.pos<giu.pos).sort((a,b)=>b.pos-a.pos)[0],dist=sal?sal.pt-d.r.pt:0;o.push(dist>0?`La salvezza dista ${raPt(dist)}${su?`, e ${su}`:''}.`:`È in zona retrocessione solo per gli altri criteri: i punti sono gli stessi di chi oggi si salva.`)}
  else if(d.r.pos===1){const due=S.righe.find(r=>r.pos===2),v=d.r.pt-due?.pt;if(v>=0)o.push(v?`In classifica ha ${raPt(v)} di vantaggio sulla seconda.`:'In testa è a pari punti con la seconda.')}
  else if(primo&&primo.pt-d.r.pt<=6)o.push(primo.pt-d.r.pt?`La vetta è a ${raPt(primo.pt-d.r.pt)}${pos===1?', e con una vittoria la raggiungerebbe o la supererebbe':''}.`:'I punti sono gli stessi della prima.');
  else if(anZona[d.r.zone?.[0]])o.push(`Oggi è ${anZona[d.r.zone[0]]}${su?` e ${su}`:''}.`);else if(su)o.push(raGrande(su)+'.');
  const tanti=Number(d.r.f)&&capo?.g/d.r.f>=.33&&capo.g>=4;if(capo&&(tanti||capo.g>=6))o.push(tanti?(casa?`In attacco si affida ${/^[aáàâäå]/i.test(capo.n)?'ad':'a'} <b>${esc(capo.n)}</b>, che ha segnato ${raN(capo.g,1)} ${raDei(d.r.f)} gol della squadra.`:`Davanti l'uomo chiave è <b>${esc(capo.n)}</b>: ${raN(capo.g)} ${raDei(d.r.f)} gol della squadra sono suoi.`):casa?`Il più pericoloso è <b>${esc(capo.n)}</b>, già a quota ${capo.g} gol.`:`Il miglior marcatore è <b>${esc(capo.n)}</b>, con ${capo.g} gol.`);
  return`<h5>${crest(d.t)}<span>${N.n}</span></h5><p>${o.join(' ')}</p>`;
}
const raData=k=>new Date(k+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}).replace(/^1 /,'1° ');
// Frase d'apertura: il momento dell'anno, quello che le due squadre hanno in comune o il contrasto tra loro, e la posta in palio
function raInizio(m,H,A,S){
  const h=raNome(H.t),a=raNome(A.t),B=n=>n.il.replace(n.n,`<b>${n.n}</b>`),x=raDi(S.l,H.id),y=raDi(S.l,A.id),due=`${raGrande(B(h))} e ${B(a)}`,sh=raSom(x),sa=raSom(y),lega=raLega(m.comp),ser=f=>[anSerie(x,g=>f(g.r)),anSerie(y,g=>f(g.r))],[v1,v2]=ser(r=>r!=='V'),[p1,p2]=ser(r=>r!=='P'),[w1,w2]=ser(r=>r==='V'),[k1,k2]=ser(r=>r==='P');
  const[o1,o2]=[H,A].map(d=>anSerie(S.uff[d.id]||[],g=>g.r!=='V')),nuovo=new Date(x[0].d).getFullYear()<m.date.getFullYear()&&new Date(y[0].d).getFullYear()<m.date.getFullYear(),anno=m.date.getFullYear(),apre=nuovo?`aprono il ${anno}`:'si affrontano';
  const ug=sh.v===sa.v&&sh.n===sa.n&&sh.p===sa.p?`con lo stesso identico cammino ${lega}${raSigla(sh)}`:H.r.pt===A.r.pt?`con gli stessi punti in classifica, ${H.r.pt}`:'';
  const com=v1>=3&&v2>=3?(o1===o2&&o1>=3?`lo stesso problema: non vincono da ${raN(o1)} partite ufficiali`:v1===v2?`lo stesso problema: non vincono da ${raN(v1)} partite di campionato`:`lo stesso problema: la vittoria in campionato manca da ${raN(v1)} partite ai padroni di casa e da ${raN(v2)} agli ospiti`):w1>=2&&w2>=2?(w1===w2?`lo stesso slancio: ${raN(w1)} vittorie di fila in campionato per parte`:`lo stesso slancio: ${raN(w1)} vittorie di fila per i padroni di casa, ${raN(w2)} per gli ospiti`):p1>=4&&p2>=4?`una cosa in comune: in campionato non perdono da almeno ${raN(Math.min(p1,p2))} partite`:'';
  if(ug||com)return`${due} ${apre} ${ug&&com?`${ug} e ${com}`:ug||'con '+com}.`;
  const buona=(w,p)=>w>=3?`ha vinto le ultime ${raN(w)} partite di campionato`:p>=5?`non perde da ${raN(p)} partite di campionato`:'',mala=(k,v)=>k>=2?`arriva da ${raN(k)} sconfitte di fila in campionato`:v>=3?`non vince da ${raN(v)} partite di campionato`:'';
  const b1=buona(w1,p1),b2=buona(w2,p2),c1=mala(k1,v1),c2=mala(k2,v2),q=nuovo?`Il ${anno} si apre con una sfida`:'È una sfida';
  if(b1&&c2||c1&&b2)return`${q} tra due squadre in momenti opposti: ${B(h)} ${b1||c1}, ${B(a)} ${c2&&b1?c2:b2}.`;
  const rischio=S.righe.filter(r=>r.zone?.[0]==='Retrocessione').sort((a,b)=>a.pos-b.pos)[0],alto=Math.max(H.r.pos,A.r.pos)<=6?`È una partita d'alta classifica: ${B(h)} è ${raPos(H,h,S)}, ${B(a)} ${raPos(A,a,S)}`:[H,A].every(d=>rischio&&d.r.pt-rischio.pt<=4)?`In palio ci sono punti pesanti per la salvezza: ${B(h)} è ${raPos(H,h,S)}, ${B(a)} ${raPos(A,a,S)}`:'',un=b1||c1,du=b2||c2;
  if(alto)return`${alto}${un?`, e i padroni di casa ${un.replace(/^non perde/,'non perdono').replace(/^non vince/,'non vincono').replace(/^ha/,'hanno').replace(/^arriva/,'arrivano')}`:du?`, e gli ospiti ${du.replace(/^non perde/,'non perdono').replace(/^non vince/,'non vincono').replace(/^ha/,'hanno').replace(/^arriva/,'arrivano')}`:''}.`;
  if(un||du){const[X,Y,t,n]=un?[h,a,un,'ospita']:[a,h,du,'fa visita'];return`${raGrande(B(X))}, che ${t}, ${n==='ospita'?`ospita ${B(Y)}`:`fa visita ${Y.a.replace(Y.n,`<b>${Y.n}</b>`)}`}${nuovo?` nella prima partita del ${anno}`:''}.`}
  const dp=Math.abs(H.r.pt-A.r.pt),su=Number(H.r.pt)>Number(A.r.pt)?[h,a]:[a,h];if(dp>=12)return`${raGrande(B(h))}, ${raPos(H,h,S)}, ospita ${B(a)}, ${raPos(A,a,S)}${nuovo?`, nella prima partita del ${anno}`:''}: tra le due ci sono ${raPt(dp)}.`;return`${due} ${apre} separati da ${raPt(dp)} in classifica: ${B(su[0])} è davanti, ${B(su[1])} ${dp<=3?'può agganciare o superare':'prova ad accorciare'}.`;
}
const raPos=(d,n,S)=>d.r.pos===S.ids.length?'ultim'+(n.f?'a':'o'):raOrd(d.r.pos).replace(/o$/,n.f?'a':'o');
// Scontri diretti: quelli di ESPN più l'archivio dal 2004, senza amichevoli
function raScontri(H,A,l,storia){
  const t=new Map(),gg=d=>Math.round(+d/864e5);
  for(const g of storia.filter(g=>g.v===A.id))t.set(gg(g.d),{d:g.d,c:g.c,r:g.r,h:g.c?g.f:g.s,a:g.c?g.s:g.f});
  for(const g of l)if(g.slug!=='club.friendly'){const c=g.home.id===H.id,k=gg(g.date);if(![k-1,k,k+1].some(z=>t.has(z)))t.set(k,{d:+g.date,c,r:result(g,H.id),h:g.home.score,a:g.away.score})}
  const x=[...t.values()].sort((a,b)=>b.d-a.d);if(!x.length)return'';
  const h=raNome(H.t),a=raNome(A.t),u=x[0],o=[],conta=(l,k)=>l.filter(g=>g.r===k).length;
  // da quante sfide una delle due non perde, o ha perso una volta sola
  const lungo=k=>{let n=0,c=0;for(const g of x){if(g.r===k&&++c>1)break;n++}return{n,c:Math.min(c,1)}},tH=lungo('P'),tA=lungo('V'),M=tH.n>=tA.n?{t:tH,si:h,no:a,v:'V',p:'P'}:{t:tA,si:a,no:h,v:'P',p:'V'},zero=anSerie(x,g=>g.r!==M.p);
  let casa=true;
  if(M.t.n>=6&&conta(x.slice(0,M.t.n),M.v)>1){const sola=!M.t.c||zero>=6&&zero>=M.t.n-2,n=sola?zero:M.t.n,y=x.slice(0,n),s={v:conta(y,M.v),n:conta(y,'N'),p:0};o.push(`I precedenti sorridono ${M.si.a}, che ${sola?`non perde contro ${M.no.il} da ${raN(n)} sfide ufficiali`:`ha perso una sola delle ultime ${raN(n)} sfide ufficiali contro ${M.no.il}`}${raSigla(s)}`)}
  else if(x.length>=4){const n=Math.min(10,x.length),y=x.slice(0,n),v=conta(y,'V'),p=conta(y,'P'),e=n-v-p;o.push(v===p?`I precedenti sono in perfetto equilibrio: nelle ultime ${raN(n)} sfide ufficiali ${v?`${v===1?'una vittoria':raN(v)+' vittorie'} per parte`:'solo pareggi'}${v&&e?` e ${e===1?'un pareggio':raN(e)+' pareggi'}`:''}`:`Nelle ultime ${raN(n)} sfide ufficiali ${(v>p?h:a).il} è avanti per ${raN(Math.max(v,p))} ${Math.max(v,p)===1?'vittoria':'vittorie'} a ${raN(Math.min(v,p))}${e?`, con ${e===1?'un pareggio':raN(e)+' pareggi'}`:''}`)}
  else o.push(`Le due squadre si sono trovate poche volte: dal 2004 ${x.length===1?'una sola sfida ufficiale':raN(x.length)+' sfide ufficiali'}`);
  const q=x.filter(g=>g.c),s=q.length?anSerie(q,g=>g.r===q[0].r):0;
  if(s>=2&&s<x.length){const r=q[0].r,c=r==='N'?`le ultime ${raN(s)} in casa ${h.di} sono finite in parità`:r==='V'?`in casa ${h.il} ha vinto le ultime ${raN(s)}`:`${a.il} ha vinto le ultime ${raN(s)} sul campo ${h.di}`;o[0]+=(r==='N'||M.t.n<6||(r==='V')===(M.si===h)?', e ':', ma ')+c}
  o[0]+='.';
  const di=new Date(u.d).toLocaleDateString('it-IT',{month:'long',year:'numeric'});
  o.push(`L'ultimo incrocio è ${/^[ao]/.test(di)?"dell'":'del '}${di}: ${u.c?h.n:a.n} - ${u.c?a.n:h.n} <span class="nb">${u.h}-${u.a}</span>.`);
  return`<h5 class="parte"><span>Scontri diretti</span></h5><p>${o.join(' ')}</p>`;
}
// Probabilità: dalle quote che ESPN pubblica, tolto il margine di chi le fa. Nessun nome né collegamento a siti di scommesse.
function readProb(j){const p=(j.pickcenter||[]).find(x=>x.homeTeamOdds?.moneyLine&&x.awayTeamOdds?.moneyLine&&x.drawOdds?.moneyLine);if(!p)return null;const q=[p.homeTeamOdds.moneyLine,p.drawOdds.moneyLine,p.awayTeamOdds.moneyLine].map(x=>x>0?100/(x+100):-x/(100-x)),t=q.reduce((a,b)=>a+b);if(!(t>.95&&t<1.4))return null;const r=q.map(x=>Math.round(x/t*100));r[1]=100-r[0]-r[2];return r}
const raProb=(m,p)=>p?`<h5 class="parte"><span>Probabilità</span></h5><div class="prob" role="img" aria-label="${esc(`${m.home.name} ${p[0]}%, pareggio ${p[1]}%, ${m.away.name} ${p[2]}%`)}"><div class="num"><span>${crest(m.home)}<b>${p[0]}%</b></span><span><small>Pareggio</small><b>${p[1]}%</b></span><span><b>${p[2]}%</b>${crest(m.away)}</span></div><div class="barre"><i style="flex:${p[0]}"></i><i style="flex:${p[1]}"></i><i style="flex:${p[2]}"></i></div></div><p class="fonte">Stima ricavata dalle quote, non è una previsione sicura</p>`:'';
function raTutto(m,H,A,righe,l){ // '' se mancano i dati: allora vale il testo semplice. null: ancora in arrivo
  if(!H.r||!A.r||Number(H.r.g)<5||Number(A.r.g)<5||new Set(righe.map(r=>r.pos)).size!==righe.length)return'';
  const k='ra|'+m.comp+'|'+key(m.date),sk='sf|'+m.id;
  const ks=[m.home.id,m.away.id].map(id=>{raTenta('st|'+id,36e6,()=>raStoria(id));return'st|'+id});raAlle();
  fact(k,6e5,()=>raStagione(m.comp,m.date));
  if(facts.get(ks[0])?.val==null)return null;
  const arch=raVal(ks[0])?.length;if(!arch)fact(sk,36e5,()=>sfide(m.home.id,m.away.id,m.date)); // con l'archivio i precedenti ci sono già: dodici richieste in meno
  const f=facts.get(k),s=arch?{val:{l:(facts.get(pastKey(m,'home'))?.val||[]).filter(g=>[g.home.id,g.away.id].includes(m.away.id)&&g.date<m.date)}}:facts.get(sk);if(!f?.val&&!f?.err||!s?.val&&!s?.err||[...ks,'alle'].some(k=>facts.get(k)?.val==null))return null;
  const L=f.val||[],ids=righe.map(r=>r.id),conta=r=>raDi(L,r.id).length===Number(r.g);if(!conta(H.r)||!conta(A.r)){if(L.length&&!raPulito.has(m.comp)){raPulito.add(m.comp);raScorda(m.comp);facts.delete(k);return null}return''} // i mesi salvati potrebbero essere superati: si rileggono una volta
  const S={l:L,ids,righe,tutte:righe.every(conta),posti:raPosti(L,ids),capi:l.capi,alle:raVal('alle')||{},storia:{},uff:{}},inizio=Date.UTC(m.date.getFullYear()-(m.date.getMonth()<6),6,1);
  for(const w of['home','away']){const id=m[w].id;S.storia[id]=raVal('st|'+id)||[];S.uff[id]=(facts.get(pastKey(m,w))?.val||[]).filter(g=>g.date>inizio&&g.date<m.date&&g.slug!=='club.friendly').map(g=>{const c=g.home.id===id,r=result(g,id);return{c,r,f:c?g.home.score:g.away.score,s:c?g.away.score:g.home.score}})}
  const ur=[H,A].map(d=>raDi(L,d.id)[0]?.r),pari=ur[0]===ur[1],pr=(s.val?.l||[]).filter(g=>g.id!==m.id).sort((a,b)=>b.date-a.date);
  return{inizio:raInizio(m,H,A,S),forma:raSquadra(m,H,true,S,{})+raSquadra(m,A,false,S,{pari}),scontri:raScontri(H,A,pr,S.storia[H.id])};
}
