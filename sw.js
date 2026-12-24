const VERSION='v3',STATIC='barra-static-'+VERSION,RUNTIME='barra-runtime-'+VERSION;
const PRECACHE=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(STATIC).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==STATIC&&n!==RUNTIME).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const swr=async(req,name)=>{const c=await caches.open(name),hit=await c.match(req);
const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}).catch(()=>null);
return hit||(await net)||Response.error()};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(STATIC).then(c=>c.put('index.html',cp))}return res}).catch(()=>caches.match('index.html')));return}
if(u.origin===location.origin){e.respondWith(swr(r,STATIC));return}
if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')e.respondWith(swr(r,RUNTIME))});
