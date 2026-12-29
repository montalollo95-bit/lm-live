// ---- Preferiti, ordine dei campionati e schedine: tutto resta memorizzato in questo browser ----
// games: singole partite preferite, id -> "AAAA-MM-GG|Casa - Ospite". Dopo una settimana spariscono da sole.
const partiteBuone=g=>Object.fromEntries(Object.entries(g&&typeof g==='object'?g:{}).filter(([id,v])=>/^[\w-]{1,40}$/.test(id)&&/^\d{4}-\d\d-\d\d\|/.test(v)&&v.slice(0,10)>=plus(today(),-7)).slice(-300).map(([id,v])=>[id,String(v).slice(0,100)]));
let mine={leagues:[],order:[],teams:{},games:{},slips:[]},view='tutte';
function readMine(){try{const o=JSON.parse(localStorage.getItem('mio')||'{}');mine={leagues:o.leagues||[],order:o.order||[],teams:o.teams||{},games:partiteBuone(o.games),slips:o.slips||[],mt:o.mt||{}};for(const s of mine.slips)for(const p of s.picks)if(p.m)p.m.date=new Date(p.m.date)}catch{}last=flat(mine)}
function save(){const ch=stamp();write();if(ch)soonPush()}
function write(){try{localStorage.setItem('mio',JSON.stringify(mine))}catch{toast('Memoria del browser piena o bloccata: non riesco a salvare.')}}
try{const v=localStorage.getItem('vista');if(['fav','sel','news'].includes(v))view=v}catch{}
addEventListener('storage',e=>{if(e.key==='mio'){readMine();load(true)}});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
// Un solo ordine per tutta l'app. Di partenza: campionati principali europei, poi gli altri a scalare.
const mainAt=s=>{const i=MAIN.indexOf(s);return i<0?1e4:i};
const pri=s=>{const i=mine.order.indexOf(s);return i<0?1e6:i};
const byPri=(a,b)=>pri(a)-pri(b)||mainAt(a)-mainAt(b)||byLand(a,b);
// Tutti i campionati conosciuti, anche quelli che oggi non giocano: così uno spostamento vale ogni giorno.
const fullOrder=()=>[...new Set([...Object.keys(PLACE),...MAIN,...mine.order,...mine.leagues,...[...data.values()].flat().map(m=>m.comp)])].filter(s=>NAMES[s]).sort(byPri);
// Ordine di "Tutto il mondo": di partenza i campionati di un Paese sono vicini, poi ognuno si sposta da solo. Si salva con "w:" davanti.
const worldOrder=()=>{
  const f=fullOrder(),out=[...new Set(mine.order.filter(x=>x.startsWith('w:')).map(x=>x.slice(2)))].filter(s=>NAMES[s]);
  if(!out.length)return[...Map.groupBy(f,land).values()].flat();
  for(const s of f)if(!out.includes(s)){let i=out.length;while(i&&land(out[i-1])!==land(s))i--;out.splice(i||out.length,0,s)}
  return out;
};
const isFav=m=>!!m.mia||!!mine.games[m.id]||mine.leagues.includes(m.comp)||!!mine.teams[m.home.id]||!!mine.teams[m.away.id];
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9Z"/></svg>';
const star=s=>`<button class="star" data-star="${esc(s)}" aria-pressed="${mine.leagues.includes(s)}" aria-label="Preferito: ${esc(NAMES[s])}">${STAR}</button>`;
const starTeam=t=>t.id?`<button class="star" data-team="${esc(t.id)}" data-name="${esc(t.name)}" aria-pressed="${!!mine.teams[t.id]}" aria-label="Preferita: ${esc(t.name)}">${STAR}</button>`:'';
const starGame=m=>`<button class="star preferita" data-game="${esc(m.id)}" data-g="${esc(key(m.date)+'|'+m.home.name+' - '+m.away.name)}" aria-pressed="${!!mine.games[m.id]}" aria-label="Partita preferita">${STAR}</button>`;
function setView(v){view=v;try{localStorage.setItem('vista',v)}catch{}closeCard();nzTutte=false;load(true);nzCarica()}
function toggleStar(e){
  const l=e.target.closest('[data-star]'),t=e.target.closest('[data-team]'),g=e.target.closest('[data-game]');if(!l&&!t&&!g)return;
  if(l){const s=l.dataset.star;mine.leagues=mine.leagues.includes(s)?mine.leagues.filter(x=>x!==s):[...mine.leagues,s]}
  else if(g){const id=g.dataset.game;if(mine.games[id])delete mine.games[id];else{mine.games[id]=g.dataset.g;toast('Aggiunta a Preferiti, in "Le mie partite".')}}
  else if(mine.teams[t.dataset.team])delete mine.teams[t.dataset.team];else mine.teams[t.dataset.team]=t.dataset.name;
  save();render();
}
// Preferiti: prima le partite delle mie squadre (in corso, poi le altre), sotto quelle dei campionati.
function favSopra(tutte,grid){
  const perComp=l=>[...Map.groupBy(l,m=>m.comp)].sort(([a],[b])=>byPri(a,b)).map(([c,ms])=>`<h3>${logo(c)}${esc([...new Set([land(c),NAMES[c]])].join(' › '))}</h3>${grid(ms)}`).join('');
  const vuoto=!mine.leagues.length&&!Object.keys(mine.teams).length&&!Object.keys(mine.games).length;
  const una=tutte.filter(m=>mine.games[m.id]),sq=tutte.filter(m=>!mine.games[m.id]),altre=Object.values(mine.games).filter(v=>v.slice(0,10)>=today()&&v.slice(0,10)!==current()).sort();
  return`<div class="wrap rest sopra"><div class="barraSel"><button data-rotella>${ROTELLA}Scegli preferiti</button>${syncBtn()}</div>${vuoto?'<div class="msg"><p>Tocca la rotella e scegli le tue squadre e i tuoi campionati: li ritrovi qui. Per una partita sola, aprila e tocca la stella in alto.</p></div>':flAvviso()+(una.length||altre.length?`<section><h2>Le mie partite</h2>${perComp(una)}${altre.map(v=>`<button class="altroGiorno" data-go="${v.slice(0,10)}">${esc(short(v.slice(0,10))+' · '+v.slice(11))}</button>`).join('')}</section>`:'')+(sq.length?`<section><h2>Le mie squadre</h2>${perComp(sq)}</section>`:'')}</div>`;
}
function favHTML(rest,grid){
  let h='';for(const s of[...mine.leagues].sort(byPri)){const ms=rest.filter(m=>m.comp===s&&!mia(m));if(ms.length)h+=`<section><h2>${logo(s)}${esc(NAMES[s])}<small>${esc(land(s))}</small>${star(s)}</h2>${grid(ms)}</section>`}
  return h;
}
// Finestra per ordinare: frecce, "in cima", trascinamento e aggiunta dal menù.
const inFav=()=>view==='fav';
function orderList(){
  if(inFav())return[...mine.leagues].sort(byPri);
  if(league==='main')return[...MAIN].sort(byPri);
  const w=worldOrder(),at=s=>{const i=w.indexOf(s);return i<0?1e6:i};
  return[...new Set([...extra,...[...data.values()].flat().map(m=>m.comp)])].sort((a,b)=>at(a)-at(b));
}
const extra=new Set(); // aggiunti dal menù della finestra anche se oggi non giocano
let shown=[];
function drawOrder(){
  const l=shown=orderList(),y=$('ordina').scrollTop,last=l.length-1;
  $('ordina').innerHTML=`<div class="testa"><h2>Ordina i campionati</h2><button data-chiudi aria-label="Chiudi">×</button></div>
    <p>Trascina dai puntini o usa le frecce. L'ordine vale in Partite e in Preferiti.</p>
    <select aria-label="Aggiungi un campionato"><option value="">Aggiungi un campionato…</option>${Object.values(MENU).flatMap(x=>Object.entries(x)).map(([p,ls])=>[p,ls.map(l=>l.split('|')).filter(([k])=>!l.includes(k))]).filter(([,ls])=>ls.length).map(([p,ls])=>`<optgroup label="${esc(p)}">${ls.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>
    <ol>${l.map((s,i)=>`<li data-s="${esc(s)}"><span class="presa" aria-hidden="true">⠿</span>${logo(s,true)}<span class="n">${esc(NAMES[s]||s)}<small>${esc(land(s))}</small></span><button data-cima="${i}" title="In cima" aria-label="Metti in cima ${esc(NAMES[s])}"${i?'':' disabled'}>⤒</button><button data-su="${i}" aria-label="Sposta su ${esc(NAMES[s])}"${i?'':' disabled'}>↑</button><button data-giu="${i}" aria-label="Sposta giù ${esc(NAMES[s])}"${i<last?'':' disabled'}>↓</button>${inFav()?`<button data-via="${i}" aria-label="Togli ${esc(NAMES[s])}">×</button>`:''}</li>`).join('')||'<li class="vuoto">Nessun campionato scelto.</li>'}</ol>
    ${mine.order.length?'<div class="barraSel"><button data-azzera>Torna all\'ordine iniziale</button></div>':''}`;
  $('ordina').scrollTop=y;
}
function setOrder(l){mine.order=l;save();drawOrder();render()}
// Sposta solo s accanto a near (prima, oppure dopo): nessun altro campionato cambia posto, nemmeno quelli dello stesso Paese.
function moveNear(s,near,before){
  const put=l=>{if(!near||near===s||!l.includes(near))return l;l=l.filter(x=>x!==s);l.splice(l.indexOf(near)+(before?0:1),0,s);return l};
  return[...put(fullOrder()),...put(worldOrder()).map(x=>'w:'+x)];
}
// ---- Lettura degli screen: avviene tutta sul dispositivo, l'immagine non viene inviata a nessuno ----
let ocr=null,reading='';
const TESS='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
function reader(){
  return ocr??=(async()=>{
    if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=TESS;s.onload=ok;s.onerror=()=>no(Error('rete'));document.head.append(s)});
    const w=await Tesseract.createWorker('ita',1);await w.setParameters({tessedit_pageseg_mode:'11'});return w;
  })().catch(e=>{ocr=null;throw e});
}
async function readWords(file){
  const img=await createImageBitmap(file),k=Math.min(3,Math.max(1,2600/img.width),Math.sqrt(24e6/(img.width*img.height))),cv=document.createElement('canvas');
  cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);
  const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,0,0,cv.width,cv.height);
  const d=g.getImageData(0,0,cv.width,cv.height),p=d.data;let sum=0;
  for(let i=0;i<p.length;i+=4){p[i]=p[i]*.3+p[i+1]*.59+p[i+2]*.11;sum+=p[i]}
  const dark=sum/(p.length/4)<128;for(let i=0;i<p.length;i+=4){const v=dark?255-p[i]:p[i];p[i]=p[i+1]=p[i+2]=v}
  g.putImageData(d,0,0);
  const r=await(await reader()).recognize(cv);
  return r.data.words.filter(w=>w.text.trim()).map(w=>({t:w.text.trim(),x:w.bbox.x0/k,x1:w.bbox.x1/k,y:(w.bbox.y0+w.bbox.y1)/2/k,h:(w.bbox.y1-w.bbox.y0)/k}));
}
const MONTHS=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
// Dalle parole con la loro posizione alle giocate: esito e quota, mercato, le due squadre, data e ora.
function parseSlip(words,now=new Date()){
  const ok=words.filter(w=>/[\p{L}\d]|^[-–—]$/u.test(w.t));if(!ok.length)return[];
  const H=ok.map(w=>w.h).sort((a,b)=>a-b)[ok.length>>1],near=x=>ok.filter(w=>Math.abs(w.x-x)<H*.45).length;
  const L=ok.reduce((b,w)=>near(w.x)>near(b.x)?w:b).x,rows=[];
  for(const w of ok.filter(w=>w.x>L-H*.6).sort((a,b)=>a.y-b.y)){const r=rows.at(-1);if(r&&Math.abs(r.y-w.y)<H*.75)r.ws.push(w);else rows.push({y:w.y,ws:[w]})}
  const all=ok.filter(w=>/^\d{1,3}:\d{2}$/.test(w.t)&&w.x<=L-H*.6); // minuto di gioco, a sinistra del testo
  const lines=rows.map(r=>{
    r.ws.sort((a,b)=>a.x-b.x);let i=1;while(i<r.ws.length&&r.ws[i].x-r.ws[i-1].x1<H*5)i++;
    const far=r.ws[0].x>L+H*8;return{y:r.y,a:far?'':r.ws.slice(0,i).map(w=>w.t).join(' '),b:(far?r.ws:r.ws.slice(i)).map(w=>w.t).join(' ')};
  });
  const picks=[];let cur=null,group=0;
  for(const l of lines){
    if(/riutilizza|\bmultipla\b|\bsistema\b/i.test(l.a+' '+l.b)&&!/\d[.,]\d{2}/.test(l.a)){if(cur)group++;cur=null;continue}
    const q=(l.a+(/^\d{1,4}[.,]\d{2}$/.test(l.b)?' '+l.b:'')).match(/^(.*\S)\s+(\d{1,4}[.,]\d{2})$/);
    if(q&&!/€|eur|importo|puntata|vincit|ritorn|quota tot/i.test(l.a)){cur={text:q[1],odd:Number(q[2].replace(',','.')),y:l.y,names:[],when:'',group};picks.push(cur);continue}
    if(!cur)continue;
    cur.when+=' '+l.b;cur.end=l.y;
    if(!l.a.replace(/\d{1,3}[:.\/]\d{2}(\/\d+)?|\b(lun|mar|mer|gio|ven|sab|dom)[a-zì]*\b|\b(gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)[a-z]*\b|oggi|domani|ieri|\bore\b|\d{1,4}|[^\p{L}\d]/giu,'')){cur.when+=' '+l.a;continue}
    if(!/^[\p{L}\d]/u.test(l.a)||!/\p{L}{2}/u.test(l.a)||/€|importo|puntata|vincit|ritorn|cash ?out|bonus|condividi|scommess/i.test(l.a))continue;
    cur.names.push(l.a);
  }
  return picks.map((p,i)=>{
    let [market='',...n]=p.names;const pair=p.names.map(x=>x.match(/^(.+?)\s+(?:-|–|—|vs?\.?)\s+(.+)$/i)).find(Boolean);
    if(pair){if(market===pair[0])market='';n=[pair[1],pair[2]]}
    const next=picks[i+1]?.y??1e9,clock=all.find(w=>w.y>p.y&&w.y<next)?.t||'',w=p.when+' '+clock,d=w.match(new RegExp('(\\d{1,2})\\s*('+MONTHS.join('|')+')','i')),n2=w.match(/\b(\d{1,2})\/(\d{1,2})\b/),t=[...w.matchAll(/\b(\d{1,3})[:.](\d{2})\b/g)].map(x=>[+x[1],+x[2]]).find(x=>x[0]<24&&x[1]<60&&!clock);
    let date=null;const mo=d?MONTHS.indexOf(d[2].toLowerCase()):n2?n2[2]-1:-1,dd=+(d?.[1]||n2?.[1]);
    if(mo>=0)date=[-1,0,1].map(y=>new Date(now.getFullYear()+y,mo,dd)).sort((a,b)=>Math.abs(a-now)-Math.abs(b-now))[0];
    else if(/domani/i.test(w)){date=new Date(now);date.setDate(date.getDate()+1)}else if(/ieri/i.test(w)){date=new Date(now);date.setDate(date.getDate()-1)}else if(/oggi/i.test(w)||(t&&!clock))date=new Date(now);
    return{group:p.group,text:p.text,market,odd:p.odd,home:n[0]||'',away:n[1]||'',day:date?key(date):'',time:date&&t?pad(t[0])+':'+pad(t[1]):''};
  });
}

// ---- Dal nome letto alla partita vera ----
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ø/g,'o').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
const ALIAS={stoccarda:'stuttgart',lipsia:'leipzig',colonia:'koln',friburgo:'freiburg',amburgo:'hamburg',magonza:'mainz',brema:'bremen',francoforte:'frankfurt',monaco:'munich',siviglia:'sevilla',maiorca:'mallorca',marsiglia:'marseille',lione:'lyon',nizza:'nice',lilla:'lille',strasburgo:'strasbourg',parigi:'paris',lisbona:'lisbon',salisburgo:'salzburg',vienna:'vienna',basilea:'basel',zurigo:'zurich',losanna:'lausanne',ginevra:'geneva',copenaghen:'copenhagen',bruges:'brugge',anversa:'antwerp',praga:'prague',varsavia:'warsaw',cracovia:'krakow',belgrado:'belgrade',zagabria:'zagreb',mosca:'moscow',atene:'athens',salonicco:'salonika',utd:'united',psg:'paris saint germain',qpr:'queens park rangers',ath:'athletic',atl:'atletico',inghilterra:'england',scozia:'scotland',galles:'wales',nord:'northern'};
try{const it=new Intl.DisplayNames('it',{type:'region',fallback:'none'}),en=new Intl.DisplayNames('en',{type:'region',fallback:'none'});for(let i=0;i<676;i++){const c=String.fromCharCode(65+(i/26|0),65+i%26),a=it.of(c),b=en.of(c);if(a&&b&&plain(a)!==plain(b)&&!/ /.test(plain(a)))ALIAS[plain(a)]??=plain(b)}}catch{}
const STOP=new Set('fc cf ac afc sc ssc ss as us calcio club fk sk bk cd ud sv il la de of the'.split(' '));
const tokens=s=>{const a=plain(s).split(' ').flatMap(t=>(ALIAS[t]||t).split(' ')),b=a.filter(t=>!STOP.has(t));return b.length?b:a};
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function alike(a,b){
  const A=tokens(a),B=tokens(b),used=new Set();let got=0,len=0;
  for(const x of A){let best=0,at=-1;B.forEach((y,i)=>{const v=x===y?1:Math.min(x.length,y.length)>=3&&(y.startsWith(x)||x.startsWith(y))?.93:1-lev(x,y)/Math.max(x.length,y.length);if(v>best){best=v;at=i}});if(best<.68)best=0;else used.add(at);got+=x.length*best;len+=x.length}
  return len?got/len-.08*(B.length-used.size)/B.length:0;
}
const sameTeam=(n,t)=>Math.max(alike(n,t.name),t.full?alike(n,t.full):0,plain(n)===plain(t.abbr)?.95:0);
const dayCache=new Map();
function dayMatches(k){const o=dayCache.get(k);if(o&&Date.now()-o.at<6e4)return o.p;const p=fetchLeague('all',k);dayCache.set(k,{at:Date.now(),p});p.catch(()=>dayCache.delete(k));return p}
const plus=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return key(d)};
async function findMatch(p){
  const base=p.day||today(),days=(p.day?[0,-1,1]:[0,-1,1,-2,2,3]).map(n=>plus(base,n)),women=/\((f|d|w)\)|femm|donne|women/i.test(p.home+' '+p.away+' '+p.market);
  const clean=s=>s.replace(/\((f|d|w)\)|femminile|donne|women/ig,'');
  let best=null;const got=await Promise.allSettled(days.map(dayMatches));
  if(got.every(g=>g.status==='rejected'))throw Error('rete');
  got.forEach((g,i)=>{for(const m of g.value||[]){
    const a=sameTeam(clean(p.home),m.home),b=sameTeam(clean(p.away),m.away);if(a<.6||b<.6)continue;
    let v=(a+b)/2-i*.02;if(/\.w\.|\.w$|wwc|women/.test(m.comp)!==women)v-=.12;if(p.time&&hm(m.date)===p.time)v+=.06;
    if(v>.72&&(!best||v>best.v))best={v,m};
  }});
  return best?.m||flTrova(p);
}

// ---- Esito della giocata, confrontato col risultato vero ----
function betOf(p){
  const x=plain(p.text),mk=plain(p.market),part=/tempo|squadra|angol|corner|cartell|ammon|tiri|handicap|minut|giocator|marcator|fuorigioco|falli/.test(mk);
  if(part)return null;
  const ex=p.text.match(/^(\d{1,2})\s*[-:]\s*(\d{1,2})$/);if(ex)return!mk||/esatto|risultato/.test(mk)?{t:'ex',h:+ex[1],a:+ex[2]}:null;
  if(/esatto/.test(mk))return null;
  const ou=p.text.toLowerCase().match(/^(più|piu|meno|over|under|o|u)\s*(?:di)?\s*(\d+(?:[.,]\d+)?)(?:\s*(?:goal|gol))?$/);
  if(ou&&(!mk||/goal|gol|under|over|reti/.test(mk)))return{t:'ou',over:/^(p|o)/.test(ou[1]),n:Number(ou[2].replace(',','.'))};
  const both=/entrambe|goal no ?goal|gol no ?gol|^gg/.test(mk);
  if(both||!mk){if(/^(si|goal|gol|gg)$/.test(x))return{t:'gg',yes:true};if(/^(no|no ?goal|no ?gol|ng)$/.test(x))return{t:'gg',yes:false}}
  if(both||(mk&&!/risultato|esito|1x2|finale|vincente|doppia|chance|^1 x 2/.test(mk)))return null;
  const c=x.replace(/ /g,'').toUpperCase();if(/^(1|X|2|1X|X1|X2|2X|12|21)$/.test(c))return{t:'1x2',v:c};
  const v=x.split(/ o /).map(s=>/^(pareggio|x)$/.test(s)?'X':alike(s,p.home)>.8?'1':alike(s,p.away)>.8?'2':'?').join('');
  return v.includes('?')?null:{t:'1x2',v};
}
function goals90(m){
  if(!/AET|PEN|EXTRA|SHOOTOUT/.test(m.code))return[m.home.score,m.away.score];
  const n=t=>{const g=t.events.filter(e=>e.kind==='goal');return g.length===t.score?g.filter(e=>parseInt(e.min)<=90).length:null},r=[n(m.home),n(m.away)];
  return r.includes(null)?null:r;
}
const SAY={si:'Presa',no:'Persa',ora:'Ora presa',orano:'Ora no',attesa:'Da giocare',dubbio:'Controlla tu',nulla:'Rimborsata',rinviata:'Rinviata',manca:'Partita non trovata'};
function outcome(p,m){
  if(p.manual)return p.manual;
  if(!m)return'manca';
  if(/POSTPONED|CANCEL|ABANDON|SUSPEND/.test(m.code))return'rinviata';
  if(m.state==='pre')return'attesa';
  const b=betOf(p),g=goals90(m),end=m.state==='post'||/EXTRA|SHOOTOUT|PEN|AET/.test(m.code);if(!b||!g)return'dubbio';
  const [h,a]=g,win=y=>end?(y?'si':'no'):y?'ora':'orano';
  if(b.t==='ou'){const n=h+a;if(n>b.n)return b.over?'si':'no';if(end&&n===b.n)return'nulla';return win(b.over?false:n<b.n)}
  if(b.t==='ex')return h>b.h||a>b.a?'no':win(h===b.h&&a===b.a);
  if(b.t==='gg'){if(h&&a)return b.yes?'si':'no';return win(!b.yes)}
  return win(b.v.includes(h>a?'1':h<a?'2':'X'));
}

// ---- Schermata "Selezionate" ----
const FINAL=m=>m.state==='post'||/POSTPONED|CANCEL/.test(m.code);
const picks=()=>mine.slips.flatMap(s=>s.picks);
const selKeys=()=>[...new Set(picks().filter(p=>p.k&&(!p.m||!FINAL(p.m)||p.k>=plus(today(),-3))).map(p=>'all@'+p.k))];
const doneKey=s=>s.startsWith('all@')&&picks().filter(p=>'all@'+p.k===s).every(p=>p.m&&FINAL(p.m));
const liveOf=p=>p.id&&([...data.values()].flat().find(m=>m.id===p.id)||copia(p));
// La copia salvata di una partita in corso invecchia: se non è di adesso il minuto non si mostra (esce LIVE) finché non arrivano i dati.
const visti=new Map(); // partita -> quando la copia è stata aggiornata
const copia=p=>p?.m?.state==='in'&&Date.now()-(visti.get(p.id)||0)>90000?{...p.m,clock:'',code:''}:p?.m;
// Tiene una copia dell'ultimo risultato: le schedine si vedono subito e restano anche dopo.
function keepSnaps(){
  let ch=false;for(const p of picks()){const m=p.id&&[...data.values()].flat().find(m=>m.id===p.id);if(m&&(!p.m||[m.state,m.code,m.home.score,m.away.score,+m.date].join()!==[p.m.state,p.m.code,p.m.home.score,p.m.away.score,+p.m.date].join())){p.m=structuredClone(m);ch=true}else if(m){p.m.clock=m.clock;p.m.per=m.per;p.m.base=m.base&&{...m.base}}if(m)visti.set(p.id,Date.now())}
  if(ch)save();
}
let sure='';
// Dentro la schedina le partite si vedono per giorno e ora; quelle senza data in fondo. L'ordine salvato non cambia.
const quando=p=>{const m=liveOf(p);return m?+m.date:p.k?+parse(p.k)+864e5-1:Infinity};
// Riepilogo sopra le schedine: come vanno tutte insieme e la prossima partita da seguire.
function riepilogo(){
  const n={corso:0,si:0,no:0},gioca=new Set(),poi=new Map();
  for(const s of mine.slips){
    if(!s.picks.length)continue;const rs=s.picks.map(p=>outcome(p,liveOf(p))),st=rs.includes('no')?'no':rs.every(r=>r==='si'||r==='nulla')?'si':'corso';n[st]++;
    for(const p of s.picks){const m=liveOf(p);if(m?.state==='in')gioca.add(m.id);else if(st==='corso'&&m?.state==='pre'&&+m.date>Date.now())poi.set(m.id,m)}
  }
  if(!n.corso&&!n.si&&!n.no)return'';
  const m=[...poi.values()].sort((a,b)=>a.date-b.date)[0],k=m&&key(m.date),g=!m?'':k===today()?'oggi':k===plus(today(),1)?'domani':m.date.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'});
  return`<div class="riepilogo"><div><b>${n.corso}</b>In corso</div><div class="si"><b>${n.si}</b>${n.si===1?'Vinta':'Vinte'}</div><div class="no"><b>${n.no}</b>${n.no===1?'Persa':'Perse'}</div>${gioca.size?`<p><strong>${gioca.size===1?'1 partita':gioca.size+' partite'}</strong> in campo adesso</p>`:''}${m?`<p>Prossima: <strong>${esc(m.home.name)} - ${esc(m.away.name)}</strong>, ${g} alle ${hm(m.date)}</p>`:''}</div>`;
}
function slipHTML(s){
  const ore=new Map(s.picks.map(p=>[p,quando(p)]));s={...s,picks:[...s.picks].sort((a,b)=>ore.get(a)===ore.get(b)?0:ore.get(a)-ore.get(b))};
  const rs=s.picks.map(p=>outcome(p,liveOf(p))),n=x=>rs.filter(r=>r===x).length,won=n('si')+n('nulla'),odd=s.picks.reduce((a,p,i)=>a*(rs[i]==='nulla'?1:p.odd||1),1);
  const st=!s.picks.length?['','Vuota']:n('no')?['no','Persa']:won===s.picks.length?['si','Vinta']:['corso',`${n('si')} su ${s.picks.length} prese`];
  return`<section class="schedina ${st[0]}"><h2><button class="fold" data-piega="${s.id}" aria-expanded="${!s.shut}"><span class="nome">${esc(s.name)}</span><small>${s.picks.length===1?'1 partita':s.picks.length+' partite'}${odd>1?` · quota ${odd.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})}`:''}</small><b class="st ${st[0]}">${st[1]}</b><span class="chev"></span></button></h2>${s.shut?'':`
    <div class="grid">${s.picks.map((p,i)=>{const m=liveOf(p);return`<div class="giocata ${rs[i]}">${m?matchHTML(m)+`<p class="quando">${esc([m.state==='in'?'':m.date.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}),NAMES[m.comp]].filter(Boolean).join(' · '))}</p>`:`<p class="persa">${esc(p.home||'?')} - ${esc(p.away||'?')}</p>${fl.key?'':'<div class="barraSel"><button data-sincro>Cerca su FlashScore</button></div>'}`}
      <button class="bet" data-pick="${p.uid}" data-slip="${s.id}" aria-label="Modifica la giocata"><span><b>${esc(p.text||'Giocata da scrivere')}</b>${p.market?` ${esc(p.market)}`:''}</span>${p.odd?`<i>${p.odd.toFixed(2)}</i>`:''}<b class="st ${rs[i]}">${SAY[rs[i]]}</b></button>${goalLine(p,m)}</div>`}).join('')}</div>
    <div class="barraSel"><button data-carica="${s.id}">+ Screen</button><button data-nuova="${s.id}">+ Partita</button><button data-nome="${s.id}">Rinomina</button><button data-elimina="${s.id}">${sure===s.id?'Sicuro? Elimina':'Elimina'}</button></div>`}</section>`;
}
const slipsHTML=()=>`<div class="wrap rest"><div class="barraSel"><button class="forte" data-carica="">Carica screen</button><button data-vuota>Schedina a mano</button></div>${reading?`<p class="warn">${esc(reading)}</p>`:''}${failed.length?'<p class="warn">Aggiornamento non riuscito. Riprovo da solo tra poco.</p>':''}${riepilogo()}${mine.slips.map(slipHTML).join('')||(reading?'':'<div class="msg"><p>Carica lo screen di una schedina: riconosco le partite e la giocata, e qui segui i risultati. Sul computer puoi anche incollarlo con Ctrl+V.</p></div>')}</div>`;
const newSlip=ps=>({id:uid(),name:'Schedina '+(1+Math.max(0,...mine.slips.map(s=>+s.name.match(/^Schedina (\d+)$/)?.[1]||0))),picks:ps});
const sign=ps=>ps.map(p=>[p.id||plain(p.home+p.away),plain(p.text),plain(p.market)].join()).sort().join('|');
async function takeImages(files,into){
  files=[...files].filter(f=>/^image\//.test(f.type));if(!files.length||reading)return;
  if(view!=='sel')setView('sel');
  let found=0,lost=0,twice=0,bad=0;
  for(const [i,f] of files.entries()){
    reading=`Leggo lo screen${files.length>1?` ${i+1} di ${files.length}`:''}… la prima volta ci vuole qualche secondo in più.`;render();
    try{
      const read=parseSlip(await readWords(f)).filter(p=>p.home&&p.away);if(!read.length){bad++;continue}
      const ps=await Promise.all(read.map(async p=>{const m=await findMatch(p).catch(()=>null);return{uid:uid(),text:p.text,market:p.market,odd:p.odd,home:m?.home.name||p.home,away:m?.away.name||p.away,k:m?key(m.date):p.day,id:m?.id||'',m:m?structuredClone(m):null,group:p.group}}));
      for(const g of Object.values(Object.groupBy(ps,p=>p.group))){
        for(const p of g)delete p.group;
        const s=into&&mine.slips.find(s=>s.id===into);
        if(s){const old=new Set(s.picks.map(p=>sign([p]))),add=g.filter(p=>!old.has(sign([p])));twice+=add.length?0:1;s.picks.push(...add);found+=add.length;lost+=add.filter(p=>!p.id).length}
        else if(mine.slips.some(s=>sign(s.picks)===sign(g)))twice++;
        else{mine.slips.unshift(newSlip(g));found+=g.length;lost+=g.filter(p=>!p.id).length}
      }
    }catch(e){console.warn(e);bad++}
  }
  reading='';save();load(true);
  toast([found&&`${found===1?'1 partita aggiunta':found+' partite aggiunte'}`,lost&&`${lost} da abbinare a mano`,twice&&'Schedina già caricata',bad&&'Uno screen non è leggibile: prova con uno più nitido, o aggiungi le partite a mano'].filter(Boolean).join('. ')+'.');
}
// ---- Finestra per aggiungere o correggere una giocata ----
let ed=null;
function openEdit(sid,pid){
  const s=mine.slips.find(s=>s.id===sid);if(!s)return;const p=s.picks.find(p=>p.uid===pid);
  ed={sid,pid,p:p?{...p}:{uid:uid(),text:'',market:'',odd:null,home:'',away:'',k:'',id:'',m:null}};
  $('modifica').innerHTML=`<form method="dialog"><div class="testa"><h2>${p?'Modifica la giocata':'Aggiungi una partita'}</h2><button type="button" data-chiudi aria-label="Chiudi">×</button></div>
    <div class="campo">Giorno<input type="hidden" name="k" value="${esc(ed.p.k||today())}"><button type="button" data-cal>${CAL}<span>${esc(dayName(ed.p.k||today()))}</span></button></div>
    <label>Cerca la partita<input type="search" name="q" autocomplete="off" placeholder="Nome di una squadra" value="${esc(ed.p.id?'':ed.p.home)}"></label><div class="trovate" role="group" aria-label="Partite del giorno"></div>
    <label>Giocata<input name="text" list="esiti" autocomplete="off" placeholder="1, X, 2, Più di 2.5, Goal…" value="${esc(ed.p.text)}"></label><datalist id="esiti">${['1','X','2','1X','X2','12','Goal','No goal','Più di 1.5','Più di 2.5','Più di 3.5','Meno di 1.5','Meno di 2.5','Meno di 3.5'].map(x=>`<option>${x}</option>`).join('')}</datalist>
    <label>Mercato (facoltativo)<input name="market" autocomplete="off" value="${esc(ed.p.market)}"></label>
    <label>Quota<input name="odd" inputmode="decimal" autocomplete="off" value="${ed.p.odd?ed.p.odd.toFixed(2):''}"></label>
    <label>Esito<select name="manual"><option value="">Automatico</option><option value="si">Presa</option><option value="no">Persa</option><option value="nulla">Rimborsata</option></select></label>
    <div class="barraSel"><button class="forte" value="ok">Salva</button>${p?'<button type="button" data-togli>Togli dalla schedina</button>':''}</div></form>`;
  $('modifica').querySelector('[name=manual]').value=ed.p.manual||'';
  $('modifica').showModal();searchEdit();
}
let seek=0;
const dayName=k=>(k===today()?'Oggi, ':'')+long(k).replace(/^./,c=>k===today()?c.toLowerCase():c);
// Senza testo mostra tutte le partite del giorno, divise per campionato; scrivendo restano solo quelle che corrispondono.
async function searchEdit(){
  const f=$('modifica').querySelector('form'),box=f.querySelector('.trovate'),n=++seek,q=f.q.value.trim(),cur=ed.p;
  const btn=m=>`<button type="button" data-m="${esc(m.id)}" aria-pressed="${m.id===cur.id}"><small${m.state==='in'?' class="on"':''}>${esc(played(m)&&m.state==='in'?when(m):hm(m.date))}</small>${crest(m.home)}<span>${esc(m.home.name)}</span><b${m.state==='in'?' class="on"':''}>${played(m)?m.home.score+' - '+m.away.score:'-'}</b><span>${esc(m.away.name)}</span>${crest(m.away)}</button>`;
  if(!box.childElementCount)box.innerHTML='<p>Carico le partite…</p>';
  try{
    const f0=f.k.value||today(),ms=await dayMatches(f0);if(n!==seek)return;
    const score=m=>Math.max(sameTeam(q,m.home),sameTeam(q,m.away),plain([m.home.name,m.away.name,m.home.full,m.away.full,NAMES[m.comp]].join(' ')).includes(plain(q))?.9:0);
    ed.list=q?ms.map(m=>[score(m),m]).filter(x=>x[0]>.65).sort((a,b)=>b[0]-a[0]).map(x=>x[1]):ms;
    if(q){const f=await flCerca(q,f0,ed.list);if(n!==seek)return;ed.list=[...ed.list,...f]}
    const groups=[...Map.groupBy(ed.list,m=>m.comp)].sort(([a],[b])=>byPri(a,b));
    box.innerHTML=groups.map(([s,l])=>`<h3>${logo(s,true)}${esc(NAMES[s])}<small>${esc(land(s))}</small></h3>${l.sort((a,b)=>a.date-b.date).map(btn).join('')}`).join('')||`<p>${q?'Nessuna partita con questo nome in quel giorno.':'Nessuna partita in questo giorno.'}</p>`;
    const on=box.querySelector('[aria-pressed=true]');box.scrollTop=on?on.offsetTop-box.offsetTop-40:0;
  }catch{if(n===seek)box.innerHTML='<p>Dati non arrivati, riprova.</p>'}
}
function saveEdit(){
  const f=$('modifica').querySelector('form'),s=mine.slips.find(s=>s.id===ed.sid),p=ed.p;if(!s)return;
  if(!p.id&&!p.home){toast('Scegli prima una partita.');return false}
  p.text=f.text.value.trim();p.market=f.market.value.trim();p.odd=Number(f.odd.value.replace(',','.'))||null;p.manual=f.manual.value||undefined;
  const i=s.picks.findIndex(x=>x.uid===p.uid);if(i<0)s.picks.push(p);else s.picks[i]=p;
  save();load(true);return true;
}
function wireMine(){
  for(const b of document.querySelectorAll('#viste button'))b.onclick=()=>setView(b.dataset.v);
  $('main').addEventListener('click',e=>{
    lastTile=e.target.closest('.match')||lastTile;toggleStar(e);
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if('elimina'in d){if(sure===d.elimina){mine.slips=mine.slips.filter(s=>s.id!==d.elimina);sure='';save();load(true)}else{sure=d.elimina;render();setTimeout(()=>{if(sure===d.elimina){sure='';render()}},4000)}}
    else if('ordina'in d){drawOrder();$('ordina').showModal()}
    else if('carica'in d){$('screen').dataset.into=d.carica;$('screen').value='';$('screen').click()}
    else if('vuota'in d){const s=newSlip([]);mine.slips.unshift(s);save();render();openEdit(s.id)}
    else if('nuova'in d)openEdit(d.nuova);
    else if('pick'in d)openEdit(d.slip,d.pick);
    else if('piega'in d){const s=mine.slips.find(s=>s.id===d.piega);s.shut=!s.shut;save();render()}
    else if('nome'in d){const s=mine.slips.find(s=>s.id===d.nome),h=b.closest('section').querySelector('.nome');const n=prompt('Nome della schedina',s.name)?.trim();if(n){s.name=n.slice(0,40);save();render()}}
  },true);
  $('card').addEventListener('click',toggleStar);
  $('screen').onchange=e=>takeImages(e.target.files,e.target.dataset.into);
  addEventListener('paste',e=>{const f=[...e.clipboardData?.files||[]];if(view==='sel'&&f.length){e.preventDefault();takeImages(f)}});
  addEventListener('dragover',e=>{if(view==='sel')e.preventDefault()});addEventListener('drop',e=>{if(view==='sel'){e.preventDefault();takeImages(e.dataTransfer.files)}});
  const o=$('ordina'),m=$('modifica');
  for(const x of[o,m])x.addEventListener('click',e=>{if(e.target===x||e.target.closest('[data-chiudi]'))x.close()});
  o.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset||{},l=[...shown],mv=(i,j)=>{const s=l[i];setOrder(moveNear(s,l[j],j<i));const li=[...o.querySelectorAll('ol li')].find(x=>x.dataset.s===s);li?.scrollIntoView({block:'nearest'});li?.querySelector(j<i?'[data-su]:enabled,[data-giu]':'[data-giu]:enabled,[data-su]')?.focus()};if(d.su)mv(+d.su,d.su-1);else if(d.giu)mv(+d.giu,+d.giu+1);else if(d.cima)mv(+d.cima,0);else if(d.via){mine.leagues=mine.leagues.filter(s=>s!==l[d.via]);save();drawOrder();render()}else if('azzera'in d){mine.order=[];save();drawOrder();render()}});
  o.addEventListener('change',e=>{const v=e.target.matches('select')&&e.target.value;if(!v)return;if(inFav()){mine.leagues=[...mine.leagues,v];save();drawOrder();render()}else{const near=orderList()[0];extra.add(v);setOrder(moveNear(v,near,true));o.querySelector('ol').scrollIntoView({block:'nearest'})}});
  o.addEventListener('pointerdown',e=>{
    const h=e.target.closest('.presa'),li=h?.closest('li');if(!li)return;e.preventDefault();h.setPointerCapture(e.pointerId);li.classList.add('mossa');
    const mv=e=>{const b=o.getBoundingClientRect();if(e.clientY>b.bottom-50)o.scrollTop+=14;else if(e.clientY<b.top+50)o.scrollTop-=14;const t=[...li.parentNode.children].find(x=>x!==li&&e.clientY>x.getBoundingClientRect().top&&e.clientY<x.getBoundingClientRect().bottom);if(t)t.getBoundingClientRect().top<li.getBoundingClientRect().top?t.before(li):t.after(li)};
    const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);const now=[...o.querySelectorAll('ol li[data-s]')].map(x=>x.dataset.s),s=li.dataset.s;const i=shown.indexOf(s),j=now.indexOf(s);if(i===j)drawOrder();else setOrder(moveNear(s,shown[j],j<i))};
    h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
  });
  m.addEventListener('input',e=>{if(e.target.matches('[name=q]')){clearTimeout(m.t);m.t=setTimeout(searchEdit,250)}});
  m.addEventListener('click',e=>{
    const c=e.target.closest('[data-cal]');if(c){const f=c.form;return openCal(c,f.k.value,k=>{f.k.value=k;c.querySelector('span').textContent=dayName(k);searchEdit()})}
    const b=e.target.closest('[data-m]');
    if(b){const g=ed.list.find(x=>x.id===b.dataset.m);Object.assign(ed.p,{id:g.id,m:structuredClone(g),home:g.home.name,away:g.away.name,k:key(g.date)});for(const x of m.querySelectorAll('[data-m]'))x.setAttribute('aria-pressed',x===b)}
    if(e.target.closest('[data-togli]')){const s=mine.slips.find(s=>s.id===ed.sid);s.picks=s.picks.filter(x=>x.uid!==ed.p.uid);save();m.close();load(true)}
  });
  m.addEventListener('submit',e=>{e.preventDefault();if(saveEdit()!==false)m.close()});
}
