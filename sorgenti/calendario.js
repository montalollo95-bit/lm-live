// ---- Calendario ----
const calBox=document.createElement('div');calBox.className='cal';calBox.popover='auto';calBox.setAttribute('role','dialog');calBox.setAttribute('aria-label','Scegli il giorno');
const CAL='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/></svg>';
const short=k=>parse(k).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'});
let cal=null;
function drawCal(focus){
  const {y,m,sel}=cal,first=new Date(y,m,1),t=today(),days=[...Array(42).keys()].map(i=>new Date(y,m,1-(first.getDay()+6)%7+i));
  calBox.innerHTML=`<div class="mese"><button type="button" data-mese="-1" aria-label="Mese precedente">‹</button><b aria-live="polite">${esc(first.toLocaleDateString('it-IT',{month:'long',year:'numeric'}))}</b><button type="button" data-mese="1" aria-label="Mese successivo">›</button></div>
    <div class="giorni">${['lun','mar','mer','gio','ven','sab','dom'].map(d=>`<span>${d}</span>`).join('')}${days.map(d=>{const k=key(d);return`<button type="button" data-k="${k}" class="${d.getMonth()===m?'':'fuori'}${k===t?' oggi':''}"${k===sel?' aria-current="date"':''} aria-label="${esc(long(k))}">${d.getDate()}</button>`}).join('')}</div>
    <button type="button" class="vai" data-k="${t}">Oggi</button>`;
  if(focus)calBox.querySelector(`.giorni [data-k="${focus}"]`)?.focus();
}
// La finestra del calendario va dentro la finestra aperta, altrimenti non si potrebbe toccare.
function openCal(btn,k,done){
  const d=parse(k);cal={y:d.getFullYear(),m:d.getMonth(),sel:k,done,btn};
  (btn.closest('dialog')||document.body).append(calBox);drawCal();calBox.showPopover();
  const b=btn.getBoundingClientRect(),w=calBox.offsetWidth,h=calBox.offsetHeight;
  calBox.style.left=Math.max(8,Math.min(b.left,document.documentElement.clientWidth-w-8))+'px';
  calBox.style.top=Math.max(8,b.bottom+6+h>innerHeight-8&&b.top-h-6>=8?b.top-h-6:Math.min(b.bottom+6,innerHeight-h-8))+'px';
  calBox.querySelector('[aria-current]')?.focus({preventScroll:true});
}
calBox.addEventListener('click',e=>{
  e.stopPropagation();const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mese){const d=new Date(cal.y,cal.m+ +b.dataset.mese,1);cal.y=d.getFullYear();cal.m=d.getMonth();drawCal();calBox.querySelector(`[data-mese="${b.dataset.mese}"]`).focus();return}
  if(b.dataset.k){calBox.hidePopover();cal.btn.focus({preventScroll:true});cal.done(b.dataset.k)}
});
calBox.addEventListener('keydown',e=>{
  const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],k=e.target.closest('.giorni [data-k]')?.dataset.k;if(!n||!k)return;
  e.preventDefault();const x=plus(k,n),d=parse(x);cal.y=d.getFullYear();cal.m=d.getMonth();drawCal(x);
});
// Con il dito, di lato, si cambia mese.
{
  let da=null;
  calBox.addEventListener('touchstart',e=>{da=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  calBox.addEventListener('touchend',e=>{
    if(!da)return;const x=e.changedTouches[0].clientX-da[0],y=e.changedTouches[0].clientY-da[1];da=null;
    if(Math.abs(x)<45||Math.abs(x)<Math.abs(y)*1.5)return;
    e.preventDefault();const d=new Date(cal.y,cal.m+(x<0?1:-1),1);cal.y=d.getFullYear();cal.m=d.getMonth();drawCal();
  });
}
