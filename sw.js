// Works offline. The app itself is refreshed from the network first; the big checker files keep their own store so updates do not delete them.
const C="grandma-v6",VO="grandma-voice-1",P="grandma-pose-2",FILES=["./","index.html","coach.js","manifest.webmanifest","icon-192.png","icon-512.png",..."0R 1R 1L 2R 2L 3R 4R 4L 5R 6R 7R 8R 8L 9R 10R 11R 12R 13R 13L".split(" ").map(n=>"anim/"+n+"-30.webp"),"anim/setup.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==P&&x!==VO).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 const save=n=>r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(n).then(c=>c.put(e.request,k)))}return r};
 if(u.pathname.includes("/pose/"))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(save(P))));
 else if(u.pathname.includes("/voice/"))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(save(VO))));
 else e.respondWith((async()=>{const old=await caches.match(e.request,{ignoreSearch:true}),net=fetch(e.request.mode==="navigate"?e.request:new Request(e.request,{cache:"no-cache"})).then(save(C));if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(z=>setTimeout(()=>z(old),3000))])})())});
