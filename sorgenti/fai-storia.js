// Archivio delle stagioni passate per il racconto dell'anteprima (racconto.js): un file per squadra in storia/. Da rifare una volta l'anno, a stagione finita.
// Uso, dalla cartella principale: node sorgenti/fai-storia.js <ultima stagione finita, es. 2025 per il 2025/26>. Solo risultati pubblici di ESPN, nessun dato dell'utente.
const fs=require('fs'),ULT=+process.argv[2];if(!ULT)throw Error('manca la stagione');
const ids=[...fs.readFileSync('sorgenti/racconto.js','utf8').match(/const RA=(\{[\s\S]*?\});/)[1].matchAll(/(\d+):'/g)].map(x=>x[1]);
const val=x=>x?.score?.value??x?.score,giorno=d=>Math.round((Date.parse(d.slice(0,10))-Date.UTC(2000,0,1))/864e5);
const leggi=async u=>{for(let i=0;i<3;i++)try{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(r.ok)return(await r.json()).events||[]}catch{}throw Error(u)};
(async()=>{
  fs.mkdirSync('storia',{recursive:true});
  for(const id of ids){
    const G=new Map();
    for(let y=2004;y<=ULT;y+=4)for(const l of await Promise.all([y,y+1,y+2,y+3].filter(y=>y<=ULT).map(y=>leggi(`https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${id}/schedule?season=${y}`))))for(const e of l){
      const c=e.competitions[0],h=c.competitors.find(x=>x.homeAway==='home'),a=c.competitors.find(x=>x.homeAway==='away'),slug=e.league?.slug;
      if(!c.status.type.completed||!h||!a||val(h)==null||val(a)==null||!slug||slug==='club.friendly')continue;
      const casa=h.team.id===id,[f,s]=casa?[h,a]:[a,h];G.set(e.id,[giorno(e.date),slug,+casa,+val(f),+val(s),+s.team.id,e.season.year]);
    }
    const g=[...G.values()].sort((a,b)=>a[0]-b[0]),s=[...new Set(g.map(x=>x[1]))];
    fs.writeFileSync(`storia/${id}.json`,JSON.stringify({s,g:g.flatMap(x=>[x[0],s.indexOf(x[1]),...x.slice(2)])}));
  }
  console.log(ids.length,'squadre');
})().catch(e=>{console.error(e.message);process.exit(1)});
