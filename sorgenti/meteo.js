// ---- Tempo allo stadio (scelto dall'utente: solo gocce o neve accanto ai gradi, sotto la data, senza contorno) ----
// Città dello stadio da ESPN, posizione e tempo da open-meteo.com (gratuito, senza chiave, uso personale). Compare solo se piove o nevica.
const METEO='https://api.open-meteo.com/v1/forecast?',tempi=new Map();
let citta={};try{citta=JSON.parse(localStorage.getItem('citta')||'{}')}catch{}
const METEOPAESI={England:['GB','England'],Scotland:['GB','Scotland'],Wales:['GB','Wales'],'Northern Ireland':['GB','Northern Ireland']};
async function dove([c,p]){
  const k=c+'|'+p;if(k in citta)return citta[k];
  const nome=c.split(',')[0].replace(/-/g,' ').trim(),l=(await ask('https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&name='+encodeURIComponent(nome))).results||[],g=METEOPAESI[p];
  const x=l.find(r=>g?r.country_code===g[0]&&r.admin1===g[1]:plain(r.country)===plain(p));
  citta[k]=x?[+x.latitude.toFixed(2),+x.longitude.toFixed(2)]:null;
  try{localStorage.setItem('citta',JSON.stringify(Object.fromEntries(Object.entries(citta).slice(-400))))}catch{}
  return citta[k];
}
const cheTempo=n=>n>=71&&n<=77||n===85||n===86?'neve':n>=95?'temporale':n>=51&&n<=67||n>=80&&n<=82?'pioggia':'';
async function meteoPrendi(m,c){
  c.busy=true;
  try{
    const q=await dove(m.posto);c.v=null;
    if(q){
      const ora=m.state==='in'?new Date():m.date,g=ora.toISOString(),j=await ask(`${METEO}latitude=${q[0]}&longitude=${q[1]}&timezone=UTC&start_date=${g.slice(0,10)}&end_date=${g.slice(0,10)}&hourly=temperature_2m,weather_code${m.state==='in'?'&current=temperature_2m,weather_code':''}`);
      const i=ora.getUTCHours(),x=j.current||{temperature_2m:j.hourly?.temperature_2m?.[i],weather_code:j.hourly?.weather_code?.[i]},t=cheTempo(x.weather_code);
      if(t&&x.temperature_2m!=null)c.v={t,g:Math.round(x.temperature_2m)||0};
    }
    c.err=false;
  }catch{c.err=true}
  c.at=Date.now();c.st=m.state;c.busy=false;if(open===m.id)showCard(m.id);
}
function meteoHTML(m){
  const gg=(m.date-Date.now())/864e5;if(!m.posto||m.old||gg>14||gg<-80||/POSTPONED|CANCEL/.test(m.code))return'';
  let c=tempi.get(m.id);if(!c)tempi.set(m.id,c={at:0});
  if(!c.busy&&(!c.at||c.st!==m.state||Date.now()-c.at>(c.err?60000:m.state==='post'?1/0:900000)))meteoPrendi(m,c);
  if(!c.v)return'';
  requestAnimationFrame(meteoMuovi);
  return`<span class="meteo"><canvas width="102" height="54" data-t="${c.v.t}" aria-hidden="true"></canvas>${c.v.t} ${c.v.g}°</span>`;
}
// Un solo disegno per volta; la posizione dipende solo dall'orologio, così aggiornando la pagina non fa scatti.
let meteoGira=0;
const meteoCaso=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
function meteoMuovi(){
  cancelAnimationFrame(meteoGira);const c=document.querySelector('#card[open] .meteo canvas');if(!c||document.hidden)return;
  const g=c.getContext('2d'),W=34,H=18,neve=c.dataset.t==='neve',fermo=matchMedia('(prefers-reduced-motion:reduce)').matches,t=fermo?1:performance.now()/1000;
  g.setTransform(3,0,0,3,0,0);g.clearRect(0,0,W,H);g.lineCap='round';
  for(let i=0;i<(neve?20:17);i++){
    const z=.45+.55*meteoCaso(i,1),y=(meteoCaso(i,2)*(H+10)+t*(neve?11:62)*z)%(H+10)-5,x=2+meteoCaso(i,3)*(W-4),s=Math.max(0,Math.min(1,y/4,(H-y)/4));
    if(neve){g.fillStyle=`rgba(255,255,255,${(.45+.5*z)*s})`;g.beginPath();g.arc(x+Math.sin(t*1.3+i)*2,y,.6+.9*z,0,7);g.fill()}
    else{g.strokeStyle=`rgba(214,230,255,${(.4+.5*z)*s})`;g.lineWidth=.7+.5*z;g.beginPath();g.moveTo(x,y);g.lineTo(x-.9*z,y+5.5*z);g.stroke()}
  }
  if(!fermo)meteoGira=requestAnimationFrame(meteoMuovi);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)meteoMuovi()});
