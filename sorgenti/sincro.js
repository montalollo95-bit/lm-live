// ---- Sincronizzazione tra dispositivi: un file non elencato (gist) nel GitHub dell'utente. La chiave resta solo in questo browser ----
const GH='https://api.github.com',FILE='lm-live.json';
let sy={key:'',gist:'',ok:0,err:'',busy:false,again:false},last=null,pushT;
try{sy.key=localStorage.getItem('chiave')||'';sy.gist=localStorage.getItem('gist')||''}catch{}
const bare=s=>({id:s.id,name:s.name,...(s.puntata?{puntata:s.puntata}:{}),picks:s.picks.map(p=>({uid:p.uid,text:p.text,market:p.market,odd:p.odd,home:p.home,away:p.away,k:p.k,id:p.id,manual:p.manual||''}))});
// Ogni cosa ha la sua voce e l'ora dell'ultima modifica: vince la più recente, e anche le cancellazioni passano.
const flat=o=>new Map([['l',JSON.stringify(o.leagues)],['o',JSON.stringify(o.order)],...Object.entries(o.teams).map(([k,n])=>['t:'+k,n]),...Object.entries(o.games||{}).map(([k,n])=>['g:'+k,n]),...o.slips.map(s=>['s:'+s.id,JSON.stringify(bare(s))])]);
const has=(f,k)=>k==='l'||k==='o'?f.get(k)!=='[]':f.has(k);
function stamp(){
  const f=flat(mine);let ch=false;mine.mt??={};
  for(const k of new Set([...f.keys(),...last.keys()]))if(f.get(k)!==last.get(k)){mine.mt[k]=Math.max(Date.now(),(mine.mt[k]||0)+1);ch=true}
  last=f;return ch;
}
function mergeMine(far,first){
  const R=flat(far),L=flat(mine),a=far.mt||{},b=mine.mt||{};let got=false,push=false;
  for(const k of new Set([...R.keys(),...L.keys(),...Object.keys(a),...Object.keys(b)])){
    const r=a[k]||(has(R,k)?1:0),l=b[k]||(has(L,k)?1:0);
    if((k==='l'||k==='o')&&first&&has(R,k)&&has(L,k)&&R.get(k)!==L.get(k)){const w=k==='l'?'leagues':'order';mine[w]=[...new Set([...far[w],...mine[w]])];b[k]=Date.now();got=push=true;continue}
    if(l>r){push=true;continue}
    if(R.get(k)===L.get(k)){if(r)b[k]=r;continue}
    got=true;b[k]=r;
    if(k==='l')mine.leagues=far.leagues;else if(k==='o')mine.order=far.order;
    else if(k[0]==='g'){const g=k.slice(2);if(R.has(k))mine.games[g]=far.games[g];else delete mine.games[g]}
    else if(k[0]==='t'){const t=k.slice(2);if(R.has(k))mine.teams[t]=far.teams[t];else delete mine.teams[t]}
    else{
      const id=k.slice(2),old=mine.slips.find(s=>s.id===id),s=far.slips.find(s=>s.id===id);mine.slips=mine.slips.filter(s=>s.id!==id);
      if(s){for(const p of s.picks){const q=old?.picks.find(x=>x.uid===p.uid&&x.id===p.id);if(q)p.m=q.m}s.shut=!!old?.shut;mine.slips.push(s)}
    }
  }
  mine.slips.sort((x,y)=>x.id<y.id?1:-1);mine.mt=b;last=flat(mine);
  return{got,push};
}
class GhError extends Error{}
async function gh(path,method='GET',body){
  const r=await fetch(GH+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+sy.key,Accept:'application/vnd.github+json',...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  if(r.ok)return r.json();
  const e=new GhError('GitHub '+r.status);e.code=r.status===403&&r.headers.get('x-ratelimit-remaining')==='0'?429:r.status;throw e;
}
const cloud=()=>JSON.stringify({v:1,l:mine.leagues,o:mine.order,t:mine.teams,g:mine.games,s:mine.slips.map(bare),mt:mine.mt||{}});
const setGist=id=>{sy.gist=id;try{id?localStorage.setItem('gist',id):localStorage.removeItem('gist')}catch{}};
async function syncNow(){
  if(!sy.key)return;if(sy.busy){sy.again=true;return}
  sy.busy=true;clearTimeout(pushT);const key=sy.key;
  try{
    let g=null,first=!sy.gist;
    if(sy.gist)try{g=await gh('/gists/'+sy.gist)}catch(e){if(e.code!==404)throw e;setGist('')}
    if(!g){
      const mineOf=[];for(let p=1;p<4;p++){const l=await gh(`/gists?per_page=100&page=${p}`);mineOf.push(...l.filter(x=>x.files?.[FILE]));if(l.length<100)break}
      const id=mineOf.sort((a,b)=>a.created_at<b.created_at?-1:1)[0]?.id;
      if(id)g=await gh('/gists/'+id);
      else{g=await gh('/gists','POST',{description:'LM LIVE: preferiti e schedine',public:false,files:{[FILE]:{content:cloud()}}});first=false}
      if(sy.key!==key)return;setGist(g.id);
    }
    const f=g.files?.[FILE];let far={l:[],t:{},s:[]};
    if(f){const txt=f.truncated?await(await fetch(f.raw_url,{cache:'no-store'})).text():f.content;try{far=JSON.parse(txt)}catch{}}
    if(sy.key!==key)return; // scollegato nel frattempo
    const {got,push}=mergeMine(cleanMine(far),first);
    if(got){write();if($('ordina').open)drawOrder();if($('preferiti').open)prLista();if(view==='sel')load(true);else if(view==='fav')load();else render()}
    if(push||!f)await gh('/gists/'+g.id,'PATCH',{files:{[FILE]:{content:cloud()}}});
    sy.ok=Date.now();sy.err='';
  }catch(e){
    console.warn('sincronizzazione',e.message);
    sy.err=e.code===401?'La chiave non è valida o è scaduta: creane una nuova.':[403,404,422].includes(e.code)?'Questa chiave non ha il permesso "gist": creane una nuova con il collegamento qui sotto.':'GitHub non risponde. Riprovo da solo tra poco.';
    sy.stop=[401,403,404,422].includes(e.code);
  }finally{sy.busy=false;showSync();if(sy.again){sy.again=false;syncNow()}}
}
const soonPush=()=>{if(sy.key&&!sy.stop){clearTimeout(pushT);pushT=setTimeout(syncNow,1500)}};
const syncBtn=()=>`<button data-sincro>${!sy.key?'Passa a un altro dispositivo':sy.err?'Sincronizzazione ferma':'Sincronizzato'}</button>`;
const syncState=()=>sy.err||(sy.ok?`Attiva. Ultimo controllo alle ${new Date(sy.ok).toLocaleTimeString('it-IT')}.`:'Mi collego…');
function showSync(){for(const b of document.querySelectorAll('[data-sincro]'))b.outerHTML=syncBtn();const s=$('statoSy');if(s){s.textContent=syncState();s.classList.toggle('male',!!sy.err)}}
function drawSync(){
  const make='<a href="https://github.com/settings/tokens/new?scopes=gist&description=LM%20LIVE" target="_blank" rel="noopener">Crea la chiave su GitHub</a>';
  $('sincro').innerHTML=`<div class="testa"><h2>Sincronizza</h2><button type="button" data-chiudi aria-label="Chiudi">×</button></div>
    ${sy.key?`<p id="statoSy" role="status"${sy.err?' class="male"':''}>${esc(syncState())}</p><p>Preferiti, ordine e schedine sono uguali su tutti i dispositivi collegati. Per collegarne un altro, apri LM LIVE lì e ripeti questi passi.</p>${sy.stop?`<p>${make}</p>`:''}<div class="barraSel"><button type="button" class="forte" data-ora>Sincronizza ora</button><button type="button" data-scollega>Scollega questo dispositivo</button></div>`
    :`<ol class="passi"><li>${make}: il permesso "gist" è già spuntato.</li><li>Scegli la scadenza e premi "Generate token".</li><li>Copia la chiave e incollala qui.</li></ol>
      <form><label>Chiave GitHub<input type="password" name="chiave" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_…" required></label><div class="barraSel"><button class="forte">Collega</button></div></form>
      <p>La chiave resta solo in questo browser. Può leggere e scrivere solo i tuoi gist.</p>`}
    ${flHTML()}
    <hr><h3>Passa con un link</h3><p>Senza chiave: copia il link qui, mandalo all'altro dispositivo e aprilo o incollalo lì.</p><div class="barraSel"><button type="button" data-passa>Crea il link</button></div>
    <form><label>Hai ricevuto un link? Incollalo qui<input name="link" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…#mio=…" required></label><p class="male" id="linkNo" role="alert"></p><div class="barraSel"><button class="forte">Carica</button></div></form>`;
}
function wireSync(){
  const d=$('sincro');
  document.addEventListener('click',e=>{if(e.target.closest('[data-sincro]')){drawSync();d.showModal();if(sy.key)syncNow()}});
  d.addEventListener('submit',e=>{e.preventDefault();const fk=e.target.flash;if(fk){const k=fk.value.trim();if(/^(gh[a-z]_|github_pat_)/.test(k)){toast('Questa è la chiave di GitHub: va nella casella più in alto.');return}if(k)flChiave(k);return}const li=e.target.link;if(li){if(!inLink(li.value)){$('linkNo').textContent='Questo non è un link di LM LIVE. Copialo tutto, dall\'inizio alla fine.';return}d.close();takeMine(li.value);return}const k=e.target.chiave.value.trim();if(!k)return;if(eRapid(k))return flChiave(k);sy={...sy,key:k,err:'',ok:0,stop:false};setGist('');try{localStorage.setItem('chiave',k)}catch{}drawSync();syncNow()});
  d.addEventListener('click',e=>{
    if(e.target===d||e.target.closest('[data-chiudi]'))return d.close();
    if(e.target.closest('[data-flvia]'))return flChiave('');
    if(e.target.closest('[data-passa]')){d.close();sendMine()}
    if(e.target.closest('[data-ora]')){sy.stop=false;sy.err='';sy.ok=0;showSync();syncNow()}
    if(e.target.closest('[data-scollega]')){sy={...sy,key:'',ok:0,err:'',stop:false};setGist('');clearTimeout(pushT);try{localStorage.removeItem('chiave')}catch{}drawSync();showSync()}
  });
  document.addEventListener('visibilitychange',()=>{if(!sy.key||sy.stop)return;syncNow()});
  addEventListener('online',()=>{if(!sy.stop)syncNow()});
  setInterval(()=>{if(sy.key&&!sy.stop&&!document.hidden&&Date.now()-sy.ok>55000)syncNow()},60000);
  syncNow();
}
// ---- Linee dei goal: una per over e under, una per squadra per goal e no goal ----
function goalLine(p,m){
  if(!m||!played(m))return'';const b=betOf(p),g=goals90(m);if(!g||!['ou','gg'].includes(b?.t))return'';
  const line=(n,end,good,txt)=>`<div class="linea ${good?'bene':'male'}" role="img" aria-label="${esc(txt)}"><i style="width:${Math.min(1,n/end)*100}%"></i><b style="left:${Math.min(1,n/end)*100}%">${n}</b></div>`;
  if(b.t==='ou'){const n=g[0]+g[1];return line(n,Math.floor(b.n)+1,b.over?n>b.n:n<=b.n,`${n} goal, soglia ${b.n}`)}
  return`<div class="due">${[m.home,m.away].map((t,i)=>`<div><small>${esc(t.name)}</small>${line(g[i],1,b.yes?g[i]>0:!g[i],`${t.name}: ${g[i]} goal`)}</div>`).join('')}</div>`;
}
readMine();
