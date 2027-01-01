// ---- Stemmi con parti scure (MK Dons, Juventus...) sui fondi scuri: bordo bianco disegnato dentro l'immagine (chiesto dall'utente). Il filo fatto con i filtri CSS sul suo iPhone non si vede ----
// Si guarda solo il contorno del disegno: se almeno un decimo è scuro serve il bordo, gli altri stemmi non cambiano.
const orli=new Map(); // indirizzo -> '' (in corso o non serve) oppure immagine col bordo
async function orloFai(u){
  orli.set(u,'');
  try{
    const i=new Image();i.crossOrigin='anonymous';i.src=u;await i.decode();
    const tela=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d',{willReadFrequently:n<100})]},q=64,[,g]=tela(q);
    const W=i.naturalWidth,H=i.naturalHeight,metti=(x,n,o,dx=0,dy=0)=>{const k=(n-2*o)/Math.max(W,H),w=W*k,h=H*k;x.drawImage(i,(n-w)/2+dx,(n-h)/2+dy,w,h)};
    metti(g,q,0);const d=g.getImageData(0,0,q,q).data,pieno=(x,y)=>x>=0&&y>=0&&x<q&&y<q&&d[(y*q+x)*4+3]>127;let tutti=0,scuri=0;
    for(let y=0;y<q;y++)for(let x=0;x<q;x++)if(pieno(x,y)&&!(pieno(x-1,y)&&pieno(x+1,y)&&pieno(x,y-1)&&pieno(x,y+1))){const p=(y*q+x)*4;tutti++;if(d[p]*.2126+d[p+1]*.7152+d[p+2]*.0722<60)scuri++}
    if(!tutti||scuri/tutti<.1)return;
    const n=324,o=n*.02,[s,a]=tela(n),[c,b]=tela(n);
    metti(a,n,o);a.globalCompositeOperation='source-in';a.fillStyle='#fff';a.fillRect(0,0,n,n);
    for(let k=0;k<16;k++)b.drawImage(s,Math.cos(k*Math.PI/8)*o,Math.sin(k*Math.PI/8)*o);
    metti(b,n,o);const f=c.toDataURL('image/png'),pronta=new Image();pronta.src=f;await pronta.decode();orli.set(u,f);
    if(open)showCard(open);
  }catch{}
}
function crestOrlo(t){
  const u=t.logo&&pic(flGrande(t.logo),324);if(!u)return crest(t,324);
  if(!orli.has(u))orloFai(u);const f=orli.get(u);
  return f?`<span class="crest orlo"><img src="${f}" alt=""></span>`:crest(t,324);
}
