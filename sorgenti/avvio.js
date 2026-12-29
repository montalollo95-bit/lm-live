<script>
// La stessa immagine che l'iPhone mostra all'apertura resta ferma dentro l'app finché le partite sono pronte, poi il logo si dissolve e lo stadio lascia spazio all'app: niente nero, niente sfarfallii.
if(navigator.standalone&&screen.width<=500&&innerHeight>innerWidth&&!(()=>{try{return sessionStorage.getItem('ripresa')}catch{}})()){
  document.write('<div id="avvio" aria-hidden="true"><div><img alt="" decoding="sync" src="data:image/webp;base64,__IMG__"><img alt="" decoding="sync" src="data:image/webp;base64,__LOGO__"></div></div>');
  const a=document.getElementById('avvio');a.firstChild.style.height=screen.height+'px';
  const via=()=>{if(!a.isConnected||a.className)return;a.className='via';setTimeout(()=>a.remove(),1300)};
  setTimeout(via,5000); // se la rete non risponde non si resta fermi qui
  const aspetta=ms=>new Promise(r=>setTimeout(r,ms));
  // Si aspetta anche che gli stemmi visibili siano caricati (al massimo un secondo), così non compaiono uno alla volta.
  window.avvioPronto=async()=>{window.avvioPronto=null;await Promise.race([aspetta(1000),Promise.all([document.fonts?.ready,...[...document.images].filter(i=>!a.contains(i)&&i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{}))])]);await aspetta(Math.max(0,600-performance.now()));requestAnimationFrame(()=>requestAnimationFrame(via))};
}
</script>
