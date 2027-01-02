const fs=require('fs'),D=process.argv[2]+'/';let s=fs.readFileSync(D+'index.prima-grafica.html','utf8').replace(/\r\n/g,'\n');
const r=(a,b)=>{const n=s.split(a).length;if(n!==2)throw Error('match '+(n-1)+': '+a.slice(0,90));s=s.replace(a,()=>b)};
const cut=(a,z,b)=>{const i=s.indexOf(a),j=s.indexOf(z,i);if(i<0||j<0)throw Error('cut '+a);s=s.slice(0,i)+b+s.slice(j)};
cut('<style>','</style>','<style>\n'+fs.readFileSync(D+'stile.css','utf8'));
r('family=Barlow:wght@400;500;600&family=Barlow+Semi+Condensed:wght@600;700&display=swap','family=Archivo:ital,wdth,wght@0,62..125,400..900;1,62..125,400..900&display=swap');
cut('<header>','<footer',fs.readFileSync(D+'testata.html','utf8'));
const logos=Object.entries(JSON.parse(fs.readFileSync(D+'loghi.json','utf8'))).map(([k,u])=>[k,u.match(/leaguelogos\/soccer\/500\/(\d+)\.png/)?.[1]]).filter(x=>x[1]);
console.log('loghi',logos.length);
r("const FAST=20000","// Numero del logo di ogni campionato su ESPN.\nconst LOGO=Object.fromEntries('"+logos.map(x=>x.join(':')).join(' ')+"'.split(' ').map(x=>x.split(':')));\nconst FAST=20000");
r("const ICON={goal","const logo=s=>LOGO[s]?`<span class=\"logo\"><img src=\"https://a.espncdn.com/i/leaguelogos/soccer/500/${LOGO[s]}.png\" alt=\"\" loading=\"lazy\" onerror=\"this.parentNode.remove()\"></span>`:'';\nconst STADIUM='<svg class=\"stadium\" aria-hidden=\"true\"><use href=\"#stadium\"/></svg>';\nconst ICON={goal");
r("min:d.clock?.displayValue||'',who:","min:d.clock?.displayValue||'',pid:d.ownGoal?null:String(d.athletesInvolved?.[0]?.id||''),who:");
r("return`<div class=\"head\"><button id=\"shut\" aria-label=\"Chiudi\">×</button>${side(m.home)}","return`<div class=\"head\">${STADIUM}<button id=\"shut\" aria-label=\"Chiudi\">×</button><div class=\"duel\">${side(m.home)}");
r("${pens}<small>${esc(when(m))}</small>`","${pens}<small${m.state==='in'?' class=\"on\"':''}>${esc(when(m))}</small>`");
r("${side(m.away)}</div>\n","${side(m.away)}</div></div>\n");
// formazioni in campo
r("ps=(t.roster||[]).map(p=>({n:","ps=(t.roster||[]).map(p=>({id:String(p.athlete?.id||''),pos:p.position?.abbreviation||'',n:");
cut("  const li=p=>`<li><span>${esc(p.n)}","const find=id=>",`  const out=p=>p.out!=null?\`<span class="out" role="img" aria-label="Uscito \${esc(p.out)}">↓ \${esc(p.out)}</span>\`:'';
  const marks=(p,w)=>m[w].events.filter(e=>e.pid&&e.pid===p.id).map(e=>ICON[e.kind]).join('');
  const player=(p,w)=>\`<div class="pl" role="listitem"><span class="n">\${esc(p.n)}<span class="mk">\${marks(p,w)}</span></span><span class="w" title="\${esc(p.who)}">\${esc(p.who.replace(/^\\S{1,2}\\. /,''))}</span>\${out(p)}</div>\`;
  const half=w=>{const t=l.teams[w];if(!t)return\`<p class="half">Formazione non disponibile</p>\`;
    // La squadra di casa attacca verso il basso: portiere in alto, e la sua sinistra è la destra di chi guarda.
    const rows=lines(t).map(r=>w==='home'?r:[...r].reverse()).map(r=>w==='home'?[...r].reverse():[...r].reverse());
    if(w==='away')rows.reverse();
    return\`<div class="half \${w}" role="list" aria-label="Titolari \${esc(m[w].name)}">\${rows.map(r=>\`<div class="row" role="presentation">\${r.map(p=>player(p,w)).join('')}</div>\`).join('')}</div>\`};
  const lab=w=>\`<div class="lab">\${crest(m[w])}\${esc(m[w].name)}<b>\${esc(l.teams[w]?.module)}</b></div>\`;
  const bench=w=>{const ps=(l.teams[w]?.ps||[]).filter(p=>!p.start).sort((a,b)=>(b.in!=null)-(a.in!=null));
    return\`<div><h4>Panchina \${esc(m[w].name)}</h4>\${ps.length?\`<ul>\${ps.map(p=>\`<li><span>\${esc(p.n)}</span><span>\${esc(p.who)}\${marks(p,w)}</span><span>\${p.in!=null?\`<span class="in" role="img" aria-label="Entrato \${esc(p.in)}">↑ \${esc(p.in)}</span>\`:''} \${out(p)}</span></li>\`).join('')}</ul>\`:'Non disponibile'}</div>\`};
  return\`<h3>Formazioni</h3>\${lab('home')}<div class="pitch"><i class="a"></i><i class="b"></i><i class="m"></i><i class="c"></i>\${half('home')}\${half('away')}</div>\${lab('away')}<div class="cols bench">\${bench('home')}\${bench('away')}</div>\`;
}
// Divide i titolari in linee secondo il modulo (portiere, difesa, … attacco); ogni linea va da sinistra a destra.
function lines(t){
  const deep=a=>a==='G'?0:/^(CD|LB|RB)/.test(a)?1:a==='SW'?1.5:/^(DM|LWB|RWB)/.test(a)?2:a==='M'||a==='RCF'||a==='LCF'?4.5:/^AM/.test(a)?4:/^(CM|LM|RM)/.test(a)?3:a==='F'?5.2:5;
  const wide=a=>/-L$/.test(a)?1:/-R$/.test(a)?3:/^L/.test(a)?0:/^R/.test(a)?4:2;
  const ps=t.ps.filter(p=>p.start).sort((a,b)=>deep(a.pos)-deep(b.pos));
  let n=t.module.split('-').map(Number);
  if(ps.length!==11||n.reduce((a,b)=>a+b,0)!==10)n=[...Map.groupBy(ps.slice(1),p=>Math.floor(deep(p.pos))).values()].map(x=>x.length);
  let i=0;return[1,...n].map(k=>ps.slice(i,i+=k).sort((a,b)=>wide(a.pos)-wide(b.pos)));
}
`);
r("rows=lines(t).map(r=>w==='home'?r:[...r].reverse()).map(r=>w==='home'?[...r].reverse():[...r].reverse());","rows=lines(t);\n    if(w==='home')for(const r of rows)r.reverse();");
r("<div class=\"when\">${esc(when(m))}</div>","<div class=\"when${/^\\d/.test(when(m))?' big':''}\">${esc(when(m))}</div>");
// pagina
r("  $('day').textContent=long(k);","  $('day').textContent=long(k);strip(k);");
r("<section id=\"live\"><h2>Live <small>","<section id=\"live\"><div class=\"wrap\"><h2><span>Live</span> <small>");
r("<h3>${esc(land(s))} › ","<h3>${logo(s)}${esc(land(s))} › ");
r("${grid(ms)}`).join('')}</section>`;\n  if(league","${grid(ms)}`).join('')}</div></section>`;\n  html+='<div class=\"wrap rest\">';\n  if(league");
r("<h3>${esc(NAMES[s])}</h3>","<h3>${logo(s)}${esc(NAMES[s])}</h3>");
r("<section><h2>${esc(NAMES[s])}<small>","<section><h2>${logo(s)}${esc(NAMES[s])}<small>");
r("  let html='',live=0,total=0;\n","  let html='',live=0,total=0,warn='';\n");
r("if(failed.length)html+=`<p","if(failed.length)warn=`<p");
r("html+='<div class=\"wrap rest\">';","html+='<div class=\"wrap rest\">'+warn;");
r("html='<div class=\"msg\"><p>Carico le partite…</p></div>'","html='<div class=\"wrap\"><div class=\"msg\"><p>Carico le partite…</p></div>'");
r("  const focus=document.activeElement?.dataset?.id;","  html+='</div>';\n  const focus=document.activeElement?.dataset?.id;");
r("function nearDays(){","// Striscia dei sette giorni: si ridisegna solo quando cambia il giorno scelto.\nlet stripKey='';\nfunction strip(k){\n  const t=today();if(stripKey===k+t)return;stripKey=k+t;\n  const had=$('strip').contains(document.activeElement);\n  $('strip').innerHTML=[-3,-2,-1,0,1,2,3].map(n=>{const d=parse(k);d.setDate(d.getDate()+n);const x=key(d);\n    return`<button class=\"date\" data-go=\"${x}\" aria-label=\"${long(x)}\"${n?'':' aria-current=\"date\"'}>${x===t?'Oggi':d.toLocaleDateString('it-IT',{weekday:'short'})}<b>${d.getDate()}</b></button>`}).join('');\n  if(had)$('strip').querySelector('[aria-current]').focus({preventScroll:true});\n}\n\nfunction nearDays(){");
r("$('prev').onclick","$('strip').onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)};\n$('prev').onclick");
r('<section id="live"><div class="wrap">','<section id="live"><div class="lines" aria-hidden="true">'+['half-way','circle','spot','box l','box r','goal l','goal r','arc a1','arc a2','arc a3','arc a4'].map(c=>'<i class="'+c+'"></i>').join('')+'</div><div class="wrap">');
r("if(league==='all')for(const [p,cs] of Map.groupBy(split(rest),([s])=>land(s)))html+=`<section><h2>${esc(p)}</h2>","if(league==='all'){\n    const lands=[...Map.groupBy(split(rest),([s])=>land(s))],shut=lands.every(([p])=>closed.has(p));\n    if(lands.length>1)html+=`<button class=\"all\" data-all=\"${shut?'open':'shut'}\">${shut?'Apri tutti i Paesi':'Chiudi tutti i Paesi'}</button>`;\n    for(const [p,cs] of lands){const off=closed.has(p);html+=`<section${off?' class=\"shutdown\"':''}><h2><button class=\"fold\" data-fold=\"${esc(p)}\" aria-expanded=\"${!off}\">${esc(p)}<small>${cs.reduce((n,[,ms])=>n+ms.length,0)}</small><span class=\"chev\"></span></button></h2>${off?'':");
r("${grid(ms)}`).join('')}</section>`;\n  else for","${grid(ms)}`).join('')}</section>`}\n  }else for");
r("${off?'':${cs.map","${off?'':cs.map");
r("  const focus=document.activeElement?.dataset?.id;","  const focus=document.activeElement?.dataset?.id,fold=document.activeElement?.dataset?.fold,all0=document.activeElement?.dataset?.all;");
r("  if(open)showCard(open);\n","  if(fold)[...document.querySelectorAll('.fold')].find(a=>a.dataset.fold===fold)?.focus({preventScroll:true});\n  if(all0)document.querySelector('.all')?.focus({preventScroll:true});\n  if(open)showCard(open);\n");
r("const current=()=>","let closed=new Set();     // Paesi chiusi dall'utente in \"Tutto il mondo\"\ntry{closed=new Set(JSON.parse(localStorage.getItem('closed')||'[]'))}catch{}\nfunction setClosed(ps,on){for(const p of ps)on?closed.add(p):closed.delete(p);try{localStorage.setItem('closed',JSON.stringify([...closed]))}catch{}render()}\n\nconst current=()=>");
r("if(k)return go(k);const a=","if(k)return go(k);const f=e.target.closest('[data-fold]');if(f)return setClosed([f.dataset.fold],!closed.has(f.dataset.fold));const al=e.target.closest('[data-all]');if(al)return setClosed([...document.querySelectorAll('.fold')].map(x=>x.dataset.fold),al.dataset.all==='shut');const a=");
s=s.replaceAll('Risultati in diretta','LM LIVE');r('${STADIUM}','');s=s.replace(/const STADIUM=.*\n/,'');
r("in:p.subbedIn?into","in:sub(p.subbedIn)?into");r("out:p.subbedOut?off","out:sub(p.subbedOut)?off");
r("async function loadLineup(m){","const sub=v=>v===true||!!v?.didSub; // ESPN usa sì/no oppure {didSub}\nasync function loadLineup(m){");
r("  const bench=w=>{const ps=(l.teams[w]?.ps||[]).filter(p=>!p.start).sort","  const list=(w,start)=>{const ps=(l.teams[w]?.ps||[]).filter(p=>p.start===start).sort");
r("return`<div><h4>Panchina ${esc(m[w].name)}</h4>","return`<div><h4>${start?'Titolari':'Panchina'} ${esc(m[w].name)}</h4>");
r("</ul>`:'Non disponibile'}</div>`};","</ul>`:`<p>${m.state==='pre'?'Non ancora annunciati.':'Non disponibili.'}</p>`}</div>`};\n  const benches=`<div class=\"cols bench\">${list('home',false)}${list('away',false)}</div>`;\n  // Prima del via ESPN dà i nomi ma non i ruoli: finché mancano, niente campo.\n  if(Object.values(l.teams).some(t=>t.ps.filter(p=>p.start&&p.pos&&p.pos!=='SUB').length<10))return`<h3>Formazioni</h3><p class=\"note\">Le posizioni in campo non sono ancora indicate.</p><div class=\"cols bench\">${list('home',true)}${list('away',true)}</div>${benches}`;");
r("<div class=\"cols bench\">${bench('home')}${bench('away')}</div>`;\n}","${benches}`;\n}");
s=s.replace('</title>','</title>\n<meta name="robots" content="noindex">');
r("$('menu').hidden=!on;$('menuBtn').setAttribute('aria-expanded',on);","$('menu').hidden=!on;$('menuBtn').setAttribute('aria-expanded',on);holdPage(on);");
r("$('menu').addEventListener('toggle',e=>{","// Col menu aperto la pagina sta ferma e il menu, alto al massimo fino al bordo dello schermo, scorre da solo.\nfunction holdPage(on){\n  const h=document.documentElement;\n  if(on){\n    const b=$('menuBtn').getBoundingClientRect();\n    if(!h.classList.contains('hold')){\n      if(b.top<0||innerHeight-b.bottom<300)scrollBy({top:b.top-12,behavior:'instant'});\n      h.style.paddingRight=innerWidth-h.clientWidth+'px';\n    }\n    $('menu').style.maxHeight=Math.max(150,innerHeight-$('menuBtn').getBoundingClientRect().bottom-18)+'px';\n  }else h.style.paddingRight='';\n  h.classList.toggle('hold',on);\n}\naddEventListener('resize',()=>{if(!$('menu').hidden)holdPage(true)});\n$('menu').addEventListener('toggle',e=>{");

r("<span class=\"w\" title=\"${esc(p.who)}\">${esc(p.who.replace(/^\\S{1,2}\\. /,''))}</span>${out(p)}</div>","<span class=\"t\"><span class=\"w\" title=\"${esc(p.who)}\">${esc(p.who.replace(/^\\S{1,2}\\. /,''))}</span>${out(p)}</span></div>");
r("\">${esc(when(m))}</div>${row(m.home,'home')}","\">${esc(when(m)).replace(/\\+.*/,'<small>$&</small>')}</div>${row(m.home,'home')}");
r("$('main').innerHTML=html;","morph($('main'),html);");
r("const logo=s=>LOGO[s]?","const NOLOGO=new Set(); // loghi che non esistono: non si richiedono più\nconst logo=s=>LOGO[s]&&!NOLOGO.has(`https://a.espncdn.com/i/leaguelogos/soccer/500/${LOGO[s]}.png`)?");
r(" onerror=\"this.parentNode.remove()\"","");

// Aggiornamento: un battito ogni 2 secondi guarda se è ora di richiedere i dati, così nessun intoppo può fermarlo.
r("FAST=20000,SLOW=120000","FAST=20000,SLOW=30000,IDLE=120000");
r("run=0,timer,toastTimer","run=0,due=Infinity,toastTimer");
r("async function load(fresh){\n  clearTimeout(timer);\n","const askedAt=new Map(); // campionato -> ultima richiesta riuscita\nasync function load(fresh){\n  due=Date.now()+SLOW; // se qualcosa va storto si riprova comunque\n");
r("  // Dopo il primo caricamento richiede solo i campionati con partite non finite, o non ancora arrivati.\n  const ask=list.filter(s=>!data.has(s)||data.get(s).some(m=>m.state!=='post'));","  // I campionati con partite da finire si richiedono sempre, gli altri un po' meno spesso.\n  const ask=list.filter(s=>!data.has(s)||data.get(s).some(m=>m.state!=='post')||Date.now()-(askedAt.get(s)||0)>SLOW-3000);");
r("data.set(ask[i],r.value);","data.set(ask[i],r.value);askedAt.set(ask[i],Date.now());");
r("function schedule(){\n  clearTimeout(timer);\n  if(document.hidden)return;\n","function schedule(){\n");
r("  if(hot||day===null||current()===today())timer=setTimeout(()=>load(),hot?FAST:SLOW);","  due=now+(document.hidden?IDLE:hot?FAST:SLOW);");
r("document.addEventListener('visibilitychange',()=>document.hidden?clearTimeout(timer):load());","setInterval(()=>{if(Date.now()>=due)load()},2000);\n// Appena si torna sulla pagina, o torna la rete, i dati sono subito freschi.\ndocument.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});\naddEventListener('pageshow',e=>{if(e.persisted)load()});addEventListener('online',()=>load());");
// Live senza campo da calcio, minuto che lampeggia
{const n=s.length;s=s.replace(/<div class="lines" aria-hidden="true">.*?<\/div>/,'');if(s.length===n)throw Error('campo Live non trovato')}
r("<small${m.state==='in'?' class=\"on\"':''}>","<small${m.state==='in'?` class=\"on${/^\\d/.test(when(m))?' minuto':''}\"`:''}>");
// Partita di fianco sul computer, ultime partite, testa a testa, classifica (codice in fianco.js)
{const a=s.indexOf('const find=id=>'),b=s.indexOf('function matchHTML(m){');if(a<0||b<a)throw Error('showCard non trovata');s=s.slice(0,a)+fs.readFileSync(process.argv[2]+'/fianco.js','utf8')+s.slice(b)}
r("return{name:m.shortDisplayName||m.displayName||'?',","return{id:String(m.id||''),name:m.shortDisplayName||m.displayName||'?',");
r("lineups.set(m.id,{at:Date.now(),state:m.state,teams});","lineups.set(m.id,{at:Date.now(),state:m.state,teams,series});");
r("  let teams=null;\n","  let teams=null,series=old?.series;\n");
r("into={},off={};","into={},off={};\n    series=(j.seasonseries||[]).flatMap(x=>x.events||[]).map(oldGame).filter(Boolean);");
r("aria-label=\"Chiudi\">×</button><div class=\"duel\">","aria-label=\"Chiudi\">×</button><p class=\"lega\">${[...new Set([land(m.comp),NAMES[m.comp]])].map(esc).join(' › ')}<span>${esc(m.date.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'}))}, ${hm(m.date)}</span></p><div class=\"duel\">");
r("${side(m.away)}</div></div>\n    ${any?","${side(m.away)}</div></div>${tabsHTML()}\n    ${tab==='ultime'?lastHTML(m):tab==='testa'?h2hHTML(m):tab==='classifica'?tableHTML(m):(any?");
r("Nessun gol o cartellino segnalato.'}</p>`}${lineupHTML(m)}`;","Nessun gol o cartellino segnalato.'}</p>`)+lineupHTML(m)}`;");
r("class=\"match${m.state==='in'?' live':''}\"","class=\"match${m.state==='in'?' live':''}${m.id===open?' sel':''}\"");
r("  if(open)showCard(open);\n  $('status')","  if(open){if(find(open))showCard(open);else if(data.size)closeCard();fitCard()}\n  $('status')");
r("if(e.key==='Escape'&&!$('menu').hidden){showMenu(false);$('menuBtn').focus()}","if(e.key!=='Escape')return;if(!$('menu').hidden){showMenu(false);$('menuBtn').focus()}else if(open&&document.body.classList.contains('side'))closeCard()");
r("e.preventDefault();showCard(e.target.dataset.id)","e.preventDefault();showCard(e.target.dataset.id,true)");
r("$('card').onclick=e=>{","$('card').onclick=e=>{\n  const b=e.target.closest('[data-tab],[data-fil]');\n  if(b){if(b.dataset.tab){tab=b.dataset.tab;for(const [k,f] of facts)if(f.err)facts.delete(k);$('card').scrollTop=0}else fil[b.dataset.set]=b.dataset.fil;return showCard(open)}\n  ");
r("if($('card').open)return;const id=open;open=null;[...document.querySelectorAll('.match')].find(a=>a.dataset.id===id)?.focus({preventScroll:true})","if(!$('card').open)closeCard()");
r("e.target.id==='shut')$('card').close()","e.target.id==='shut')closeCard()");
r("<main id=\"main\"></main>","<div id=\"split\"><main id=\"main\"></main>\n<dialog id=\"card\" aria-label=\"Dettaglio partita\"></dialog></div>");
r("</footer>\n<dialog id=\"card\" aria-label=\"Dettaglio partita\"></dialog>","</footer>");
r("const logo=s=>LOGO[s]&&","// Loghi forniti a mano, salvati in stemmi/.\nconst own=s=>s==='eng.5'?'nationalleague':land(s)==='Mondo'?'mondo':'';\nconst logo=s=>own(s)?`<span class=\"logo\"><img src=\"stemmi/${own(s)}.png\" alt=\"\"></span>`:LOGO[s]&&");
r(", aggiornato alle ${lastOk.toLocaleTimeString('it-IT')}`","`");
r("setInterval(()=>{if(Date.now()>=due)load()},2000)","// Orologio che scorre: ora attuale e da quanto sono arrivati gli ultimi dati.\nfunction tick(){\n  const s=lastOk?Math.max(0,Math.round((Date.now()-lastOk)/1000)):0;\n  $('clock').innerHTML=`<b>${new Date().toLocaleTimeString('it-IT')}</b>${lastOk?` · aggiornato ${s<3?'adesso':s<100?s+' s fa':Math.round(s/60)+' min fa'}`:''}`;\n}\ntick();setInterval(tick,1000);\nsetInterval(()=>{if(Date.now()>=due)load()},2000)");
r("FAST=20000,SLOW=30000","LIVE=10000,FAST=20000,SLOW=30000");
r("// I campionati con partite da finire si richiedono sempre, gli altri un po' meno spesso.","// I campionati con partite in corso (o al fischio d'inizio) si richiedono sempre, gli altri un po' meno spesso.");
r("data.get(s).some(m=>m.state!=='post')||Date.now()","data.get(s).some(m=>m.state==='in'||soon(m))||Date.now()");
r("function schedule(){","const soon=m=>m.state==='pre'&&Math.abs(m.date-Date.now())<15*60000;\n// Partite in corso: ogni 10 secondi. Se ESPN dà errore si rallenta a 20 finché non risponde di nuovo.\nfunction schedule(){");
r("  const hot=failed.length||ms.some(m=>m.state==='in'||(m.state==='pre'&&Math.abs(m.date-now)<15*60000));\n","  const every=failed.length?FAST:ms.some(m=>m.state==='in')?LIVE:ms.some(soon)?FAST:SLOW;\n");
r("document.hidden?IDLE:hot?FAST:SLOW","document.hidden?IDLE:every");
r("if(Date.now()>=due)load()},2000)","if(Date.now()>=due)load()},1000)");
r("  const b=e.target.closest('[data-tab],[data-fil]');\n","  const p=e.target.closest('[data-piu]');if(p)return toggleMore(p);\n  const b=e.target.closest('[data-tab],[data-fil]');\n");
r("  const p=e.target.closest('[data-piu]');","  const o=e.target.closest('[data-gara]');if(o)return openOld(o.dataset.gara);if(e.target.closest('#indietro'))return goBack();\n  const p=e.target.closest('[data-piu]');");
r("×</button><p class=\"lega\">","×</button>${backButton()}<p class=\"lega\">");
r("{weekday:'short',day:'numeric',month:'short'}))}, ${hm","{weekday:'short',day:'numeric',month:'short',...(m.old?{year:'numeric'}:{})}))}, ${hm");
r("${m.state==='pre'?'La partita non è ancora iniziata.':'Nessun gol o cartellino segnalato.'}","${noEvents(m)}");
r("    teams={};\n    for(const t of j.rosters||[]){","    if(m.old)fillOld(m,j);\n    teams={};\n    for(const t of j.rosters||[]){");
// Preferiti, ordine e schedine (codice in scelte.js)
{const a='function matchHTML(m){';if(s.split(a).length!==2)throw Error('matchHTML');s=s.replace(a,()=>fs.readFileSync(D+'scelte.js','utf8')+a)}
r("name:m.shortDisplayName||m.displayName||'?',logo:/^","name:m.shortDisplayName||m.displayName||'?',full:m.displayName||'',logo:/^");
r("async function fetchLeague(slug,k){\n","async function fetchLeague(slug,k){\n  if(slug.includes('@')){const ids=new Set(picks().map(p=>p.id));return(await fetchLeague('all',slug.split('@')[1])).filter(m=>ids.has(m.id))} // giornate delle schedine\n");
r("const slugs=()=>league==='main'?MAIN:[league];","const slugs=()=>view==='sel'?selKeys():view==='fav'?['all']:league==='main'?MAIN:[league];");
r("const ask=list.filter(s=>!data.has(s)||","const ask=list.filter(s=>!data.has(s)||!doneKey(s)&&(");
r("Date.now()-(askedAt.get(s)||0)>SLOW-3000)","Date.now()-(askedAt.get(s)||0)>SLOW-3000))");
r("if(failed.length<ask.length)lastOk","if(failed.length<ask.length||!ask.length)lastOk");
r("  const all=[...data.values()].flat().sort(","  if(view==='sel')keepSnaps();\n  document.body.classList.toggle('v-sel',view==='sel');document.body.classList.toggle('v-fav',view==='fav');for(const b of document.querySelectorAll('#viste button'))b.setAttribute('aria-current',b.dataset.v===view);\n  const all=[...data.values()].flat().filter(m=>view!=='fav'||isFav(m)).sort(");
r("sort(([a],[b])=>league==='main'?MAIN.indexOf(a)-MAIN.indexOf(b):byLand(a,b))","sort(([a],[b])=>(view==='tutte'&&league!=='main'?where.get(a)-where.get(b):0)||byPri(a,b))");
r("  const split=ms=>","  const where=new Map(worldOrder().map((s,i)=>[s,i]));\n  const split=ms=>");
r("  if(league==='all'){","  if(view==='fav')html+=favHTML(rest,grid);else if(league==='all'){");
r("`<h3>${logo(s)}${esc(NAMES[s])}</h3>${grid(ms)}`","`<h3>${logo(s)}${esc(NAMES[s])}${star(s)}</h3>${grid(ms)}`");
r("<small>${esc(land(s))}</small></h2>${grid(ms)}</section>`;\n  if(!data.size","<small>${esc(land(s))}</small>${star(s)}</h2>${grid(ms)}</section>`;\n  if(!data.size");
r("  html+='</div>';\n  const focus","  html+='</div>';if(view==='sel')html=slipsHTML();\n  const focus");
r("  $('day').textContent=long(k);","  $('day').textContent=long(view==='sel'?today():k);");
r("`<div class=\"side\"><span class=\"plate\">${crest(t)}</span>${esc(t.name)}</div>`","`<div class=\"side\"><span class=\"plate\">${crest(t)}</span><span class=\"nomeSq\">${esc(t.name)}${starTeam(t)}</span></div>`");
r("const tile=id=>","let lastTile=null; // la stessa partita può stare in più schedine: conta quella premuta\nconst tile=id=>lastTile?.isConnected&&lastTile.dataset.id===id?lastTile:");
r("const inList=id=>[...data.values()].flat().find(m=>m.id===id);","const inList=id=>[...data.values()].flat().find(m=>m.id===id)||(view==='sel'?copia(picks().find(p=>p.id===id)):undefined);");
r("  if(open){if(find(open))showCard(open);else if(data.size)closeCard();fitCard()}","  if(open){if(find(open))showCard(open);else if(data.size||view==='sel')closeCard();fitCard()}");
r("load(true);\n}\n</script>","wireMine();load(true);\n}\n</script>");
r("<div id=\"toast\"","<dialog id=\"ordina\" class=\"finestra\" aria-label=\"Ordina i campionati\"></dialog>\n<dialog id=\"modifica\" class=\"finestra\" aria-label=\"Giocata\"></dialog>\n<dialog id=\"sincro\" class=\"finestra\" aria-label=\"Sincronizza\"></dialog>\n<input type=\"file\" id=\"screen\" accept=\"image/*\" multiple hidden>\n<div id=\"toast\"");
// Statistiche e passaggio dei dati a un altro dispositivo
{const a='function matchHTML(m){';s=s.replace(a,()=>fs.readFileSync(D+'statistiche.js','utf8')+fs.readFileSync(D+'passa.js','utf8')+fs.readFileSync(D+'sincro.js','utf8')+a)}
r("const TABS={partita:'Partita',ultime:'Ultime partite',","const TABS={partita:'Partita',stat:'Statistiche',ultime:'Ultime',");
r("${tab==='ultime'?","${tab==='stat'?statsHTML(m):tab==='ultime'?");
r("let teams=null,series=old?.series;","let teams=null,series=old?.series,stats=old?.stats;");
r("    if(m.old)fillOld(m,j);\n","    if(m.old)fillOld(m,j);\n    stats=readStats(j);\n");
r("state:m.state,teams,series});","state:m.state,teams,series,stats});");
r("<button data-vuota>Schedina a mano</button></div>","<button data-vuota>Schedina a mano</button>${syncBtn()}</div>");
r("else if('ordina'in d)","else if('ordina'in d)");
r("wireMine();load(true);","wireMine();load(true);takeMine();wireSync();addEventListener('hashchange',()=>takeMine());");
r("  html+='<div class=\"wrap rest\">'+warn;","  html+='<div class=\"wrap rest\">'+warn;const ordBtn='<button data-ordina>Ordina i campionati</button>';if(view==='tutte'&&(league==='main'||league==='all')&&data.size)html+=`<div class=\"barraSel comandi\">${ordBtn}${league==='all'?'<!--paesi-->':''}</div>`;");
r("if(lands.length>1)html+=`<button class=\"all\"","if(lands.length>1)html=html.replace('<!--paesi-->',`<button class=\"all\"");
r("'Apri tutti i Paesi':'Chiudi tutti i Paesi'}</button>`;","'Apri tutti i Paesi':'Chiudi tutti i Paesi'}</button>`);");
// Ordine di partenza: prima i grandi Paesi europei, poi gli altri a scalare
r("const byLand=(a,b)=>(!PLACE[a]-!PLACE[b])||land(a).localeCompare(","const LANDS='Italia,Inghilterra,Spagna,Germania,Francia,Europa,Portogallo,Paesi Bassi,Belgio,Turchia,Scozia,Austria,Grecia,Danimarca,Norvegia,Svezia,Russia,Mondo,Sud America,Brasile,Argentina,Nord e Centro America,Stati Uniti,Messico,Asia,Arabia Saudita,Giappone,Australia,Africa,Uruguay,Colombia,Cile,Ecuador,Paraguay,Perù,Bolivia,Venezuela,Cina,India,Sudafrica,Costa Rica,Honduras,Guatemala,El Salvador,Canada,Oceania'.split(',');\nconst landAt=s=>{const i=LANDS.indexOf(land(s));return i<0?LANDS.length:i};\nconst byLand=(a,b)=>(!PLACE[a]-!PLACE[b])||landAt(a)-landAt(b)||land(a).localeCompare(");
r("const MAIN=['ita.1','ita.2','ita.coppa_italia','uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ger.1','fra.1','por.1','ned.1'];","const MAIN=['ita.1','eng.1','esp.1','ger.1','fra.1','uefa.champions','uefa.europa','uefa.europa.conf','por.1','ned.1','ita.2','ita.coppa_italia'];");
{const a='function matchHTML(m){';s=s.replace(a,()=>fs.readFileSync(D+'calendario.js','utf8')+a)}
r("$('pick').value=k;","if($('pick').value!==k){$('pick').value=k;$('pick').innerHTML=CAL+'<span>'+esc(short(k))+'</span>';$('pick').setAttribute('aria-label','Scegli una data: '+short(k))}");
r("$('pick').onchange=e=>e.target.value&&go(e.target.value);","$('pick').onclick=()=>openCal($('pick'),current(),go);");
r('<meta name="robots" content="noindex">','<meta name="robots" content="noindex">\n<link rel="manifest" href="manifest.json">\n<link rel="icon" type="image/png" href="stemmi/icona192.png">\n<link rel="apple-touch-icon" href="stemmi/icona180.png">\n<meta name="apple-mobile-web-app-title" content="LM LIVE">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">');
{const i=s.indexOf('const logo=s=>'),j=s.indexOf('\n',i);if(i<0)throw Error('logo');s=s.slice(0,i)+fs.readFileSync(D+'loghi-scuri.js','utf8').trim()+s.slice(j)}
r("if(p){NOLOGO.add(e.target.getAttribute('src'));p.remove()}","if(p){const u=e.target.getAttribute('src'),d=u.match(/500-dark\\/(\\d+)/);if(d){NODARK.add(d[1]);p.classList.add('filo');e.target.src=u.replace('500-dark','500')}else{NOLOGO.add(u);p.remove()}}");
r("<span>${esc(t.name)}</span></div>\n    <div class=\"score","<span>${esc(t.name)}</span>${fresh&&g[w]?'<b class=\"gol\">GOAL</b>':''}</div>\n    <div class=\"score");
r("<article class=\"match${m.state==='in'?' live':''}","<article class=\"match${m.state==='in'?' live':''}${fresh?' rete':''}");
// Gol solo per partite in corso (o appena finite mentre erano in corso), non per risultati pubblicati già finiti.
r("if(old&&(h>old[0]||a>old[1]))","if(old&&(m.state==='in'||old[2])&&(h>old[0]||a>old[1]))");
r("scores.set(m.id,[h,a]);","scores.set(m.id,[h,a,m.state==='in']);");
r("wireMine();load(true);takeMine();",fs.readFileSync(process.argv[2]+'/aggiorna.js','utf8').replace('__VERS__',Math.floor(Date.now()/1000))+"wireMine();load(true);takeMine();");
// Un Paese può comparire in più punti, se i suoi campionati sono stati separati.
r("const lands=[...Map.groupBy(split(rest),([s])=>land(s))],shut=lands.every(([p])=>closed.has(p));","const lands=[];for(const x of split(rest)){const p=land(x[0]),z=lands.at(-1);if(z?.[0]===p)z[1].push(x);else lands.push([p,[x],lands.some(y=>y[0]===p)?p+'·'+x[0]:p])}const shut=lands.every(([,,q])=>closed.has(q));");
r("for(const [p,cs] of lands){const off=closed.has(p);","for(const [p,cs,q] of lands){const off=closed.has(q);");
r('data-fold="${esc(p)}"','data-fold="${esc(q)}"');
r("(Array.isArray(o.o)?o.o:[]).filter(s=>Object.hasOwn(NAMES,s))","(Array.isArray(o.o)?o.o:[]).filter(s=>typeof s==='string'&&Object.hasOwn(NAMES,s.replace(/^w:/,'')))");
{const a=s.indexOf('// Striscia dei sette giorni'),b=s.indexOf('function nearDays(){');if(a<0||b<a)throw Error('striscia');s=s.slice(0,a)+fs.readFileSync(process.argv[2]+'/striscia.js','utf8')+s.slice(b)}
r("function go(k){day=k===today()?null:k;load(true)}","function go(k){day=k===today()?null:k;load(true);centra(true)}");
// Cronologia al posto dei due riquadri con gol e cartellini.
r("function cardHTML(m){",fs.readFileSync(process.argv[2]+'/crono.js','utf8')+"function cardHTML(m){");
r("  const list=t=>`<ul aria-label=\"${esc(t.name)}\">${t.events.map(e=>`<li>${ICON[e.kind]}<span>${esc(e.who)}</span><b>${esc(e.min)}</b></li>`).join('')}</ul>`;\n","");
r("  const any=m.home.events.length+m.away.events.length;\n","");
r("(any?`<div class=\"cols\">${list(m.home)}${list(m.away)}</div>`:`<p class=\"none\">${noEvents(m)}</p>`)","(cronoHTML(m)||`<p class=\"none\">${noEvents(m)}</p>`)");
r("t=k.clock?.displayValue||'';if(a)into","t=minuto(k);if(a)into");
r("stats=old?.stats;\n","stats=old?.stats,flow=old?.flow;const segno=segnoDi(m);\n");
r("    stats=readStats(j);\n","    stats=readStats(j);flow=readFlow(j);\n");
r("teams,series,stats});","teams,series,stats,flow,segno});");
r("Date.now()-old.at<(old.teams?55000:5000)))return;","Date.now()-old.at<(old.teams&&(old.segno===segnoDi(m)||m.old)?55000:5000)))return; // un gol o un cartellino nuovo: si rilegge subito");
r("async function loadLineup(m){","const segnoDi=m=>[m.state,m.home.score,m.away.score,m.home.events.length,m.away.events.length].join();\nasync function loadLineup(m){");
// Formazioni in una scheda propria.
r("const TABS={partita:'Partita',","const TABS={partita:'Partita',forma:'Formazioni',");
r("${tab==='stat'?statsHTML(m):","${tab==='forma'?lineupHTML(m):tab==='stat'?statsHTML(m):");
r("<p class=\"none\">${noEvents(m)}</p>`)+lineupHTML(m)}","<p class=\"none\">${noEvents(m)}</p>`)}");
s=s.replaceAll('`<h3>Formazioni</h3>','`');
// Partita in diretta aperta: statistiche, cronologia e formazioni si rileggono ogni 10 secondi
r("(old.segno===segnoDi(m)||m.old)?55000:5000)","(old.segno===segnoDi(m)||m.old)?(m.state==='in'?9000:55000):5000)");
// Ingresso ESPN più rapido per le partite in corso.
r("clock:e.status.displayClock,home:side('home')","clock:e.status.displayClock,per:e.status.period,home:side('home')");
r("function compare(ms){",fs.readFileSync(D+'veloce.js','utf8')+"function compare(ms){");
r("if(r.status==='fulfilled'){data.set(ask[i],r.value);","if(r.status==='fulfilled'){r.value.forEach(daTabellone);data.set(ask[i],r.value);");
// FlashScore per le partite in schedina che ESPN non ha.
r("\nreadMine();\n","\n"+fs.readFileSync(D+'flash.js','utf8')+"readMine();\n");
r("return!p?'Altre competizioni':","return!p?TERRA[s]||'Altre competizioni':");
r("const ids=new Set(picks().map(p=>p.id));return(await fetchLeague('all',slug.split('@')[1])).filter(m=>ids.has(m.id))}","const d=slug.split('@')[1],mie=picks().filter(p=>p.k===d&&p.id),ids=new Set(picks().map(p=>p.id)),fs=[...new Set(mie.map(p=>p.id).filter(isFl))],[a,b]=await Promise.all([mie.some(p=>!isFl(p.id))||!fs.length?fetchLeague('all',d):[],fs.length?flPartite(fs):[]]);return[...a.filter(m=>ids.has(m.id)),...b]}");
r("async function loadLineup(m){\n","async function loadLineup(m){\n  if(isFl(m.id))return; // di queste partite c'è solo il risultato\n");
r("function noEvents(m){\n","function noEvents(m){\n  if(isFl(m.id)&&m.state!=='pre')return flNiente(m);\n");
r("</div></div>${tabsHTML()}","</div></div>${tabsHTML(isFl(m.id))}");
r("const tabsHTML=()=>`","const tabsHTML=solo=>`");r("Object.entries(TABS).map(([k,n])=>`<button data-tab=","Object.entries(TABS).filter(([k])=>!solo||FLTABS.includes(k)).map(([k,n])=>`<button data-tab=");
r("if(p.m)p.m.date=new Date(p.m.date)}","if(p.m){p.m.date=new Date(p.m.date);flNome(p.m)}}");
r("  if(news.length)toast(news.join(' · '));\n  schedule();","  if(news.length)toast(news.join(' · '));\n  schedule();flRitrova();");
// Riga rossa e avviso solo per i gol appena fatti. Se la partita non si guardava da più di un minuto (app chiusa, altra vista), vale solo un gol segnato negli ultimi due minuti di gioco.
r("function compare(ms){","const minuti=t=>{const [a,b]=String(t||'').match(/\\d+/g)||[];return a==null?NaN:+a+(+b||0)};\nconst appena=(m,w)=>m.state==='in'&&m[w].events.some(e=>e.kind==='goal'&&minuti(m.clock)-minuti(e.min)<=1&&minuti(m.clock)>=minuti(e.min)&&m.clock.includes('+')===e.min.includes('+'));\nfunction compare(ms){");
r("const old=scores.get(m.id),h=m.home.score,a=m.away.score;","const old=scores.get(m.id),h=m.home.score,a=m.away.score,visto=old&&Date.now()-old[3]<60000;\n    if(old&&!visto&&!(h>old[0]&&appena(m,'home')||a>old[1]&&appena(m,'away'))){if(h!==old[0]||a!==old[1])goals.delete(m.id);scores.set(m.id,[h,a,m.state==='in',Date.now()]);continue}");
r("scores.set(m.id,[h,a,m.state==='in']);","scores.set(m.id,[h,a,m.state==='in',Date.now()]);");
// Sezione Notizie: niente partite da caricare, solo i titoli delle squadre preferite.
r("function matchHTML(m){",fs.readFileSync(D+'notizie.js','utf8')+"function matchHTML(m){");
r("const slugs=()=>view==='sel'?selKeys():","const slugs=()=>view==='news'?[]:view==='sel'?selKeys():");
r("$('day').textContent=long(view==='sel'?today():k)","$('day').textContent=long(view==='sel'||view==='news'?today():k)");
r("document.body.classList.toggle('v-sel',view==='sel');","document.body.classList.toggle('v-sel',view==='sel');document.body.classList.toggle('v-news',view==='news');");
r("if(view==='sel')html=slipsHTML();","if(view==='sel')html=slipsHTML();else if(view==='news')html=nzHTML();");
r("  $('status').textContent=lastOk?","  $('status').textContent=view==='news'?'Notizie delle mie squadre':lastOk?");
r("const s=lastOk?Math.max(0,Math.round((Date.now()-lastOk)/1000)):0;","const agg=view==='news'?nz.at:lastOk,s=agg?Math.max(0,Math.round((Date.now()-agg)/1000)):0;");
r("</b>${lastOk?` · aggiornato","</b>${agg?` · aggiornato");
r('<dialog id="sincro"','<dialog id="notizia" class="finestra" aria-label="Notizia"></dialog>\n<dialog id="sincro"');
// Preferiti: rotella con squadre e campionati; le partite delle squadre stanno sopra a tutto.
r("function matchHTML(m){",fs.readFileSync(D+'preferiti.js','utf8')+"function matchHTML(m){");
r('<dialog id="sincro"','<dialog id="preferiti" class="finestra" aria-label="I miei preferiti"></dialog>\n<dialog id="sincro"');
r("  if(live)html+=`<section id=\"live\">","  const fav=view==='fav',ora=fav?now.filter(m=>!mia(m)):now;if(fav)html+=favSopra(all.filter(m=>mia(m)&&(!only||m.state==='in')),grid);\n  if(ora.length)html+=`<section id=\"live\">");
r("<small>${live===1?'1 partita':live+' partite'}</small></h2>${split(now)","<small>${ora.length===1?'1 partita':ora.length+' partite'}</small></h2>${split(ora)");
// FlashScore anche nei Preferiti, per quello che ESPN non ha.
r("function matchHTML(m){",fs.readFileSync(D+'flashpref.js','utf8')+"function matchHTML(m){");
r("view==='fav'?['all']:","view==='fav'?['all',...(flServe()?['flfav@'+current()]:[])]:");
r("async function fetchLeague(slug,k){\n","async function fetchLeague(slug,k){\n  if(slug.startsWith('flfav@'))return flPreferite(slug.slice(6));\n");
r("mt:o.mt||{}};for(const s of mine.slips)","mt:o.mt||{}};mine.leagues.forEach(flLega);for(const s of mine.slips)");
// Stella sulla singola partita.
r("aria-label=\"Chiudi\">×</button>${backButton()}<p class=\"lega\">","aria-label=\"Chiudi\">×</button>${trail.length||m.old?backButton():starGame(m)}<p class=\"lega\">");
// Partite di FlashScore: precedenti e classifica (flscheda.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'flscheda.js','utf8')+"function cardHTML(m){\n  if(isFl(m.id)&&!FLTABS.includes(tab))tab='partita';\n  if(isFl(m.id))flNitido(m);\n");
r("<img src=\"${esc(t.logo)}\" alt=\"\">`:shield(t)","<img src=\"${esc(flGrande(t.logo))}\" alt=\"\">`:shield(t)");
r("${tab==='forma'?lineupHTML(m)","${isFl(m.id)&&tab!=='partita'?flScheda(m):tab==='forma'?lineupHTML(m)");
r(":(cronoHTML(m)||",":((isFl(m.id)?flCrono(m):cronoHTML(m))||");
r("()=>getTable(m.comp))","()=>isFl(m.id)?flTabella(m):getTable(m.comp))");
r("${esc(t.name)}${starTeam(t)}</span></div>`;\n  const pens","${esc(t.name)}${isFl(m.id)?'':starTeam(t)}</span></div>`;\n  const pens");
// Mappa dei tiri e campo live (mappe.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'mappe.js','utf8')+"function cardHTML(m){\n");
r("<p class=\"none\">${noEvents(m)}</p>`)}`;","<p class=\"none\">${noEvents(m)}</p>`)+clHTML(m)}`;");
r("flow=readFlow(j);\n","flow=readFlow(j);tiri=readTiri(j);\n");
r("flow=old?.flow;const segno","flow=old?.flow,tiri=old?.tiri;const segno");
r("teams,series,stats,flow,segno}","teams,series,stats,flow,tiri,segno}");
r("    return`<li><b${x>y?' class=\"piu\"':''}>${f(x)}</b><span>${n}</span>","    const mp=k==='totalShots'&&mTiri(m).length>0,su=mp&&tiriDi===m.id;\n    return`<li${mp?' class=\"apriTiri\"':''}><b${x>y?' class=\"piu\"':''}>${f(x)}</b><span>${mp?`<button aria-expanded=\"${su}\">${n}</button>`:n}</span>");
r("<s style=\"width:${t?x/t*100:50}%\"></s></i></li>`});","<s style=\"width:${t?x/t*100:50}%\"></s></i></li>${su?tiriHTML(m):''}`});");
r("$('card').onclick=e=>{\n","$('card').onkeydown=e=>{const g=(e.key==='Enter'||e.key===' ')&&e.target.closest('[data-tiro]');if(g){e.preventDefault();toccaTiro({id:open},g.dataset.tiro)}};\n$('card').onclick=e=>{\n  const g=e.target.closest('[data-tiro]');if(g)return toccaTiro({id:open},g.dataset.tiro);if(e.target.closest('.apriTiri')){tiriDi=tiriDi===open?null:open;tiroSu=null;return showCard(open)}\n");
// Squadre con uomini in meno (dieci.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'dieci.js','utf8')+"function cardHTML(m){\n");
r("${fresh&&g[w]?'<b class=\"gol\">GOAL</b>':''}</div>","${dieciHTML(m,w)}${fresh&&g[w]?'<b class=\"gol\">GOAL</b>':''}</div>");
r("const side=t=>`<div class=\"side\">","const side=(t,w)=>`<div class=\"side\">");
r("${isFl(m.id)?'':starTeam(t)}</span></div>`;\n  const pens","${isFl(m.id)?'':starTeam(t)}</span>${dieciRiga(m,w)}</div>`;\n  const pens");
r("<div class=\"duel\">${side(m.home)}","<div class=\"duel\">${side(m.home,'home')}");
r("</div>${side(m.away)}</div></div>${tabsHTML","</div>${side(m.away,'away')}</div></div>${tabsHTML");
r("visto=old&&Date.now()-old[3]<60000;","visto=old&&Date.now()-old[3]<60000;\n    out.push(...nuoviRossi(m,visto));");
// Avvisi gol (avvisi.js): interruttore nella rotella dei Preferiti.
r("function matchHTML(m){",fs.readFileSync(D+'avvisi.js','utf8')+"function matchHTML(m){");
r("aria-label=\"Chiudi\">×</button></div>\n    <input type=\"search\"","aria-label=\"Chiudi\">×</button></div>${avHTML()}\n    <input type=\"search\"");
// Colori delle squadre nella partita aperta (tinte.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'tinte.js','utf8')+"function cardHTML(m){\n");
r("color:m.color,","color:m.color,alt:m.alternateColor,");
r("<div class=\"head\"><button id=\"shut\"","<div class=\"head\" style=\"${tinte(m)}\"><button id=\"shut\"");
// Nomi lunghi: caratteri più stretti sul telefono, così gli stemmi grandi non li tagliano.
r("${crest(t)}<span>${esc(t.name)}</span>${dieciHTML(m,w)}","${crest(t)}<span${t.name.length>10?` class=\"${t.name.length>13?'lungo lunghissimo':'lungo'}\"`:''}>${esc(t.name)}</span>${dieciHTML(m,w)}");
// Gol: pallone scelto dall'utente e scritta GOAL che lampeggia al posto del nome di chi ha segnato, solo nei primi secondi.
{const i=s.indexOf("const BALL='"),j=s.indexOf('\n',i);if(i<0)throw Error('BALL');s=s.slice(0,i)+"const BALL='<img class=\"ball\" src=\"stemmi/pallone.png\" width=\"20\" height=\"20\" alt=\"Gol\">';"+s.slice(j)}
r("${fresh&&g[w]?'<b class=\"gol\">GOAL</b>':''}</div>","</div>");
r("${esc(t.name)}</span>${dieciHTML(m,w)}</div>","${esc(t.name)}</span>${dieciHTML(m,w)}${fresh&&g[w]&&Date.now()<g.until-GOAL_MS+4000?'<b class=\"lampo\" aria-hidden=\"true\">GOAL</b>':''}</div>");
// Grafico della spinta (spinta.js), classifica in diretta (classdiretta.js), puntata e festa (vincita.js), suono al gol (suono.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'tempi.js','utf8')+fs.readFileSync(D+'spinta.js','utf8')+"function cardHTML(m){\n");
r(":((isFl(m.id)?flCrono(m):cronoHTML(m))||",":spintaHTML(m)+((isFl(m.id)?flCrono(m):cronoHTML(m))||");
r("function tableHTML(m){\n",fs.readFileSync(D+'classdiretta.js','utf8')+"function tableHTML(m){\n");
r("mine=f.val.filter(g=>g.rows.some(r=>ours.includes(r.id)));","mine=inDiretta(m,f.val).filter(g=>g.rows.some(r=>ours.includes(r.id)));");
r("fact(k,3e5,()=>isFl(m.id)?flTabella(m)","fact(k,m.state==='in'?6e4:3e5,()=>isFl(m.id)?flTabella(m)");
r("</span></h4>`:''}<table class=\"tab\">","</span></h4>`:''}${g.diretta?'<p class=\"diretta\"><b>In diretta</b> con i risultati di adesso</p>':''}<table class=\"tab\">");
r("${crest(r)}<span>${esc(r.name)}</span></span></th>","${crest(r)}<span>${esc(r.name)}</span>${cdSegni(r)}</span></th>");
r("function slipHTML(s){\n",fs.readFileSync(D+'vincita.js','utf8')+"function slipHTML(s){\n");
r("${s.shut?'':`\n    <div class=\"grid\">","${s.shut?'':`\n    ${vincitaHTML(s,rs,odd)}<div class=\"grid\">");
r("else if('nome'in d){","else if('puntata'in d)chiediPuntata(d.puntata);\n    else if('nome'in d){");
r("if(view==='sel')keepSnaps();","if(view==='sel'){keepSnaps();festa()}");
r("function matchHTML(m){",fs.readFileSync(D+'suono.js','utf8')+"function matchHTML(m){");
r("</button></div>${avHTML()}\n","</button></div>${suHTML()}${avHTML()}\n");
r("out.push(`Gol! ${m.home.name}","suonaGol(m);out.push(`Gol! ${m.home.name}");
// Forma delle due squadre prima dell'inizio (arrivano.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'arrivano.js','utf8')+"function cardHTML(m){\n");
r(":spintaHTML(m)+((isFl(m.id)",":arrivanoHTML(m)+spintaHTML(m)+((isFl(m.id)");
// Testata con diagonali, luci e alone (modello mandato dall'utente).
r("<div class=\"head\" style=\"${tinte(m)}\">","<div class=\"head\" style=\"${tinte(m)}\">${fondoTestata()}");
r("].map(esc).join(' › ')}<span>${esc(m.date","].map((x,i,l)=>i&&i===l.length-1?`<b>${esc(x)}</b>`:esc(x)).join(' › ')}<span>${esc(m.date");
// Gol a tutta testata (golone.js), scheda del giocatore e della squadra (schede.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'golone.js','utf8')+fs.readFileSync(D+'schede.js','utf8')+"function cardHTML(m){\n");
r("  return`<div class=\"head\" style=\"${tinte(m)}\">${fondoTestata()}","  const gg=goloneHTML(m),tg=gg&&tinta(m[golone.w]);\n  return`<div class=\"head${gg?' segna':''}\" style=\"${gg?`--a:${tg};--b:${tg}`:tinte(m)}\">${fondoTestata()}");
r("${side(m.away,'away')}</div></div>${tabsHTML(","${side(m.away,'away')}</div>${gg}</div>${tabsHTML(");
r("<span class=\"plate\">${crest(t)}</span>","<span class=\"plate\">${crest(t)}${t.id&&!isFl(m.id)?`<button class=\"tocca\" data-squadra=\"${w}\" aria-label=\"Partite di ${esc(t.name)}\"></button>`:''}</span>");
r("suonaGol(m);out.push(","suonaGol(m);golAspetta(m,h>old[0],a>old[1]);out.push(");
r("else if(old&&(h<old[0]||a<old[1])){goals.delete(m.id);","else if(old&&(h<old[0]||a<old[1])){goals.delete(m.id);golVia(m.id);");
r("start:!!p.starter,","start:!!p.starter,nome:p.athlete?.displayName||p.athlete?.shortName||'?',ruolo:RUOLO(p.position?.displayName||''),st:p.stats?.length?Object.fromEntries(p.stats.map(x=>[x.name,x.displayValue??x.value])):null,");
r("${out(p)}</span></div>`;\n","${out(p)}</span>${p.id?`<button class=\"tocca\" data-pl=\"${w}|${esc(p.id)}\" aria-label=\"${esc(p.who)}\"></button>`:''}</div>`;\n");
r(" ${out(p)}</span></li>`)"," ${out(p)}</span>${p.id?`<button class=\"tocca\" data-pl=\"${w}|${esc(p.id)}\" aria-label=\"${esc(p.who)}\"></button>`:''}</li>`)");
r("  if(open===m.id)showCard(m.id);\n}\nfunction lineupHTML(","  if(open===m.id)showCard(m.id);if(gioca?.id===m.id)gcDisegna();\n}\nfunction lineupHTML(");
// Aperta dalla schermata Home l'app arriva fino al bordo: serve per conoscere lo spazio della lineetta dell'iPhone.
r('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"');
// Riquadro a sinistra nelle righe: HT all'intervallo, FT a fine partita, solo D.T.S. dopo i supplementari (chiesto dall'utente); chi usa la voce sente la parola intera.
r("function when(m){","const sigla=m=>{const w=when(m);return/^Finita/.test(w)?`<span aria-label=\"${w}\">${/d\\.t\\.s/.test(w)?'<b class=\"dts\">D.T.S.</b>':'FT'+(/rigori/.test(w)?'<small>rigori</small>':'')}</span>`:w==='Intervallo'||w==='In corso'?`<span aria-label=\"${w}\">${w==='In corso'?'LIVE':'HT'}</span>`:''};\nfunction when(m){");
r("<div class=\"when${/^\\d/.test(when(m))?' big':''}\">${","<div class=\"when${/^\\d/.test(when(m))?' big':sigla(m)?' sigla':''}\">${sigla(m)||");
// Le stesse sigle nella partita aperta, sotto il risultato.
r("const sigla=m=>","const corta=m=>when(m).replace('Finita d.t.s.','D.T.S.').replace(/^Finita(?: ai)?/,'FT').replace(/^Intervallo$/,'HT').replace(/^In corso$/,'LIVE');\nconst sigla=m=>");
r("' minuto':''}\"`:''}>${esc(when(m))}</small>`","' minuto':''}\"`:''} aria-label=\"${esc(when(m))}\">${esc(corta(m))}</small>`");
// Partite e Preferiti: quelle in corso restano nel loro campionato; il riquadro Live si apre solo con il pulsante LIVE (chiesto dall'utente).
r("<button id=\"only\" aria-pressed=\"false\">Solo in corso</button>","<button id=\"only\" aria-pressed=\"false\" aria-label=\"Solo partite in corso\">LIVE</button>");
r("rest=only?[]:all.filter(m=>m.state!=='in')","rest=only?[]:all");
r("ora=fav?now.filter(m=>!mia(m)):now;","ora=!only?[]:fav?now.filter(m=>!mia(m)):now;");
// Senza risultato: trattino a sinistra e al centro l'ora, oppure Rinviata o Annullata (chiesto dall'utente).
r("function matchHTML(m){","const daGiocare=m=>!played(m);\nfunction matchHTML(m){");
r("`<article class=\"match${m.state==='in'?' live':''}","`<article class=\"match${m.state==='in'?' live':daGiocare(m)?/^\\d/.test(when(m))?' pre':' pre parola':''}");
r("?' big':sigla(m)?' sigla':''}\">${sigla(m)||","&&!daGiocare(m)?' big':sigla(m)||daGiocare(m)?' sigla':''}\">${daGiocare(m)?'<span aria-hidden=\"true\">-</span>':sigla(m)||");
r("</span>`:''):''}</div>`;\n  return`<article","</span>`:''):daGiocare(m)&&w==='home'?esc(when(m)):''}</div>`;\n  return`<article");
// Selezionate appena aperte: il minuto vero arriva subito dall'ingresso rapido, senza aspettare il tabellone.
r("lastOk=null;loadedDay=k;render()}","lastOk=null;loadedDay=k;render();if(view==='sel')corri()}");
// Schermata di avvio (iPhone, app aperta dall'icona): vedi avvio.js.
r('<link rel="apple-touch-icon" href="stemmi/icona180.png">','<link rel="apple-touch-icon" href="stemmi/icona180.png">\n<link rel="apple-touch-startup-image" href="avvio/1320x2868.png">'+[[440,956],[402,874],[430,932],[393,852],[390,844],[420,912]].map(([w,h])=>`\n<link rel="apple-touch-startup-image" href="avvio/${w*3}x${h*3}.png" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:3) and (orientation:portrait)">`).join(''));
r("lastOk=new Date();\n  render();","lastOk=new Date();\n  render();window.avvioPronto?.();");
// Frecce sulla grande occasione (aria.js), tempo allo stadio (meteo.js), "Mentre non c'eri" (perso.js).
r("function cardHTML(m){\n",['aria','meteo','perso'].map(f=>fs.readFileSync(D+f+'.js','utf8')).join('')+"function cardHTML(m){\n");
r("${dieciHTML(m,w)}${fresh&&g[w]","${dieciHTML(m,w)}${ariaRiga(m,w)}${fresh&&g[w]");
r(":arrivanoHTML(m)+spintaHTML(m)",":ariaScheda(m)+arrivanoHTML(m)+spintaHTML(m)");
r(", ${hm(m.date)}</span></p>",", ${hm(m.date)}</span>${meteoHTML(m)}</p>");
r("clock:e.status.displayClock,per:e.status.period,","clock:e.status.displayClock,per:e.status.period,posto:c.venue?.address?.city&&c.venue.address.country?[c.venue.address.city,c.venue.address.country]:null,");
r("lastOk=new Date();\n  render();","lastOk=new Date();\n  peConfronta();render();");
r("${syncBtn()}</div>${vuoto?","${syncBtn()}</div>${persoHTML()}${vuoto?");
// Recupero previsto (recupero.js), sbircia (sbircia.js) e scorri tra le partite (scorri.js).
r("function cardHTML(m){\n",fs.readFileSync(D+'recupero.js','utf8')+"function cardHTML(m){\n");
r("${esc(corta(m))}</small>`","${esc(corta(m))}</small>${recuperoHTML(m)}`");
r("tick();setInterval(tick,1000);",fs.readFileSync(D+'sbircia.js','utf8')+fs.readFileSync(D+'scorri.js','utf8')+"tick();setInterval(tick,1000);");
r("Orari nel fuso del tuo dispositivo.</footer>","Orari nel fuso del tuo dispositivo. Meteo: Open-Meteo e MET Norway.</footer>");
// Seguite (segui.js): riga trascinata a destra, sezione sotto i menù di Partite.
r("tick();setInterval(tick,1000);",fs.readFileSync(D+'segui.js','utf8')+"tick();setInterval(tick,1000);");
r("(view==='sel'?copia(picks().find(p=>p.id===id)):undefined);","(view==='sel'&&copia(picks().find(p=>p.id===id))||seTrova(id));");
r("  if(view==='fav')html+=favHTML(rest,grid);else if(","  if(view==='tutte'&&!only)html+=seHTML();\n  if(view==='fav')html+=favHTML(rest,grid);else if(");
// Col LIVE acceso le Seguite stanno sopra il riquadro rosso, come in Partite (chiesto dall'utente)
r("  if(ora.length)html+=`<section id=\"live\">","  if(only&&view==='tutte')html+=`<div class=\"wrap rest segLive\">${seHTML()}</div>`;\n  if(ora.length)html+=`<section id=\"live\">");
// Cronaca scritta (cronaca.js): scheda accanto a "Partita", stessi dati del tabellino, nessuna richiesta in più.
r("function cardHTML(m){\n",fs.readFileSync(D+'cronaca.js','utf8')+"function cardHTML(m){\n");
r("const TABS={partita:'Partita',","const TABS={partita:'Partita',cronaca:'Cronaca',");
r("fil={ultime:'tutte',testa:'tutte'}","fil={ultime:'tutte',testa:'tutte',cronaca:'tutto'}");
r("tiri=readTiri(j);\n","tiri=readTiri(j);cron=readCronaca(j)||cron;\n");
r("stats=readStats(j);","stats=readStats(j,stats);");
r("tiri=old?.tiri;const segno","tiri=old?.tiri,cron=old?.cron;const segno");
r("flow,tiri,segno}","flow,tiri,cron,segno}");
r(":tab==='forma'?lineupHTML(m)",":tab==='cronaca'?cronacaHTML(m):tab==='forma'?lineupHTML(m)");
r("  open=id;morph(c,","  const fermo=open===id?crFermo():null;open=id;morph(c,");
r("  if(c.scrollTop!==y)c.scrollTop=y;loadLineup(m);","  const yy=y+(fermo?.e.isConnected?fermo.e.offsetTop-fermo.y:0);if(c.scrollTop!==yy)c.scrollTop=yy;loadLineup(m);");
r("function patch(a,b){\n","function patch(a,b){\n  if(a.className==='cronaca')crSpazio(a,b);\n");
// Basket e tennis (sport.js): tre palline in alto a destra. Col calcio scelto non cambia nulla.
r("const current=()=>day??today();","let sport='calcio';try{const v=localStorage.getItem('sport');if(['nba','tennis'].includes(v))sport=v}catch{}\nconst current=()=>sport==='calcio'?day??today():spDay??spOggi();");
r("const slugs=()=>view==='news'?[]:","const slugs=()=>sport!=='calcio'||view==='news'?[]:");
r("function render(){\n",fs.readFileSync(D+'sport.js','utf8').replace(/\nsetInterval[\s\S]*$/,'\n')+fs.readFileSync(D+'azioni.js','utf8')+"function render(){\n  spPalline();if(sport!=='calcio')return spRender();document.body.classList.remove('v-sport','v-clas');\n");
r("async function load(fresh){\n","async function load(fresh){\n  if(sport!=='calcio')return spCarica(fresh);\n");
r("function go(k){","function go(k){if(sport!=='calcio'){spDay=k===spOggi()?null:k;load(true);return centra(true)}");
r("$('today').onclick=()=>go(today());","$('today').onclick=()=>go(sport==='calcio'?today():spOggi());");
r("function setView(v){view=v;","function setView(v){if(!v)return;sport='calcio';try{localStorage.setItem('sport',sport)}catch{}view=v;");
r("if(a)showCard(a.dataset.id)};","if(a?.dataset.id)showCard(a.dataset.id)};");
r("e.preventDefault();showCard(e.target.dataset.id,true)}};","if(!e.target.dataset.id)return;e.preventDefault();showCard(e.target.dataset.id,true)}};");
r("tick();setInterval(tick,1000);",'// Dettagli NBA a partita in corso'+fs.readFileSync(D+'sport.js','utf8').match(/\nsetInterval[\s\S]*$/)[0]+"tick();setInterval(tick,1000);");
// Puntina sulle partite già seguite (segui.js), in tutti gli elenchi
r("${m.id===open?' sel':''}\" data-id=","${m.id===open?' sel':''}${seVale(m)&&seTrova(m.id)?' segnata':''}\" data-id=");
for(const c of['<article class="match nb','<article class="tn'])r('return`'+c+'$','return`'+c+"${seVale(m)&&seCe(m.id)?' segnata':''}$");
// Statistiche per tempo (tempi.js): ogni partita si apre sui totali
r("fil={ultime:'tutte'","fil={tempo:'tot',ultime:'tutte'");
r("const fermo=open===id?crFermo():null;open=id;","const fermo=open===id?crFermo():null;if(open!==id)fil.tempo='tot';open=id;");
r('aria-label="Filtra le partite">${Object',`aria-label="\${k==='tempo'?'Parte della partita':'Filtra le partite'}">\${Object`);
// Anteprima della partita (anteprima.js) e racconto in prosa (racconto.js)
r("function cardHTML(m){\n",fs.readFileSync(D+'anteprima.js','utf8')+fs.readFileSync(D+'racconto.js','utf8')+"function cardHTML(m){\n");
r("cron=readCronaca(j)||cron;\n","cron=readCronaca(j)||cron;capi=readCapi(j);\n");
r("cron=old?.cron;const segno","cron=old?.cron,capi=old?.capi;const segno");
r("flow,tiri,cron,segno}","flow,tiri,cron,capi,segno}");
r("||`<p class=\"none\">${noEvents(m)}</p>`)+clHTML(m)}`;","||anteprimaHTML(m)||`<p class=\"none\">${noEvents(m)}</p>`)+clHTML(m)}`;");
// Richieste rimaste appese (pausa dell'iPhone): dopo 15 secondi (22 per la partita, che ne ha 20 per arrivare) non bloccano più (spAppesa in spinta.js) e una risposta in ritardo non conta. fact() aspetta 90 secondi: passa anche da FlashScore e le chiamate dell'utente non vanno mai raddoppiate
r("  if(old&&(old.busy||","  if(old&&(spAppesa(old,22)||");
r("  lineups.set(m.id,{...old,busy:true});","  const giro=Date.now();lineups.set(m.id,{...old,busy:true,da:giro});");
r("  }catch{teams=old?.teams??null}\n","  }catch{teams=old?.teams??null}\n  if(lineups.get(m.id)?.busy&&lineups.get(m.id).da!==giro)return;\n");
r("  if(o&&(o.busy||Date.now()-o.at","  if(o&&(spAppesa(o,90)||Date.now()-o.at");
r("  facts.set(k,{...o,busy:true});","  const giro=Date.now();facts.set(k,{...o,busy:true,da:giro});");
r("  facts.set(k,n);if(open)showCard(open);","  if(facts.get(k)?.busy&&facts.get(k).da!==giro)return;\n  facts.set(k,n);if(open)showCard(open);");
// Cartellini senza nome nel tabellone di ESPN: sono dell'allenatore o della panchina (dieci.js)
r("events:ev.filter(d=>d.scoringPlay||d.redCard||d.yellowCard).map(d=>({","events:ev.filter(d=>d.scoringPlay||d.redCard||d.yellowCard).map(d=>({banco:!d.scoringPlay&&!d.athletesInvolved?.length,");
// Linea lenta (l'utente, 2/1/2027: "se ho la connessione lenta deve funzionare"): stemmi già piccoli da ESPN (160 punti negli elenchi, 324 nella scheda: quelli originali pesano fino a 98 KB l'uno) e richieste che aspettano 20 secondi invece di 9-12
r("const crest=t=>","const pic=(u,n=160)=>u.replace(/^https:\\/\\/a\\.espncdn\\.com\\/(i\\/teamlogos\\/[\\w/-]+\\.png)$/,`https://a.espncdn.com/combiner/i?img=/$1&w=${n}&h=${n}`);\nconst crest=(t,n)=>");
r('<span class="crest">${t.logo?`<img src="${esc(flGrande(t.logo))}" alt="">`','<span class="crest">${t.logo?`<img src="${esc(pic(flGrande(t.logo),n))}" alt="">`');
s=s.replaceAll("&limit=1000`,{signal:AbortSignal.timeout(12000)}","&limit=1000`,{signal:AbortSignal.timeout(20000)}");
r("all/summary?event=${m.id}`,{signal:AbortSignal.timeout(12000)}","all/summary?event=${m.id}`,{signal:AbortSignal.timeout(20000)}");
r("const ask=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)}","const ask=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000)}");
const js=s.match(/<script>([\s\S]*)<\/script>/)[1];new Function(js);console.log('ok');
// Primo disegno il più presto possibile: in testa solo il fondo blu e la schermata di avvio, subito dopo <body> l'immagine, poi tutto lo stile. Senza questo l'iPhone mostra per un attimo la pagina bianca.
r('<meta charset="utf-8">','<meta charset="utf-8">\n<meta name="color-scheme" content="dark light">\n<meta name="theme-color" content="#0b1b3d">\n<style>'+fs.readFileSync(D+'avvio.css','utf8')+'</style>');
s=s.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>\n/,'').replace('<link rel="preconnect" href="https://fonts.googleapis.com">','<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
{const i=s.indexOf('<style>\n'),j=s.indexOf('</style>',i)+8,st=s.slice(i,j);if(i<0||/googleapis/.test(s))throw Error('testa');s=s.slice(0,i)+s.slice(j+1);
r("<body>\n","<body>\n"+fs.readFileSync(D+'avvio.js','utf8').replace('__IMG__',fs.readFileSync('avvio/stadio.webp').toString('base64')).replace('__LOGO__',fs.readFileSync('avvio/marchio.webp').toString('base64'))+st.replace('<style>\n',()=>'<style>\n'+fs.readFileSync(D+'caratteri.css','utf8'))+'\n')}
// Scorrimento dell'app (pagina.js) e stemmi scuri col bordo (orlo.js)
r("function cardHTML(m){\n",fs.readFileSync(D+'orlo.js','utf8')+"function cardHTML(m){\n");
r('<span class="plate">${crest(t)}','<span class="plate">${crestOrlo(t)}');
r("<body>\n","<body>\n<script>\n"+fs.readFileSync(D+'pagina.js','utf8')+"</script>\n");
fs.writeFileSync('index.html',s);
