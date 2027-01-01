// ---- Notizie delle squadre preferite: titoli di TuttoMercatoWeb raccolti da GitHub (raccogli-notizie.js). La scelta delle squadre avviene solo qui, sul dispositivo ----
// Tre strade per gli stessi file: se la rete del telefono ne blocca una si passa alla successiva, e si riparte da quella che ha funzionato.
const nzRepo='montalollo95-bit/lm-live',nzStrade=[f=>`https://raw.githubusercontent.com/${nzRepo}/notizie/${f}?t=${Math.floor(Date.now()/300000)}`,f=>`https://api.github.com/repos/${nzRepo}/contents/${f}?ref=notizie`,f=>`https://cdn.jsdelivr.net/gh/${nzRepo}@notizie/${f}`];
let nzVia=0,nzPerche='';
async function nzFile(f,ok,ms=20000){
  const no=[];
  for(let i=0;i<nzStrade.length;i++){
    const n=(nzVia+i)%nzStrade.length;
    try{const r=await fetch(nzStrade[n](f),{headers:{accept:'application/vnd.github.raw+json'},signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(r.status);const j=await r.json();if(!ok(j))throw Error('dati');nzVia=n;return j}catch(e){no.push(/^\d+$/.test(e.message)?e.message:e.name==='TimeoutError'?'lenta':'bloccata')}
  }
  nzPerche=no.join(', ');throw Error(nzPerche);
}
let nz={n:null,at:0,letto:0,err:false,busy:false},nzTutte=false;
// Come i giornali italiani chiamano le squadre, quando il nome di ESPN è diverso.
const NOMI_IT={internazionale:'Inter',inter:'Inter','inter milan':'Inter','ac milan':'Milan',milan:'Milan',juventus:'Juventus|Juve','as roma':'Roma',roma:'Roma','hellas verona':'Hellas Verona|Verona|Hellas',verona:'Hellas Verona|Verona|Hellas',
  barcelona:'Barcellona|Barcelona|Barça','atletico madrid':'Atletico Madrid|Atlético Madrid|Atletico de Madrid','athletic club':'Athletic Bilbao|Athletic Club','real betis':'Betis','sevilla':'Siviglia|Sevilla',mallorca:'Maiorca|Mallorca','celta vigo':'Celta Vigo|Celta','deportivo la coruna':'Deportivo La Coruña|Deportivo La Coruna',
  'manchester united':'Manchester United|Man United|Man Utd|Man. United','manchester city':'Manchester City|Man City|Man. City','tottenham hotspur':'Tottenham|Spurs','newcastle united':'Newcastle','west ham united':'West Ham','wolverhampton wanderers':'Wolverhampton|Wolves','brighton hove albion':'Brighton','leeds united':'Leeds','leicester city':'Leicester','nottingham forest':'Nottingham Forest|Nottingham|Forest','afc bournemouth':'Bournemouth','ipswich town':'Ipswich','norwich city':'Norwich','sheffield united':'Sheffield United','bolton wanderers':'Bolton',
  'paris saint germain':'PSG|Psg|Paris Saint-Germain|Paris SG','stade rennais':'Rennes','deportivo':'Deportivo La Coruña|Deportivo La Coruna','vitoria de guimaraes':'Vitoria Guimaraes|Guimaraes','c d nacional':'Nacional','hull city':'Hull','coventry city':'Coventry',marseille:'Marsiglia|Marseille',lyon:'Lione|Lyon',nice:'Nizza',lille:'Lille|Lilla',strasbourg:'Strasburgo','as monaco':'!Monaco','monaco':'!Monaco',
  'bayern munich':'Bayern Monaco|Bayern','bayern munchen':'Bayern Monaco|Bayern','borussia dortmund':'Borussia Dortmund|Dortmund|BVB','bayer leverkusen':'Bayer Leverkusen|Leverkusen|Leverkursen','rb leipzig':'Lipsia|Leipzig','vfb stuttgart':'Stoccarda','eintracht frankfurt':'Eintracht','borussia monchengladbach':'Gladbach|Mönchengladbach|Monchengladbach|Moenchengladbach','sc freiburg':'Friburgo','fc cologne':'Colonia','hamburg sv':'Amburgo','werder bremen':'Werder','mainz':'Mainz|Magonza','vfl wolfsburg':'Wolfsburg','tsg hoffenheim':'Hoffenheim','fc augsburg':'Augsburg|Augusta','schalke 04':'Schalke',
  'fc porto':'Porto','sporting cp':'Sporting Lisbona|Sporting CP|Sporting','sl benfica':'Benfica',benfica:'Benfica','sporting braga':'Braga',braga:'Braga','ajax amsterdam':'Ajax','psv eindhoven':'PSV|Psv','feyenoord rotterdam':'Feyenoord','club brugge':'Bruges|Brugge','rsc anderlecht':'Anderlecht','red star belgrade':'Stella Rossa','rb salzburg':'Salisburgo','red bull salzburg':'Salisburgo','fc basel':'Basilea','fc copenhagen':'Copenaghen|Copenhagen','slavia prague':'Slavia Praga','sparta prague':'Sparta Praga','olympiacos':'Olympiacos|Olympiakos','inter miami cf':'Inter Miami','inter miami':'Inter Miami'};
const NON_LORO=/Juve Stabia|Juve Domo|Virtus Verona|Roma City|Atletico Roma|Atl[eé]tico Mineiro|Real Monterotondo|Arsenal Tula|Arsenal (?:de )?Sarand[ií]|Everton (?:de )?Vi[nñ]a|Liverpool Montevideo|Santos Laguna|Barcellona Pozzo|Nacional Montevideo|Inter Miami|Inter de Limeira|Inter Turku|Porto Rico|Porto Alegre|Bayern Monaco|Monaco di Baviera|1860 Monaco|Sporting Gij[oó]n|Sporting Braga|Sporting Kansas City|Barcelona (?:SC|de Guayaquil)|Hellas Syros|Sheffield Wednesday/g;
const senza=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function nzCerca(nome){
  nome=flNomeSq(nome)?.name||nome;
  const p=plain(nome),corto=p.split(' ').filter(t=>!/^(fc|cf|ac|afc|sc|ssc|ss|as|us|cd|ud|sv|calcio)$/.test(t)).join(' ');
  let v=NOMI_IT[p]||NOMI_IT[corto];
  if(!v){const o=String(nome).split(/\s+/).filter(t=>!/^(FC|CF|AC|AFC|SC|SSC|SS|AS|US|CD|UD|SV|Calcio)$/.test(t)).join(' ')||nome;v=o}
  const nomi=v.replace(/^!/,'').split('|').map(x=>senza(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[\s-]+/g,'[\\s-]+'));
  const re=new RegExp(`(^|[^A-Za-z0-9])(${nomi.join('|')})(?![A-Za-z0-9])`),suoi=senza(v);
  return x=>re.test(senza(x).replace(NON_LORO,z=>suoi.split('|').includes(z)?z:' '));
}
const nzMetti=j=>{nz.n=j.n.filter(x=>/^https:\/\/([\w-]+\.)*tuttomercatoweb\.com\//.test(x.u));nz.at=j.at*1000};
try{const j=JSON.parse(localStorage.getItem('notizie')||'null');if(Array.isArray(j?.n))nzMetti(j)}catch{} // ultime notizie ricevute: si vedono subito, anche senza rete
async function nzCarica(perPartita){ // perPartita: le chiede l'anteprima (anteprima.js)
  if(!perPartita&&view!=='news'||nz.busy||Date.now()-nz.letto<(nz.err?10000:300000))return;
  nz.busy=true;
  try{
    const j=await nzFile('notizie.json',j=>Array.isArray(j.n));
    if(j.at*1000>=nz.at){nzMetti(j);try{localStorage.setItem('notizie',JSON.stringify({at:j.at,n:j.n.slice(0,1500)}))}catch{}}
    nz.err=false;
  }catch{nz.err=true}
  nz.busy=false;nz.letto=Date.now();if(view==='news')render();if(perPartita&&open)showCard(open);
}
const nzQuando=t=>{const m=Math.floor((Date.now()-t)/60000),k=key(new Date(t)),o=hm(new Date(t));return m<1?'adesso':m<60?m+' min fa':k===today()?'oggi '+o:k===plus(today(),-1)?'ieri '+o:short(k)+' '+o};
function nzHTML(){
  const sq=Object.entries(mine.teams).map(([id,name])=>({id,name,logo:id.startsWith('fl-')?'':`https://a.espncdn.com/i/teamlogos/soccer/500/${encodeURIComponent(id)}.png`,ok:nzCerca(name)}));
  const msg=t=>`<div class="wrap rest"><div class="msg"><p>${t}</p></div></div>`;
  if(!sq.length)return msg('Non hai ancora squadre preferite. Vai in Preferiti, tocca la rotella e scegli le tue: qui trovi le loro notizie.');
  if(!nz.n)return msg(nz.err?`Notizie non arrivate. Riprovo da solo tra poco.<br><small>Collegamenti provati: ${esc(nzPerche)}</small>`:'Carico le notizie…');
  // Conta il titolo; il sommario solo se il titolo non nomina già un'altra squadra preferita.
  const l=[],visti=new Set();
  for(const n of nz.n){let di=sq.filter(q=>q.ok(n.t));if(!di.length)di=sq.filter(q=>q.ok(n.s));if(di.length&&!visti.has(n.t)){visti.add(n.t);l.push([n,di])}}
  const mute=sq.filter(q=>!l.some(([,di])=>di.includes(q))),max=nzTutte?l.length:40;
  const vecchie=Date.now()-nz.at>6*3600000?`<p class="warn">Notizie ferme a ${esc(nzQuando(nz.at))}.</p>`:'';
  return`<div class="wrap rest">${vecchie}${l.length?`<section class="notizie"><h2>Le mie squadre<small>ultimi 7 giorni</small></h2><div class="lista">${l.slice(0,max).map(([n,di])=>`<a href="${esc(n.u)}"${n.i?` data-nz="${esc(n.i)}"`:''} target="_blank" rel="noopener noreferrer"><span class="chi">${di.slice(0,2).map(crest).join('')}</span><span class="tit"><span>${esc(n.t)}</span><small>${esc(di.map(q=>flNomeSq(q.name)?.name||q.name).join(', '))} · ${esc(nzQuando(n.d*1000))}</small></span></a>`).join('')}</div>${l.length>max?`<div class="barraSel"><button data-nztutte>Mostra le altre ${l.length-max}</button></div>`:''}</section>`:''}
    ${mute.length?`<p class="nzNota">Nessuna notizia recente per ${esc(mute.map(q=>flNomeSq(q.name)?.name||q.name).join(', '))}.</p>`:''}<p class="nzNota">Notizie di <a href="https://www.tuttomercatoweb.com/" target="_blank" rel="noopener noreferrer">TuttoMercatoWeb</a></p></div>`;
}
// Articolo letto dentro l'app. Se il testo non arriva resta il pulsante per l'originale.
const nzTesti=new Map();let nzAperta='';
function nzDisegna(n,t){
  const corpo=!t?'<p>Carico la notizia…</p>':t.err?'<p>Il testo non è arrivato. Puoi leggerlo sul sito.</p>':t.p.map(x=>x.startsWith('# ')?`<h3>${esc(x.slice(2))}</h3>`:`<p>${esc(x)}</p>`).join('');
  $('notizia').innerHTML=`<div class="testa"><h2>${esc(n.t)}</h2><button type="button" data-chiudi aria-label="Chiudi">×</button></div>
    <p class="dove">${esc(nzQuando(n.d*1000))}${t?.au?' · di '+esc(t.au):''}<br>Fonte: TuttoMercatoWeb</p><div class="articolo">${corpo}</div>
    <div class="barraSel"><a href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">Apri articolo</a></div>`;
}
async function nzApri(id){
  const n=nz.n?.find(x=>x.i===id);if(!n||!/^[0-9a-f]{12}$/.test(id))return;
  const d=$('notizia');nzAperta=id;nzDisegna(n,nzTesti.get(id));if(!d.open)d.showModal();d.querySelector('.articolo').scrollTop=0;
  if(nzTesti.has(id))return;let t;
  try{t=await nzFile(`a/${id}.json`,t=>Array.isArray(t.p));nzTesti.set(id,t)}catch{t={err:true}}
  if(nzAperta===id&&d.open)nzDisegna(n,t);
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-nztutte]')){nzTutte=true;return render()}
  const a=e.target.closest('[data-nz]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();return nzApri(a.dataset.nz)}
  const d=$('notizia');if(d.open&&(e.target===d||e.target.closest('#notizia [data-chiudi]')))d.close();
});
setInterval(()=>{if(!document.hidden)nzCarica()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)nzCarica()});
setTimeout(nzCarica,0); // se l'app si riapre già su Notizie, si parte subito
