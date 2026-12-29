// ---- Puntata, vincita possibile e festa quando la schedina è presa ----
const euro=n=>n.toLocaleString('it-IT',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})+' €';
const vincita=(s,odd)=>Math.round(s.puntata*odd*100)/100;
function vincitaHTML(s,rs,odd){
  if(!s.picks.length)return'';
  const persa=rs.includes('no'),presa=rs.every(r=>r==='si'||r==='nulla'),senza=s.picks.filter((p,i)=>!p.odd&&rs[i]!=='nulla').length,ok=rs.filter(r=>r==='si'||r==='nulla').length,mancano=s.picks.filter((p,i)=>!/^(si|nulla|no)$/.test(rs[i]));
  const m=mancano.length===1&&liveOf(mancano[0]),nomi=m?`${m.home.name} - ${m.away.name}`:mancano.length===1?`${mancano[0].home} - ${mancano[0].away}`:'';
  const dico=persa?'Schedina persa':presa?'Presa tutta!':senza?`Per la vincita ${senza===1?'manca la quota di 1 partita':`mancano le quote di ${senza} partite`}`:nomi&&ok?`${ok===1?'1 presa':ok+' prese'}, manca solo <strong>${esc(nomi)}</strong>`:`${ok} su ${rs.length} prese`;
  return`<div class="vinci"><button type="button" data-puntata="${s.id}"><small>Puntata</small><b>${s.puntata?euro(s.puntata):'Scrivi'}</b></button><div><small>Quota</small><b>${odd>1?odd.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2}):'-'}</b></div><div class="${persa?'persa':''}"><small>${presa?'Vinti':'Vincita possibile'}</small><b>${s.puntata&&!senza?euro(vincita(s,odd)):'-'}</b></div><ol aria-hidden="true">${rs.map(r=>`<li class="${r}"></li>`).join('')}</ol><p>${dico}</p></div>`;
}
function chiediPuntata(id){
  const s=mine.slips.find(s=>s.id===id),t=s&&prompt('Quanto hai puntato, in euro?',s.puntata?String(s.puntata).replace('.',','):'');if(t==null)return;
  const n=Math.round(Number(t.replace(/[€\s]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'))*100)/100;
  if(!t.trim())delete s.puntata;else if(n>0&&n<=1e6)s.puntata=n;else return toast('Scrivi solo la cifra, per esempio 5 o 2,50.');
  save();render();
}
// La festa parte una volta sola per schedina, su questo dispositivo, se l'ultima partita è di ieri o di oggi.
function festa(){
  if(document.hidden||document.querySelector('dialog[open]'))return;
  let viste;try{viste=JSON.parse(localStorage.getItem('feste')||'[]')}catch{viste=[]}
  for(const s of mine.slips){
    if(!s.picks.length||viste.includes(s.id))continue;
    const rs=s.picks.map(p=>outcome(p,liveOf(p)));if(!rs.includes('si')||!rs.every(r=>r==='si'||r==='nulla'))continue;
    const ult=Math.max(...s.picks.map(quando));if(!(ult<=Date.now()+864e5&&ult>Date.now()-1296e5))continue;
    try{localStorage.setItem('feste',JSON.stringify([...viste,s.id].slice(-300)))}catch{return}
    const odd=s.picks.reduce((a,p,i)=>a*(rs[i]==='nulla'?1:p.odd||1),1),cifra=s.puntata&&s.picks.every((p,i)=>p.odd||rs[i]==='nulla')?euro(vincita(s,odd)):'';
    const d=document.createElement('dialog');d.id='festa';d.setAttribute('aria-label','Schedina presa');
    d.innerHTML=Array.from({length:90},(_,i)=>`<i style="left:${Math.random()*100}%;width:${6+Math.random()*7}px;height:${9+Math.random()*9}px;background:${['#fff','#e4103f','#37d67a','#5aa0ff','#8ff0b4'][i%5]};animation-delay:-${(Math.random()*4).toFixed(2)}s;animation-duration:${(2.8+Math.random()*2.4).toFixed(2)}s"></i>`).join('')+`<h2>PRESA!</h2><p>${esc(s.name)}, ${s.picks.length===1?'1 partita':s.picks.length+' su '+s.picks.length}</p>${cifra?`<strong>${cifra}</strong>`:''}<button type="button">Chiudi</button>`;
    d.onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();return;
  }
}
