// Macht die App offline nutzbar. Code immer frisch aus dem Netz, Bilder aus dem Speicher und im Hintergrund erneuert.
const V='todoquest-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('todoquest-')&&n!=V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||!(u.origin==location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
 const holen=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(e.request,k)))}return r});
 if(/\.(webp|png|woff2)$/.test(u.pathname))e.respondWith(caches.match(e.request).then(c=>{const n=holen();if(c){e.waitUntil(n.catch(()=>{}));return c}return n}));
 else e.respondWith(holen().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(c=>c||caches.match('./'))))});
