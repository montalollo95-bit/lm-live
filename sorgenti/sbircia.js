// ---- Sbircia (chiesto dall'utente): tenendo il dito su una partita si vedono gol, rossi e numeri senza aprirla; togliendo il dito sparisce ----
let sbId=null,sbAtt=0,sbGiro=0,sbFine=0,sbDa=null,sbTop=0,sbSotto=0;
function sbHTML(m){
  const ev=['home','away'].flatMap(w=>m[w].events.filter(e=>e.kind!=='yellow').map(e=>({...e,w}))).sort((a,b)=>a.at-b.at).concat(['home','away'].flatMap(w=>golSenza(m,w,m[w].events.filter(e=>e.kind==='goal').length))),n={home:0,away:0};
  const righe=ev.map(e=>{if(e.kind==='goal')n[e.w]++;return`<li><em>${esc(e.min)}</em>${crest(m[e.w])}<span>${esc(e.banco?bancoMister(m,e.w,e)||bancoNome(m,e):e.who)}${e.senza?` <small>${e.di}</small>`:''}</span>${e.kind==='goal'?`<b>${n.home} - ${n.away}</b>`:'<b class="dieci" role="img" aria-label="espulso">1</b>'}</li>`}).join('');
  const s=lineups.get(m.id)?.stats,num=s?.home&&s.away?[['totalShots','Tiri'],['shotsOnTarget','In porta'],['wonCorners','Angoli']].filter(([k])=>s.home[k]!=null&&s.away[k]!=null).map(([k,t])=>`<div><small>${t}</small><b>${s.home[k]} - ${s.away[k]}</b></div>`).join(''):'';
  const poi=!played(m)?arrivanoHTML(m)||`<p>${/^\d/.test(when(m))?esc(m.date.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}))+', ore '+hm(m.date):esc(when(m))}</p>`:righe?'':'<p>Ancora nessun gol</p>'.replace('Ancora n',m.state==='in'?'Ancora n':'N');
  return matchHTML(m)+(righe?`<ul>${righe}</ul>`:'')+poi+(num?`<div class="num">${num}</div>`:'');
}
function sbDisegna(){
  const m=sbId&&inList(sbId);if(!m)return sbChiudi();
  morph($('sbircia').firstElementChild,sbHTML(m));sbPosto();
}
// Sempre sopra il dito, che altrimenti copre (chiesto dall'utente). Si lascia già il posto ai numeri in arrivo, così il riquadro non si sposta.
function sbPosto(){
  const o=$('sbircia'),b=o.firstElementChild,m=inList(sbId),arriva=!m||isFl(m.id)?0:played(m)?(lineups.get(m.id)?.teams||b.querySelector('.num')?0:72):b.querySelector('.arrivano')||['home','away'].every(w=>facts.get(pastKey(m,w))?.val)?0:215,h=b.offsetHeight+arriva,su=parseFloat(getComputedStyle(o).paddingTop)||10;
  sbTop=Math.min(sbTop,Math.max(su,sbSotto-h));b.style.top=sbTop+'px';
}
function sbApri(a){
  const m=sport==='calcio'&&inList(a.dataset.id);if(!m||open)return;
  sbId=m.id;let o=$('sbircia');
  if(!o){o=document.createElement('div');o.id='sbircia';o.innerHTML='<div></div>';document.body.append(o)}
  if(!isFl(m.id)&&played(m))loadLineup(m); // FlashScore: nessuna chiamata in più
  const r=a.getBoundingClientRect(),b=o.firstElementChild;o.className='';b.style.left=r.left+'px';b.style.width=r.width+'px';
  sbTop=innerHeight;sbSotto=Math.min(r.top-8,sbDa[1]-40);sbDisegna();void o.offsetWidth;o.className='su';
  clearInterval(sbGiro);sbGiro=setInterval(sbDisegna,400);
}
function sbChiudi(){clearTimeout(sbAtt);clearInterval(sbGiro);if(!sbId)return;sbId=null;sbFine=Date.now();$('sbircia').className=''}
$('main').addEventListener('touchstart',e=>{
  clearTimeout(sbAtt);const a=e.target.closest('.match');if(!a||e.touches.length>1)return sbChiudi();
  sbDa=[e.touches[0].clientX,e.touches[0].clientY];sbAtt=setTimeout(()=>sbApri(a),380);
},{passive:true});
$('main').addEventListener('touchmove',e=>{
  if(sbId){e.preventDefault();return} // aperta: la pagina sotto sta ferma
  if(sbDa&&Math.hypot(e.touches[0].clientX-sbDa[0],e.touches[0].clientY-sbDa[1])>9)clearTimeout(sbAtt);
},{passive:false});
$('main').addEventListener('touchend',e=>{if(sbId)e.preventDefault();sbChiudi()},{passive:false});$('main').addEventListener('touchcancel',sbChiudi);
$('main').addEventListener('contextmenu',e=>{if(e.target.closest('.match')&&(sbId||matchMedia('(hover:none)').matches))e.preventDefault()});
document.addEventListener('click',e=>{if(Date.now()-sbFine<400&&e.target.closest('.match')){e.stopPropagation();e.preventDefault()}},true); // il dito che si alza non apre la partita
addEventListener('scroll',()=>clearTimeout(sbAtt),{passive:true,capture:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)sbChiudi()});
