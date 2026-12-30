// Keeps a copy of the app on the phone so it opens offline. Fresh files win when online.
const CACHE='almanac-82a16069',FILES=['./','index.html','sections.js','manifest.webmanifest','icon-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('almanac-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const keep=res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res};
 const net=()=>fetch(r).then(keep);
 e.respondWith(/fonts\.(googleapis|gstatic)\.com/.test(r.url)?caches.match(r).then(h=>h||net()):net().catch(()=>caches.match(r,{ignoreSearch:true})))});
