// Scorer by Kunal: offline service worker. Bump VERSION when you ship a new index.html.
const VERSION='v3';
const CORE=`scorer-core-${VERSION}`, LIBS='scorer-libs';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-192.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png','./icons/favicon-48.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));
});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('scorer-core-')&&k!==CORE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  // Page: network first (picks up updates when online), cached copy when offline
  if(r.mode==='navigate'){
    const fromCache=()=>caches.match('./index.html').then(m=>m||caches.match('./'));
    const net=fetch(r.url,{cache:'no-store'}).then(res=>{if(!res.ok)throw 0;const cp=res.clone();caches.open(CORE).then(c=>c.put('./index.html',cp));return res});
    e.respondWith(Promise.race([net,new Promise((_,rej)=>setTimeout(rej,4000))]).catch(fromCache));
    return;
  }
  // PDF libraries from the CDN: cache after first use so PDF export also works offline
  if(u.hostname==='cdnjs.cloudflare.com'){
    e.respondWith(caches.open(LIBS).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
    return;
  }
  // Same-origin assets: cache first
  if(u.origin===location.origin){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{const cp=res.clone();caches.open(CORE).then(c=>c.put(r,cp));return res})));
  }
});
