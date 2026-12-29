// Notifiche Web Push: cifratura aes128gcm (RFC 8291) e firma VAPID (RFC 8292), solo con le funzioni del browser/Cloudflare.
const enc=new TextEncoder(),S=crypto.subtle;
export const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
export const da64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const unisci=(...l)=>{const o=new Uint8Array(l.reduce((n,x)=>n+x.length,0));let i=0;for(const x of l){o.set(x,i);i+=x.length}return o};
const EC={name:'ECDSA',namedCurve:'P-256'},DH={name:'ECDH',namedCurve:'P-256'};

export async function creaChiavi(){const k=await S.generateKey(EC,true,['sign','verify']);return{pub:b64(await S.exportKey('raw',k.publicKey)),jwk:await S.exportKey('jwk',k.privateKey)}}
async function firma(endpoint,k,sito){
  const t=b64(enc.encode('{"typ":"JWT","alg":"ES256"}'))+'.'+b64(enc.encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:sito})));
  const p=await S.importKey('jwk',k.jwk,EC,false,['sign']);
  return`vapid t=${t}.${b64(await S.sign({name:'ECDSA',hash:'SHA-256'},p,enc.encode(t)))}, k=${k.pub}`;
}
const hkdf=async(ikm,salt,info,n)=>new Uint8Array(await S.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await S.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8));
async function cifra(sub,testo){
  const suo=da64(sub.keys.p256dh),auth=da64(sub.keys.auth),mio=await S.generateKey(DH,true,['deriveBits']),pub=new Uint8Array(await S.exportKey('raw',mio.publicKey)),salt=crypto.getRandomValues(new Uint8Array(16));
  const comune=new Uint8Array(await S.deriveBits({name:'ECDH',public:await S.importKey('raw',suo,DH,false,[])},mio.privateKey,256));
  const ikm=await hkdf(comune,auth,unisci(enc.encode('WebPush: info\0'),suo,pub),32);
  const cek=await hkdf(ikm,salt,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(ikm,salt,enc.encode('Content-Encoding: nonce\0'),12);
  const dati=new Uint8Array(await S.encrypt({name:'AES-GCM',iv:nonce},await S.importKey('raw',cek,'AES-GCM',false,['encrypt']),unisci(enc.encode(testo),new Uint8Array([2]))));
  return unisci(salt,new Uint8Array([0,0,16,0,65]),pub,dati);
}
// Restituisce lo stato HTTP: 201 inviata, 404/410 dispositivo non più iscritto.
export async function manda(sub,testo,chiavi,sito){
  const r=await fetch(sub.endpoint,{method:'POST',headers:{authorization:await firma(sub.endpoint,chiavi,sito),'content-encoding':'aes128gcm','content-type':'application/octet-stream',ttl:'600',urgency:'high'},body:await cifra(sub,testo),signal:AbortSignal.timeout(10000)});
  await r.body?.cancel();return r.status;
}
