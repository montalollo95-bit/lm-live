// ---- Recupero previsto (chiesto dall'utente, sempre numeri interi): compare verso il 43' e l'87', prima del tabellone del quarto uomo ----
// Somma dei minuti di gioco fermo visti nelle azioni ESPN. Formula da 612 partite, verificata su 330: sbaglia al massimo di 1 minuto 84 volte su 100 nel primo tempo e 73 su 100 nel secondo.
const RECU=[{fino:42,p:[.1887,.7779,.2627,.8404]},{fino:86,p:[.2645,.7091,.183,3.9994]}];
function recuperoHTML(m){
  const c=spinte.get(m.id);if(m.state!=='in'||!c||c.pagine.flat().length<30||/HALFTIME|EXTRA|OVERTIME|SHOOTOUT|PENALT/.test(m.code))return'';
  const adesso=minuti(m.clock),per=adesso>=86?1:adesso>=42&&adesso<=60&&(m.per||1)===1?0:-1,k=RECU[per];if(!k||m.per>2)return'';
  const tutti=c.pagine.flatMap(p=>p.tempi||[]).filter(x=>x[0]===per);if(!tutti.some(x=>x[1]>=k.fino))return''; // servono tutte le azioni fino a quel minuto
  const q=tutti.filter(x=>x[1]<k.fino).sort((a,b)=>a[1]-b[1]);let da=null,fermi=0,vuoti=0,n=0;
  q.forEach(([,t,s],i)=>{if(i)vuoti+=Math.max(0,t-q[i-1][1]-.75);if(s===1){n++;da??=t}else if(s===2&&da!=null){fermi+=Math.min(8,t-da);da=null}});
  const r=Math.max(1,Math.round(fermi*k.p[0]+vuoti*k.p[1]+n*k.p[2]+k.p[3]));
  return adesso-45*(per+1)>=r?'':`<span class="recu">recupero: circa ${r}'</span>`;
}
