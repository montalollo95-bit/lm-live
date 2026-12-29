// ---- Colori delle squadre nella testata della partita aperta (piacciono all'utente lì; la "partita in evidenza" in alto non la vuole) ----
// Mai nero, bianco o giallo: se il primo colore non va si prova il secondo, poi il blu dell'app. I colori chiari si scuriscono, così le scritte bianche si leggono.
function tinta(t){
  for(const c of[t.color,t.alt]){
    if(!/^[0-9a-f]{6}$/i.test(c||''))continue;
    const q=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)),[r,g,b]=q,max=Math.max(...q),min=Math.min(...q);
    if(min>200)return'rgb(152 167 204)'; // squadre bianche: argento, così stella e scritte si leggono
    if(max<70||max-min<45||r>170&&g>150&&b<130)continue;
    const luce=r*.299+g*.587+b*.114,k=Math.min(1,125/luce);
    if(b===max&&r<b*.3)q[1]=Math.max(g,b*.34); // i blu elettrici di ESPN (0000fa) diventano un blu da maglia
    return`rgb(${q.map(x=>Math.round(x*k)).join(' ')})`;
  }
  return'#2f62ff';
}
const tinte=m=>`--a:${tinta(m.home)};--b:${tinta(m.away)}`;
// Fondo della testata: campo scuro diviso in diagonale, angoli accesi con un filo di luce, stadio sopra (stadio-testata.webp, disegnato da noi).
const fondoTestata=()=>`<svg class="fondo" viewBox="0 0 1600 640" preserveAspectRatio="none" aria-hidden="true"><defs>${[['a',0,1],['b',1,0]].map(([k,x,y])=>`<linearGradient id="f${k}" x1="${x}" x2="${y}" y1="0" y2="0"><stop offset="0" class="s1"></stop><stop offset=".56" class="s2"></stop></linearGradient><linearGradient id="l${k}" x1="${x}" x2="${y}" y1="1" y2="0"><stop offset="0" stop-opacity="0"></stop><stop offset=".5"></stop><stop offset="1" stop-opacity="0"></stop></linearGradient>`).join('')}</defs><g class="ca"><path fill="url(#fa)" d="M0 0H925L690 640H0Z"></path><path class="ang" d="M0 0H300L0 460Z"></path><path class="filo" stroke="url(#la)" d="M299 0L0 459"></path></g><g class="cb"><path fill="url(#fb)" d="M925 0H1600V640H690Z"></path><path class="ang" d="M1600 300V640H1385Z"></path><path class="filo" stroke="url(#lb)" d="M1600 301L1386 640"></path></g></svg>`;
