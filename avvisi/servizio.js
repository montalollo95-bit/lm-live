// Avvisi gol di LM LIVE: guarda le partite seguite su ESPN e manda le notifiche ai telefoni iscritti.
// Conserva solo l'indirizzo di notifica del dispositivo e i codici di squadre, campionati e partite: niente schedine, quote o nomi.
import {DurableObject} from 'cloudflare:workers';
import {manda, creaChiavi} from './spedisci.js';

const SITO='https://montalollo95-bit.github.io',API='https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard';
const SPEDITORI=/^https:\/\/(fcm\.googleapis\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*notify\.windows\.com)\//;
const MAX=20,PARTITE=40,VIVO=20000,ORA=3600000; // dispositivi, partite insieme (il limite gratuito è 50 richieste per giro), ritmo in diretta

export default {
  async fetch(req,env){
    const o=req.headers.get('origin'),ok=o===(env.SITO||SITO),h={'access-control-allow-origin':env.SITO||SITO,'access-control-allow-headers':'content-type','vary':'origin'};
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:h});
    if(!ok)return new Response('LM LIVE avvisi: attivo',{headers:h});
    if(+req.headers.get('content-length')>20000)return Response.json({err:'troppo'},{status:413,headers:h});
    const corpo=req.method==='POST'?await req.json().catch(()=>({})):{};
    try{return Response.json(await casa(env).chiedi(new URL(req.url).pathname,corpo),{headers:h})}
    catch(e){console.error(e);return Response.json({err:'errore'},{status:500,headers:h})}
  },
  async scheduled(_,env){await casa(env).sveglia()}
};
const casa=env=>env.AVVISI.get(env.AVVISI.idFromName('unico'));
const impronta=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
const codici=(l,re,n)=>[...new Set((Array.isArray(l)?l:[]).map(String).filter(x=>re.test(x)))].slice(0,n);

export class Avvisi extends DurableObject {
  constructor(ctx,env){super(ctx,env);this.s=ctx.storage}
  async chiavi(){let k=await this.s.get('chiavi');if(!k)await this.s.put('chiavi',k=await creaChiavi());return k}
  async dispositivi(){return[...await this.s.list({prefix:'d:'})].map(([k,v])=>({k,...v}))}

  async chiedi(via,c){
    if(via==='/chiave')return{chiave:(await this.chiavi()).pub};
    const e=String(c.sub?.endpoint||c.endpoint||''),k='d:'+await impronta(e),c0=await this.s.get(k);
    if(via==='/iscrivi'){
      const p=c.sub?.keys||{};
      if(!(SPEDITORI.test(e)||this.env.PROVA&&e.startsWith(this.env.PROVA))||e.length>1000||!/^[\w-]{80,100}$/.test(p.p256dh)||!/^[\w-]{20,30}$/.test(p.auth))return{err:'dispositivo non valido'};
      if(!c0&&(await this.s.list({prefix:'d:'})).size>=MAX)return{err:'troppi dispositivi'};
      const s=c.segue||{},segue={squadre:codici(s.squadre,/^\d{1,9}$/,200),leghe:codici(s.leghe,/^\d{1,9}$/,100),partite:codici(s.partite,/^\d{1,12}$/,200)};
      await this.s.put(k,{sub:{endpoint:e,keys:{p256dh:p.p256dh,auth:p.auth}},segue,dal:c0?.dal||Date.now()});
      await this.s.delete('elencoAt');await this.presto(1000);return{ok:1};
    }
    if(via==='/togli'){await this.s.delete(k);await this.s.delete('elencoAt');return{ok:1}}
    if(via==='/prova'){if(!c0)return{err:'non iscritto'};return{esito:await this.invia({k,...c0},{t:'Avvisi attivi',b:'Ti avviso qui quando segna una squadra che segui.',g:'prova'})}}
    if(via==='/stato'){const p=await this.s.get('partite')||{};return{iscritto:!!c0,partite:Object.keys(p).length,giro:await this.s.get('giro')||null,errore:await this.s.get('errore')||null}}
    return{err:'?'};
  }

  async presto(ms){const a=await this.s.getAlarm(),t=Date.now()+ms;if(!a||a>t)await this.s.setAlarm(t)}
  async sveglia(){const a=await this.s.getAlarm();if(!a||a<Date.now()-60000)await this.s.setAlarm(Date.now()+500)}
  async alarm(){
    let poi=10*60000;
    try{poi=await this.giro();await this.s.delete('errore')}
    catch(e){console.error(e);await this.s.put('errore',{at:Date.now(),che:String(e.message||e).slice(0,200)});poi=60000}
    await this.s.put('giro',Date.now());
    if(poi)await this.s.setAlarm(Date.now()+poi);
  }
  async espn(x){const r=await fetch((this.env.API||API)+x,{headers:{accept:'application/json'},signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('ESPN '+r.status);return r.json()}

  // Un'ora dopo l'altra (o a ogni cambio dei preferiti) si rifà l'elenco delle partite da seguire, con chi le segue.
  async elenco(dis){
    const ora=Date.now(),g=t=>new Date(t).toISOString().slice(0,10).replaceAll('-',''),giorni=[...new Set([g(ora-8*ORA),g(ora),g(ora+3*ORA)])];
    const evs=new Map((await Promise.all(giorni.map(d=>this.espn(`?dates=${d}&limit=1000`)))).flatMap(j=>j.events||[]).map(e=>[e.id,e]));
    const prima=await this.s.get('partite')||{},p={};
    for(const e of evs.values()){
      const t=Date.parse(e.date),lega=e.uid?.match(/l:(\d+)/)?.[1],sq=(e.competitions?.[0]?.competitors||[]).map(c=>String(c.team?.id));
      if(e.status?.type?.state==='post'||t<ora-6*ORA||t>ora+18*ORA)continue;
      const chi=dis.filter(({segue:s})=>s.partite.includes(e.id)||s.leghe.includes(lega)||sq.some(x=>s.squadre.includes(x))).map(d=>d.k);
      if(chi.length)p[e.id]={t,chi,v:prima[e.id]?.v};
    }
    // Una partita appena finita sparisce dall'elenco solo dopo l'avviso finale.
    for(const [id,x] of Object.entries(prima))if(!p[id]&&x.v?.st==='in'&&x.t>ora-6*ORA)p[id]={...x,chi:x.chi.filter(k=>dis.some(d=>d.k===k))};
    await this.s.put('elencoAt',ora);return p;
  }
  async giro(){
    const dis=await this.dispositivi();if(!dis.length){await this.s.delete('partite');return 0}
    const ora=Date.now(),at=await this.s.get('elencoAt');
    const p=!at||ora-at>ORA?await this.elenco(dis):await this.s.get('partite')||{};
    const vive=Object.entries(p).filter(([,x])=>x.t<=ora+60000).sort((a,b)=>b[1].t-a[1].t).slice(0,PARTITE),posta=[];
    await Promise.all(vive.map(async([id,x])=>{
      let e;try{e=await this.espn('/'+id)}catch{return} // una partita che non risponde non ferma le altre
      const n=leggi(e);if(!n)return;
      for(const a of novita(x.v,n,ora))posta.push([id,x.chi,a]);
      x.v={...n,at:ora};delete x.v.nomi;if(n.st==='post')delete p[id];
    }));
    await this.s.put('partite',p); // prima si salva: se l'invio si interrompe, lo stesso gol non arriva due volte
    for(const [id,chi,a] of posta)await Promise.all(dis.filter(d=>chi.includes(d.k)).map(d=>this.invia(d,{...a,id})));
    const attese=Object.values(p).map(x=>x.t);if(!attese.length)return 30*60000;
    return attese.some(t=>t<=ora+60000)?VIVO:Math.min(30*60000,Math.max(VIVO,Math.min(...attese)-ora));
  }
  async invia(d,a){
    try{const s=await manda(d.sub,JSON.stringify(a),await this.chiavi(),SITO+'/lm-live/');if(s===404||s===410)await this.s.delete(d.k);if(s>=400)console.warn('notifica',s);return s}
    catch(e){console.warn('notifica',e.message);return 0}
  }
}

export function leggi(e){
  const c=e.competitions?.[0],t=(c?.status||e.status)?.type;if(!c||!t)return null;
  const l=w=>c.competitors.find(x=>x.homeAway===w),n={st:t.state,code:t.name,min:(c.status||e.status).displayClock||'',nomi:{}};
  for(const w of['home','away']){
    const x=l(w),d=(c.details||[]).filter(d=>!d.shootout&&String(d.team?.id)===String(x.team.id));
    n[w]=Number(x.score)||0;n.nomi[w]=x.team.shortDisplayName||x.team.displayName||'?';if(x.shootoutScore!=null)n['r'+w]=x.shootoutScore;
    const chi=q=>q.map(d=>({min:d.clock?.displayValue||'',chi:d.athletesInvolved?.[0]?.shortName||'',come:d.ownGoal?' (aut.)':d.penaltyKick?' (rig.)':''}));
    n['g'+w]=chi(d.filter(d=>d.scoringPlay)).at(-1)||null;const r=chi(d.filter(d=>d.redCard&&d.athletesInvolved?.length));n['x'+w]=r.length;n['u'+w]=r.at(-1)||null;
  }
  return n;
}
// Cosa è cambiato dall'ultimo giro. Se l'ultimo controllo è vecchio (più di 3 minuti) si riparte senza avvisare: niente gol annunciati in ritardo.
export function novita(v,n,ora){
  const out=[],N=n.nomi,ris=`${N.home} ${n.home}-${n.away} ${N.away}`;
  if(!v||n.st==='pre'||v.st==='post')return out;
  if(v.st==='in'&&ora-v.at>180000)return n.st==='post'?[{t:'Finita: '+ris,b:'',g:'fine'}]:out;
  let segnato=false;
  for(const w of['home','away']){
    if(n[w]>v[w]){
      segnato=true;const g=n['g'+w],nuovo=g&&JSON.stringify(g)!==JSON.stringify(v['g'+w])?g:null; // il marcatore a volte arriva dopo il gol
      out.push({t:'⚽ GOL '+N[w]+'!',b:[ris,nuovo?.min||n.min,nuovo?.chi&&nuovo.chi+nuovo.come].filter(Boolean).join(' · '),g:'gol'+n.home+n.away});
    }
    if(n['x'+w]>v['x'+w]){const r=n['u'+w];out.push({t:'🟥 '+N[w]+' in '+(11-n['x'+w]),b:[ris,r?.min,r?.chi].filter(Boolean).join(' · '),g:'rosso'+w+n['x'+w]})}
  }
  if(!segnato&&(n.home<v.home||n.away<v.away))out.push({t:'Gol annullato',b:[ris,n.min].filter(Boolean).join(' · '),g:'annullato'});
  if(n.st==='post'&&/FULL|FINAL|END/.test(n.code))out.push({t:'Finita: '+ris,b:n.rhome!=null?`Rigori ${n.rhome}-${n.raway}`:'',g:'fine'});
  return out;
}
