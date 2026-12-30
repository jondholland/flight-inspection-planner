// Saves the whole app on the phone. Tries for the newest copy first, then uses the saved one.
const C='atc-555f9cca28',F=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
// the PDF reader is big and never changes, so it is kept apart and fetched once, in the background
const R='pdfr-4.10.38',G=['./pdfread-4.10.38.js','./pdfread-worker-4.10.38.js'];
const reader=()=>caches.open(R).then(async c=>{for(const g of G)if(!await c.match(g))await c.add(g)}).catch(()=>{});
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('atc-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>{reader()})));
self.addEventListener('fetch',e=>{
 if(e.request.url.includes('/pdfread-')){e.respondWith(caches.open(R).then(async c=>await c.match(e.request.url)||fetch(e.request.url).then(r=>{if(r.ok)c.put(e.request.url,r.clone());return r})));return}
 if(e.request.method!='GET'||e.request.url.includes('version.json')||new URL(e.request.url).origin!=location.origin)return;
 const nav=e.request.mode=='navigate',key=nav?'./index.html':e.request;
 const saved=()=>caches.match(key);
 const net=(nav?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(async r=>{if(r.ok&&nav){const c=await caches.open(C);await c.put('./index.html',r.clone())}return r});
 net.catch(()=>{});
 e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]).catch(async()=>await saved()||net));
});
