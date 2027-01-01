// Allenatori per il racconto dell'anteprima: nomi da Wikidata (licenza libera CC0), tenuti SOLO se gli articoli raccolti negli ultimi giorni li confermano con quella squadra.
// Uso: node sorgenti/raccogli-allenatori.js <cartella delle notizie>: scrive allenatori.json {codice ESPN: nome}. Lo avvia .github/workflows/notizie.yml dopo le notizie. Se Wikidata non risponde resta il file di prima.
const fs=require('fs'),path=require('path'),DIR=process.argv[2],FILE=path.join(DIR,'allenatori.json');
// codice ESPN: [voce di Wikidata, nome usato dai giornali]
const SQ={103:['Q1543','Milan'],104:['Q2739','Roma'],105:['Q1886','Atalanta'],107:['Q1893','Bologna'],2925:['Q1900','Cagliari'],2572:['Q1120838','Como'],109:['Q2052','Fiorentina'],4057:['Q845043','Frosinone'],3263:['Q2074','Genoa'],110:['Q631','Inter'],111:['Q1422','Juventus|Juve'],112:['Q2609','Lazio'],113:['Q13391','Lecce'],4007:['Q289482','Monza'],114:['Q2641','Napoli'],115:['Q2693','Parma'],3997:['Q8603','Sassuolo'],239:['Q2768','Torino'],118:['Q2798','Udinese'],17530:['Q501245','Venezia'],
  3337:['Q16848949','Cesena'],4050:['Q759482','Cremonese'],2574:['Q6703','Empoli'],119:['Q8639','Verona'],3975:['Q6748','Juve Stabia'],2923:['Q2674','Palermo'],3956:['Q289613','Pisa'],2734:['Q1457','Sampdoria|Samp'],3952:['Q8428','Padova'],2573:['Q8408','Modena'],
  359:['Q9617','Arsenal'],362:['Q18711','Aston Villa'],363:['Q9616','Chelsea'],384:['Q19467','Crystal Palace'],368:['Q5794','Everton'],370:['Q18708','Fulham'],306:['Q19477','Hull'],357:['Q1128631','Leeds'],364:['Q1130849','Liverpool'],382:['Q50602','Manchester City|Man City'],360:['Q18656','Manchester United|Man United'],361:['Q18716','Newcastle'],393:['Q19490','Nottingham'],366:['Q18739','Sunderland'],367:['Q18741','Tottenham'],
  93:['Q8687','Athletic'],1068:['Q8701','Atletico Madrid'],83:['Q7156','Barcellona'],244:['Q8723','Betis'],86:['Q8682','Real Madrid'],89:['Q10315','Real Sociedad'],243:['Q10329','Siviglia'],94:['Q10333','Valencia'],102:['Q12297','Villarreal'],
  131:['Q104761','Leverkusen'],132:['Q15789','Bayern'],124:['Q41420','Borussia Dortmund'],11420:['Q702455','Lipsia'],134:['Q4512','Stoccarda'],174:['Q180305','Monaco'],166:['Q19516','Lille'],176:['Q132885','Marsiglia'],160:['Q483020','Psg|PSG|Paris Saint-Germain'],175:['Q191843','Lens']};
const piano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,''),esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
(async()=>{
  const q=`SELECT ?c ?n ?da WHERE{VALUES ?c{${Object.values(SQ).map(x=>'wd:'+x[0]).join(' ')}}?c p:P286 ?s.?s ps:P286 ?a.FILTER NOT EXISTS{?s pq:P582 ?f}?s pq:P580 ?da.?a rdfs:label ?n.FILTER(lang(?n)="it")}`;
  const r=await fetch('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q),{headers:{'user-agent':'lm-live-news/1.0',accept:'application/sparql-results+json'},signal:AbortSignal.timeout(50000)});if(!r.ok)throw Error('Wikidata '+r.status);
  const w={};for(const x of(await r.json()).results.bindings){const c=x.c.value.split('/').pop();if(!w[c]||w[c].da<x.da.value)w[c]={n:x.n.value,da:x.da.value}}
  const A=fs.readdirSync(path.join(DIR,'a')).map(f=>piano(JSON.parse(fs.readFileSync(path.join(DIR,'a',f),'utf8')).p.join(' '))),out={};
  for(const[id,[c,nome]]of Object.entries(SQ)){
    const k=w[c];if(!k)continue;
    const n=esc(piano(k.n)),cg=esc(piano(k.n).split(' ').slice(1).join(' ')),sq=`(?:${nome})(?![A-Za-z])`,ruolo='(?:allenator\\w*|tecnic[oa]|mister|guidat\\w+ da|squadra di|uomini di|ragazzi di|panchina di)';
    const si=A.filter(t=>new RegExp(n).test(t)&&new RegExp(sq).test(t)&&new RegExp(`${ruolo}[^.]{0,45}${cg}|${cg},? (?:allenatore|tecnico)`,'i').test(t)).length;
    const no=A.filter(t=>new RegExp(`(?:ex (?:tecnico|allenatore)|esoner\\w+|sollevat\\w+|dimission\\w+)[^.]{0,30}${cg}`,'i').test(t)).length;
    if(si>=1&&si>no)out[id]=k.n;console.log(id,nome,k.n,si,no,out[id]?'SI':'-');
  }
  if(Object.keys(out).length)fs.writeFileSync(FILE,JSON.stringify(out));
})().catch(e=>{console.error(e.message);process.exit(0)});
