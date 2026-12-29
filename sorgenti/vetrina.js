// ---- Aspetto: colori delle squadre e partita in evidenza ----
// Colore della squadra, mai nero, bianco o giallo: se il primo non va si prova il secondo, poi il blu dell'app.
function tinta(t,riserva){
  for(const c of[t.color,t.alt]){
    if(!/^[0-9a-f]{6}$/i.test(c||''))continue;
    const [r,g,b]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)),max=Math.max(r,g,b),min=Math.min(r,g,b);
    if(max<70||max-min<45||r>170&&g>150&&b<130)continue;
    return'#'+c;
  }
  return riserva;
}
const tinte=m=>`--a:${tinta(m.home,'#2f62ff')};--b:${tinta(m.away,'#2f62ff')}`;
// In evidenza: una partita in corso (prima le preferite, poi per importanza), altrimenti la prossima che inizia.
function evidenza(ms){
  if(view!=='tutte'||day!==null||only)return'';
  const imp=m=>(isFav(m)?0:1000)+(i=>i<0?500:i)(MAIN.indexOf(m.comp)),vive=ms.filter(m=>m.state==='in'),poi=ms.filter(m=>m.state==='pre'&&+m.date>Date.now());
  const m=(vive.length?vive:poi).sort((a,b)=>vive.length?imp(a)-imp(b):a.date-b.date||imp(a)-imp(b))[0];if(!m)return'';
  const min=Math.round((m.date-Date.now())/60000),tra=min<60?`Tra ${Math.max(1,min)} min`:min<1440?`Tra ${Math.floor(min/60)} h${min%60?` ${min%60} min`:''}`:'';
  const lato=(t,w)=>`<div>${crest(t)}<strong>${esc(t.name)}</strong>${dieciRiga(m,w)}</div>`;
  return`<div class="wrap evid"><article class="match grande${m.state==='in'?' viva':''}" style="${tinte(m)}" data-id="${esc(m.id)}" role="button" tabindex="0" aria-haspopup="dialog"><p>${logo(m.comp)}${esc(NAMES[m.comp])}</p>${lato(m.home,'home')}<div class="centro">${m.state==='in'?`<b>${m.home.score} - ${m.away.score}</b><i>${esc(when(m))}</i>`:`<b>${hm(m.date)}</b><i>${tra}</i>`}</div>${lato(m.away,'away')}</article></div>`;
}
