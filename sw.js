// Scorer by Kunal: offline service worker. Bump VERSION here AND app-version in index.html when you ship a new copy.
const VERSION='v5';
const CORE=`scorer-core-${VERSION}`, LIBS='scorer-libs';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-192.png','./maskable-512.png','./apple-touch-icon.png','./favicon-32.png','./favicon-48.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CORE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));
});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('scorer-core-')&&k!==CORE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

// Newer version always wins: the page carries <meta name="app-version" content="N">.
const verOf=t=>{const m=/name="app-version" content="(\d+)"/.exec(t);return m?+m[1]:0};
async function page(r){
  const cache=await caches.open(CORE);
  const cached=await cache.match('./index.html');
  const cv=cached?verOf(await cached.clone().text()):-1;
  // Network copy is used and cached only if it is the same or newer than the cached copy (an older/stale or junk page never replaces a newer one)
  const net=fetch(r.url,{cache:'no-store'}).then(async res=>{
    if(!res.ok)throw 0;
    const ok=verOf(await res.clone().text())>=cv;
    if(ok)await cache.put('./index.html',res.clone());
    return{res,ok};
  });
  try{
    const o=await Promise.race([net,new Promise((_,rej)=>setTimeout(rej,4000))]);
    if(o.ok)return o.res;
  }catch(_){}
  net.catch(()=>{}); // if the network was only slow, it still finishes and updates the cache for next time
  return cached||(await caches.match('./'))||Response.error();
}

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  // Page (also the in-app version check): network first, newer version wins, cached copy when offline
  if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(page(r));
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
