// Striscia dei giorni: scorre con il dito (o trascinando con il mouse), si sceglie toccando.
let stripKey='',stripGiorno='';
const LATO=150; // giorni disegnati prima e dopo quello scelto
function centra(dolce){
  const s=$('strip'),b=s.querySelector('[aria-current]');if(!b||!s.clientWidth)return;
  const x=b.offsetLeft-(s.clientWidth-b.offsetWidth)/2;
  s.scrollTo({left:x,behavior:dolce&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
}
function strip(k){
  const s=$('strip'),t=today();if(stripKey===k+t)return;
  const had=s.contains(document.activeElement),all=[...s.children],i=all.findIndex(b=>b.dataset.go===k),stesso=stripGiorno===t&&i>20&&i<all.length-21;
  stripKey=k+t;stripGiorno=t;
  if(stesso)for(const b of all){const q=b===all[i];b.tabIndex=q?0:-1;q?b.setAttribute('aria-current','date'):b.removeAttribute('aria-current')}
  else s.innerHTML=Array.from({length:LATO*2+1},(_,j)=>{const d=parse(k);d.setDate(d.getDate()+j-LATO);const x=key(d);
    return`<button class="date"${x===k?'':' tabindex="-1"'} data-go="${x}" aria-label="${long(x)}"${x===k?' aria-current="date"':''}>${x===t?'Oggi':d.toLocaleDateString('it-IT',{weekday:'short'})}<b>${d.getDate()}${d.getDate()===1?' '+d.toLocaleDateString('it-IT',{month:'short'}):''}</b></button>`}).join('');
  if(had)s.querySelector('[aria-current]').focus({preventScroll:true});
  centra(stesso);
}
{
  const s=$('strip');let w=0,da=null,mosso=false;
  new ResizeObserver(()=>{if(s.clientWidth!==w){w=s.clientWidth;centra()}}).observe(s);
  s.addEventListener('pointerdown',e=>{mosso=false;if(e.pointerType==='mouse'&&e.button===0)da={x:e.clientX,l:s.scrollLeft}});
  addEventListener('pointermove',e=>{if(!da)return;const d=e.clientX-da.x;if(Math.abs(d)>5&&!mosso){mosso=true;s.classList.add('tira')}if(mosso)s.scrollLeft=da.l-d});
  for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{da=null;s.classList.remove('tira')});
  s.addEventListener('click',e=>{if(mosso){e.stopPropagation();e.preventDefault();mosso=false}},true);
  s.addEventListener('dragstart',e=>e.preventDefault());
}
