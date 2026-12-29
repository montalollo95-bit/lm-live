// ---- FlashScore (RapidAPI, con la chiave dell'utente): solo per le partite in schedina che ESPN non ha. La chiave resta in questo browser ----
const FLH='flashscore4.p.rapidapi.com',FLU=`https://${FLH}/api/flashscore/v2/matches/`,FLMAX=4000; // richieste al giorno per dispositivo (il piano ne ha 10.000)
let fl={key:'',err:'',fino:0};try{fl.key=localStorage.getItem('flash')||''}catch{}
// Chiave RapidAPI finita per sbaglio nella casella di GitHub: si sposta da sola al posto giusto.
const eRapid=k=>/^[0-9a-z]{8,12}msh[0-9a-z]+jsn[0-9a-z]+$/i.test(k);
if(eRapid(sy.key)){fl.key||=sy.key;sy.key='';sy.gist='';try{localStorage.setItem('flash',fl.key);localStorage.removeItem('chiave');localStorage.removeItem('gist')}catch{}}
const isFl=id=>String(id).startsWith('fs-');
const flConta=()=>{let n=0;const t=today();try{const [d,x]=(localStorage.getItem('flashN')||'').split('|');if(d===t)n=+x||0;localStorage.setItem('flashN',t+'|'+(n+1))}catch{}return n};
async function flGet(path){
  if(!fl.key||Date.now()<fl.fino)throw Error('flash fermo');
  if(flConta()>=FLMAX){fl.err='Raggiunto il limite di richieste di oggi: riprende domani.';fl.fino=Date.now()+600000;throw Error('limite')}
  let r;try{r=await fetch(FLU+path,{cache:'no-store',headers:{'x-rapidapi-key':fl.key,'x-rapidapi-host':FLH},signal:AbortSignal.timeout(path.startsWith('list')?40000:15000)})}catch(e){fl.err='FlashScore non risponde. Riprovo da solo tra poco.';fl.fino=Date.now()+10000;throw e}
  if(!r.ok){
    if(/^(h2h|standings|match\/)/.test(path)&&[400,404,422].includes(r.status))return[]; // manca solo quella scheda: il resto continua
    fl.err=r.status===401||r.status===403?'La chiave non è valida, oppure il piano FlashScore non è attivo.':r.status===429?'Richieste finite per oggi, o troppe insieme. Riprovo più tardi.':'FlashScore non risponde. Riprovo da solo tra poco.';
    fl.fino=Date.now()+(r.status===429||r.status<404?600000:60000);throw Error('FlashScore '+r.status);
  }
  const j=await r.json();fl.err='';return j;
}
const TERRA={}; // Paese dei campionati di FlashScore, in italiano
const PAESI={England:'Inghilterra',Scotland:'Scozia',Wales:'Galles','Northern Ireland':'Irlanda del Nord',World:'Mondo'};
try{const it=new Intl.DisplayNames('it',{type:'region',fallback:'none'}),en=new Intl.DisplayNames('en',{type:'region',fallback:'none'});for(let i=0;i<676;i++){const c=String.fromCharCode(65+(i/26|0),65+i%26),a=it.of(c),b=en.of(c);if(a&&b)PAESI[b]??=a}}catch{}
const flIt=n=>String(n).replace(/\bGroup ([A-Z]|\d{1,2})\b/g,'Girone $1'); // solo per i nomi mostrati: i codici restano come li scrive FlashScore
const flNome=m=>{if(m?.lega){NAMES[m.comp]??=flIt(m.lega);TERRA[m.comp]??=m.terra}return m};
// Stemmi: gli elenchi li danno a 30 punti (sfocati), il dettaglio di una partita a 100. L'app ricorda quello grande: inizio del nome del file piccolo -> file grande.
const flLogo=u=>/^https:\/\/static\.flashscore\.com\/[\w./-]+$/.test(u)?u:'',flSigla=u=>String(u).split('/').pop().split('-')[0];
let flGrandi={};try{flGrandi=JSON.parse(localStorage.getItem('flStemmi')||'{}')||{}}catch{}
const flGrande=u=>u&&u.startsWith('https://static.flashscore.com/')?flLogo(flGrandi[flSigla(u)])||u:u;
function flImpara(t){
  const g=flLogo(t?.image_path),p=flLogo(t?.small_image_path),k=flSigla(p);if(!g||!p||flSigla(g)===k||flGrandi[k]===g)return;
  flGrandi=Object.fromEntries([...Object.entries(flGrandi).filter(([x])=>x!==k),[k,g]].slice(-1500));try{localStorage.setItem('flStemmi',JSON.stringify(flGrandi))}catch{}
}
// Aprendo una partita con lo stemma ancora piccolo si chiede quello grande, una volta sola.
function flNitido(m){
  if(fl.key&&!m.old&&[m.home,m.away].some(t=>t.logo&&flGrande(t.logo)===t.logo))fact('st|'+m.id,864e5,async()=>{const x=await flGet('details?match_id='+m.id.slice(3));flImpara(x.home_team);flImpara(x.away_team);return 1});
}
// Dopo i rigori FlashScore aggiunge un gol a chi passa: si mostra il pareggio, con i rigori a parte.
const flPunti=(g,w,rig)=>rig&&Math.abs(g.home-g.away)===1?Math.min(g.home,g.away):Number(g[w])||0;
function flPartita(x,torneo,paese){
  flImpara(x.home_team);flImpara(x.away_team);
  const s=x.match_status||{},g=x.scores||{},st=String(s.stage||''),fine=s.is_finished||/^(finished|after|awarded)/i.test(st);
  const side=(t,w)=>({id:'',name:t?.name||'?',full:'',logo:flLogo(t?.small_image_path),abbr:t?.short_name||'',color:'',score:flPunti(g,w,s.is_finished_after_penalties),pens:g[w+'_penalties']??undefined,win:false,rossi:+t?.red_cards||0,events:[]});
  const code=s.is_postponed?'STATUS_POSTPONED':s.is_cancelled?'STATUS_CANCELED':/abandon/i.test(st)?'STATUS_ABANDONED':/interrupt|suspend/i.test(st)?'STATUS_SUSPENDED':s.is_finished_after_penalties?'STATUS_FINAL_PEN':s.is_finished_after_extra_time?'STATUS_FINAL_AET':fine?'STATUS_FULL_TIME':/half.?time/i.test(st)?'STATUS_HALFTIME':/penalt/i.test(st)?'STATUS_SHOOTOUT':/extra/i.test(st)?'STATUS_EXTRA_TIME':s.is_in_progress?'STATUS_IN_PROGRESS':'STATUS_SCHEDULED';
  const state=fine||/POSTPONED|CANCEL|ABANDON/.test(code)?'post':s.is_in_progress?'in':'pre',t=String(s.live_time??'').match(/^(\d+)(?:\+(\d+))?/);
  return flNome({id:'fs-'+x.match_id,comp:'fs.'+torneo.id,lega:torneo.nome,terra:PAESI[paese]||paese||'Altre competizioni',date:new Date(x.timestamp*1000),state,code,clock:t?t[1]+"'"+(t[2]?`+${t[2]}'`:''):'',per:s.period_number||0,home:side(x.home_team,'home'),away:side(x.away_team,'away')});
}
// Tutte le partite di un giorno: serve solo per cercarne una, e si tiene per dieci minuti.
const flGiorni=new Map();
function flGiorno(k,dura=k<today()?36e5:6e5){
  const o=flGiorni.get(k);if(o&&Date.now()-o.at<dura)return o.p;
  const p=flGet(`list-by-date?date=${k}&sport_id=1`).then(j=>(Array.isArray(j)?j:[]).flatMap(t=>(t.matches||[]).map(m=>flPartita(m,{id:t.tournament_id,nome:String(t.name||'').replace(/^[^:]+:\s*/,'')},t.country_name))));
  flGiorni.set(k,{at:Date.now(),p});p.catch(()=>flGiorni.delete(k));return p;
}
// Una partita già in schedina: poche righe di dati, ogni 20 secondi se si gioca.
const flUna=new Map();
async function flPartite(ids){
  const passo=20000*Math.max(1,ids.length/5),ora=Date.now();
  return(await Promise.all(ids.map(async id=>{
    const o=flUna.get(id),old=o?.m||picks().find(p=>p.id===id)?.m||null,calda=old&&(old.state==='in'||old.state==='pre'&&old.date-ora<15*60000&&ora-old.date<4*36e5);
    if(old&&(old.state==='post'&&/FULL|FINAL|CANCEL|ABANDON/.test(old.code)||o&&ora-o.at<(calda?passo-1500:9e5)))return structuredClone(old);
    try{
      const x=await flGet(`details?match_id=${id.slice(3)}`),m=flPartita(x,{id:x.tournament?.tournament_stage_id?.toLowerCase()||x.tournament?.tournament_id,nome:String(x.tournament?.name||'').replace(/ - (Round|Matchday).*$/i,'')},x.country?.name);
      if(m.home.name==='?')throw Error('dati');
      flUna.set(id,{at:Date.now(),m});return structuredClone(m);
    }catch(e){console.warn('FlashScore',e.message);if(old)flUna.set(id,{at:Date.now(),m:old});return old&&structuredClone(old)}
  }))).filter(Boolean);
}
const RISERVE=/\b(u ?\d\d|ii|iii|b|w|women|femm\w*|res|reserves|riserve)\b/i;
const flSimile=(n,t)=>RISERVE.test(n)!==RISERVE.test(t.name)?0:Math.max(sameTeam(n,t),alike(t.name,n)-.1); // "Leek Town" sulla schedina, "Leek" su FlashScore
async function flTrova(p){
  if(!fl.key||!p.home||!p.away)return null;
  const base=p.day||today(),got=await Promise.allSettled([0,1,-1].map(n=>flGiorno(plus(base,n))));
  const l=got.flatMap((g,i)=>(g.value||[]).map(m=>{const a=flSimile(p.home,m.home),b=flSimile(p.away,m.away);return{m,v:a<.6||b<.6?0:(a+b)/2-i*.02+(p.time&&hm(m.date)===p.time?.06:0)}})).filter(x=>x.v>.72).sort((a,b)=>b.v-a.v);
  return l[0]&&!(l[1]&&l[1].m.id!==l[0].m.id&&l[0].v-l[1].v<.03)?l[0].m:null; // se due partite si somigliano troppo, meglio sceglierla a mano
}
// Ricerca a mano: aggiunge le partite che ESPN non ha.
async function flCerca(q,k,espn){
  if(!fl.key||plain(q).length<3)return[];
  const l=await flGiorno(k).catch(()=>[]);
  return l.filter(m=>key(m.date)===k&&Math.max(flSimile(q,m.home),flSimile(q,m.away),plain(m.home.name+' '+m.away.name+' '+m.lega).includes(plain(q))?.9:0)>.65)
    .filter(m=>!espn.some(e=>Math.abs(e.date-m.date)<9e5&&(flSimile(m.home.name,e.home)>.6||flSimile(m.away.name,e.away)>.6)));
}
// Giocate rimaste senza partita: si riprova da soli, al massimo ogni dieci minuti.
const flProvate=new Map();
async function flRitrova(){
  if(!fl.key||view!=='sel')return;let n=0;
  for(const p of picks()){
    if(p.id||!p.home||!p.away||p.k&&p.k<plus(today(),-7)||Date.now()-(flProvate.get(p.uid)||0)<6e5)continue;
    flProvate.set(p.uid,Date.now());const m=await flTrova({...p,day:p.k}).catch(()=>null);
    const q=m&&picks().find(x=>x.uid===p.uid&&!x.id);if(q){Object.assign(q,{id:m.id,k:key(m.date),home:m.home.name,away:m.away.name,m:structuredClone(m)});n++}
  }
  if(n){save();load(true);toast(n===1?'Trovata 1 partita su FlashScore.':`Trovate ${n} partite su FlashScore.`)}
}
const flHTML=()=>`<hr><h3>Campionati che ESPN non ha</h3><p>Le partite in schedina e dei preferiti che mancano su ESPN arrivano da FlashScore, con la tua chiave RapidAPI.</p>${fl.key?`<p role="status"${fl.err?' class="male"':''}>${esc(fl.err||'Attivo su questo dispositivo.')}</p><div class="barraSel"><button type="button" data-flvia>Togli la chiave</button></div>`:`<form><label>Chiave RapidAPI<input type="password" name="flash" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><div class="barraSel"><button class="forte">Attiva</button></div></form><p>La chiave resta solo in questo browser: va inserita una volta su ogni dispositivo.</p>`}`;
function flChiave(k){fl={key:k,err:'',fino:0};flProvate.clear();flGiorni.clear();flUna.clear();try{k?localStorage.setItem('flash',k):localStorage.removeItem('flash')}catch{}drawSync();if(k){toast('FlashScore attivato.');flTenute.clear();localStorage.removeItem('flTrovate');flUlt.clear();if(view==='sel'||view==='fav')load(true)}}
