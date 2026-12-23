// Change the version when you change the list of files
const CACHE='tasks100-v1';
const FILES=['./','index.html','style.css','app.js','manifest.webmanifest','icon-192.png','icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
// Remove only this app's old caches: other projects share the same site
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('tasks100-')&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
// Network first, so edits show up; use the cache when the network fails
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const res=await fetch(e.request);
      if(res.ok)await cache.put(e.request,res.clone());
      return res;
    }catch{
      return await cache.match(e.request,{ignoreSearch:true})||Response.error();
    }
  })());
});
