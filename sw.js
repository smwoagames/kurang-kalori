// Simpan fail apps supaya boleh dibuka tanpa internet. Rekod tidak disentuh di sini.
const AWAL='pinggan-kalori-',CACHE=AWAL+'dc4ccf71fb';
const FAIL=['./','manifest.webmanifest','plus-jakarta-sans.woff2','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FAIL.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(AWAL)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'&&!['','index.html'].includes(new URL(r.url).pathname.slice(new URL(self.registration.scope).pathname.length)))return; // halaman lain bukan apps ini
  if(r.mode==='navigate'){ // cuba versi terbaru dahulu, guna simpanan kalau internet tiada atau lambat
    const net=fetch(r).then(async s=>{if(s.ok)(await caches.open(CACHE)).put('./',s.clone());return s});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{const c=await caches.match('./',{cacheName:CACHE});if(!c)return net;
      return Promise.race([net.then(s=>s.ok?s:c,()=>c),new Promise(f=>setTimeout(()=>f(c),3000))])})());
  }else e.respondWith(caches.match(r,{cacheName:CACHE}).then(c=>c||fetch(r)));
});
