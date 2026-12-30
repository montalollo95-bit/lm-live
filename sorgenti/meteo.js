// ---- Tempo allo stadio (scelto dall'utente: solo gocce o neve accanto ai gradi, sotto la data, senza contorno) ----
// Città dello stadio da ESPN, posizione e tempo da open-meteo.com (gratuito, senza chiave, uso personale). Riserva: api.met.no. Il tempo si vede sempre, non solo con pioggia o neve.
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
const cheTempo=(n,di)=>n>=71&&n<=77||n===85||n===86?'neve':n>=95?'temporale':n>=51&&n<=67||n>=80&&n<=82?'pioggia':n===45||n===48?'nebbia':n===2||n===3?'nuvoloso':n===0||n===1?di?'sole':'sereno':'';
const cheSimbolo=s=>/thunder/.test(s)?'temporale':/snow|sleet/.test(s)?'neve':/rain/.test(s)?'pioggia':/fog/.test(s)?'nebbia':/cloudy/.test(s)?'nuvoloso':/_night|polar/.test(s)?'sereno':'sole';
async function meteoUno(q,ora,viva){ // Open-Meteo: anche le partite già giocate
  const g=ora.toISOString().slice(0,10),r=await fetch(`${METEO}latitude=${q[0]}&longitude=${q[1]}&timezone=UTC&start_date=${g}&end_date=${g}&hourly=temperature_2m,weather_code,is_day${viva?'&current=temperature_2m,weather_code,is_day':''}`,{signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error(r.status);const j=await r.json(),h=j.hourly,i=ora.getUTCHours(),x=j.current||{temperature_2m:h?.temperature_2m?.[i],weather_code:h?.weather_code?.[i],is_day:h?.is_day?.[i]},t=cheTempo(x.weather_code,x.is_day);
  if(!t||x.temperature_2m==null)throw Error('vuoto');return{t,g:Math.round(x.temperature_2m)||0};
}
async function meteoDue(q,ora){ // Istituto meteorologico norvegese (api.met.no): solo da adesso a circa 10 giorni
  const l=(await ask(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${q[0]}&lon=${q[1]}`)).properties?.timeseries||[],x=l.filter(x=>Date.parse(x.time)<=+ora).at(-1),d=x?.data,s=(d?.next_1_hours||d?.next_6_hours||d?.next_12_hours)?.summary?.symbol_code;
  if(!s||+ora-Date.parse(x.time)>7*3600000)throw Error('vuoto');return{t:cheSimbolo(s),g:Math.round(d.instant.details.air_temperature)||0};
}
async function meteoPrendi(m,c){
  c.busy=true;
  try{
    const q=await dove(m.posto);
    if(q){
      const viva=m.state==='in',ora=viva?new Date():m.date;let fatto=false;
      const uno=meteoUno(q,ora,viva).then(v=>{fatto=true;return v});
      // Se il primo servizio non risponde entro 2,5 secondi parte anche il secondo: vale chi arriva prima.
      const due=new Promise((si,no)=>{const via=()=>meteoDue(q,ora).then(si,no);const t=setTimeout(()=>fatto||via(),2500);uno.catch(()=>{clearTimeout(t);via()})});
      c.v=await Promise.any([uno,due]);
    }else c.v=null;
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
  const T=c.dataset.t,nuvola=(x,y,k,a)=>{g.fillStyle=`rgba(226,236,255,${a})`;g.beginPath();g.arc(x-4*k,y+1.5*k,3*k,0,7);g.arc(x,y-1*k,4*k,0,7);g.arc(x+4.5*k,y+1.2*k,3.2*k,0,7);g.rect(x-4*k,y+1*k,8.5*k,3.4*k);g.fill()};
  if(T==='sole'){g.fillStyle=g.strokeStyle='#ffd34d';g.beginPath();g.arc(22,9,3.8,0,7);g.fill();g.lineWidth=1.3;for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.35;g.beginPath();g.moveTo(22+Math.cos(a)*5.6,9+Math.sin(a)*5.6);g.lineTo(22+Math.cos(a)*7.9,9+Math.sin(a)*7.9);g.stroke()}}
  else if(T==='sereno'){g.fillStyle='#f3f0d8';g.beginPath();g.arc(23,9,5.5,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(26,7,4.9,0,7);g.fill();g.globalCompositeOperation='source-over';for(const[x,y,f]of[[11,5,0],[15,12,2]]){g.fillStyle=`rgba(255,255,255,${.55+.4*Math.sin(t*1.6+f)})`;g.beginPath();g.arc(x,y,.9,0,7);g.fill()}}
  else if(T==='nuvoloso'){nuvola(15+Math.sin(t*.5)*2,7,.8,.55);nuvola(22+Math.sin(t*.5+2)*1.5,10,1,.95)}
  else if(T==='nebbia'){g.strokeStyle='#dfe8ff';g.lineWidth=1.6;for(let i=0;i<3;i++){const d=Math.sin(t*.7+i*2)*2;g.beginPath();g.moveTo(12+d,4.5+i*4.5);g.lineTo(29+d,4.5+i*4.5);g.stroke()}}
  else for(let i=0;i<(neve?20:17);i++){
    const z=.45+.55*meteoCaso(i,1),y=(meteoCaso(i,2)*(H+10)+t*(neve?11:62)*z)%(H+10)-5,x=2+meteoCaso(i,3)*(W-4),s=Math.max(0,Math.min(1,y/4,(H-y)/4));
    if(neve){g.fillStyle=`rgba(255,255,255,${(.45+.5*z)*s})`;g.beginPath();g.arc(x+Math.sin(t*1.3+i)*2,y,.6+.9*z,0,7);g.fill()}
    else{g.strokeStyle=`rgba(214,230,255,${(.4+.5*z)*s})`;g.lineWidth=.7+.5*z;g.beginPath();g.moveTo(x,y);g.lineTo(x-.9*z,y+5.5*z);g.stroke()}
  }
  if(!fermo)meteoGira=requestAnimationFrame(meteoMuovi);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)meteoMuovi()});
