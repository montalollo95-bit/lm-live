// Raccoglie titoli e link dagli elenchi pubblici (RSS) di TuttoMercatoWeb, citandone la fonte. Lo avvia GitHub (.github/workflows/notizie.yml).
// Uso: node sorgenti/raccogli-notizie.js <file vecchio> <file nuovo>. Qui non passa nessun dato dell'utente: i preferiti restano sul telefono.
const fs=require('fs'),[,,vecchio,nuovo]=process.argv;
const FONTI=['','?s=1','?s=2','?s=seriec','?s=70','?s=ufficiale'].map(x=>'https://www.tuttomercatoweb.com/rss/'+x),GIORNI=7;
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',agrave:'à',egrave:'è',eacute:'é',igrave:'ì',ograve:'ò',ugrave:'ù',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…',ndash:'–',mdash:'—'};
const pulisci=t=>String(t||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,' ').replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi,(a,x,d,n)=>x||d?String.fromCodePoint(x?parseInt(x,16):+d):ENT[n]??a).replace(/\s+/g,' ').trim();
const campo=(x,k)=>pulisci(x.match(new RegExp(`<${k}[^>]*>([\\s\\S]*?)</${k}>`))?.[1]);
function leggi(xml){
  return[...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)].map(([,x])=>({t:campo(x,'title').replace(/^(.{200}\S*).+$/,'$1…'),u:campo(x,'link'),d:Math.floor(Date.parse(campo(x,'pubDate'))/1000),s:campo(x,'description').slice(0,120)}))
    .filter(n=>n.t&&n.d>0&&/^https:\/\/([\w-]+\.)*tuttomercatoweb\.com\//.test(n.u));
}
(async()=>{
  let prima=[];try{prima=JSON.parse(fs.readFileSync(vecchio,'utf8')).n||[]}catch{}
  const got=await Promise.allSettled(FONTI.map(async u=>{const r=await fetch(u,{headers:{'user-agent':'lm-live-rss'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(u+' '+r.status);const l=leggi(await r.text());if(!l.length)throw Error(u+' vuoto');return l}));
  for(const g of got)if(g.status==='rejected')console.log('saltato:',g.reason.message);
  if(got.every(g=>g.status==='rejected'))throw Error('nessun elenco letto: tengo quello di prima');
  const ora=Math.floor(Date.now()/1000),tutte=new Map(prima.map(n=>[n.u,n]));
  for(const g of got)for(const n of g.value||[])tutte.set(n.u,n);
  const n=[...tutte.values()].filter(x=>x.d>ora-GIORNI*86400&&x.d<ora+3600).sort((a,b)=>b.d-a.d).slice(0,4000);
  fs.writeFileSync(nuovo,JSON.stringify({at:ora,n}));console.log(n.length+' notizie');
})().catch(e=>{console.error(e.message);process.exit(1)});
