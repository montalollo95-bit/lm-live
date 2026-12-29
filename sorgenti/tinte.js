// ---- Colori delle squadre nella testata della partita aperta (piacciono all'utente lì; la "partita in evidenza" in alto non la vuole) ----
// Mai nero, bianco o giallo: se il primo colore non va si prova il secondo, poi il blu dell'app. I colori chiari si scuriscono, così le scritte bianche si leggono.
function tinta(t){
  for(const c of[t.color,t.alt]){
    if(!/^[0-9a-f]{6}$/i.test(c||''))continue;
    const q=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)),[r,g,b]=q,max=Math.max(...q),min=Math.min(...q);
    if(max<70||max-min<45||r>170&&g>150&&b<130)continue;
    const luce=r*.299+g*.587+b*.114,k=Math.min(1,125/luce);
    return`rgb(${q.map(x=>Math.round(x*k)).join(' ')})`;
  }
  return'#2f62ff';
}
const tinte=m=>`--a:${tinta(m.home)};--b:${tinta(m.away)}`;
