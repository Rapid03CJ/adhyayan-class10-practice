let OSOK=false;try{importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');OSOK=true;}catch(e){}
const C='adhyayan-v86',PL='adhyayan-pushlog',MT='adhyayan-meta';
const PRE=['manifest.json','icon-192.png','icon-512.png','notes.json','notice.json'];
const DOC=()=>new Request(new URL('index.html',self.registration.scope).href);
const etagOf=r=>r.headers.get('etag')||r.headers.get('last-modified')||r.headers.get('content-length')||'';
const getMeta=async()=>{try{const r=await (await caches.open(MT)).match('etag');return r?await r.text():'';}catch(e){return '';}};
const setMeta=async v=>{try{await (await caches.open(MT)).put('etag',new Response(String(v||'')));}catch(e){}};
const getSrv=async()=>{try{const r=await (await caches.open(MT)).match('served');return r?await r.text():'';}catch(e){return '';}};
const setSrv=async v=>{try{await (await caches.open(MT)).put('served',new Response(String(v||'')));}catch(e){}};
const notify=async()=>{try{const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.postMessage({type:'ADH_UPDATE'}));}catch(e){}};
self.addEventListener('install',e=>{
 if(!OSOK){try{importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');OSOK=true;}catch(x){}}
 e.waitUntil((async()=>{const c=await caches.open(C);
  try{const r=await fetch(DOC(),{cache:'reload'});if(r&&r.status===200){await c.put(DOC(),r.clone());await setMeta(etagOf(r));}}catch(x){}
  await Promise.all(PRE.map(u=>c.add(u).catch(()=>{})));
  await self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==PL&&x!==MT).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(wInfo));});
/* App page: cache se turant (fast), peeche ETag se check; naya ho to cache badal kar page ko batao */
async function doc(e){
 const cache=await caches.open(C),key=DOC();
 const cached=await cache.match(key);
 if(cached){try{await setSrv(await getMeta());}catch(x){}}
 const rev=(async()=>{try{const r=await fetch(key,{cache:'no-cache'});if(r&&r.status===200){const et=etagOf(r),old=await getMeta();
   if(!cached||!old){await cache.put(key,r.clone());await setMeta(et);}
   else if(et&&et!==old){await cache.put(key,r.clone());await setMeta(et);notify();}}return r;}catch(x){return null;}})();
 e.waitUntil(rev);
 if(cached)return cached;
 const r=await rev;return r||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}});}
/* baaki files: net pehle (taaza), 4 sec mein na aaye to saved copy */
async function other(e){
 const q=e.request,cache=await caches.open(C);
 const net=fetch(q,{cache:'no-cache'}).then(r=>{if(r&&r.status===200)cache.put(q,r.clone());return r;});
 e.waitUntil(net.catch(()=>{}));
 let t;const to=new Promise(res=>{t=setTimeout(async()=>res(await cache.match(q)),4000);});
 try{const r=await Promise.race([net.then(x=>{clearTimeout(t);return x;}),to]);return r||await net;}
 catch(x){clearTimeout(t);return (await cache.match(q))||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}});}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;if(q.headers.has('range'))return;
 const isDoc=q.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 e.respondWith(isDoc?doc(e):other(e));});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting();else if(e.data==='CHECK'){const src=e.source;e.waitUntil((async()=>{const m=await getMeta(),v=await getSrv();try{src&&src.postMessage({type:'ADH_STATE',update:!!m&&!!v&&m!==v});}catch(x){}})());}});
self.addEventListener('push',function(e){e.waitUntil((async()=>{try{const c=await caches.open(PL);let a=[];const r=await c.match('log');if(r)a=await r.json();a.push(Date.now());await c.put('log',new Response(JSON.stringify(a.slice(-30)),{headers:{'Content-Type':'application/json'}}));}catch(x){}})());});
function wInfo(){return caches.open(PL).then(c=>c.put('info',new Response(JSON.stringify({os:OSOK,t:Date.now(),c:C}),{headers:{'Content-Type':'application/json'}}))).catch(()=>{});}
if(OSOK)wInfo();
