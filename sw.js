// Guarda o app inteiro no aparelho para abrir sem internet.
// Usa IndexedDB, e não o Cache Storage, porque outro app do mesmo endereço (manutencao) apaga os caches que não são dele.
const V="7d253876a8",ARQ=["index.html", "produtos.json", "manifest.webmanifest", "js/jspdf.js", "fonts/titulo.woff2", "fonts/corpo.woff2", "icone-192.png", "icone-512.png", "icone-180.png", "icone-mascara.png"];
const abre=()=>new Promise((ok,no)=>{const q=indexedDB.open('calda-campo',1);q.onupgradeneeded=()=>q.result.createObjectStore('arq');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const faz=async(modo,f)=>{const b=await abre();try{return await new Promise((ok,no)=>{const t=b.transaction('arq',modo),r=f(t.objectStore('arq'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})}finally{b.close()}};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const l=await Promise.all(ARQ.map(async n=>{const r=await fetch(n,{cache:'no-cache'});if(!r.ok)throw Error(n);return[n,{t:r.headers.get('content-type')||'',b:await r.arrayBuffer()}]}));
 await faz('readwrite',s=>{l.forEach(([n,x])=>s.put(x,V+'|'+n))});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const ks=await faz('readonly',s=>s.getAllKeys());await faz('readwrite',s=>{ks.filter(k=>!k.startsWith(V+'|')).forEach(k=>s.delete(k))});await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const base=new URL(self.registration.scope),u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=base.origin||!u.pathname.startsWith(base.pathname))return;
 const n=u.pathname.slice(base.pathname.length)||'index.html';if(!ARQ.includes(n))return;
 e.respondWith(faz('readonly',s=>s.get(V+'|'+n)).catch(()=>null).then(x=>x?new Response(x.b,{headers:{'Content-Type':x.t}}):fetch(e.request)))});
