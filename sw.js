
const prefix='encore:'+self.registration.scope+':', version=prefix+'1798738893680'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(["./","./index.html","./manifest.webmanifest","./icon192.png","./icon512.png","./assets/index-BAgx6AzA.css","./assets/index-ChmQXsWT.js"])))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
