// Works offline. Tries the network first so updates arrive; uses the saved copy when offline.
const C="grandma-v2",FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png",..."0R 1R 1L 2R 2L 3R 4R 4L 5R".split(" ").map(n=>"anim/"+n+"-30.webp")];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 const save=r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r};
 // the big pose files never change, so use the saved copy first
 if(u.pathname.includes("/pose/"))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(save)));
 else e.respondWith(fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
