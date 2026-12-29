// Saves the whole app on the phone. Tries for the newest copy first, then uses the saved one.
const C='atc-4d870786c8',F=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('atc-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET'||e.request.url.includes('version.json')||new URL(e.request.url).origin!=location.origin)return;
 const nav=e.request.mode=='navigate',key=nav?'./index.html':e.request;
 const saved=()=>caches.match(key);
 const net=(nav?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(async r=>{if(r.ok&&nav){const c=await caches.open(C);await c.put('./index.html',r.clone())}return r});
 net.catch(()=>{});
 e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,3000))]).catch(async()=>await saved()||net));
});
