// ---- Passare preferiti e schedine a un altro dispositivo: i dati stanno dentro il link, dopo il #, e non vanno a nessun server ----
const zip=async(d,s)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(s)).arrayBuffer());
async function sendMine(){
  if(!mine.slips.length&&!mine.leagues.length&&!mine.order.length&&!Object.keys(mine.teams).length&&!Object.keys(mine.games).length)return toast('Non c\'è ancora niente da passare.');
  const o={l:mine.leagues,o:mine.order,t:mine.teams,g:mine.games,s:mine.slips.map(s=>({...s,picks:s.picks.map(({m,...p})=>p)}))};
  const b=await zip(JSON.stringify(o),new CompressionStream('deflate-raw'));
  const url=location.href.split('#')[0]+'#mio='+btoa(Array.from(b,c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(matchMedia('(pointer:coarse)').matches&&navigator.share)try{return await navigator.share({title:'LM LIVE',url})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast('Link copiato. Mandalo a te stesso e aprilo sull\'altro dispositivo.')}catch{prompt('Copia questo link e aprilo sull\'altro dispositivo',url)}
}
// Dati che arrivano da fuori (link o GitHub): si tiene solo quello che ha la forma giusta.
function cleanMine(o){
  const txt=(x,n=80)=>String(x??'').slice(0,n),code=x=>txt(x,40).replace(/[^\w-]/g,'');
  const slips=(o.s||[]).slice(0,300).map(s=>({id:code(s.id)||uid(),name:txt(s.name,40)||'Schedina',shut:!!s.shut,...(Number(s.puntata)>0&&Number(s.puntata)<=1e6?{puntata:Number(s.puntata)}:{}),picks:(s.picks||[]).slice(0,60).map(p=>({uid:code(p.uid)||uid(),text:txt(p.text),market:txt(p.market),odd:Number(p.odd)||null,home:txt(p.home),away:txt(p.away),k:/^\d{4}-\d\d-\d\d$/.test(p.k)?p.k:'',id:code(p.id),m:null,manual:['si','no','nulla'].includes(p.manual)?p.manual:undefined}))}));
  const leagues=(o.l||[]).filter(s=>flLega(s)||Object.hasOwn(NAMES,s)),teams=Object.fromEntries(Object.entries(o.t||{}).slice(0,500).map(([k,v])=>[code(k),txt(v)]));
  const mt=Object.fromEntries(Object.entries(o.mt||{}).filter(([k,v])=>/^(l|o|[tsg]:[\w-]+)$/.test(k)&&Number.isFinite(v)).slice(0,5000));
  const order=(Array.isArray(o.o)?o.o:[]).filter(s=>Object.hasOwn(NAMES,s));
  return{slips,leagues,order,teams,games:partiteBuone(o.g),mt};
}
// Dal link aperto nel browser, oppure incollato nella finestra Sincronizza.
const inLink=t=>String(t).match(/#mio=([\w-]+)/);
async function takeMine(text){
  const h=inLink(text||location.hash);if(!h)return;
  if(!text)history.replaceState(null,'',location.pathname+location.search);
  try{
    const o=JSON.parse(new TextDecoder().decode(await zip(Uint8Array.from(atob(h[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),new DecompressionStream('deflate-raw'))));
    const {slips,leagues,order,teams,games}=cleanMine(o);
    if(!confirm(`Aggiungo a questo dispositivo ${slips.length===1?'1 schedina':slips.length+' schedine'}, ${leagues.length===1?"1 campionato":leagues.length+" campionati"} e ${Object.keys(teams).length===1?"1 squadra preferita":Object.keys(teams).length+" squadre preferite"}?`))return;
    const ids=new Set(slips.map(s=>s.id));
    mine={mt:mine.mt,order:[...order,...mine.order.filter(x=>!order.includes(x))],leagues:[...leagues,...mine.leagues.filter(x=>!leagues.includes(x))],teams:{...mine.teams,...teams},games:{...mine.games,...games},slips:[...slips,...mine.slips.filter(s=>!ids.has(s.id))]};
    save();setView(slips.length?'sel':'fav');toast('Fatto: preferiti e schedine aggiunti.');
  }catch(e){console.warn(e);toast('Questo link è incompleto o rovinato. Copialo di nuovo dall\'altro dispositivo.')}
}
