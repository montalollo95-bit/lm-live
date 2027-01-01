// ---- App dall'icona sul telefono: scorre solo il contenuto (body), la finestra mai. Così barra in basso, sfondo e fascia dell'ora non possono staccarsi: su iPhone dopo uno scorrimento erano rimasti 487 punti più in alto (segnalato dall'utente) ----
if((navigator.standalone||matchMedia('(display-mode:standalone)').matches)&&Math.min(screen.width,screen.height)<=560){
  const R=document.documentElement,B=document.body,vero=window.scrollTo.bind(window);R.classList.add('dentro');
  window.scrollTo=(...a)=>B.scrollTo(...a);window.scrollBy=(...a)=>B.scrollBy(...a);
  // La tastiera può ancora spingere la finestra: appena si chiude si rimette a posto.
  const posto=()=>{if((window.scrollY||window.visualViewport?.offsetTop)&&!document.activeElement?.matches('input,textarea,select'))vero(0,0)};
  addEventListener('focusout',()=>setTimeout(posto,80));addEventListener('scroll',posto,{passive:true});window.visualViewport?.addEventListener('resize',()=>setTimeout(posto,80));
}
// Quanto è sceso e quanto è alto il contenuto, nell'app e nel browser
const paginaChi=()=>document.documentElement.classList.contains('dentro')?document.body:document.scrollingElement;
