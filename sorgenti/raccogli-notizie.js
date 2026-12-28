// Raccoglie titoli, link e testo degli articoli dagli elenchi pubblici (RSS) di TuttoMercatoWeb, citandone la fonte. Lo avvia GitHub (.github/workflows/notizie.yml).
// Uso: node sorgenti/raccogli-notizie.js <cartella>: aggiorna notizie.json (elenco) e a/<codice>.json (un articolo per file, aperto una volta sola). Qui non passa nessun dato dell'utente: i preferiti restano sul telefono.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),DIR=process.argv[2],LISTA=path.join(DIR,'notizie.json'),ART=path.join(DIR,'a');
const MASSIMO=+process.env.MASSIMO||120,PAUSA=1000; // articoli aperti per giro e attesa tra uno e l'altro, per non pesare sul loro sito
const FONTI=['','?s=1','?s=2','?s=seriec','?s=70','?s=ufficiale'].map(x=>'https://www.tuttomercatoweb.com/rss/'+x),GIORNI=7;
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',agrave:'à',egrave:'è',eacute:'é',igrave:'ì',ograve:'ò',ugrave:'ù',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…',ndash:'–',mdash:'—'};
const pulisci=t=>String(t||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,' ').replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi,(a,x,d,n)=>x||d?String.fromCodePoint(x?parseInt(x,16):+d):ENT[n]??a).replace(/\s+/g,' ').trim();
const campo=(x,k)=>pulisci(x.match(new RegExp(`<${k}[^>]*>([\\s\\S]*?)</${k}>`))?.[1]);
function leggi(xml){
  return[...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)].map(([,x])=>({t:campo(x,'title').replace(/^(.{200}\S*).+$/,'$1…'),u:campo(x,'link'),d:Math.floor(Date.parse(campo(x,'pubDate'))/1000),s:campo(x,'description').slice(0,120)}))
    .filter(n=>n.t&&n.d>0&&/^https:\/\/([\w-]+\.)*tuttomercatoweb\.com\//.test(n.u));
}
// Testo dell'articolo: solo il blocco centrale, senza pubblicità, foto e articoli correlati. I titoletti iniziano con "# ".
function articolo(h){
  h=h.replace(/<(script|style|svg|iframe|figure|form)\b[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  const a=h.match(/<div class="text lh-lg[^"]*">/);if(!a)return null;
  const da=a.index+a[0].length,re=/<(\/?)div\b[^>]*>/gi;re.lastIndex=da;let liv=1,fine=-1,m;
  while(liv&&(m=re.exec(h))){liv+=m[1]?-1:1;fine=m.index}
  if(liv)return null;
  const p=h.slice(da,fine).replace(/<h[2-6]\b[^>]*>/gi,'\n\n# ').replace(/<li\b[^>]*>/gi,'\n\n• ').replace(/<br\s*\/?>\s*(?=<br)/gi,'\n\n').replace(/<\/?(p|div|h[2-6]|ul|ol|li|blockquote|table|tr)\b[^>]*>/gi,'\n\n').replace(/<[^>]+>/g,'').split(/\n\n+/).map(x=>pulisci(x).replace(/\s*-?\s*\((?:leggi|clicca) qui[^)]*\)/gi,'')).filter(x=>x&&x!=='#'&&x!=='•');
  if(p.join('').length<80||/riproduzione (è )?(riservata|vietata)/i.test(p.join(' ')))return null;
  const chi=h.match(/<span class="date small">autore<\/span>\s*<br>\s*<b>([\s\S]*?)<\/b>(?:\s*<div>(per [^<]{2,60})<\/div>)?/);
  return{au:chi?pulisci(chi[1]+' '+(chi[2]||'')):'',p};
}
(async()=>{
  let prima=[];try{prima=JSON.parse(fs.readFileSync(LISTA,'utf8')).n||[]}catch{}
  const got=await Promise.allSettled(FONTI.map(async u=>{const r=await fetch(u,{headers:{'user-agent':'lm-live-rss'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(u+' '+r.status);const l=leggi(await r.text());if(!l.length)throw Error(u+' vuoto');return l}));
  for(const g of got)if(g.status==='rejected')console.log('saltato:',g.reason.message);
  if(got.every(g=>g.status==='rejected'))throw Error('nessun elenco letto: tengo quello di prima');
  const ora=Math.floor(Date.now()/1000),tutte=new Map(prima.map(n=>[n.u,n]));
  for(const g of got)for(const n of g.value||[])tutte.set(n.u,{...n,...(({i,x})=>({i,x}))(tutte.get(n.u)||{})});
  const n=[...tutte.values()].filter(x=>x.d>ora-GIORNI*86400&&x.d<ora+3600).sort((a,b)=>b.d-a.d).slice(0,4000);
  // i = codice del file con il testo; x = tentativi non riusciti (dopo 3 resta solo il link).
  fs.mkdirSync(ART,{recursive:true});let nuovi=0,persi=0;
  for(const x of n.filter(x=>!x.i&&(x.x||0)<3).slice(0,MASSIMO)){
    try{
      const r=await fetch(x.u,{headers:{'user-agent':'lm-live-rss'},signal:AbortSignal.timeout(15000)});if(r.status===429||r.status===403){console.log('il sito chiede di fermarsi:',r.status);break}
      const a=r.ok?articolo(await r.text()):null;if(!a)throw Error('testo non trovato');
      const i=crypto.createHash('sha1').update(x.u).digest('hex').slice(0,12);fs.writeFileSync(path.join(ART,i+'.json'),JSON.stringify(a));x.i=i;delete x.x;nuovi++;
    }catch(e){x.x=(x.x||0)+1;persi++;console.log('senza testo:',x.u,e.message)}
    await new Promise(r=>setTimeout(r,PAUSA));
  }
  const vivi=new Set(n.map(x=>x.i+'.json'));for(const f of fs.readdirSync(ART))if(!vivi.has(f))fs.unlinkSync(path.join(ART,f));
  fs.writeFileSync(LISTA,JSON.stringify({at:ora,n}));console.log(`${n.length} notizie, ${nuovi} testi nuovi, ${persi} senza testo`);
})().catch(e=>{console.error(e.message);process.exit(1)});
