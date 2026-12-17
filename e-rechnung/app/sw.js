// Offline-Kopie: zuerst aus dem Netz, ohne Netz aus dem Speicher.
const C='e-rechnung-app-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','team.jpg','schrift/inter-latin-400-normal.woff2','schrift/inter-latin-700-normal.woff2','schrift/inter-latin-ext-400-normal.woff2','schrift/inter-latin-ext-700-normal.woff2','schrift/bebas-neue-latin-400-normal.woff2','schrift/bebas-neue-latin-ext-400-normal.woff2',...['aussenansicht','lounge','tagungsraum','zimmer-1','fruehstueck'].map(n=>'../../img/hotel/'+n+'.jpg')])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('e-rechnung-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
