/* Fonctionnement hors ligne : l'application est mise en cache après la première ouverture. */
const V="fact-v8";
const FILES=["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","lib/html2canvas.min.js","lib/jspdf.umd.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  const isPage=r.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname);
  if(isPage){
    // page : réseau d'abord (mises à jour immédiates), cache si hors ligne ou réseau trop lent
    const key=new URL(u.pathname.endsWith("/")?u.pathname+"index.html":u.pathname,location.origin).href;
    e.respondWith(
      Promise.race([
        fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(key,cp));return res}),
        new Promise((_,no)=>setTimeout(no,4000))
      ]).catch(()=>caches.match(key).then(x=>x||caches.match("index.html")))
    );
  }else{
    e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));
  }
});
