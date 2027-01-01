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
const raMesi=new Map(); // campionato|mese già finito -> partite
async function raStagione(slug,quando){
  const y=quando.getFullYear(),q=quando.getMonth()+1,mm=(a,da,al)=>Array.from({length:al-da+1},(_,i)=>String(a)+String(da+i).padStart(2,'0')),mesi=q>=7?mm(y,7,q):[...mm(y-1,7,12),...mm(y,1,q)],ora=key(new Date()).replaceAll('-','').slice(0,6);
  const uno=async k=>{
    const c=slug+'|'+k;if(raMesi.has(c))return raMesi.get(c);if(k>ora)return[];
    const l=(await ask(`${API}${slug}/scoreboard?dates=${k}&limit=400`)).events.filter(e=>e.status?.type?.completed&&e.status.type.state==='post').map(e=>{const s=w=>e.competitions[0].competitors.find(x=>x.homeAway===w),h=s('home'),a=s('away');return{id:e.id,d:+new Date(e.date),y:e.season?.year,h:h.team.id,a:a.team.id,hn:h.team.shortDisplayName,an:a.team.shortDisplayName,g:+h.score,s:+a.score}});
    if(k<ora)raMesi.set(c,l);return l;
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
function raSquadra(m,d,casa,S){
  const N=raNome(d.t),q=raDi(S.l,d.id),o=[],u=q[0],lega=raLega(m.comp),f=N.f?'a':'o',posto=raOrd(d.r.pos).replace(/o$/,f),V=raNome(u.vs);
  // 1. classifica e ultima partita di campionato
  const ris=`<span class="nb">${Math.max(u.f,u.s)}-${Math.min(u.f,u.s)}</span>`,dove=u.c?`in casa contro ${V.il}`:`in trasferta contro ${V.il}`,giorno=new Date(u.d).toLocaleDateString('it-IT',{day:'numeric',month:'long'});
  const esito=`${u.r==='V'?`ha vinto ${ris} ${dove}`:u.r==='N'?`ha pareggiato ${ris} ${dove}`:`ha perso ${ris} ${dove}`}`,il=`il ${giorno.replace(/^1 /,'1° ')}`.replace(/^il (8|11) /,"l'$1 "),vinte=anSerie(q,g=>g.r==='V');
  // le due squadre hanno frasi costruite in modo diverso, per non sembrare un modulo riempito
  o.push(casa?`${raGrande(N.il)}, ${posto} in classifica con ${d.r.pt} punti, ${esito} nell'ultima di campionato, ${il}.`:`${raGrande(N.il)} è ${posto} con ${d.r.pt} punti e ${il} ${esito}.`);
  // 2. il tratto recente più marcato (da 5 a 10 partite) e il confronto con tutte le altre
  let w=null;for(let n=5;n<=Math.min(10,q.length-2);n++){const s=raSom(q.slice(0,n)),z=Math.abs(s.pt/n-1.35)*Math.sqrt(n);if(!w||z>w.z)w={n,s,z}}
  let pero=false;
  if(w&&w.z>1.3){
    const{n,s}=w,bene=s.pt/n>1.35,altre=S.ids.map(id=>raDi(S.l,id).slice(0,n)).filter(x=>x.length===n).map(raSom),solo=(k,su)=>S.tutte&&altre.filter(x=>su?x[k]>=s[k]:x[k]<=s[k]).length===1,pr=[];
    if(bene){if(solo('pt',1))pr.push('nessuno ha fatto più punti');if(solo('f',1))pr.push(`${pr.length?'né ':'nessuno ha '}segnato di più (${s.f} gol)`);if(solo('s',0))pr.push(`${pr.length?'e nessuno ha ':'nessuno ha '}subito meno gol (${s.s})`)}
    else{if(solo('pt',0))pr.push('nessuno ha fatto meno punti');if(solo('f',0))pr.push(`${pr.length?'né ':'nessuno ha '}segnato di meno (${s.f} gol)`);if(solo('s',1))pr.push(`${pr.length?'e nessuno ha ':'nessuno ha '}subito più gol (${s.s})`)}
    const pu=s.pt===1?'un punto':s.pt?raN(s.pt)+' punti':'zero punti',come=s.v===n?`Ha vinto tutte le ultime ${raN(vinte)} partite di campionato.`:s.p===n?`Ha perso tutte le ultime ${raN(anSerie(q,g=>g.r==='P'))} partite di campionato.`:casa?`Nelle ultime ${raN(n)} giornate ha raccolto ${pu}: ${raVNP(s.v,s.n,s.p)}.`:`${bene?'Il momento è buono':'Il momento è difficile'}: ${pu} nelle ultime ${raN(n)} giornate, con ${raVNP(s.v,s.n,s.p)}.`;
    o.push(`${come}${pr.length?` ${n===vinte||s.v===n?`Nelle ultime ${raN(n)} giornate`:'Nello stesso periodo'} ${pr.slice(0,2).join(' ')} ${lega}.`:''}`);
    // 3. com'era prima: solo se è cambiato davvero
    const k=q.length-n,a=raSom(q.slice(n)),dopo=s.pt/n,prima=a.pt/k;
    if(k>=4&&Math.abs(prima-dopo)>=.8){
      pero=true;const st=S.posti.filter(x=>x.g>=4),best=st.reduce((b,x)=>{const p=x.pos.get(d.id);return!b||(bene?p>b.p:p<b.p)?{p,k:x.k}:b},null),salto=best&&(bene?best.p-d.r.pos:d.r.pos-best.p)>=5;
      o.push(bene?`Un altro passo rispetto all'inizio, quando nelle prime ${raN(k)} partite aveva fatto ${a.pt===1?'un punto':raN(a.pt)+' punti'}${salto?` ed era ${best.p===S.ids.length?'ultim'+f:raOrd(best.p).replace(/o$/,f)} il ${raData(best.k)}`:''}.`:`Un brusco calo per una squadra che nelle prime ${raN(k)} partite aveva fatto ${raN(a.pt)} punti${salto?` e il ${raData(best.k)} era ${best.p===1?'in testa':raOrd(best.p).replace(/o$/,f)}`:''}.`);
    }
  }
  // 4. in casa o fuori
  const h=q.filter(g=>g.c===casa),L=casa?'in casa':'in trasferta',T=raSom(h),sg=anSerie(h,g=>!g.f),im=anSerie(h,g=>!g.s),vi=anSerie(h,g=>g.r==='V'),nv=anSerie(h,g=>g.r!=='V'),np=anSerie(h,g=>g.r!=='P'),pe=anSerie(h,g=>g.r==='P');
  if(h.length>=4){
    const c=raVNP(T.v,T.n,T.p),x=T.v===h.length?`${raGrande(L)} ha sempre vinto: ${raN(h.length)} partite su ${raN(h.length)}`:!T.p?`${raGrande(L)} non ha ancora perso: ${c} in ${raN(h.length)} partite`:!T.v?`${raGrande(L)} non ha ancora vinto: ${c} in ${raN(h.length)} partite`:casa?`In casa il bilancio in campionato è di ${c}`:`Lontano da casa ha messo insieme ${c}`;
    const y=T.v===h.length||T.p===h.length?'':sg>=2?`non segna da ${raN(sg)} partite`:im>=2?`non subisce gol da ${raN(im)} partite`:vi>=3?`ha vinto le ultime ${raN(vi)}`:pe>=2?`ha perso le ultime ${raN(pe)}`:T.p&&nv>=3?`non vince da ${raN(nv)}`:T.p&&np>=4?`è imbattut${f} da ${raN(np)}`:'';
    let z='';if(sg>=2){let mx=0,c=0;for(const g of[...h].reverse()){c=g.f?0:c+1;mx=Math.max(mx,c)}if(mx===sg)z=`, la sua serie più lunga in questo campionato`}
    o.push(`${x}${y?`, ${y[0]==='è'?'ed':'e'} ${y}${z}`:''}.`);
  }
  // 5. obiettivi: retrocessione vicina o posti in più con una vittoria
  const giu=S.righe.filter(r=>r.zone?.[0]==='Retrocessione').sort((a,b)=>a.pos-b.pos)[0],van=giu&&d.r.pos<giu.pos?d.r.pt-giu.pt:null,pt=Number(d.r.pt)+3,pos=1+S.righe.filter(r=>r!==d.r&&Number(r.pt)>=pt).length,capo=S.capi?.[d.id];
  const su=pos<d.r.pos&&d.r.pos-pos>=2?`con una vittoria salirebbe almeno ${raAl(pos)} posto`:pos===1&&d.r.pos>1?'con una vittoria andrebbe in testa':'';
  if(van!=null&&van<=6)o.push(van?`La zona retrocessione è a ${van===1?'un punto':raN(van)+' punti'}${su?`, ma ${su}`:''}.`:`Ha gli stessi punti della zona retrocessione${su?`, ma ${su}`:''}.`);
  else if(anZona[d.r.zone?.[0]])o.push(`Oggi è ${anZona[d.r.zone[0]]}${su?` e ${su}`:''}.`);else if(su)o.push(raGrande(su)+'.');
  const tanti=Number(d.r.f)&&capo?.g/d.r.f>=.33&&capo.g>=4;if(capo&&capo.g>=3)o.push(casa?`Il miglior marcatore è <b>${esc(capo.n)}</b>, ${capo.g} gol${tanti?` ${raDei(d.r.f)} della squadra`:''}.`:`In attacco il riferimento è <b>${esc(capo.n)}</b>, ${tanti?`autore di ${capo.g} ${raDei(d.r.f)} gol della squadra`:`con ${capo.g} gol`}.`);
  return`<h5>${crest(d.t)}<span>${N.n}</span></h5><p>${o.join(' ')}</p>`;
}
const raData=k=>new Date(k+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'}).replace(/^1 /,'1° ');
// Frase d'apertura: prima quello che le due squadre hanno in comune, poi le serie di ognuna
function raInizio(m,H,A,S){
  const h=raNome(H.t),a=raNome(A.t),B=n=>n.il.replace(n.n,`<b>${n.n}</b>`),x=raDi(S.l,H.id),y=raDi(S.l,A.id),due=`${raGrande(B(h))} e ${B(a)}`,sh=raSom(x),sa=raSom(y),ser=(f)=>[anSerie(H.es,f),anSerie(A.es,f)],[v1,v2]=ser(r=>r!=='V'),[p1,p2]=ser(r=>r!=='P'),[w1,w2]=ser(r=>r==='V');
  const ug=sh.v===sa.v&&sh.n===sa.n&&sh.p===sa.p?`hanno lo stesso bilancio in campionato, ${raVNP(sh.v,sh.n,sh.p)}`:H.r.pt===A.r.pt?`hanno gli stessi punti, ${H.r.pt}`:'';
  const com=v1>=3&&v2>=3?(v1===v2?`non vincono da ${raN(v1)} partite`:`cercano una vittoria che manca da ${raN(v1)} e ${raN(v2)} partite`):w1>=2&&w2>=2?`arrivano tutte e due da almeno ${raN(Math.min(w1,w2))} vittorie di fila`:p1>=4&&p2>=4?`non hanno perso nessuna delle ultime ${raN(Math.min(p1,p2))} partite`:'';
  if(ug||com)return`${due} ${ug&&com?`${ug}, e ${com}`:ug||com}.`;
  const g=anGancio(H,true),k=anGancio(A,false);return`${raGrande(B(h))} ${g}, ${g===k?`e anche ${B(a)}`:`${B(a)} ${k}`}.`;
}
function raScontri(H,A,l){
  if(!l.length)return'';
  const h=raNome(H.t),a=raNome(A.t),n=Math.min(10,l.length),x=l.slice(0,n),c=k=>x.filter(g=>result(g,H.id)===k).length,v=c('V'),p=c('P'),u=x[0],o=[],no=t=>t.id===H.id?h.n:a.n;
  const ul=n===1?"nell'unica sfida trovata":`nelle ultime ${raN(n)} sfide`;
  if(n>=4&&Math.min(v,p)<=1&&v!==p){const M=v>p?h:a,P=v>p?a:h,per=Math.min(v,p);o.push(`${raGrande(M.il)} ${per?'ha perso una sola':'non ha perso nessuna'} delle ultime ${raN(n)} sfide con ${P.il} (${raVNP(Math.max(v,p),n-v-p,0)}).`)}
  else if(n>1)o.push(`${raGrande(ul)} ${v?(v===1?'una vittoria':raN(v)+' vittorie')+' '+h.di:'nessuna vittoria '+h.di}, ${p?(p===1?'una':raN(p))+' '+a.di:'nessuna '+a.di} e ${n-v-p?(n-v-p===1?'un pareggio':raN(n-v-p)+' pareggi'):'nessun pareggio'}.`);
  const q=x.filter(g=>g.home.id===H.id);if(q.length>=2){const s=anSerie(q,g=>result(g,H.id)===result(q[0],H.id)),r=result(q[0],H.id);if(s>=2)o.push(`In casa ${h.di} le ultime ${raN(s)} ${r==='N'?'sono finite in parità':r==='V'?`le ha vinte ${h.il}`:`le ha vinte ${a.il}`}.`)}
  const gol=x.reduce((t,g)=>t+g.home.score+g.away.score,0)/n;if(n>=5&&(gol>=3.2||gol<=1.9))o.push(`Di solito ${gol>2.5?'si segna molto':'si segna poco'}: ${gol.toFixed(1).replace('.',',')} gol a partita.`);
  o.push(`L'ultima volta, il ${u.date.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1° ')}, è finita ${esc(no(u.home))} - ${esc(no(u.away))} <span class="nb">${u.home.score}-${u.away.score}</span>.`.replace(/il (8|11) /,"l'$1 "));
  return`<h5 class="parte"><span>Scontri diretti</span></h5><p>${o.join(' ')}</p>`;
}
// Probabilità: dalle quote che ESPN pubblica, tolto il margine di chi le fa. Nessun nome né collegamento a siti di scommesse.
function readProb(j){const p=(j.pickcenter||[]).find(x=>x.homeTeamOdds?.moneyLine&&x.awayTeamOdds?.moneyLine&&x.drawOdds?.moneyLine);if(!p)return null;const q=[p.homeTeamOdds.moneyLine,p.drawOdds.moneyLine,p.awayTeamOdds.moneyLine].map(x=>x>0?100/(x+100):-x/(100-x)),t=q.reduce((a,b)=>a+b);if(!(t>.95&&t<1.4))return null;const r=q.map(x=>Math.round(x/t*100));r[1]=100-r[0]-r[2];return r}
const raProb=(m,p)=>p?`<h5 class="parte"><span>Probabilità</span></h5><div class="prob" role="img" aria-label="${esc(`${m.home.name} ${p[0]}%, pareggio ${p[1]}%, ${m.away.name} ${p[2]}%`)}"><div class="num"><span>${crest(m.home)}<b>${p[0]}%</b></span><span><small>Pareggio</small><b>${p[1]}%</b></span><span><b>${p[2]}%</b>${crest(m.away)}</span></div><div class="barre"><i style="flex:${p[0]}"></i><i style="flex:${p[1]}"></i><i style="flex:${p[2]}"></i></div></div><p class="fonte">Stima ricavata dalle quote, non è una previsione sicura</p>`:'';
function raTutto(m,H,A,righe,l){ // '' se mancano i dati: allora vale il testo semplice. null: ancora in arrivo
  if(!H.r||!A.r||Number(H.r.g)<5||Number(A.r.g)<5||new Set(righe.map(r=>r.pos)).size!==righe.length)return'';
  const k='ra|'+m.comp+'|'+key(m.date),sk='sf|'+m.id;
  fact(k,6e5,()=>raStagione(m.comp,m.date));fact(sk,36e5,()=>sfide(m.home.id,m.away.id,m.date));
  const f=facts.get(k),s=facts.get(sk);if(!f?.val&&!f?.err||!s?.val&&!s?.err)return null;
  const L=f.val||[],ids=righe.map(r=>r.id),conta=r=>raDi(L,r.id).length===Number(r.g);if(!conta(H.r)||!conta(A.r))return'';
  const S={l:L,ids,righe,tutte:righe.every(conta),posti:raPosti(L,ids),capi:l.capi},pr=(s.val?.l||[]).filter(g=>g.id!==m.id).sort((a,b)=>b.date-a.date);
  return{inizio:raInizio(m,H,A,S),forma:raSquadra(m,H,true,S)+raSquadra(m,A,false,S),scontri:raScontri(H,A,pr)};
}
